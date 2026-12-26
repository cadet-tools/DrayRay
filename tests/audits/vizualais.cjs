// node vizualais.cjs [atsauces-mape] — atsauces nekad nepārraksta.
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const L = require('./lib.cjs');
fs.mkdirSync(path.join(__dirname,'shots'),{recursive:true});
const out = fs.mkdtempSync(path.join(__dirname, 'shots/visual-'));
const ref = process.argv[2];
const sizes = [[390,844],[1366,768],[320,568],[360,640],[375,667],[430,932],[768,1024],[1024,768],[1920,1080],[844,390],[390,340]];
const routes = 'home vingrinajumi iestatijumi aprikojums progress apmaciba pamatkurss duelis izaicinajums pieteikties konts konts-privatums piekluve instrukcija atbalsts par privatums noteikumi demo savienot izglitiba kods'.split(' ');
const server = spawn(process.execPath, [path.resolve(__dirname,'../../app/scripts/local-server.cjs'),'8127']);
const base = 'http://127.0.0.1:8127/';
const fail = (...args) => { console.error(...args); process.exitCode = 1; };
async function run() {
  console.log(out);
  const b = await L.launch();
  try {
    for (const [width,height] of sizes) for (const lang of ['lv','en']) {
      const phone = width <= 600 || height <= 500;
      const c = await L.ctx(b, {width,height}, {hasTouch:width<=1024, reducedMotion:'reduce'});
      const p = await c.newPage();
      p.setDefaultTimeout(10000);
      const key = [width,height,lang].join('-');
      p.on('pageerror', e => fail(key,e.message));
      await p.addInitScript(l => localStorage.setItem('dryray_lang',l),lang);
      async function snap(name) {
        const file = key+'-'+name+'.png';
        const errors = await p.evaluate(async () => {
          await document.fonts.ready;
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          const errors = [];
          const visible = e => e.getClientRects().length && getComputedStyle(e).visibility==='visible';
          const items = [...document.querySelectorAll('button,a,input,select,textarea,summary')].filter(visible);
          if (!items.length || !document.body.innerText.trim()) errors.push('tukšs');
          if (document.documentElement.scrollWidth>innerWidth+1) errors.push('platums');
          for (const [i,e] of items.entries()) {
            const a=e.getBoundingClientRect(), id=e.id||e.textContent.trim().slice(0,22);
            if (a.right>innerWidth+1 || a.left < -1) errors.push('ārpus '+id);
            for (const f of items.slice(i+1)) {
              if (f.parentElement!==e.parentElement || e.matches('.hex,.cell')) continue;
              // Iekļautai saitei katra teksta rinda ir atsevišķs taisnstūris.
              for (const rect of e.getClientRects()) for (const d of f.getClientRects()) {
                if (Math.min(d.right,rect.right)-Math.max(d.left,rect.left)>2 && Math.min(d.bottom,rect.bottom)-Math.max(d.top,rect.top)>2) errors.push('pārklājas '+id);
              }
            }
          }
          return errors;
        });
        if (errors.length) fail(file,errors.join(', '));
        if (![390,1366].includes(width) && !['home','list','iestatijumi','kods','form','vingrinajumi'].includes(name)) return;
        const png = await p.screenshot({path:path.join(out,file),animations:'disabled'});
        if (ref && /^(390-844|1366-768)-lv-|^(320-568|768-1024)-en-/.test(file)) {
          const source=path.join(ref,file);
          if (!fs.existsSync(source) || !png.equals(fs.readFileSync(source))) fail(file,'atšķirība vai trūkst atsauces');
        }
      }
      await p.goto(base+'#/kas');
      if (await p.isVisible('#intro')) {
        await snap('boot');
        await p.click('#intro').catch(()=>{});
      }
      await p.waitForSelector('#intro',{state:'hidden'});
      if (!phone) {
        await p.waitForSelector('[data-role=instructor]');
        await snap('kas');
        await p.click('[data-role=instructor]');
        await snap('leader');
      }
      async function visit(name) {
        await p.evaluate(n=>{location.hash='#/'+n;window.scrollTo(0,0)},name==='home'?'':name);
        await p.waitForTimeout(100);
        await snap(name);
        if (await p.isVisible('#safetyDlg')) {
          await snap('safetyDlg');
          await p.click('#safetyOk');
        }
      }
      if (!phone) {
        for (const n of ['dalibnieki','drosiba','rezultati','nodarbiba']) await visit(n);
        for (const s of ['exercise','shooters','equip','form','safety','list']) {
          await p.click('#prepSteps [data-step='+s+']');
          await p.waitForSelector('#prepSteps [data-step='+s+'].on');
          await snap(s);
        }
        await visit('kas');
        await p.click('[data-role=solo]');
      }
      for (const n of routes) {
        await visit(n);
        if (n==='home') {
          await p.click('#menuBtn');
          await snap('menu');
          await p.keyboard.press('Escape');
        }
      }
      await p.goto(base+'dev.html');
      for (const [i,tab] of (await p.locator('.dv-tabs button').all()).entries()) {
        await tab.click();
        await snap('dev'+i);
      }
      await c.close();
      console.log(key);
    }
  } finally { await b.close(); }
}
run().catch(fail).finally(()=>server.kill());
