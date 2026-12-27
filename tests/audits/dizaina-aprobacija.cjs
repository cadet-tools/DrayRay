// V0.46.0 praktiskā aprobācija. Vietējās komponentu pārbaudes, bez ārējiem savienojumiem.
const L = require('./lib.cjs');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const root = path.resolve(__dirname, process.env.DESIGN_ROOT || '../../app');
const server = spawn(process.execPath, [path.join(root, 'scripts/local-server.cjs'), '8137']);
const base = 'http://127.0.0.1:8137/';
fs.mkdirSync(path.join(__dirname, 'shots'), {recursive:true});
const out = fs.mkdtempSync(path.join(__dirname, 'shots/aprobacija-'));
console.log(out);
async function check(browser, width, height, lang) {
  const c = await L.ctx(browser,{width,height},{hasTouch:width<600||height<=500,reducedMotion:'reduce'});
  const p = await c.newPage();
  const key = [width,height,lang].join('-');
  const errors = [];
  p.on('pageerror', e=>errors.push(e.message));
  p.setDefaultTimeout(15000);
  p.setDefaultNavigationTimeout(45000);
  await p.addInitScript(l=>localStorage.setItem('dryray_lang',l),lang);
  // Izolēti attēlo reālos komponentus ar imitētiem datiem. Lietotnes failus nemaina.
  for (const [file,fn] of [['register','queueCard'],['lanes','askManual'],['participant','doneScreen']]) {
    await p.route('**/src/flow/'+file+'.js*', r=>r.fulfill({
      contentType:'text/javascript',body:fs.readFileSync(path.join(root,'src/flow/'+file+'.js'),'utf8')+'\nexport { '+fn+' };'
    }));
  }
  async function shot(name) {
    await p.evaluate(()=>document.fonts.ready);
    await p.locator('.lesson-photo').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await p.screenshot({path:path.join(out,key+'-'+name+'.png'),animations:'disabled'});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),key+' '+name+' platums');
    assert.deepEqual(errors,[]);
  }
  try {
    await p.goto(base+'#/kas');
    await p.waitForSelector('#intro',{state:'hidden'});
    if (await p.isVisible('[data-role=solo]')) await p.click('[data-role=solo]');
    await p.waitForSelector('#menuBtn');
    await shot('home');
    if(width<600) assert(await p.evaluate(()=>document.querySelector('.phone-extra .lang').getBoundingClientRect().bottom<=document.querySelector('.phone-extra a').getBoundingClientRect().top));
    await p.click('#menuBtn');
    await shot('menu');
    assert(await p.locator('#navClose').evaluate(n=>getComputedStyle(n).color!==getComputedStyle(n,'::after').backgroundColor));
    await p.click('#navClose');
    await p.evaluate(()=>location.hash='#/kods');
    await p.waitForSelector('#joinCode');
    await shot('code');
    await p.click('.qr-preview-button');
    await p.waitForSelector('.qr-preview[open]');
    await shot('qr');
    assert.equal(await p.locator('.qr-preview video').count(),0);
    await p.emulateMedia({reducedMotion:'no-preference'});
    assert(await p.locator('.qr-beam').evaluate(n=>{
      const anim=n.getAnimations({subtree:true});
      const at=t=>{
        for(const a of anim){a.pause();a.currentTime=t;}
        return [n.getBoundingClientRect().y,...['::before','::after'].map(pseudo=>+getComputedStyle(n,pseudo).opacity)];
      };
      const down=at(1100),low=at(1800),up=at(3300);
      return low[0]>down[0] && low[0]>up[0] && down[1]>down[2] && up[1]<up[2];
    }),'D16');
    await shot('qr-up');
    await p.emulateMedia({reducedMotion:'reduce'});
    await p.keyboard.press('Escape');
    await p.evaluate(()=>location.hash='#/apmaciba');
    await p.waitForSelector('.course-law');
    await shot('law');
    assert(await p.evaluate(()=>{const a=document.querySelector('.course-big').getBoundingClientRect(),b=document.querySelector('.course-law h2').getBoundingClientRect();return a.right<=b.left && a.top<b.bottom && b.top<a.bottom;}));
    for (let i=1;i<=14;i++) {
      if(i===12) await p.evaluate(()=>{document.querySelector('.course-body').scrollTop=200;window.scrollTo(0,200)});
      await p.click('.course-next');
      await p.waitForSelector('.study[data-step="'+(i+1)+'"]');
      if ([1,2,3,5,6,7,8,9].includes(i)) {
        await p.locator('.lesson-photo').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
        await shot('lesson'+(i+1));
        if ([1,5,8,9].includes(i)) {
          const image = p.locator('.lesson-photo').first();
          await image.click({position:{x:10,y:10}});
          await p.locator('.lesson-zoom img').evaluate(img=>img.decode());
          assert.equal(await p.locator('.lesson-zoom img').getAttribute('src'),await image.evaluate(img=>img.src));
          await shot('zoom'+i);
          await p.click('.lesson-zoom img');
          assert(await p.locator('.lesson-zoom img').evaluate(img=>img.clientWidth>=1.9*img.parentElement.clientWidth));
          assert(await p.locator('.lesson-zoom button').isVisible());
          await p.click('.lesson-zoom button');
          await p.waitForSelector('.lesson-zoom',{state:'detached'});
        }
        if(i===8 && width<600) assert(await p.locator('.three img').evaluateAll(imgs=>{
          const [a,b,c]=imgs.map(n=>n.getBoundingClientRect());
          return a.width>innerWidth*.36 && a.top===b.top && c.top>=a.bottom && Math.abs(c.left+c.width/2-innerWidth/2)<4;
        }));
        if(i===8) for(const j of [0,2,1]){
          await p.locator('.course-option').nth(j).click();
          await p.waitForSelector('.course-result[data-i18n="course.aim.'+j+'"]');
          await shot('focus'+j);
        }
        if(i===9) for(let j=2;j<=3;j++){
          await p.locator('.slide-nav button').last().click();
          await p.waitForSelector('.eye-cards img[src$="eye'+j+'.png"]');
          await shot('eye'+j);
        }
      }
      if(i>=12) {
        await p.waitForTimeout(380);
        await shot('course'+(i+1));
        if(i===12 && width<600) assert(await p.locator('.rows .lesson-choice').evaluateAll(cards=>cards.length===3 && cards.every(card=>{
          const a=card.querySelector('img').getBoundingClientRect(),b=card.querySelector('button').getBoundingClientRect();
          return Math.abs(a.top-b.top)<2 && Math.abs(a.bottom-b.bottom)<2;
        })));
        if(i===13){
          const layout = () => p.evaluate(()=>[scrollX,scrollY,...['.study','.course-nav','.trg-area'].flatMap(sel=>{
            const r=document.querySelector(sel).getBoundingClientRect();
            return [r.left,r.top,r.width,r.height].map(Math.round);
          })]);
          const before=await layout();
          await p.click('.trg-area img');
          await p.click('.lesson-zoom img');
          await p.locator('.lesson-zoom>div').evaluate(n=>{
            const gesture=(type, distance)=>{
              const e=new Event(type,{cancelable:true,bubbles:true});
              e.touches=[{clientX:0,clientY:0},{clientX:distance,clientY:0}];
              n.dispatchEvent(e);
              if(!e.defaultPrevented) throw Error(type);
            };
            gesture('touchstart',100);
            gesture('touchmove',125);
            n.dispatchEvent(new Event('touchend'));
            if (n.querySelector('img').clientWidth < n.clientWidth*2.4) throw Error('pinch');
            n.scrollTo(120,100);
          });
          await p.click('.lesson-zoom button');
          await p.waitForTimeout(200);
          assert.deepEqual(await layout(),before,key+' close zoom');
          await shot('restored');
          await p.locator('.trg-range').evaluate(n=>{n.value='68';n.dispatchEvent(new Event('input',{bubbles:true}));});
          await shot('interactive');
          assert(await p.locator('.trg-area[data-phase=wall] .phase-ring.two').evaluate(n=>getComputedStyle(n).opacity==='1'));
        }
        assert(await p.evaluate(()=>document.querySelector('.course-body').scrollTop===0 && document.querySelector('.course-body h2').getBoundingClientRect().top>=document.querySelector('.appbar').getBoundingClientRect().bottom-1),key+' D10 '+i);
      }
    }
    for (let i=1;i<=14;i++) {
      if(i>1) await p.locator('.course-pair button').last().click();
      await p.waitForTimeout(100);
      assert(await p.locator('.course-shout').evaluate(n=>n.scrollWidth<=n.clientWidth+1));
      await shot('command'+i);
    }
    await p.click('.course-next');
    let targetSize;
    for(let i=1;i<=10;i++){
      await p.locator('.error-cards img').evaluate(img=>img.decode());
      assert((await p.locator('.error-cards img').getAttribute('src')).endsWith('error'+i+'.png'));
      await p.waitForTimeout(120);
      const metrics=await p.locator('.error-cards').evaluate(panel=>{
        const img=panel.querySelector('img').getBoundingClientRect();
        const text=[...panel.querySelectorAll('p')].find(el=>getComputedStyle(el).visibility==='visible').getBoundingClientRect();
        const size=Math.min(img.width,img.height);
        return {size,bottom:img.bottom,clear:text.top>=img.bottom-size*.17, fits:text.bottom<=panel.getBoundingClientRect().bottom+2};
      });
      targetSize ||= metrics.size;
      assert(metrics.clear && metrics.fits && Math.abs(metrics.size-targetSize)<1,key+' '+i+' '+JSON.stringify(metrics));
      if([1,3,5,6,10].includes(i)) await shot('error'+i);
      if(i<10) await p.locator('.slide-nav button').last().click();
    }
    await p.locator('.slide-nav button').first().click();
    await p.waitForSelector('.error-cards img[src$="error9.png"]');
    await p.click('.course-next');
    await shot('done');
    await p.evaluate(async()=>{
      const {lineChart,barChart}=await import('/src/flow/charts.js');
      const data=[2,5,3].map((value,i)=>({label:String(i),title:String(value),value}));
      const fixture=document.createElement('section');
      fixture.className='design-fixture';
      fixture.style.cssText='width:100%;max-width:520px;margin:auto;padding-bottom:70px';
      document.querySelector('.study').replaceWith(fixture);
      fixture.replaceChildren(lineChart('A',data),barChart('B',data));
    });
    for(const chart of await p.locator('.design-fixture .chart').all()){
      await chart.evaluate(n=>n.scrollIntoView({block:'center'}));
      await chart.locator('.hit').nth(1).click();
      assert(await chart.evaluate(n=>{
        const hit=n.querySelectorAll('.hit')[1], l=n.querySelector('.chart-cursor');
        return l && +l.getAttribute('x1')===+hit.getAttribute('x')+(+hit.getAttribute('width'))/2 && n.querySelector('.chart-note').textContent==='5';
      }));
    }
    await shot('chart');
    for(let n=1;n<=4;n++) {
      await p.evaluate(async count=>{
        const {queueCard}=await import('/src/flow/register.js');
        const lanes=Array(count).fill(null);
        lanes[0]={id:'test',stage:'ready',series:1};
        const box=document.querySelector('.design-fixture');
        box.style.maxWidth='1080px';
        box.replaceChildren(queueCard({lanes,series:3,queue:[]},[{id:'test',name:'Demo',surname:'Test'}],()=>{}));
      },n);
      await shot('positions'+n);
      assert(await p.locator('.rot-lanes').evaluate(el=>{
        const rect=el.getBoundingClientRect(),cards=Array.from(el.children,c=>c.getBoundingClientRect());
        return cards.every(r=>r.left>=rect.left-1&&r.right<=rect.right+1) && Math.abs(Math.max(...cards.map(r=>r.right))-rect.right)<2;
      }),key+' D18 '+n);
    }
    await p.evaluate(async()=>{(await import('/src/flow/lanes.js')).askManual(0,1)});
    await p.fill('#laneSurname','Test');
    await shot('manual');
    assert(await p.evaluate(()=>document.querySelector('#laneSurname').getBoundingClientRect().bottom+8<=document.querySelector('.lane-dlg .dialog-actions').getBoundingClientRect().top));
    await p.keyboard.press('Escape');
    await p.evaluate(async()=>{
      const {doneScreen}=await import('/src/flow/participant.js');
      const wrap=document.createElement('div');
      wrap.className='conn reg-form';
      wrap.append(doneScreen());
      document.querySelector('.design-fixture').replaceWith(wrap);
    });
    await shot('finished');
    await p.click('.qr-preview-button');
    await p.click('.qr-preview button');
    await p.goto(base+'targets/generator.html');
    await p.waitForSelector('.sheet');
    await p.waitForTimeout(300);
    await shot('paper');
    assert(await p.evaluate(()=>[...document.querySelectorAll('.sheet')].every(n=>n.getBoundingClientRect().left>=0&&n.getBoundingClientRect().right<=innerWidth)));
    await p.emulateMedia({media:'print'});
    assert(await p.evaluate(()=>document.querySelectorAll('.sheet').length===4&&[...document.querySelectorAll('.sheet')].every(n=>Math.abs(n.getBoundingClientRect().width-210*96/25.4)<1)));
    await p.emulateMedia({media:'screen'});
    await p.goto(base);
    await p.waitForSelector('#intro',{state:'hidden'});
    await p.click('#trainBtn');
    await p.click('#safetyOk');
    await p.waitForSelector('.details-toggle');
    await p.evaluate(()=>{
      const note=document.querySelector('.lane-note');
      note.className='lane-note in';
      note.textContent='Demo Test';
    });
    await p.locator('.details-toggle').first().click();
    await p.waitForTimeout(300);
    await shot('camera');
    assert(await p.locator('.details[open]').evaluate(el=>{
      const a=el.querySelector('.lane-note').getBoundingClientRect(),b=el.querySelector('.field').getBoundingClientRect();
      return a.height>0 && a.bottom<=b.top && el.scrollWidth<=el.clientWidth+1 && el.matches(':modal')===document.documentElement.classList.contains('phone');
    }),key+' D03/D12');
    await p.keyboard.press('Escape');
    assert(await p.locator('.details-toggle').first().evaluate(n=>document.activeElement===n));
    assert.equal(await p.locator('.details[open]').count(),0);
    assert.deepEqual(errors,[]);
    console.log('OK',key);
  } finally {await c.close();}
}
(async()=>{
  const browser=await L.launch();
  try {
    for(const [w,h] of [[390,844],[1366,768],[320,568],[844,390]]) for(const lang of ['lv','en']) {
      if(process.env.DESIGN_CASE && !new RegExp(process.env.DESIGN_CASE).test(w+'-'+lang)) continue;
      await check(browser,w,h,lang).catch(e=>{console.error(w,lang,e);process.exitCode=1;});
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.kill());
