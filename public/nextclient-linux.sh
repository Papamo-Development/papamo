#!/bin/sh
# pNextClient for Linux: installs or updates Counter-Strike 1.6 with pNextClient.
#
#   curl -fsSL https://www.papamo.dev/nextclient-linux.sh | sh
#
# pNextClient runs without the Steam client: a bundled Steam API emulator answers the game's
# Steam checks when Steam is not running (VAC-secured servers still need real Steam).
#
# What it does, in order:
#   1. Installs the 32-bit libraries the game needs with your package manager
#      (asks for sudo only when something is missing).
#   2. Gets the stock steam_legacy Counter-Strike 1.6 files: from the 1.6 Competitive
#      download servers, or from a copy of your own Steam Half-Life folder.
#   3. Lays the newest pNextClient release from GitHub over them, after checking its SHA-256.
#   4. Adds a "pnextclient" command and a menu entry.
#
# It installs into ~/.local/share/pnextclient and never writes into Steam's folders.
# config.cfg is never read, copied, changed or removed. Run it again to update.
#
# Options (environment):
#   PNEXTCLIENT_HOME=/path     install somewhere else
#   PNEXTCLIENT_NO_DEPS=1      do not install system packages
#   PNEXTCLIENT_STEAM_GAME=/path/to/Half-Life   Steam game folder to copy from
set -eu

REPO="keenplify/pNextClient"
BASE_SHA256="e9f37422d36cad163ad2b32952d7a6168412f2682ffcf6935ca7d6440b7488d7"
BASE_SIZE=354553996
BASE_PATH="downloads/goldsrc/$BASE_SHA256/HalfLife-CS16-steam_legacy-linux.tar.zst"
SERVERS="${PNEXTCLIENT_SERVERS:-https://16competitive.papamo.dev https://euw.16competitive.papamo.dev https://na.16competitive.papamo.dev https://sa.16competitive.papamo.dev}"
MARKER=".pnextclient-install"
EMULATOR_MARKER="platform/steam/pnextclient-emulator.marker"
NEEDED_KB=1400000

say() { printf '%s\n' "$*"; }
step() { printf '\n==> %s\n' "$*"; }
die() { printf '\nError: %s\n' "$*" >&2; exit 1; }
have() { command -v "$1" >/dev/null 2>&1; }

main() {
    [ "$(id -u)" -ne 0 ] || die "Run this as your normal user, not as root. It asks for sudo when it needs it."
    [ "$(uname -s)" = Linux ] || die "This installer is for Linux."
    [ "$(uname -m)" = x86_64 ] || die "pNextClient needs an x86-64 machine."
    [ -n "${HOME:-}" ] || die "HOME is not set."

    ROOT="${PNEXTCLIENT_HOME:-${XDG_DATA_HOME:-$HOME/.local/share}/pnextclient}"
    case "$ROOT" in
        /*) ;;
        *) die "PNEXTCLIENT_HOME must be an absolute path." ;;
    esac
    case "$ROOT" in
        */steamapps/*|*/steamapps) die "Do not install inside a Steam library folder." ;;
    esac
    GAME="$ROOT/game"
    BIN="$HOME/.local/bin"

    detect_distro
    early_libc
    install_dependencies
    check_libc
    find_steam

    mkdir -p "$ROOT"
    WORK=$(mktemp -d "$ROOT/.setup-XXXXXX")
    trap 'rm -rf "$WORK"' EXIT INT TERM

    read_release

    if [ -e "$GAME" ]; then
        [ -f "$GAME/$MARKER" ] || die "$GAME exists but was not installed by this script. Move it away or set PNEXTCLIENT_HOME."
        update_game
    else
        install_game
    fi

    write_launcher
    finish
}

# ---------------------------------------------------------------- distribution

detect_distro() {
    DISTRO=unknown
    NAME=Linux
    if [ -r /etc/os-release ]; then
        # shellcheck disable=SC1091
        . /etc/os-release
        NAME="${PRETTY_NAME:-${NAME:-Linux}}"
        for id in ${ID:-} ${ID_LIKE:-}; do
            case "$id" in
                arch|archlinux|manjaro|endeavouros|cachyos) DISTRO=arch; break ;;
                fedora|rhel|centos|nobara|bazzite) DISTRO=fedora; break ;;
                debian|ubuntu|linuxmint|pop) DISTRO=debian; break ;;
                opensuse*|suse|sles) DISTRO=suse; break ;;
            esac
        done
    fi
    step "System: $NAME"
}

