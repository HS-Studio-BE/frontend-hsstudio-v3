// Takes the landing page's blog picture: a screenshot of the development-only
// /blog-cover page (src/pages/blog-cover.jsx), saved as
// src/assets/landing/blog-cover.jpg.
//
//   1. `pnpm dev` (the page is only routed in development)
//   2. `pnpm blog-cover`
//
// The page's SEED fixes the pile and this script fixes the window size and
// waiting time, so it makes the same picture every time. Needs Google Chrome;
// set CHROME to its path if it isn't in the usual place, and DEV_URL if the
// dev server isn't on http://localhost:5180.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

// The window the pile is laid out for: tall, like the blog tile.
const WIDTH = 620;
const HEIGHT = 1000;
const PIXEL_RATIO = 2;
// The saved picture: plenty for the tile on a sharp screen.
const OUT_WIDTH = 1000;
const OUT = path.resolve(import.meta.dirname, '../src/assets/landing/blog-cover.jpg');

const DEV_URL = process.env.DEV_URL ?? 'http://localhost:5180';
const CHROME = process.env.CHROME ?? {
  win32: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  darwin: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
}[process.platform] ?? 'google-chrome';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-cover-'));
const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank']);

try {
  // Chrome picks a free port and writes it into the profile.
  let targets;
  for (let i = 0; i < 40 && !targets; i++) {
    try {
      const port = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').split('\n')[0];
      targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    } catch {
      await sleep(250);
    }
  }
  if (!targets) throw new Error(`Chrome didn't start (${CHROME}); set CHROME to its path.`);

  const socket = new WebSocket(targets.find((t) => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve) => socket.addEventListener('open', resolve));
  let id = 0;
  const pending = new Map();
  socket.addEventListener('message', (e) => {
    const message = JSON.parse(e.data);
    if (message.error) console.error(message.error.message);
    pending.get(message.id)?.(message.result);
    pending.delete(message.id);
  });
  // A call that gets no answer (e.g. lost in a page load) gives up after
  // `wait` ms.
  const send = (method, params = {}, wait = 5000) => new Promise((resolve) => {
    id++;
    const callId = id;
    pending.set(callId, resolve);
    socket.send(JSON.stringify({ id: callId, method, params }));
    setTimeout(() => {
      pending.delete(callId);
      resolve(undefined);
    }, wait);
  });
  const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true }))?.result?.value;

  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: PIXEL_RATIO, mobile: false });
  await send('Page.navigate', { url: `${DEV_URL}/blog-cover` });
  await sleep(1000);

  // Wait until every print is showing.
  const started = Date.now();
  for (;;) {
    const state = await evaluate(`(() => {
      const all = document.querySelectorAll('.isolate > div > div');
      const shown = document.querySelectorAll('[data-shown]');
      return all.length ? shown.length + '/' + all.length : '';
    })()`);
    const [shown, all] = (state ?? '').split('/').map(Number);
    if (all && shown === all) break;
    if (Date.now() - started > 30000) throw new Error(`Timed out (${state || 'no pile'}); is \`pnpm dev\` running at ${DEV_URL}?`);
    await sleep(250);
  }
  await sleep(1200);

  // JPEG: a PNG this size never comes back from headless Chrome.
  const { data } = (await send('Page.captureScreenshot', { format: 'jpeg', quality: 95 }, 60000)) ?? {};
  if (!data) throw new Error('Chrome took no screenshot.');
  const jpeg = await sharp(Buffer.from(data, 'base64'))
    .resize({ width: OUT_WIDTH })
    .jpeg({ quality: 80, progressive: true, mozjpeg: true })
    .toBuffer();
  fs.writeFileSync(OUT, jpeg);
  console.log(`Saved ${path.relative(process.cwd(), OUT)} (${Math.round(jpeg.length / 1024)} KB).`);
  socket.close();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  chrome.kill();
  // Chrome may hold its profile a moment longer; leaving it behind is harmless.
  setTimeout(() => {
    fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
    process.exit();
  }, 500);
}
