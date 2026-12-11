package main

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"regexp"
	"strings"
	"time"
)

const (
	forkRepository  = "keenplify/pNextClient"
	assetPrefix     = "https://github.com/" + forkRepository + "/releases/download/"
	maxReleaseBytes = 256 << 20
	userAgent       = "pnextclient-setup"
)

// The same regional download servers the 1.6 Competitive launcher uses.
var mirrorOrigins = []string{
	"https://16competitive.papamo.dev",
	"https://euw.16competitive.papamo.dev",
	"https://na.16competitive.papamo.dev",
	"https://sa.16competitive.papamo.dev",
	"https://16competitive.olaguergeyming.com:2280",
}

var (
	hex64      = regexp.MustCompile(`^[a-f0-9]{64}$`)
	hex40      = regexp.MustCompile(`^[a-f0-9]{40}$`)
	tagPattern = regexp.MustCompile(`^v?\d+\.\d+\.\d+(?:[-.][0-9A-Za-z]+)*$`)
	digestText = regexp.MustCompile(`^sha256:([a-f0-9]{64})$`)
)

type pinnedArchive struct {
	URL    string
	Sha256 string
	Size   int64
}

type forkRelease struct {
	Tag              string
	archive          pinnedArchive
	clientMiniSha256 string
}

func httpsOnly(request *http.Request, via []*http.Request) error {
	if request.URL.Scheme != "https" || len(via) > 5 {
		return errors.New("unexpected redirect")
	}
	return nil
}

func noRedirect(*http.Request, []*http.Request) error { return errors.New("unexpected redirect") }

func get(ctx context.Context, address string, redirects bool) (*http.Response, error) {
	parsed, err := url.Parse(address)
	if err != nil || parsed.Scheme != "https" || parsed.User != nil {
		return nil, errors.New("invalid download address")
	}
	request, err := http.NewRequestWithContext(ctx, http.MethodGet, address, nil)
	if err != nil {
		return nil, err
	}
	request.Header.Set("User-Agent", userAgent)
	client := &http.Client{CheckRedirect: noRedirect}
	if redirects {
		client.CheckRedirect = httpsOnly
	}
	return client.Do(request)
}

func boundedJSON(address string, limit int64, into any) (bool, error) {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	response, err := get(ctx, address, true)
	if err != nil {
		return false, errors.New("could not reach GitHub: " + err.Error())
	}
	defer response.Body.Close()
	if response.StatusCode == http.StatusNotFound {
		return false, nil
	}
	if response.StatusCode != http.StatusOK {
		return false, fmt.Errorf("release lookup failed (HTTP %d)", response.StatusCode)
	}
	data, err := io.ReadAll(io.LimitReader(response.Body, limit+1))
	if err != nil {
		return false, err
	}
	if int64(len(data)) > limit {
		return false, errors.New("oversized release description")
	}
	return true, json.Unmarshal(data, into)
}

type githubAsset struct {
	Name   string `json:"name"`
	URL    string `json:"browser_download_url"`
	Size   int64  `json:"size"`
	Digest string `json:"digest"`
}