# A 32-bit library is found in any of the usual 32-bit library folders.
lib32() {
    for dir in /usr/lib /usr/lib32 /usr/lib/i386-linux-gnu /lib /lib32 /lib/i386-linux-gnu; do
        for file in "$dir"/$1*; do
            [ -e "$file" ] || continue
            # 32-bit ELF: fifth byte is 1
            if [ "$(od -An -tu1 -j4 -N1 "$file" 2>/dev/null | tr -d ' ')" = 1 ]; then return 0; fi
        done
    done
    return 1
}

missing_dependencies() {
    MISSING=""
    for tool in curl tar zstd gzip sha256sum awk find; do
        have "$tool" || MISSING="$MISSING $tool"
    done
    [ -e /lib/ld-linux.so.2 ] || [ -e /usr/lib/ld-linux.so.2 ] || [ -e /usr/lib32/ld-linux.so.2 ] || MISSING="$MISSING glibc-32bit"
    lib32 libstdc++.so.6 || MISSING="$MISSING libstdc++-32bit"
    lib32 libgcc_s.so.1 || MISSING="$MISSING libgcc-32bit"
    lib32 libGL.so.1 || MISSING="$MISSING libGL-32bit"
    [ -z "$MISSING" ]
}

install_dependencies() {
    if missing_dependencies; then
        say "All required system libraries are present."
        return
    fi
    say "Missing:$MISSING"
    if [ -n "${PNEXTCLIENT_NO_DEPS:-}" ]; then
        die "Install the missing packages and run this again (PNEXTCLIENT_NO_DEPS is set)."
    fi
    have sudo || die "sudo is not available. Install the missing packages yourself and run this again."
    step "Installing system packages (sudo may ask for your password)"
    case "$DISTRO" in
        fedora)
            sudo dnf install -y curl tar zstd gzip coreutils gawk findutils \
                glibc.i686 libstdc++.i686 libgcc.i686 mesa-libGL.i686 mesa-dri-drivers.i686 </dev/null
            ;;
        debian)
            if ! dpkg --print-foreign-architectures | grep -qx i386; then
                sudo dpkg --add-architecture i386 </dev/null
            fi
            sudo apt-get update </dev/null
            sudo apt-get install -y curl tar zstd gzip coreutils gawk findutils \
                libc6:i386 libstdc++6:i386 libgcc-s1:i386 libgl1:i386 libgl1-mesa-dri:i386 </dev/null
            ;;
        arch)
            if ! pacman -Sl multilib >/dev/null 2>&1; then
                die "The multilib repository is not enabled. Uncomment the [multilib] section in /etc/pacman.conf, run 'sudo pacman -Syu', then run this again."
            fi
            sudo pacman -S --needed --noconfirm curl tar zstd gzip coreutils gawk findutils \
                lib32-glibc lib32-gcc-libs lib32-mesa </dev/null
            ;;
        suse)
            sudo zypper --non-interactive install curl tar zstd gzip coreutils gawk findutils \
                glibc-32bit libstdc++6-32bit libgcc_s1-32bit Mesa-libGL1-32bit Mesa-dri-32bit </dev/null
            ;;
        *)
            die "This distribution is not recognised. Install these yourself, then run this again with PNEXTCLIENT_NO_DEPS=1: curl, tar, zstd, and the 32-bit versions of glibc, libstdc++, libgcc and the OpenGL (Mesa) libraries."
            ;;
    esac
    missing_dependencies || die "Still missing after installing packages:$MISSING"
}

# Stops before any package is installed when the system glibc is plainly too old.
early_libc() {
    version=$(getconf GNU_LIBC_VERSION 2>/dev/null | sed 's/.* //') || version=""
    case "$version" in
        [0-9]*.[0-9]*) require_libc "$version" ;;
    esac
}

