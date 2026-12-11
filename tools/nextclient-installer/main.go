// pNextClient setup: installs Counter-Strike 1.6 with pNextClient into the user's own folder.
//
// The stock steam_legacy game files come from a pinned archive on the 1.6 Competitive download
// servers; the pNextClient release from GitHub is laid over them. Every download is checked
// against a SHA-256 before anything is unpacked, and archive entries are checked one by one.
// config.cfg is the player's file: no archive may carry one and this program never opens one.
package main

import (
	"bufio"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strings"
)

const recordName = ".pnextclient-install.json"

type record struct {
	Tag           string `json:"tag"`
	ArchiveSha256 string `json:"archiveSha256"`
	BaseSha256    string `json:"baseSha256"`
}

func main() {
	dir := flag.String("dir", "", "folder to install into (default: "+defaultRoot()+")")
	noLaunch := flag.Bool("no-launch", false, "install or update only, do not start the game")
	version := flag.Bool("version", false, "print the installed pNextClient release and exit")
	flag.Usage = func() {
		fmt.Fprintf(os.Stderr, "Usage: %s [options] [-- game arguments]\n\nInstalls or updates pNextClient, then starts the game.\n\n", filepath.Base(os.Args[0]))
		flag.PrintDefaults()
	}
	flag.Parse()
	root := *dir
	if root == "" {
		root = defaultRoot()
	}
	err := run(root, *noLaunch, *version, flag.Args())
	if err != nil {
		fmt.Fprintln(os.Stderr, "\nSetup failed: "+err.Error())
	}
	finish(err)
	if err != nil {
		os.Exit(1)
	}
}

func run(root string, noLaunch, version bool, gameArgs []string) error {
	root, err := filepath.Abs(root)
	if err != nil {
		return err
	}
	// Upstream's rule: NextClient must never live in a folder Steam manages.
	if strings.Contains(strings.ToLower(filepath.ToSlash(root))+"/", "/steamapps/") {
		return errors.New("choose a folder outside Steam's own folders")
	}
	game := filepath.Join(root, "game")
	installed, err := readRecord(game)
	if err != nil {
		return err
	}
	if version {
		if installed == nil {
			return errors.New("pNextClient is not installed in " + root)
		}
		fmt.Println(installed.Tag)
		return nil
	}
	if installed == nil {
		if base.Sha256 == "" {
			return errors.New("the game files for this system are not published yet")
		}
		fmt.Println("Installing pNextClient into " + game)
		if err := install(root, game); err != nil {
			return err
		}
	} else if err := update(root, game, installed); err != nil {
		// An update that cannot be checked must not keep the player out of the game.
		fmt.Fprintln(os.Stderr, "Update check skipped: "+err.Error())
	}
	if err := verifyGame(game); err != nil {
		return err
	}
	if err := integrate(game); err != nil {
		fmt.Fprintln(os.Stderr, "Could not create shortcuts: "+err.Error())
	}
	if noLaunch {
		fmt.Println("Ready: " + game)
		return nil
	}
	return launch(game, gameArgs)
}

