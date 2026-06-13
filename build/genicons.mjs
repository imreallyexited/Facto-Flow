// Regenerates app icons from build/icon.svg:
//   build/icon.ico (multi-size), build/icon.png, resources/icon.png
// Run with: node build/genicons.mjs
import { readFile, writeFile } from 'fs/promises'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import sharp from 'sharp'
import pngToIco from 'png-to-ico'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const svg = await readFile(join(root, 'build', 'icon.svg'))

const sizes = [16, 24, 32, 48, 64, 128, 256]
const pngs = await Promise.all(
  sizes.map((size) => sharp(svg, { density: 300 }).resize(size, size).png().toBuffer())
)

await writeFile(join(root, 'build', 'icon.ico'), await pngToIco(pngs))
const png256 = pngs[sizes.indexOf(256)]
await writeFile(join(root, 'build', 'icon.png'), png256)
await writeFile(join(root, 'resources', 'icon.png'), png256)
console.log('icons written: build/icon.ico, build/icon.png, resources/icon.png')
