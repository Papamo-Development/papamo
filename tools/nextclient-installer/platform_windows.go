package main

import (
	"bufio"
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
)

// The stock steam_legacy Windows game files, the archive the 1.6 Competitive launcher installs
// (resources/nextclient/distribution.json in the launcher repository).
var base = struct {
	URL, Sha256    string
	Size, Unpacked int64
}{
	"https://16competitive.papamo.dev/downloads/goldsrc/4d2d9fd798676fb40dfbaeb6ce056ff40c651bdd12f10a27f1c56a907d1786d1/HalfLife-CS16-steam_legacy.tar.zst",
	"4d2d9fd798676fb40dfbaeb6ce056ff40c651bdd12f10a27f1c56a907d1786d1",
	341131207,
	793224462,
}

const releaseAssetSuffix = ".zip"

var requiredFiles = []string{"cstrike.exe", "hw.dll", "nitro_api2.dll", "cstrike/liblist.gam", "cstrike/cl_dlls/client_mini.dll"}

func defaultRoot() string {
	if local := os.Getenv("LOCALAPPDATA"); local != "" {
		return filepath.Join(local, "pNextClient")
	}
	home, _ := os.UserHomeDir()
	return filepath.Join(home, "pNextClient")
}

func extractRelease(archive, root string) error { return extractZip(archive, root) }

// Paths reach PowerShell through the environment, never through the command text.
const shortcutScript = `$ErrorActionPreference='Stop'
$shell = New-Object -ComObject WScript.Shell
foreach ($folder in 'Desktop','Programs') {
  $link = $shell.CreateShortcut((Join-Path ([Environment]::GetFolderPath($folder)) 'pNextClient.lnk'))
  $link.TargetPath = $env:PNEXTCLIENT_TARGET
  $link.WorkingDirectory = $env:PNEXTCLIENT_FOLDER
  $link.Description = 'Counter-Strike 1.6 with pNextClient'
  $link.Save()
}`

func integrate(game string) error {
	command := exec.Command("powershell.exe", "-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", shortcutScript)
	command.Env = append(os.Environ(), "PNEXTCLIENT_TARGET="+filepath.Join(game, "cstrike.exe"), "PNEXTCLIENT_FOLDER="+game)
	return command.Run()
}

func launch(game string, arguments []string) error {
	fmt.Println("\npNextClient is ready. Steam must be running, signed in to an account that owns Counter-Strike.")
	fmt.Println("Start it any time from the pNextClient shortcut on the desktop or in the Start menu.")
	if !askYes("Start the game now?") {
		return nil
	}
	command := exec.Command(filepath.Join(game, "cstrike.exe"), arguments...)
	command.Dir = game
	return command.Start()
}

// The window belongs to this program when it was opened by a double click: keep it readable.
func finish(err error) {
	if err == nil {
		return
	}
	fmt.Print("Press Enter to close.")
	_, _ = bufio.NewReader(os.Stdin).ReadString('\n')
}
