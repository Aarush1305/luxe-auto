#!/usr/bin/env node
// Render every shot in <project>/scenes.js to <project>/shots/<ID>.mp4
// usage: node render_shots.mjs --project videos/<slug> [--only S01,S02] [--seconds 3.5] [--fps 30] [--stills]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : true]); return a; }, []));
const proj = path.resolve(args.project);
const ENGINE = path.dirname(new URL(import.meta.url).pathname);
const FPS = +(args.fps || 30), SECS = +(args.seconds || 3.5);
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const file = u.startsWith('/proj/') ? path.join(proj, u.slice(6)) : path.join(ENGINE, u === '/' ? 'index.html' : u);
  fs.readFile(file, (e, d) => { if (e) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' }); res.end(d); });
}).listen(0);
const port = server.address().port;
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
page.on('console', m => { if (m.type() === 'error') console.error('[page]', m.text()); });
page.on('pageerror', e => console.error('[page]', e.message));
await page.goto(`http://localhost:${port}/?scale=${args.scale || 1}`);
await page.waitForFunction('window.ready === true', null, { timeout: 60000 });
let ids = await page.evaluate('window.shotIds');
if (args.only) { const want = String(args.only).split(','); ids = ids.filter(i => want.includes(i)); }
fs.mkdirSync(path.join(proj, 'shots'), { recursive: true });
for (const id of ids) {
  const t0 = Date.now();
  const own = await page.evaluate(i => window.setupShot(i), id);
  const secs = own || SECS, n = Math.round(secs * FPS);
  if (args.stills) {
    const d = await page.evaluate(([t, s]) => window.renderFrame(t, s), [0.5, secs * 0.5]);
    fs.writeFileSync(path.join(proj, 'shots', `${id}_still.jpg`), Buffer.from(d.split(',')[1], 'base64'));
    console.log(`[shots] ${id} still ${(Date.now() - t0) / 1000}s`); continue;
  }
  const out = path.join(proj, 'shots', `${id}.mp4`);
  const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  for (let f = 0; f < n; f++) {
    const d = await page.evaluate(([t, s]) => window.renderFrame(t, s), [f / (n - 1), f / FPS]);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); await new Promise(r => ff.on('close', r));
  console.log(`[shots] ${id} ${n} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}
await browser.close(); server.close();
