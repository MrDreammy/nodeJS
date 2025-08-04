const http = require('http');
const fs = require('fs');
const fsp = fs.promises;
const path = require('path');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const LOG_FILE = path.join(__dirname, 'log.data');

const standart_headers = { 'Content-Type': 'text/plain; charset=utf-8' }

function logRequest(req) {
    const line = `${new Date().toISOString()} | ${req.method} | ${req.url}\n`;
    fs.appendFile(LOG_FILE, line, (err) => {
        if (err) console.error('Log write error:', err);
    });
}

function send(res, status, body, headers = {}) {
    const payload = Buffer.from(String(body ?? ''), 'utf8');
    res.writeHead(status, { 'Content-Length': payload.length, ...headers });
    res.end(payload);
}

const server = http.createServer(async (req, res) => {
    logRequest(req);

    const { method, url } = req;

    try {
        if (method === 'GET' && url === '/') {
            return send(res, 200, 'Home Page', standart_headers);
        }

        if (method === 'GET' && url === '/about') {
            return send(res, 200, 'About Page', standart_headers);
        }

        if (method === 'POST' && url === '/echo') {
            // Тіло запиту не потрібне — повертаємо Date.now() як текст
            return send(res, 200, String(Date.now()), standart_headers);
        }

        if (method === 'GET' && url === '/htmlfile') {
            const filePath = path.join(PUBLIC_DIR, 'file.html');
            try {
                const data = await fsp.readFile(filePath);
                return send(res, 200, data, standart_headers);
            } catch (e) {
                if (e.code === 'ENOENT') {
                    return send(res, 404, 'file.html not found', standart_headers);
                }
                return send(res, 500, 'Internal Server Error', standart_headers);
            }
        }

        if (method === 'GET' && url === '/image') {
            const filePath = path.join(PUBLIC_DIR, 'image.png');
            try {
                const data = await fsp.readFile(filePath);
                return send(res, 200, data, { 'Content-Type': 'image/png' });
            } catch (e) {
                if (e.code === 'ENOENT') {
                    return send(res, 404, 'image.png not found', standart_headers);
                }
                return send(res, 500, 'Internal Server Error', standart_headers);
            }
        }
        return send(res, 404, '404 Not Found', standart_headers);
    } catch (err) {
        console.error('Unhandled error:', err);
        return send(res, 500, 'Internal Server Error', standart_headers);
    }
});

server.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});