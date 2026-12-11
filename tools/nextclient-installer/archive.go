package main

import (
	"archive/tar"
	"archive/zip"
	"compress/gzip"
	"errors"
	"io"
	"os"
	"path/filepath"
	"regexp"
	"strings"

	"github.com/klauspost/compress/zstd"
)

var errUnsafe = errors.New("the downloaded archive has an entry that is not allowed")

const (
	maxEntries       = 120_000
	maxReleaseUnpack = 1 << 30
)

var (
	badCharacters = regexp.MustCompile(`[<>:"\\|?*\x00-\x1f]`)
	reservedName  = regexp.MustCompile(`(?i)^(?:con|prn|aux|nul|conin\$|conout\$|(?:com|lpt)[0-9¹²³])(?:\.|$)`)
	// config.cfg belongs to the player; the record is written by this program only.
	forbiddenName = regexp.MustCompile(`(?i)^(?:config\.cfg|\.pnextclient-install\.json)$`)
)

// safeName applies Windows naming rules on every system, so one archive is safe everywhere.
func safeName(name string) bool {
	if name == "" || len(name) > 1024 {
		return false
	}
	for _, part := range strings.Split(name, "/") {
		if part == "" || part == "." || part == ".." || strings.HasSuffix(part, " ") || strings.HasSuffix(part, ".") ||
			badCharacters.MatchString(part) || reservedName.MatchString(part) || forbiddenName.MatchString(part) {
			return false
		}
	}
	return true
}

// unpacker writes checked entries below one root that the caller discards on any failure.
type unpacker struct {
	root  string
	limit int64
	size  int64
	seen  map[string]bool
}

func (u *unpacker) directory(name string) error {
	if !safeName(name) {
		return errUnsafe
	}
	return os.MkdirAll(filepath.Join(u.root, filepath.FromSlash(name)), 0o755)
}

func (u *unpacker) file(name string, size int64, executable bool, content io.Reader) error {
	key := strings.ToLower(name)
	if !safeName(name) || u.seen[key] || size < 0 || len(u.seen) >= maxEntries {
		return errUnsafe
	}
	u.seen[key] = true
	u.size += size
	if u.size > u.limit {
		return errUnsafe
	}
	target := filepath.Join(u.root, filepath.FromSlash(name))
	if err := os.MkdirAll(filepath.Dir(target), 0o755); err != nil {
		return err
	}
	mode := os.FileMode(0o644)
	if executable {
		mode = 0o755
	}
	// O_EXCL: an entry can never replace a file, or follow a link, that is already there.
	output, err := os.OpenFile(target, os.O_WRONLY|os.O_CREATE|os.O_EXCL, mode)
	if err != nil {
		return err
	}
	written, err := io.Copy(output, io.LimitReader(content, size+1))
	if closeErr := output.Close(); err == nil {
		err = closeErr
	}
	if err != nil {
		return err
	}
	if written != size {
		return errUnsafe
	}
	return nil
}

func extractTar(source io.Reader, root string, limit int64, exact bool) error {
	u := &unpacker{root: root, limit: limit, seen: map[string]bool{}}
	reader := tar.NewReader(source)
	for {
		header, err := reader.Next()
		if err == io.EOF {
			break
		}
		if err != nil {
			return err
		}
		// GNU tar writes "./name" and a "./" entry for the archive root.
		name := strings.TrimSuffix(header.Name, "/")
		for strings.HasPrefix(name, "./") {
			name = name[2:]
		}
		switch header.Typeflag {
		case tar.TypeDir:
			if name == "" || name == "." {
				continue
			}
			if err := u.directory(name); err != nil {
				return err
			}
		case tar.TypeReg:
			if err := u.file(name, header.Size, header.Mode&0o100 != 0, reader); err != nil {
				return err
			}
		default:
			// Links, devices and anything else have no place in a game archive.
			return errUnsafe
		}
	}
	if exact && u.size != limit {
		return errUnsafe
	}
	return nil
}

func extractTarZst(path, root string, unpacked int64, exact bool) error {
	file, err := os.Open(path)
	if err != nil {
		return err
	}
	defer file.Close()
	decoder, err := zstd.NewReader(file, zstd.WithDecoderMaxWindow(128<<20), zstd.WithDecoderConcurrency(1))
	if err != nil {
		return err
	}
	defer decoder.Close()
	return extractTar(decoder, root, unpacked, exact)
}

func extractTarGz(path, root string) error {
	file, err := os.Open(path)
	if err != nil {
		return err
	}
	defer file.Close()
	decoder, err := gzip.NewReader(file)
	if err != nil {
		return err
	}
	defer decoder.Close()
	return extractTar(decoder, root, maxReleaseUnpack, false)
}

func extractZip(path, root string) error {
	archive, err := zip.OpenReader(path)
	if err != nil {
		return err
	}
	defer archive.Close()
	if len(archive.File) == 0 || len(archive.File) > maxEntries {
		return errUnsafe
	}
	u := &unpacker{root: root, limit: maxReleaseUnpack, seen: map[string]bool{}}
	for _, entry := range archive.File {
		name := strings.TrimSuffix(entry.Name, "/")
		if entry.Flags&1 != 0 || (entry.Method != zip.Store && entry.Method != zip.Deflate) {
			return errUnsafe
		}
		if strings.HasSuffix(entry.Name, "/") || entry.Mode().IsDir() {
			if err := u.directory(name); err != nil {
				return err
			}
			continue
		}
		if !entry.Mode().IsRegular() || entry.UncompressedSize64 > maxReleaseUnpack {
			return errUnsafe
		}
		content, err := entry.Open()
		if err != nil {
			return err
		}
		err = u.file(name, int64(entry.UncompressedSize64), false, content)
		content.Close()
		if err != nil {
			return err
		}
	}
	return nil
}
