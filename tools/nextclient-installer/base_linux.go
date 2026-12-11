package main

// The stock steam_legacy native Linux game files (Steam builds 5433873 and 5424799), packed by
// package-linux-base.mjs. Update all four values together when the archive is rebuilt.
var base = struct {
	URL, Sha256    string
	Size, Unpacked int64
}{
	"https://16competitive.papamo.dev/downloads/goldsrc/e9f37422d36cad163ad2b32952d7a6168412f2682ffcf6935ca7d6440b7488d7/HalfLife-CS16-steam_legacy-linux.tar.zst",
	"e9f37422d36cad163ad2b32952d7a6168412f2682ffcf6935ca7d6440b7488d7",
	354553996,
	851076139,
}