require_libc() {
    major=${1%%.*}
    minor=${1#*.}
    minor=${minor%%.*}
    if [ "$major" -lt 2 ] || { [ "$major" -eq 2 ] && [ "$minor" -lt 43 ]; }; then
        die "pNextClient needs glibc 2.43 or newer; this system has $1. Use a newer release of your distribution (for example Fedora 44 or Ubuntu 26.04)."
    fi
}

# The fork's Linux build is linked against glibc 2.43.
check_libc() {
    version=""
    for loader in /lib/ld-linux.so.2 /usr/lib/ld-linux.so.2 /usr/lib32/ld-linux.so.2; do
        [ -x "$loader" ] || continue
        version=$("$loader" --version 2>/dev/null | sed -n '1s/.*version \([0-9]*\.[0-9]*\).*/\1/p')
        [ -z "$version" ] || break
    done
    [ -n "$version" ] || version=$(getconf GNU_LIBC_VERSION 2>/dev/null | awk '{print $2}')
    [ -n "$version" ] || { say "Could not read the glibc version; continuing."; return; }
    require_libc "$version"
    say "glibc $version"
}

# ----------------------------------------------------------------------- Steam

find_steam() {
    STEAM_DIR=""
    for dir in "$HOME/.local/share/Steam" "$HOME/.steam/steam" "$HOME/.steam/root" \
               "$HOME/snap/steam/common/.local/share/Steam"; do
        if [ -d "$dir/steamapps" ]; then STEAM_DIR=$(cd "$dir" && pwd -P); break; fi
    done
    if [ -z "$STEAM_DIR" ]; then
        say "Steam was not found in your home folder. Install Steam (not the Flatpak) before you play."
        if [ -d "$HOME/.var/app/com.valvesoftware.Steam" ]; then
            say "Flatpak Steam is installed, but the game cannot use its runtime from outside the sandbox."
        fi
    fi
}

has_runtime() {
    [ -n "$STEAM_DIR" ] || return 1
    old="$STEAM_DIR/ubuntu12_32/steam-runtime/run.sh"
    if [ -x "$old" ]; then
        case "$(readlink -f "$old")" in
            *legacy-run-stub.sh) ;;
            *) return 0 ;;
        esac
    fi
    [ -x "$STEAM_DIR/steamapps/common/LegacySteamRuntime/run.sh" ] ||
        [ -x "$STEAM_DIR/steamapps/common/SteamLinuxRuntime/steam-runtime/run.sh" ]
}

# --------------------------------------------------------------------- release

# Reads the newest release: sets TAG, RELEASE_URL and RELEASE_SHA256.
read_release() {
    step "Checking the newest pNextClient release"
    curl -fsSL --retry 3 -H "Accept: application/vnd.github+json" \
        "https://api.github.com/repos/$REPO/releases/latest" -o "$WORK/release.json" ||
        die "Could not reach GitHub to read the newest release. Try again in a few minutes."
    # One field per line, so a compact or a pretty-printed answer reads the same.
    tr ',{}' '\n\n\n' <"$WORK/release.json" >"$WORK/release.fields"
    TAG=$(sed -n 's/^[[:space:]]*"tag_name"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p' "$WORK/release.fields" | head -n 1)
    line=$(awk '
        /"digest"[[:space:]]*:/ { digest = $0 }
        /"browser_download_url"[[:space:]]*:/ && /-linux\.tar\.gz"/ { print digest " " $0; exit }
    ' "$WORK/release.fields")
    RELEASE_SHA256=$(printf '%s' "$line" | sed -n 's/.*"digest"[[:space:]]*:[[:space:]]*"sha256:\([a-f0-9]\{64\}\)".*/\1/p')
    RELEASE_URL=$(printf '%s' "$line" | sed -n 's/.*"browser_download_url"[[:space:]]*:[[:space:]]*"\([^"]*\)".*/\1/p')
    printf '%s' "$TAG" | grep -Eq '^v?[0-9]+\.[0-9]+\.[0-9]+([-.][0-9A-Za-z]+)*$' ||
        die "GitHub returned no usable release."
    [ -n "$RELEASE_SHA256" ] || die "Release $TAG has no Linux build with a checksum yet."
    case "$RELEASE_URL" in
        "https://github.com/$REPO/releases/download/$TAG/"*-linux.tar.gz) ;;
        *) die "Release $TAG points to an unexpected download address." ;;
    esac
    say "Newest release: $TAG"
}

check_sha256() {
    actual=$(sha256sum "$1" | awk '{print $1}')
    [ "$actual" = "$2" ] || die "$3 failed its SHA-256 check. Nothing was installed from it."
}

# Refuses anything but plain files and folders, paths that leave the target, and config.cfg.
# $1 is a "tar -tv" listing (entry types), $2 a "tar -t" listing (names).
check_listing() {
    awk -v what="$3" '
        { type = substr($1, 1, 1) }
        type != "-" && type != "d" { print "Error: " what " contains a link or special file."; bad = 1; exit }
        END { exit bad }
    ' "$1" >&2 || exit 1
    awk -v what="$3" '
        /^\// || /(^|\/)\.\.(\/|$)/ { print "Error: " what " contains an unsafe path: " $0; bad = 1; exit }
        tolower($0) ~ /(^|\/)config\.cfg$/ { print "Error: " what " contains a config.cfg"; bad = 1; exit }
        END { exit bad }
    ' "$2" >&2 || exit 1
}

