Name:           pnextclient
Version:        %{pkg_version}
Release:        1
Summary:        Counter-Strike 1.6 with pNextClient
License:        LicenseRef-Proprietary AND BSD-3-Clause
URL:            https://www.papamo.dev/nextclient
ExclusiveArch:  x86_64

# The game is a 32-bit program built against these (see the pNextClient README).
Requires:       glibc(x86-32) >= 2.43
Requires:       libstdc++(x86-32) >= 13.2
Requires:       libgcc(x86-32)
Requires:       bash
Recommends:     mesa-dri-drivers(x86-32)
Recommends:     libglvnd-glx(x86-32)
Recommends:     SDL2(x86-32)
Suggests:       steam

%global debug_package %{nil}
%global _build_id_links none
%global __strip /bin/true

%description
Installs the pnextclient command. On first run it downloads the stock
Counter-Strike 1.6 game files and the latest pNextClient release, a client
based on NextClient, verifies both against their SHA-256 and unpacks them into
the user's home folder. Later runs update pNextClient and start the game.

Steam must be installed and running, signed in to an account that owns
Counter-Strike, with the "Steam Linux Runtime 1.0 (scout)" tool installed.
No claim of compatibility with VAC or any other anti-cheat is made.

%install
install -Dm0755 %{payload}/pnextclient %{buildroot}%{_bindir}/pnextclient
install -Dm0644 %{payload}/pnextclient.desktop %{buildroot}%{_datadir}/applications/pnextclient.desktop
install -Dm0644 %{payload}/README %{buildroot}%{_docdir}/pnextclient/README
install -Dm0644 %{payload}/LICENSE.klauspost-compress %{buildroot}%{_datadir}/licenses/pnextclient/LICENSE.klauspost-compress

%files
%{_bindir}/pnextclient
%{_datadir}/applications/pnextclient.desktop
%doc %{_docdir}/pnextclient
%license %{_datadir}/licenses/pnextclient

%changelog
* Fri Dec 11 2026 Papamo Software <info@papamo.dev> - 1.0.0-1
- First package
