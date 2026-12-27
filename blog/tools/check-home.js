// Run after the bilingual build. No network or browser required.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const sharp = require('sharp')

const output = path.resolve(process.argv[2] || path.join(__dirname, '../public'))
const read = file => fs.readFileSync(path.join(output, file), 'utf8')
const effects = /<script [^>]*src="[^"]*\/(?:mouse-|particles[.-]|smart-background)/

async function check() {
  const assets = new Set()
  for (const root of ['', 'en/']) {
    const home = read(root + 'index.html')
    const pictures = home.match(/<picture [^>]*class="home-art"[^>]*>.*?<\/picture>/gs) || []
    assert.equal(pictures.length, 1, 'The header and article list share a single picture')
    const [picture] = pictures
    assert.match(picture, /<img [^>]*loading="eager"[^>]*fetchpriority="high"/)
    assert.doesNotMatch(picture, /data-lazy-src/)
    assert.match(picture, /<source [^>]*media="\(max-aspect-ratio:/)
    assert.match(picture, /<img [^>]*src="[^"]+\.webp"/)
    assert.doesNotMatch(home, /smart-background\.js|href="\/en\/en\/"/)
    assert.match(home, /href="\/en\/"/)
    assert.match(home, /mouse-effects-controller\.js/)
    assert.match(read(root + 'archives/index.html'), /smart-background\.js/)
    for (const dir of ['gallery', 'random-gallery']) {
      assert.doesNotMatch(read(root + dir + '/index.html'), effects)
    }

    const urls = picture.match(/\/img\/home\/[\w-]+\.(?:avif|webp)/g) || []
    assert.ok(urls.length >= 3 && urls.every(url => !picture.includes('/en' + url)))
    if (root) assert.deepEqual(new Set(urls), assets, 'Both languages must reuse the same images')
    for (const url of urls) assets.add(url)
  }

  for (const url of assets) {
    const file = path.join(output, url)
    const { width, height } = await sharp(file).metadata()
    const declared = url.match(/-(\d+)\.avif$/)
    if (declared) assert.equal(width, Number(declared[1]))
    if (url.endsWith('-portrait.avif')) assert.ok(height > width)
  }
  console.log('Verified bilingual home artwork, shared assets, navigation and page-specific scripts.')
}

check().catch(error => { console.error(error); process.exitCode = 1 })
