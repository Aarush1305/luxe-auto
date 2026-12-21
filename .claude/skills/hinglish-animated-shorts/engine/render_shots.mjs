#!/usr/bin/env node
// Render every shot in <project>/scenes.js to <project>/shots/<ID>.mp4
// usage: node render_shots.mjs --project videos/<slug> [--only S01,S02] [--seconds 3.5 | --fit] [--fps 30] [--stills] [--scale 0.75]
// --fit sizes each clip to its shot length from words.json (run align first).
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
const types = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.ttf': 'font/ttf' };
const server = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const file = u.startsWith('/proj/') ? path.join(proj, u.slice(6)) : u.startsWith('/assets/') ? path.join(ENGINE, '..', u) : path.join(ENGINE, u === '/' ? 'index.html' : u);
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
// --fit: make each clip exactly as long as its shot in words.json (+ transition pad)
const fit = {};
if (args.fit && fs.existsSync(path.join(proj, 'words.json'))) {
  const w = JSON.parse(fs.readFileSync(path.join(proj, 'words.json'))).words, st = {}, order = [];
  for (const x of w) { if (!(x.shot in st)) { st[x.shot] = x.start; order.push(x.shot); } }
  const end = JSON.parse(fs.readFileSync(path.join(proj, 'words.json'))).duration || w[w.length - 1].end + 0.5;
  order.forEach((id, i) => { fit[id] = Math.max(0.9, (i + 1 < order.length ? st[order[i + 1]] : end) - st[id] + 0.4); });
}
for (const id of ids) {
  const t0 = Date.now();
  const own = await page.evaluate(i => window.setupShot(i), id);
  const secs = own || fit[id] || SECS, n = Math.round(secs * FPS);
  await page.evaluate(s => { window.E.shotSecs = s; }, secs);
  if (args.stills) {
    const at = String(args.at || '0.5').split(',').map(Number);
    for (const [k, tt] of at.entries()) { const d = await page.evaluate(([t, s]) => window.renderFrame(t, s), [tt, secs * tt]);
      fs.writeFileSync(path.join(proj, 'shots', at.length > 1 ? `${id}_still${k}.jpg` : `${id}_still.jpg`), Buffer.from(d.split(',')[1], 'base64')); }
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
