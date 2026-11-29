import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, resolve, sep } from 'node:path'

const fontRoot = resolve(process.cwd(), 'font')
const port = Number(process.env.PORT || 3000)
const host = process.env.HOST || '0.0.0.0'

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
}

const server = createServer((req, res) => {
    const reqPath = (req.url || '/').split('?')[0]

    if (reqPath === '/') {
        res.writeHead(302, { Location: '/proofing/' })
        res.end()
        return
    }

    const relativePath = reqPath.endsWith('/') ? `${reqPath}index.html` : reqPath
    const targetPath = resolve(fontRoot, `.${relativePath}`)

    if (targetPath !== fontRoot && !targetPath.startsWith(`${fontRoot}${sep}`)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('Forbidden')
        return
    }

    if (!existsSync(targetPath) || !statSync(targetPath).isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
        res.end('Not found')
        return
    }

    const ext = extname(targetPath).toLowerCase()
    res.writeHead(200, {
        'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
        'Cache-Control': 'no-store',
    })
    createReadStream(targetPath).pipe(res)
})

server.listen(port, host, () => {
    console.log(`[serve] Proofing board disponible sur http://localhost:${port}/proofing/`)
})