func readRecord(game string) (*record, error) {
	data, err := os.ReadFile(filepath.Join(game, recordName))
	if errors.Is(err, os.ErrNotExist) {
		if _, statErr := os.Lstat(game); statErr == nil {
			return nil, errors.New(game + " exists but was not installed by this program; move it away first")
		}
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	var value record
	if err := json.Unmarshal(data, &value); err != nil || value.Tag == "" {
		return nil, errors.New("the installation record in " + game + " is damaged")
	}
	return &value, nil
}

func writeRecord(game string, value record) error {
	data, _ := json.MarshalIndent(value, "", "  ")
	temporary := filepath.Join(game, recordName+".tmp")
	if err := os.WriteFile(temporary, append(data, '\n'), 0o644); err != nil {
		return err
	}
	return os.Rename(temporary, filepath.Join(game, recordName))
}

func verifyGame(game string) error {
	for _, name := range requiredFiles {
		info, err := os.Lstat(filepath.Join(game, filepath.FromSlash(name)))
		if err != nil || !info.Mode().IsRegular() || info.Size() == 0 {
			return errors.New("the installation in " + game + " is incomplete: " + name + " is missing")
		}
	}
	return nil
}

func install(root, game string) error {
	if err := os.MkdirAll(root, 0o755); err != nil {
		return err
	}
	release, err := latestRelease()
	if err != nil {
		return err
	}
	if release == nil {
		return errors.New("no pNextClient release is available yet")
	}
	work, err := os.MkdirTemp(root, ".setup-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(work)

	// The base download is kept beside the installation until it has been unpacked, so an
	// interrupted setup does not fetch it twice.
	baseFile := filepath.Join(root, base.Sha256+".download")
	if !fileMatches(baseFile, base.Size, base.Sha256) {
		_ = os.Remove(baseFile)
		if err := downloadBase(baseFile); err != nil {
			_ = os.Remove(baseFile)
			return err
		}
	}
	forkFiles, err := fetchRelease(work, release)
	if err != nil {
		return err
	}
	stage := filepath.Join(work, "game")
	if err := os.Mkdir(stage, 0o755); err != nil {
		return err
	}
	fmt.Println("Unpacking game files...")
	if err := extractTarZst(baseFile, stage, base.Unpacked, true); err != nil {
		if errors.Is(err, errUnsafe) {
			_ = os.Remove(baseFile)
		}
		return err
	}
	if err := applyFiles(forkFiles, stage, ""); err != nil {
		return err
	}
	if err := writeRecord(stage, record{release.Tag, release.archive.Sha256, base.Sha256}); err != nil {
		return err
	}
	if err := verifyGame(stage); err != nil {
		return err
	}
	if err := os.Rename(stage, game); err != nil {
		return err
	}
	_ = os.Remove(baseFile)
	fmt.Println("Installed pNextClient " + release.Tag)
	return nil
}

// update replaces release files only. Player files in the folder are neither read nor written.
func update(root, game string, installed *record) error {
	release, err := latestRelease()
	if err != nil {
		return err
	}
	if release == nil || (release.Tag == installed.Tag && release.archive.Sha256 == installed.ArchiveSha256) {
		return nil
	}
	fmt.Println("Updating pNextClient " + installed.Tag + " to " + release.Tag)
	work, err := os.MkdirTemp(root, ".update-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(work)
	forkFiles, err := fetchRelease(work, release)
	if err != nil {
		return err
	}
	if err := applyFiles(forkFiles, game, ""); err != nil {
		return fmt.Errorf("%w (close the game and run setup again)", err)
	}
	return writeRecord(game, record{release.Tag, release.archive.Sha256, installed.BaseSha256})
}

// fetchRelease downloads, verifies and unpacks one release into an empty folder.
func fetchRelease(work string, release *forkRelease) (string, error) {
	archive := filepath.Join(work, "nextclient.archive")
	files := filepath.Join(work, "nextclient")
	fmt.Println("Downloading pNextClient " + release.Tag + "...")
	if err := download(release.archive.URL, archive, release.archive.Size, release.archive.Sha256, true); err != nil {
		return "", err
	}
	if err := os.Mkdir(files, 0o755); err != nil {
		return "", err
	}
	if err := extractRelease(archive, files); err != nil {
		return "", err
	}
	_ = os.Remove(archive)
	// The release description names the client_mini.dll this Windows build ships.
	if release.clientMiniSha256 != "" {
		sum, err := fileSha256(filepath.Join(files, "cstrike", "cl_dlls", "client_mini.dll"))
		if err != nil || sum != release.clientMiniSha256 {
			return "", errors.New("the pNextClient release does not match its description")
		}
	}
	return files, nil
}

// applyFiles lays release files over a game folder. Each file is swapped in whole.
func applyFiles(from, to, sub string) error {
	entries, err := os.ReadDir(filepath.Join(from, sub))
	if err != nil {
		return err
	}
	for _, entry := range entries {
		path := filepath.Join(sub, entry.Name())
		if strings.EqualFold(entry.Name(), "config.cfg") {
			return errUnsafe
		}
		target := filepath.Join(to, path)
		existing, statErr := os.Lstat(target)
		switch {
		case entry.IsDir():
			if statErr == nil && !existing.IsDir() {
				return errors.New("unexpected file in the game folder: " + path)
			}
			if statErr != nil {
				if err := os.Mkdir(target, 0o755); err != nil {
					return err
				}
			}
			if err := applyFiles(from, to, path); err != nil {
				return err
			}
		case entry.Type().IsRegular():
			if statErr == nil && !existing.Mode().IsRegular() {
				return errors.New("unexpected file in the game folder: " + path)
			}
			info, err := entry.Info()
			if err != nil {
				return err
			}
			temporary := target + ".pnextclient-update.tmp"
			_ = os.Remove(temporary)
			if err := copyFile(filepath.Join(from, path), temporary, info.Mode().Perm()); err != nil {
				return err
			}
			if err := os.Rename(temporary, target); err != nil {
				_ = os.Remove(temporary)
				return err
			}
		}
	}
	return nil
}

func copyFile(from, to string, mode os.FileMode) error {
	input, err := os.Open(from)
	if err != nil {
		return err
	}
	defer input.Close()
	output, err := os.OpenFile(to, os.O_WRONLY|os.O_CREATE|os.O_EXCL, mode)
	if err != nil {
		return err
	}
	if _, err := io.Copy(output, input); err != nil {
		output.Close()
		return err
	}
	return output.Close()
}

func fileSha256(path string) (string, error) {
	file, err := os.Open(path)
	if err != nil {
		return "", err
	}
	defer file.Close()
	hash := sha256.New()
	if _, err := io.Copy(hash, file); err != nil {
		return "", err
	}
	return hex.EncodeToString(hash.Sum(nil)), nil
}

func fileMatches(path string, size int64, sum string) bool {
	info, err := os.Lstat(path)
	if err != nil || !info.Mode().IsRegular() || info.Size() != size {
		return false
	}
	fmt.Println("Checking the earlier download...")
	actual, err := fileSha256(path)
	return err == nil && actual == sum
}

func askYes(question string) bool {
	fmt.Print(question + " [Y/n] ")
	answer, _ := bufio.NewReader(os.Stdin).ReadString('\n')
	answer = strings.ToLower(strings.TrimSpace(answer))
	return answer == "" || answer == "y" || answer == "yes"
}
