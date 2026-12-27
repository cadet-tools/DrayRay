// node vizualais.cjs [atsauces-mape] — atsauces nekad nepārraksta.
const fs = require('node:fs');
const path = require('node:path');
const { spawn, execFileSync } = require('node:child_process');
const L = require('./lib.cjs');
fs.mkdirSync(path.join(__dirname,'shots'),{recursive:true});
const out = fs.mkdtempSync(path.join(__dirname, 'shots/visual-'));
const ref = process.argv[2];
const build=path.join(out,'test-build');
execFileSync(process.execPath,[path.resolve(__dirname,'../../cloudflare/build-test.cjs'),build]);
const sizes = [[390,844],[1366,768],[320,568],[360,640],[375,667],[430,932],[768,1024],[1024,768],[1920,1080],[844,390],[390,340]];
const routes = 'home vingrinajumi iestatijumi aprikojums progress apmaciba pamatkurss duelis izaicinajums pieteikties konts konts-privatums piekluve instrukcija atbalsts par privatums noteikumi demo savienot izglitiba kods'.split(' ');
const server = spawn(process.execPath, [path.resolve(__dirname,'../../app/scripts/local-server.cjs'),'8127']);
const base = 'http://127.0.0.1:8127/';
const fail = (...args) => { console.error(...args); process.exitCode = 1; };
const required = {
  home:['#menuBtn','#foot','#footDev img'], leader:['#menuBtn','#roleLink'],
  menu:['#navDlg[open]','nav a'], kas:['[data-role=solo]','[data-role=instructor]'],
  iestatijumi:['#pageFullBtn','#devOpen','.settings-page .lang'],
  kods:['#joinCode'], apmaciba:['.course-next','.course-back'],
  dalibnieki:['#regAdd'], filled:['.reg-who'], invalid:['.reg-edit .field-error'],
  form:['#regForm','#regProfileSave'], list:['#prepSummary','#regAdd','#launchBtn'],
  safety:['#safetyChecks'], safetyDlg:['#safetyOk','#safetyBack']
};
// Tā pati soļu izpilde kā aprobacija.cjs. Saturu un pārejas pārvalda lietotne.
const solve = async (p) => {
  if (await p.locator('.lesson-slides').count()) {
      const next = p.locator('.slide-nav button').last();
      while (await next.isEnabled()) {
        await p.locator('.lesson-slides img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
        await next.click();
      }
      await p.locator('.lesson-slides img').evaluateAll(imgs => Promise.all(imgs.map(img => img.decode())));
    }
  if (await p.locator('.trg-range').count()) {
    const move = (v) => p.$eval('.trg-range', (e, x) => { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
    await move('60'); await p.waitForTimeout(900); await move('100');
    await p.waitForSelector('.trg-range[data-done]');
  }
  for (const b of await p.locator('.course-option[data-ok="1"]').all()) await b.click();
  for (const b of await p.locator('button.course-item').all()) await b.click();
};
async function run() {
  console.log(out);
  const b = await L.launch();
  try {
    const matrix = process.env.VISUAL_DETAIL==='1' ? sizes.slice(0,2) : sizes;
    for (const [width,height] of matrix) for (const lang of ['lv','en']) {
      const phone = width <= 600 || height <= 500;
      const c = await L.ctx(b, {width,height}, {hasTouch:width<=1024, reducedMotion:'reduce'});
      const p = await c.newPage();
      p.setDefaultTimeout(10000);
      const key = [width,height,lang].join('-');
      const detailed = ['390-844','1366-768'].includes(width+'-'+height);
      p.on('pageerror', e => fail(key,e.message));
      await p.addInitScript(l => localStorage.setItem('dryray_lang',l),lang);
      async function snap(name) {
        const file = key+'-'+name+'.png';
        for (const selector of required[name] || []) {
          if (!await p.locator(selector+':visible').count()) fail(file,'nav redzams',selector);
        }
        const errors = await p.evaluate(async (view) => {
          await document.fonts.ready;
          await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
          const errors = [];
          const visible = e => e.getClientRects().length && getComputedStyle(e).visibility==='visible';
          if (view==='keyboard') {
            const form=document.querySelector('#joinCode')?.form;
            const body=form?.closest('.p-body')?.getBoundingClientRect();
            if (!body || form.getBoundingClientRect().bottom>body.bottom+1 ||
                form.getBoundingClientRect().top<body.top-1) errors.push('koda lauks vai poga aizsegta');
          }
          if (['exercise','shooters','equip','form','safety','list'].includes(view)) {
            const steps=[...document.querySelectorAll('#prepSteps button')].filter(visible);
            if (steps.length!==6) errors.push('nav sešu soļu');
            for (const step of steps) {
              const label=step.querySelector('b').getBoundingClientRect();
              const number=step.querySelector('.step-no').getBoundingClientRect();
              const style=getComputedStyle(step), rect=step.getBoundingClientRect();
              const start=rect.left+parseFloat(style.paddingLeft)+parseFloat(style.gridTemplateColumns)+parseFloat(style.columnGap);
              const end=rect.right-parseFloat(style.paddingRight);
              if (number.right>label.left+1 || Math.abs((label.left+label.right-start-end)/2)>2) errors.push('soļa līdzinājums '+step.dataset.step);
            }
          }
          const footer=document.querySelector('#foot');
          if (footer && visible(footer)) {
            if (footer.children.length!==4 || footer.scrollWidth>footer.clientWidth+1) errors.push('kājene');
          }
          const root = document.querySelector('dialog[open]') || document;
          const items = [...root.querySelectorAll('button,a,input,select,textarea,summary')].filter(visible);
          if ((!items.length && !document.querySelector('#boot,.results-screen')) || !document.body.innerText.trim()) errors.push('tukšs');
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
        },name);
        if (errors.length) fail(file,errors.join(', '));
        if (![390,1366].includes(width) && !['home','list','iestatijumi','kods','form','vingrinajumi'].includes(name)) return;
        const png = await p.screenshot({path:path.join(out,file),animations:'disabled'});
        if (ref && !/-(boot|course\d+|dev\d+)\.png$/.test(file) && /^(390-844|1366-768)-lv-|^(320-568|768-1024)-en-/.test(file)) {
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
        await visit('dalibnieki');
        if (detailed) {
          await p.click('#regAdd');
          await p.locator('.reg-edit button.go').click();
          await snap('invalid');
          await p.fill('.reg-first','Testa');
          await p.fill('.reg-last','IzdomātsPārbaudesUzvārdsBezAtstarpēm');
          await p.locator('.reg-edit button.go').click();
          await p.waitForSelector('.reg-who');
          await snap('filled');
        }
        for (const n of ['drosiba','rezultati','nodarbiba']) await visit(n);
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
        if (n==='apmaciba' && detailed) {
          for (let step=1;step<=17;step++) {
            await p.waitForSelector('.study[data-step="'+step+'"]');
            await p.waitForTimeout(170);
            await p.locator('.lesson-photo').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
            await snap('course'+String(step).padStart(2,'0'));
            if (step===17) break;
            if (await p.locator('.study [data-need]:not([data-done])').count()) await solve(p);
            await p.click('.course-next');
          }
        }
        if (n==='home') {
          await p.click('#menuBtn');
          await snap('menu');
          await p.keyboard.press('Escape');
        }
        if (n==='iestatijumi' && detailed) {
          // Efektīvais CSS laukums pie 200% palielinājuma datora logā.
          if (width===1366) {
            await p.setViewportSize({width:683,height:384});
            await snap('zoom');
            await p.setViewportSize({width,height});
          }
        }
        if (n==='kods' && width===390 && height===844) {
          await p.focus('#joinCode');
          await p.setViewportSize({width,height:340});
          await p.locator('#joinCode').scrollIntoViewIfNeeded();
          await snap('keyboard');
          await p.setViewportSize({width,height});
        }
      }
      await p.goto(base+'dev.html');
      await p.waitForSelector('#dvMain button.go');
      await snap('devOff');
      await p.click('#dvMain button.go');
      await p.waitForSelector('.dv-log');
      for (const [i,tab] of (await p.locator('.dv-tabs button').all()).entries()) {
        await tab.click();
        await snap('dev'+i);
      }
      if (detailed) {
        await p.route(base+'test-build.html', r=>r.fulfill({path:path.join(build,'index.html'),contentType:'text/html'}));
        await p.route(base+'vendor/opencv.js', r=>r.fulfill({path:path.join(build,'vendor/opencv.js'),contentType:'text/javascript'}));
        await p.goto(base+'test-build.html#/iestatijumi');
        await p.waitForSelector('#testBadge');
        await p.waitForSelector('#intro',{state:'hidden'});
        const badge=await p.locator('#testBadge').boundingBox();
        if (!badge || Math.abs(badge.x+badge.width/2-width/2)>1 || badge.y>1 || badge.height>16) fail(key,'testa zīme');
        await p.screenshot({path:path.join(out,key+'-testBadge.png'),animations:'disabled'});
        if (width===1366) {
          await p.goto(base+'targets/generator.html');
          await p.emulateMedia({media:'print'});
          await p.waitForSelector('.sheet');
          const sheets=await p.locator('.sheet').all();
          if (sheets.length!==4) fail(key,'drukas lapu skaits',sheets.length);
          for (const [i,sheet] of sheets.entries()) {
            await sheet.screenshot({path:path.join(out,key+'-print'+(i+1)+'.png')});
          }
          await p.emulateMedia({media:'screen'});
        }
        await p.route('**/src/app.js*', r=>r.abort());
        await p.goto(base);
        await p.waitForSelector('#boot');
        await snap('loadError');
      }
      await c.close();
      console.log(key);
    }
  } finally { await b.close(); }
}
run().catch(fail).finally(()=>server.kill());