fetch_release() {
    step "Downloading pNextClient $TAG"
    curl -fL --retry 5 --retry-all-errors --connect-timeout 20 --speed-limit 2048 --speed-time 30 -C - --progress-bar "$RELEASE_URL" -o "$WORK/release.tar.gz" ||
        die "The release download failed."
    check_sha256 "$WORK/release.tar.gz" "$RELEASE_SHA256" "The pNextClient release"
    tar -tvzf "$WORK/release.tar.gz" >"$WORK/release.types"
    tar -tzf "$WORK/release.tar.gz" >"$WORK/release.names"
    check_listing "$WORK/release.types" "$WORK/release.names" "The pNextClient release"
}

apply_release() {
    tar -xzf "$WORK/release.tar.gz" -C "$1" --no-same-owner
}

# The release replaces libsteam_api.so with the NextClient steam_api proxy, which keeps
# forwarding to the original library while Steam runs and switches to the bundled emulator when
# it does not. Rename the stock library first so the proxy can still forward to it. The release
# ships a marker that records the rename; without it a later update would rename the proxy
# itself. Older releases have neither libsteam_api.so nor the marker, and are left alone.
prepare_steam_api_proxy() {
    grep -Eq '(^|/)libsteam_api\.so$' "$WORK/release.names" || return 0
    if [ -f "$1/libsteam_api.so" ] && [ ! -e "$1/libsteam_api_orig.so" ] &&
       [ ! -e "$1/$EMULATOR_MARKER" ]; then
        mv "$1/libsteam_api.so" "$1/libsteam_api_orig.so"
    fi
}

# ------------------------------------------------------------------ game files

free_space() {
    available=$(df -Pk "$ROOT" | awk 'NR == 2 { print $4 }')
    [ "${available:-0}" -ge "$NEEDED_KB" ] || die "Not enough free disk space in $ROOT: about 1.4 GB is needed."
}

# Tries each download server in turn. Returns 1 when none of them has the archive.
download_base() {
    for server in $SERVERS; do
        size=$(curl -fsIL --max-time 20 "$server/$BASE_PATH" 2>/dev/null |
            awk 'tolower($1) == "content-length:" { v = $2 } END { gsub(/\r/, "", v); print v }')
        [ "$size" = "$BASE_SIZE" ] || continue
        say "From $server"
        if curl -fL --retry 5 --retry-all-errors --connect-timeout 20 --speed-limit 2048 --speed-time 30 -C - --progress-bar "$server/$BASE_PATH" -o "$WORK/base.tar.zst"; then
            return 0
        fi
        rm -f "$WORK/base.tar.zst"
    done
    return 1
}

steam_game_folder() {
    if [ -n "${PNEXTCLIENT_STEAM_GAME:-}" ]; then
        say "$PNEXTCLIENT_STEAM_GAME"
        return
    fi
    [ -n "$STEAM_DIR" ] || return 0
    libraries="$STEAM_DIR"
    if [ -r "$STEAM_DIR/steamapps/libraryfolders.vdf" ]; then
        libraries="$libraries
$(sed -n 's/^[[:space:]]*"path"[[:space:]]*"\(.*\)"[[:space:]]*$/\1/p' "$STEAM_DIR/steamapps/libraryfolders.vdf")"
    fi
    printf '%s\n' "$libraries" | while IFS= read -r library; do
        if [ -f "$library/steamapps/common/Half-Life/hw.so" ]; then
            say "$library/steamapps/common/Half-Life"
            break
        fi
    done
}

