package main

import (
	"archive/tar"
	"bytes"
	"errors"
	"os"
	"path/filepath"
	"testing"
)

type entry struct {
	name string
	kind byte
	body string
	link string
}

func tarOf(entries ...entry) *bytes.Buffer {
	var buffer bytes.Buffer
	writer := tar.NewWriter(&buffer)
	for _, e := range entries {
		_ = writer.WriteHeader(&tar.Header{Name: e.name, Typeflag: e.kind, Size: int64(len(e.body)), Mode: 0o755, Linkname: e.link})
		_, _ = writer.Write([]byte(e.body))
	}
	writer.Close()
	return &buffer
}

func TestTarRejectsUnsafeEntries(t *testing.T) {
	for name, archive := range map[string]*bytes.Buffer{
		"parent":       tarOf(entry{name: "../escape", kind: tar.TypeReg, body: "x"}),
		"nested":       tarOf(entry{name: "cstrike/../../escape", kind: tar.TypeReg, body: "x"}),
		"absolute":     tarOf(entry{name: "/etc/escape", kind: tar.TypeReg, body: "x"}),
		"backslash":    tarOf(entry{name: `cstrike\..\escape`, kind: tar.TypeReg, body: "x"}),
		"drive":        tarOf(entry{name: "C:/escape", kind: tar.TypeReg, body: "x"}),
		"symlink":      tarOf(entry{name: "cstrike/maps", kind: tar.TypeSymlink, link: "/etc"}),
		"hardlink":     tarOf(entry{name: "hw.so", kind: tar.TypeLink, link: "/bin/sh"}),
		"device":       tarOf(entry{name: "null", kind: tar.TypeChar}),
		"config":       tarOf(entry{name: "cstrike/config.cfg", kind: tar.TypeReg, body: "x"}),
		"config case":  tarOf(entry{name: "valve/CONFIG.CFG", kind: tar.TypeReg, body: "x"}),
		"record":       tarOf(entry{name: recordName, kind: tar.TypeReg, body: "{}"}),
		"duplicate":    tarOf(entry{name: "a.txt", kind: tar.TypeReg, body: "x"}, entry{name: "A.TXT", kind: tar.TypeReg, body: "y"}),
		"reserved":     tarOf(entry{name: "cstrike/nul.txt", kind: tar.TypeReg, body: "x"}),
		"trailing dot": tarOf(entry{name: "cstrike/file.", kind: tar.TypeReg, body: "x"}),
		"too large":    tarOf(entry{name: "a.txt", kind: tar.TypeReg, body: "0123456789abcdef"}),
	} {
		root := t.TempDir()
		if err := extractTar(archive, root, 8, false); !errors.Is(err, errUnsafe) {
			t.Errorf("%s: got %v", name, err)
		}
		if left, _ := filepath.Glob(filepath.Join(filepath.Dir(root), "escape")); len(left) != 0 {
			t.Errorf("%s: wrote outside the root", name)
		}
	}
}

func TestTarUnpacksPlainFiles(t *testing.T) {
	root := t.TempDir()
	archive := tarOf(entry{name: "./", kind: tar.TypeDir}, entry{name: "./cstrike/", kind: tar.TypeDir},
		entry{name: "./cstrike/liblist.gam", kind: tar.TypeReg, body: "game"}, entry{name: "hl_linux", kind: tar.TypeReg, body: "elf"})
	if err := extractTar(archive, root, 7, true); err != nil {
		t.Fatal(err)
	}
	if data, _ := os.ReadFile(filepath.Join(root, "cstrike", "liblist.gam")); string(data) != "game" {
		t.Fatal("content")
	}
	if info, _ := os.Stat(filepath.Join(root, "hl_linux")); info.Mode().Perm() != 0o755 {
		t.Fatal("executable bit")
	}
	// The pinned unpacked size must match exactly.
	if err := extractTar(tarOf(entry{name: "a", kind: tar.TypeReg, body: "x"}), t.TempDir(), 7, true); !errors.Is(err, errUnsafe) {
		t.Fatal("short archive accepted")
	}
}

func TestApplyKeepsPlayerFilesAndRefusesLinks(t *testing.T) {
	from, to := t.TempDir(), t.TempDir()
	_ = os.MkdirAll(filepath.Join(from, "cstrike"), 0o755)
	_ = os.MkdirAll(filepath.Join(to, "cstrike"), 0o755)
	_ = os.WriteFile(filepath.Join(from, "cstrike", "new.txt"), []byte("new"), 0o644)
	_ = os.WriteFile(filepath.Join(to, "cstrike", "new.txt"), []byte("old"), 0o644)
	_ = os.WriteFile(filepath.Join(to, "cstrike", "player.txt"), []byte("mine"), 0o644)
	if err := applyFiles(from, to, ""); err != nil {
		t.Fatal(err)
	}
	if data, _ := os.ReadFile(filepath.Join(to, "cstrike", "new.txt")); string(data) != "new" {
		t.Fatal("not replaced")
	}
	if data, _ := os.ReadFile(filepath.Join(to, "cstrike", "player.txt")); string(data) != "mine" {
		t.Fatal("player file touched")
	}
	outside := filepath.Join(t.TempDir(), "outside.txt")
	_ = os.WriteFile(outside, []byte("safe"), 0o644)
	_ = os.Remove(filepath.Join(to, "cstrike", "new.txt"))
	if err := os.Symlink(outside, filepath.Join(to, "cstrike", "new.txt")); err != nil {
		t.Skip("links unavailable")
	}
	if err := applyFiles(from, to, ""); err == nil {
		t.Fatal("wrote through a link")
	}
	if data, _ := os.ReadFile(outside); string(data) != "safe" {
		t.Fatal("link target changed")
	}
}