// latestRelease validates the fork's newest release the way the launcher does: asset addresses
// must be the fork's own, and the archive must carry a SHA-256 (GitHub computes it on upload).
func latestRelease() (*forkRelease, error) {
	var listing struct {
		Tag        string        `json:"tag_name"`
		Draft      bool          `json:"draft"`
		Prerelease bool          `json:"prerelease"`
		Assets     []githubAsset `json:"assets"`
	}
	found, err := boundedJSON("https://api.github.com/repos/"+forkRepository+"/releases/latest", 1<<20, &listing)
	if err != nil || !found {
		return nil, err
	}
	tag := listing.Tag
	if !tagPattern.MatchString(tag) || listing.Draft || listing.Prerelease {
		return nil, nil
	}
	asset := func(name string) *githubAsset {
		for index := range listing.Assets {
			item := &listing.Assets[index]
			if item.Name == name && item.URL == assetPrefix+url.PathEscape(tag)+"/"+url.PathEscape(name) && item.Size > 0 {
				return item
			}
		}
		return nil
	}
	digest := func(item *githubAsset) string {
		if match := digestText.FindStringSubmatch(item.Digest); match != nil {
			return match[1]
		}
		return ""
	}
	if releaseAssetSuffix != ".zip" {
		archive := asset("NextClient-" + tag + releaseAssetSuffix)
		if archive == nil || digest(archive) == "" || archive.Size > maxReleaseBytes {
			return nil, nil
		}
		return &forkRelease{Tag: tag, archive: pinnedArchive{archive.URL, digest(archive), archive.Size}}, nil
	}
	archive, manifest := asset("NextClient-"+tag+".zip"), asset("NextClient-"+tag+".release.json")
	// A release still being built has no assets yet: nothing to install.
	if archive == nil || manifest == nil || manifest.Size > 4096 {
		return nil, nil
	}
	var value struct {
		SchemaVersion    int    `json:"schemaVersion"`
		Repository       string `json:"repository"`
		Tag              string `json:"tag"`
		ArchiveName      string `json:"archiveName"`
		Commit           string `json:"commit"`
		ArchiveSha256    string `json:"archiveSha256"`
		ClientMiniSha256 string `json:"clientMiniSha256"`
		ArchiveSizeBytes int64  `json:"archiveSizeBytes"`
	}
	found, err = boundedJSON(manifest.URL, 4096, &value)
	if err != nil {
		return nil, err
	}
	if !found || value.SchemaVersion != 1 || value.Repository != forkRepository || value.Tag != tag ||
		value.ArchiveName != "NextClient-"+tag+".zip" || !hex40.MatchString(value.Commit) ||
		!hex64.MatchString(value.ArchiveSha256) || !hex64.MatchString(value.ClientMiniSha256) ||
		value.ArchiveSizeBytes != archive.Size || archive.Size > maxReleaseBytes ||
		(digest(archive) != "" && digest(archive) != value.ArchiveSha256) {
		return nil, errors.New("invalid pNextClient release description")
	}
	return &forkRelease{tag, pinnedArchive{archive.URL, value.ArchiveSha256, archive.Size}, value.ClientMiniSha256}, nil
}

// download streams one archive of a pinned size and SHA-256 into a new file.
func download(address, path string, size int64, sum string, redirects bool) (err error) {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	// A stalled connection is given up on; the caller may try another server.
	idle := time.AfterFunc(30*time.Second, cancel)
	defer idle.Stop()
	response, err := get(ctx, address, redirects)
	if err != nil {
		return errors.New("download failed: " + err.Error())
	}
	defer response.Body.Close()
	if response.StatusCode != http.StatusOK || (response.ContentLength >= 0 && response.ContentLength != size) {
		return fmt.Errorf("download failed (HTTP %d)", response.StatusCode)
	}
	file, err := os.OpenFile(path, os.O_WRONLY|os.O_CREATE|os.O_EXCL, 0o600)
	if err != nil {
		return err
	}
	defer func() {
		if closeErr := file.Close(); err == nil {
			err = closeErr
		}
		if err != nil {
			_ = os.Remove(path)
		}
	}()
	hash := sha256.New()
	buffer := make([]byte, 1<<20)
	var done int64
	lastShown := time.Time{}
	for {
		count, readErr := response.Body.Read(buffer)
		if count > 0 {
			idle.Reset(30 * time.Second)
			done += int64(count)
			if done > size {
				return errors.New("the download is larger than expected")
			}
			if _, err := file.Write(buffer[:count]); err != nil {
				return err
			}
			hash.Write(buffer[:count])
			if time.Since(lastShown) > 500*time.Millisecond || done == size {
				lastShown = time.Now()
				fmt.Printf("\r  %5.1f%%  %d / %d MB ", float64(done)*100/float64(size), done>>20, size>>20)
			}
		}
		if readErr == io.EOF {
			break
		}
		if readErr != nil {
			fmt.Println()
			if ctx.Err() != nil {
				return errors.New("the download stalled")
			}
			return errors.New("download failed: " + readErr.Error())
		}
	}
	fmt.Println()
	if done != size || hex.EncodeToString(hash.Sum(nil)) != sum {
		return errors.New("the download did not pass verification")
	}
	return nil
}

// downloadBase tries each regional server in turn; all of them serve the same pinned file.
func downloadBase(path string) error {
	primary, err := url.Parse(base.URL)
	if err != nil {
		return err
	}
	addresses := []string{base.URL}
	for _, origin := range mirrorOrigins {
		if !strings.HasPrefix(base.URL, origin+"/") {
			addresses = append(addresses, origin+primary.EscapedPath())
		}
	}
	var last error
	for _, address := range addresses {
		host, _ := url.Parse(address)
		fmt.Println("Downloading game files from " + host.Host + "...")
		if last = download(address, path, base.Size, base.Sha256, false); last == nil {
			return nil
		}
		fmt.Fprintln(os.Stderr, "  "+last.Error())
	}
	return last
}
