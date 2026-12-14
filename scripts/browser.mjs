import {fileURLToPath, pathToFileURL} from 'node:url';
import {mkdtemp, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';

const profile = await mkdtemp(join(tmpdir(), 'tideglass-browser-'));
const url = pathToFileURL(fileURLToPath(new URL('../test/browser.html', import.meta.url))).href;
try {
  const args = [
    '--headless','--disable-dev-shm-usage','--disable-gpu','--force-prefers-reduced-motion',
    '--window-size=400,900','--virtual-time-budget=6000','--user-data-dir='+profile,
    '--no-first-run','--disable-background-networking','--allow-file-access-from-files','--dump-dom',url,
  ];
  if (process.env.CI || process.getuid?.() === 0 || process.env.TIDE_BROWSER_NO_SANDBOX === '1') args.unshift('--no-sandbox');
  const result = await new Promise((resolve, reject) => {
    const child = spawn(process.env.CHROME_PATH || 'chromium', args, {stdio:['ignore','pipe','pipe']});
    let out = '', err = '';
    const timeout = setTimeout(() => child.kill('SIGKILL'), 35000);
    child.stdout.on('data', data => {out += data;});
    child.stderr.on('data', data => {err += data;});
    child.once('error', error => {clearTimeout(timeout);reject(error);});
    child.once('close', (code,signal) => {clearTimeout(timeout);resolve({code,signal,out,err});});
  });
  const output = result.out.match(/<output id="result"[^>]*>(.*?)<\/output>/s)?.[1];
  assert.equal(output, 'PASS', 'Browser smoke failed: '+(output ?? result.signal ?? result.err.slice(-1000)));
  assert.equal(result.code, 0, 'Chrome did not exit cleanly');
  console.log('Browser: six controls, keyboard behavior, responsive gallery, and reduced motion passed.');
} finally {
  await rm(profile, {recursive:true,force:true});
}