# Copies Steam's own native game aside. Steam's folder is only read.
copy_from_steam() {
    source=$(steam_game_folder)
    [ -n "$source" ] || die "The game files are not on the download servers yet, and no native Linux Half-Life folder was found in Steam. Install Counter-Strike 1.6 in Steam, choose the beta 'steam_legacy - Pre-25th Anniversary Build' for Half-Life and Counter-Strike, then run this again."
    for file in hw.so hl_linux cstrike/liblist.gam; do
        [ -f "$source/$file" ] || die "$source is not a native Linux Half-Life folder with Counter-Strike."
    done
    manifest="$(dirname "$(dirname "$source")")/appmanifest_70.acf"
    if [ -r "$manifest" ] && ! grep -q '"BetaKey"[[:space:]]*"steam_legacy"' "$manifest"; then
        die "Steam has the wrong build of the game. In Steam, open Properties > Betas for Half-Life and for Counter-Strike, choose 'steam_legacy - Pre-25th Anniversary Build', let both update, then run this again."
    fi
    step "Copying the game from Steam ($source)"
    # Player settings and state, downloaded content and other tools' files stay behind.
    tar -C "$source" -cf - \
        --exclude='config.cfg' --exclude='userconfig.cfg' --exclude='voice_ban.dt' \
        --exclude='steam_autocloud.vdf' --exclude='custom.hpk' --exclude='tempdecal.wad' \
        --exclude='*.log' --exclude='*.dem' --exclude='*.tmp' --exclude='*.dmp' --exclude='*.sav' \
        --exclude='16competitive*' --exclude='papamo*' --exclude='./cstrike_downloads' \
        --exclude='./platform/config' --exclude='save' --exclude='./hl.conf' \
        --exclude='./czero' --exclude='./czero_downloads' --exclude='./htmlcache' \
        . | tar -C "$1" -xf - --no-same-owner
    find "$1" -type l -exec rm -f {} +
    find "$1" ! -type f ! -type d -exec rm -f {} +
}

install_game() {
    free_space
    fetch_release
    stage="$WORK/game"
    mkdir "$stage"
    step "Getting the Counter-Strike 1.6 game files (about 340 MB)"
    if download_base; then
        check_sha256 "$WORK/base.tar.zst" "$BASE_SHA256" "The game archive"
        zstd -dc "$WORK/base.tar.zst" | tar -tvf - >"$WORK/base.types"
        zstd -dc "$WORK/base.tar.zst" | tar -tf - >"$WORK/base.names"
        check_listing "$WORK/base.types" "$WORK/base.names" "The game archive"
        step "Unpacking"
        zstd -dc "$WORK/base.tar.zst" | tar -xf - -C "$stage" --no-same-owner
        rm -f "$WORK/base.tar.zst"
        SOURCE=archive
    else
        say "The download servers do not have the Linux game files yet; using your Steam copy instead."
        copy_from_steam "$stage"
        SOURCE=steam
    fi
    if [ -n "$(find "$stage" -iname config.cfg -print -quit)" ]; then
        die "The game files contain a config.cfg, which this installer never handles. Nothing was installed."
    fi
    step "Adding pNextClient $TAG"
    prepare_steam_api_proxy "$stage"
    apply_release "$stage"
    verify_game "$stage"
    printf 'tag=%s\nsha256=%s\nsource=%s\n' "$TAG" "$RELEASE_SHA256" "$SOURCE" >"$stage/$MARKER"
    mv "$stage" "$GAME"
    DONE="Installed pNextClient $TAG"
}

update_game() {
    installed=$(sed -n 's/^sha256=//p' "$GAME/$MARKER")
    if [ "$installed" = "$RELEASE_SHA256" ]; then
        DONE="pNextClient $TAG is already installed and up to date"
        return
    fi
    if pgrep -x cstrike.exe >/dev/null 2>&1; then
        die "The game is running. Close it, then run this again to update to $TAG."
    fi
    fetch_release
    step "Updating to pNextClient $TAG"
    # Only the files the release ships are replaced; everything else stays as it is.
    prepare_steam_api_proxy "$GAME"
    apply_release "$GAME"
    verify_game "$GAME"
    source_kind=$(sed -n 's/^source=//p' "$GAME/$MARKER")
    printf 'tag=%s\nsha256=%s\nsource=%s\n' "$TAG" "$RELEASE_SHA256" "${source_kind:-unknown}" >"$GAME/$MARKER.new"
    mv "$GAME/$MARKER.new" "$GAME/$MARKER"
    DONE="Updated to pNextClient $TAG"
}

verify_game() {
    for file in cstrike.exe hw.so hl_linux nitro_api2.dll cstrike/liblist.gam cstrike/cl_dlls/client_mini.dll; do
        [ -s "$1/$file" ] || die "The installation is incomplete: $file is missing."
    done
    if [ -e "$1/$EMULATOR_MARKER" ] && [ ! -s "$1/libsteam_api.so" ]; then
        die "The installation is incomplete: libsteam_api.so is missing."
    fi
    chmod +x "$1/cstrike.exe" "$1/hl_linux"
    [ ! -f "$1/nextclient.sh" ] || chmod +x "$1/nextclient.sh"
}

