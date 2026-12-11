// Build the native Linux base game archive for the pNextClient installer from a Steam folder.
//
//   node package-linux-base.mjs "<Steam>/steamapps/common/Half-Life" <output.tar.zst>
//
// Take the folder from Steam's steam_legacy branch with Counter-Strike installed. The folder is
// only read. Game files alone are packed: the exclusions are the ones the launcher applies when
// it copies a Steam folder (src/main/game/nextclient-linux.ts), so player settings and state,
// downloaded content, links and anything named config.cfg stay behind. config.cfg is skipped by
// name and never opened. Two more things stay behind here: hl.conf, which the game writes with
// the player's video mode, and Condition Zero, another game Steam keeps in the same folder.
// Prints the values for base_linux.go.
import { spawn } from 'node:child_process'
import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { readdir, rename, stat } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { pipeline } from 'node:stream/promises'

const skippedNames =
  /^(?:config\.cfg|userconfig\.cfg|hl\.conf|voice_ban\.dt|steam_autocloud\.vdf|custom\.hpk|tempdecal\.wad|.*\.(?:log|dem|tmp|dmp|sav))$/i
const skippedPaths =
  /(?:^|\/)(?:16competitive|papamo)[^/]*(?:\/|$)|^cstrike_downloads\/|^(?:czero|czeror)\/|^htmlcache\/|^platform\/config\/|\/save\//i

const [gameArgument, outputArgument] = process.argv.slice(2)
if (!gameArgument || !outputArgument?.endsWith('.tar.zst'))
  throw new Error('Usage: package-linux-base.mjs <Half-Life folder> <output.tar.zst>')
const game = resolve(gameArgument)
const output = resolve(outputArgument)
for (const path of ['hw.so', 'hl_linux', 'cstrike/liblist.gam'])
  if (!(await stat(join(game, path)).catch(() => null))?.isFile())
    throw new Error('This is not a native Linux Half-Life folder with Counter-Strike.')

const files = []
let unpackedBytes = 0
async function list(sub) {
  const entries = await readdir(join(game, sub), { withFileTypes: true })
  entries.sort((a, b) => (a.name < b.name ? -1 : 1))
  for (const entry of entries) {
    const path = sub ? `${sub}/${entry.name}` : entry.name
    if (skippedNames.test(entry.name) || skippedPaths.test(path + (entry.isDirectory() ? '/' : '')))
      continue
    if (entry.isDirectory()) await list(path)
    else if (entry.isFile()) {
      files.push(path)
      unpackedBytes += (await stat(join(game, path))).size
    }
    // Links and special files are left out, as the launcher's copy leaves them out.
  }
}
await list('')

// Plain ustar, fixed owner and time, names in order: the same folder always packs the same way.
const tar = spawn(
  'tar',
  ['--create', '--format=ustar', '--owner=0', '--group=0', '--numeric-owner', '--mtime=@0',
    '--no-recursion', '--null', '--directory', game, '--files-from=-'],
  { stdio: ['pipe', 'pipe', 'inherit'] }
)
// 64 MB window, as in the Windows base archive.
const zstd = spawn('zstd', ['-19', '--long=26', '-T0', '-q', '-c'], { stdio: ['pipe', 'pipe', 'inherit'] })
const exited = (child, name) =>
  new Promise((done, failed) =>
    child.on('close', (code) => (code === 0 ? done() : failed(new Error(`${name} failed (${code})`))))
  )
tar.stdin.end(files.join('\0') + '\0')
await Promise.all([
  pipeline(tar.stdout, zstd.stdin),
  pipeline(zstd.stdout, createWriteStream(output + '.tmp')),
  exited(tar, 'tar'),
  exited(zstd, 'zstd')
])
await rename(output + '.tmp', output)
const hash = createHash('sha256')
for await (const chunk of createReadStream(output)) hash.update(chunk)
console.log(
  JSON.stringify(
    { sha256: hash.digest('hex'), sizeBytes: (await stat(output)).size, unpackedBytes, files: files.length },
    null,
    2
  )
)
