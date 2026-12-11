#!/bin/bash
# Build the pNextClient installers into public/downloads/nextclient.
#
#   tools/nextclient-installer/build.sh
#
# Needs go, rpmbuild, ar, tar and xz. The .deb is assembled by hand so no Debian tools are needed.
set -euo pipefail
version=1.0.0
here=$(cd "$(dirname "$0")" && pwd)
out=$here/../../public/downloads/nextclient
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$out" "$work/payload"
cd "$here"

go test ./...
flags=(-trimpath -ldflags "-s -w -buildid=")
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build "${flags[@]}" -o "$work/payload/pnextclient" .
CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build "${flags[@]}" -o "$out/pNextClient-Setup.exe" .
cp packaging/pnextclient.desktop packaging/README "$work/payload/"
cp "$(go list -m -f '{{.Dir}}' github.com/klauspost/compress)/LICENSE" "$work/payload/LICENSE.klauspost-compress"

rpmbuild -bb packaging/pnextclient.spec --quiet \
  --define "_topdir $work/rpm" --define "payload $work/payload" --define "pkg_version $version" \
  --define "_rpmdir $work/rpm-out" --define "_rpmfilename pnextclient-%{VERSION}-%{RELEASE}.%{ARCH}.rpm"
cp "$work/rpm-out/pnextclient-$version-1.x86_64.rpm" "$out/"

# Debian package: debian-binary, control.tar.xz, data.tar.xz in an ar archive.
deb=$work/deb
install -Dm0755 "$work/payload/pnextclient" "$deb/data/usr/bin/pnextclient"
install -Dm0644 "$work/payload/pnextclient.desktop" "$deb/data/usr/share/applications/pnextclient.desktop"
install -Dm0644 "$work/payload/README" "$deb/data/usr/share/doc/pnextclient/README"
{
  cat packaging/copyright
  cat "$work/payload/LICENSE.klauspost-compress"
} > "$deb/copyright"
install -Dm0644 "$deb/copyright" "$deb/data/usr/share/doc/pnextclient/copyright"
mkdir -p "$deb/control"
sed -e "s/@VERSION@/$version/" -e "s/@SIZE@/$(du -sk "$deb/data" | cut -f1)/" packaging/control > "$deb/control/control"
(cd "$deb/data" && find usr -type f -exec md5sum {} + | sort -k2) > "$deb/control/md5sums"
pack() { tar --create --xz --owner=0 --group=0 --numeric-owner --mtime=@0 --sort=name --directory "$1" --file "$2" .; }
pack "$deb/control" "$deb/control.tar.xz"
pack "$deb/data" "$deb/data.tar.xz"
printf '2.0\n' > "$deb/debian-binary"
rm -f "$out/pnextclient_${version}_amd64.deb"
(cd "$deb" && ar rcD "$out/pnextclient_${version}_amd64.deb" debian-binary control.tar.xz data.tar.xz)

(cd "$out" && sha256sum pNextClient-Setup.exe "pnextclient_${version}_amd64.deb" "pnextclient-$version-1.x86_64.rpm" > SHA256SUMS && cat SHA256SUMS)
