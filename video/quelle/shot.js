const { chromium } = require('playwright');
let [,, mode, a, b, out] = process.argv; if (mode === "list") out = b;
(async () => {
  const br = await chromium.launch({ args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
  const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('ERR', e.message));
  await p.goto('http://localhost:8765/' + (process.env.PAGE||'index.html') + '');
  await p.waitForFunction('window.READY === true', null, { timeout: 60000 });
  const el = await p.$('#stage');
  if (mode === 'list') {
    for (const t of a.split(',').map(Number)) { const s = Date.now(); await p.evaluate(t => window.renderAt(t), t);
      await el.screenshot({ path: `${out}/s_${t}.jpg`, type: 'jpeg', quality: 80 }); console.log(t, Date.now() - s, 'ms'); }
  } else {
    const fps = 30, N = Math.round(await p.evaluate('window.DURATION') * fps);
    const from = +a || 0, to = Math.min(N, +b || N);
    for (let f = from; f < to; f++) { await p.evaluate(t => window.renderAt(t), f / fps);
      await el.screenshot({ path: `${out}/f${String(f).padStart(5,'0')}.jpg`, type: 'jpeg', quality: 93 }); if (f % 60 === 0) console.log('frame', f, '/', N); }
    console.log('done', N);
  }
  await br.close();
})();
