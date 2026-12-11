package main

import (
	"errors"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"syscall"
)

const releaseAssetSuffix = "-linux.tar.gz"

var requiredFiles = []string{"nextclient.sh", "cstrike.exe", "hw.so", "hl_linux", "nitro_api2.dll", "cstrike/liblist.gam", "cstrike/cl_dlls/client_mini.dll"}

func defaultRoot() string {
	if data := os.Getenv("XDG_DATA_HOME"); filepath.IsAbs(data) {
		return filepath.Join(data, "pnextclient")
	}
	home, _ := os.UserHomeDir()
	return filepath.Join(home, ".local", "share", "pnextclient")
}

func extractRelease(archive, root string) error { return extractTarGz(archive, root) }

// The package installs the desktop entry; there is nothing to create per user.
func integrate(string) error { return nil }

func executable(path string) bool {
	info, err := os.Stat(path)
	return err == nil && info.Mode().IsRegular() && info.Mode()&0o111 != 0
}

// steamRuntime finds the Steam Runtime 1.0 (scout) launcher the 32-bit client has to run in.
//
// nextclient.sh uses <Steam>/ubuntu12_32/steam-runtime/run.sh. Current Steam clients ship that
// path as a link to legacy-run-stub.sh, which runs the program on the host's own libraries; the
// game then cannot load its browser libraries and crashes on start. The "Steam Linux Runtime 1.0
// (scout)" tool carries the real runtime, so it is used whenever the old path is the stub or is
// missing. Verified on one Fedora 44 machine.
func steamRuntime() (run, steamHome string, legacy bool, err error) {
	home, err := os.UserHomeDir()
	if err != nil {
		return "", "", false, err
	}
	// Same places nextclient.sh looks: a regular Steam and the Snap one, which has its own HOME.
	for _, steamHome := range []string{home, filepath.Join(home, "snap", "steam", "common")} {
		for _, steam := range []string{filepath.Join(steamHome, ".steam", "steam"), filepath.Join(steamHome, ".local", "share", "Steam")} {
			old := filepath.Join(steam, "ubuntu12_32", "steam-runtime", "run.sh")
			if resolved, err := filepath.EvalSymlinks(old); err == nil && executable(resolved) && !strings.Contains(filepath.Base(resolved), "stub") {
				return old, steamHome, true, nil
			}
			scout := filepath.Join(steam, "steamapps", "common", "SteamLinuxRuntime", "steam-runtime", "run.sh")
			if executable(scout) {
				return scout, steamHome, false, nil
			}
		}
	}
	return "", "", false, errors.New(`the Steam Runtime was not found. Install Steam, then install "Steam Linux Runtime 1.0 (scout)" from the Tools section of your Steam library`)
}

// Inside the runtime the game folder goes first on the library path, as nextclient.sh does it.
const inRuntime = `export LD_LIBRARY_PATH="$PWD${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"; exec ./cstrike.exe "$@"`

func launch(game string, arguments []string) error {
	run, steamHome, legacy, err := steamRuntime()
	if err != nil {
		return err
	}
	if err := os.Chdir(game); err != nil {
		return err
	}
	arguments = append([]string{"-game", "cstrike"}, arguments...)
	fmt.Println("Starting pNextClient. Steam must be running, signed in to an account that owns Counter-Strike.")
	if legacy {
		// An older Steam client with the real runtime at the old path: the release's own script.
		script := filepath.Join(game, "nextclient.sh")
		return syscall.Exec(script, append([]string{script}, arguments...), os.Environ())
	}
	bash, err := exec.LookPath("bash")
	if err != nil {
		return err
	}
	// The environment nextclient.sh sets up: Snap's Steam lives in its own HOME; with SteamAppId
	// set the engine skips steam_appid.txt and servers reject the ticket; LOCPATH hides locales.
	environment := []string{"HOME=" + steamHome}
	for _, entry := range os.Environ() {
		if !strings.HasPrefix(entry, "HOME=") && !strings.HasPrefix(entry, "SteamAppId=") && !strings.HasPrefix(entry, "LOCPATH=") {
			environment = append(environment, entry)
		}
	}
	return syscall.Exec(run, append([]string{run, bash, "-c", inRuntime, "nextclient"}, arguments...), environment)
}

func finish(error) {}
