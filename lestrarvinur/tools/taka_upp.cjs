// Tekur söguna upp sem MP4: spilar #upptaka í vafra, tekur myndina upp og leggur upplesturinn undir.
//   node tools/taka_upp.cjs http://localhost:8765/ web/bok utkoma.mp4
// Þarf playwright og ffmpeg.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');

const [slod, bokMappa, utkoma] = process.argv.slice(2);
const vinnsla = fs.mkdtempSync(path.join(os.tmpdir(), 'lv-'));

(async () => {
  const vafri = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const samhengi = await vafri.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: vinnsla, size: { width: 1280, height: 720 } } });
  const upphaf = Date.now();
  const sida = await samhengi.newPage();
  const atburdir = [];
  let endir = 0;
  sida.on('console', m => {
    const t = m.text();
    if (t.startsWith('LV-SETNING ')) atburdir.push(JSON.parse(t.slice(11)));
    if (t.startsWith('LV-ENDIR ')) endir = +t.slice(9);
  });
  await sida.goto(slod.replace(/#.*$/, '') + '#upptaka');
  while (!endir) {
    await sida.waitForTimeout(2000);
    process.stdout.write(`\r${atburdir.length} setningar tilbúnar`);
  }
  const myndband = await sida.video().path();
  await samhengi.close(); await vafri.close();
  console.log('\nBý til hljóðrás …');

  // Hljóðrás: þögn + setning, hver á þeim tíma sem hún byrjaði í upptökunni.
  const listi = [];
  let nu = 0, n = 0;
  const þogn = sek => { if (sek <= .01) return; const f = path.join(vinnsla, `t${n++}.wav`);
    execFileSync('ffmpeg', ['-v', 'error', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono', '-t', sek.toFixed(3), f]); listi.push(f); nu += sek; };
  for (const a of atburdir) {
    const byrjun = (a.t - upphaf) / 1000;
    þogn(byrjun - nu);
    const f = path.join(vinnsla, `s${n++}.wav`);
    execFileSync('ffmpeg', ['-v', 'error', '-i', path.join(bokMappa, a.hljod), '-af', `atempo=${a.hradi}`, '-ar', '44100', '-ac', '1', f]);
    listi.push(f);
    nu += +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString();
  }
  const lengd = (endir - upphaf) / 1000;
  þogn(lengd - nu);
  fs.writeFileSync(path.join(vinnsla, 'listi.txt'), listi.map(f => `file '${f}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', myndband, '-f', 'concat', '-safe', '0', '-i', path.join(vinnsla, 'listi.txt'),
    '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-pix_fmt', 'yuv420p', '-r', '30',
    '-c:a', 'aac', '-b:a', '128k', '-shortest', '-movflags', '+faststart', utkoma]);
  console.log('Tilbúið:', utkoma);
})();
