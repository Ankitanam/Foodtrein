// Preview the same public files that Actions packages. No API or rewrite rules.
const fs = require('node:fs')
const path = require('node:path')
const http = require('node:http')

const root = path.resolve(__dirname, '..')
const prefix = '/Foodtrein/'
const files = [
  '.nojekyll', 'index.html', 'style.css', 'nutrition.js', 'planner.js', 'market.js', 'app.js', 'prices.json',
  ...[
    'mark.svg', 'dm-sans.woff2', 'newsreader.woff2', 'DM-Sans-LICENSE.txt', 'Newsreader-LICENSE.txt',
    'breakfast.jpg', 'curry.jpg', 'eggs.jpg', 'fruit.jpg', 'oats.jpg', 'palak.jpg', 'paneer.jpg', 'veg.jpg'
  ].map(name => 'assets/' + name)
]
const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json',
  '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.txt': 'text/plain'
}

function build() {
  const out = path.join(root, '_site')
  // Permit repeat builds, but never upload leftovers or follow links in the output.
  for (const dir of [out, path.join(out, 'assets')]) {
    fs.mkdirSync(dir, { recursive: true })
    if (!fs.lstatSync(dir).isDirectory()) throw Error('Invalid output directory: ' + dir)
    for (const entry of fs.readdirSync(dir)) {
      if (dir === out && entry === 'assets') continue
      const target = path.join(dir, entry)
      const file = dir === out ? entry : 'assets/' + entry
      const stat = fs.lstatSync(target)
      if (!files.includes(file) || !stat.isFile() || stat.nlink !== 1) {
        throw Error('Unexpected output file. Review before building: ' + target)
      }
    }
  }
  for (const file of files) {
    const src = path.join(root, file)
    if (!fs.lstatSync(src).isFile() || fs.realpathSync(src) !== src) {
      throw Error('Expected a regular, correctly named file: ' + file)
    }
    fs.copyFileSync(src, path.join(out, file))
  }
  console.log('Prepared ' + files.length + ' public files in _site/')
}

function preview(directory = root) {
  return http.createServer((req, res) => {
    const url = req.url.split('?')[0]
    if (url === '/' || url === prefix.slice(0, -1)) {
      return res.writeHead(302, { Location: prefix }).end()
    }
    const file = url.slice(prefix.length) || 'index.html'
    if (!url.startsWith(prefix) || !files.includes(file) || !['GET', 'HEAD'].includes(req.method)) {
      return res.writeHead(404).end()
    }
    fs.readFile(path.join(directory, file), (err, body) => {
      if (err) return res.writeHead(404).end()
      res.writeHead(200, {
        'Content-Type': types[path.extname(file)] || 'text/plain',
        'Cache-Control': 'no-cache'
      }).end(body)
    })
  })
}

if (require.main === module) {
  if (process.argv[2] === '--build') build()
  else preview().listen(8087, '127.0.0.1', () => console.log('http://127.0.0.1:8087' + prefix))
}
module.exports = { files, preview }