# -------------------------------------------------------------------- launcher

write_launcher() {
    mkdir -p "$BIN" "$HOME/.local/share/applications"
    cat >"$ROOT/pnextclient" <<'LAUNCHER'
#!/bin/sh
# Starts pNextClient through the Steam runtime. Steam does not have to be running: without it the
# bundled emulator in libsteam_api_gbe.so answers the Steam checks, so the game starts anyway.
# Arguments go to the game, for example: pnextclient -windowed
#   pnextclient --update    install the newest release
GAME="$(cd "$(dirname "$(readlink -f "$0")")" && pwd)/game"

if [ "${1:-}" = "--update" ]; then
    curl -fsSL https://www.papamo.dev/nextclient-linux.sh | PNEXTCLIENT_HOME="$(dirname "$GAME")" sh
    exit $?
fi

# Newer Steam clients ship ubuntu12_32/steam-runtime/run.sh as legacy-run-stub.sh, which runs
# on the host without the runtime's libraries. The runtime itself is then a Steam tool.
RUN=""
for steam_home in "$HOME" "$HOME/snap/steam/common"; do
    for steam_dir in "$steam_home/.local/share/Steam" "$steam_home/.steam/steam"; do
        for candidate in "$steam_dir/ubuntu12_32/steam-runtime/run.sh" \
                         "$steam_dir/steamapps/common/LegacySteamRuntime/run.sh" \
                         "$steam_dir/steamapps/common/SteamLinuxRuntime/steam-runtime/run.sh"; do
            [ -x "$candidate" ] || continue
            case "$(readlink -f "$candidate")" in
                *legacy-run-stub.sh) continue ;;
            esac
            RUN="$candidate"
            STEAM_HOME="$steam_home"
            break 3
        done
    done
done

if [ -z "$RUN" ]; then
    echo 'pnextclient: the Steam runtime was not found.' >&2
    echo 'Install Steam, then install "Steam Linux Runtime 1.0 (scout)" from the Tools section of your Steam library.' >&2
    exit 1
fi

# With Steam running the game keeps the real identity, avatars and VAC tickets; without it the
# steam_api proxy falls back to the bundled emulator (VAC-secured servers reject emulated play).
if ! pgrep -x steam >/dev/null 2>&1 && ! pgrep -f steamwebhelper >/dev/null 2>&1; then
    echo 'pnextclient: Steam is not running; the bundled emulator is used.' >&2
fi

# Snap's Steam lives in its own HOME; steamclient.so looks for the running Steam there.
export HOME="$STEAM_HOME"
# With SteamAppId set the engine skips steam_appid.txt and servers reject the ticket.
unset SteamAppId
unset LOCPATH

cd "$GAME" || exit 1
exec "$RUN" sh -c 'export LD_LIBRARY_PATH="$PWD${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}"; exec ./cstrike.exe "$@"' \
    pnextclient -game cstrike "$@"
LAUNCHER
    chmod +x "$ROOT/pnextclient"
    ln -sf "$ROOT/pnextclient" "$BIN/pnextclient"

    icon="$GAME/cstrike/game.ico"
    [ -f "$icon" ] || icon=applications-games
    cat >"$HOME/.local/share/applications/pnextclient.desktop" <<DESKTOP
[Desktop Entry]
Type=Application
Name=Counter-Strike 1.6 (pNextClient)
Comment=Counter-Strike 1.6 with pNextClient
Exec="$ROOT/pnextclient"
Icon=$icon
Categories=Game;ActionGame;
Terminal=false
DESKTOP
}

finish() {
    step "$DONE"
    say "Installed in: $GAME"
    say ""
    say "Start it from your applications menu (Counter-Strike 1.6 (pNextClient)) or run:"
    say "    $BIN/pnextclient"
    say "Update later with:  pnextclient --update"
    case ":$PATH:" in
        *":$BIN:"*) ;;
        *) say "($BIN is not on your PATH, so use the full path above.)" ;;
    esac
    say ""
    say "Steam does not have to be running: without it the bundled emulator starts the game."
    say "With Steam running you keep your real identity, avatars and access to VAC-secured servers."
    if ! has_runtime; then
        say ""
        say "One more step: in Steam, open Library, switch the filter to Tools, and install"
        say "\"Steam Linux Runtime 1.0 (scout)\". The game does not start without it."
    fi
    say ""
    say "pNextClient is a modified client. Use it at your own risk on VAC-secured servers."
}

main "$@"
