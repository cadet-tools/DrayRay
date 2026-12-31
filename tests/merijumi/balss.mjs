// Balss atpazīšanas mērījums ar īstu cilvēku ierakstiem (Google Speech Commands v0.02, CC BY 4.0; repozitorijā neliek).
// SC=<atarhivēta mape> node balss.mjs go stop - <no kura runātāja> <cik> near,mid
import fs from 'fs'; const M=await import(new URL('../../app/src/listen/match.js', import.meta.url));
const [,,A,B,out,from='0',max='60']=process.argv; const D=(process.env.SC||'/tmp/sc')+'/',FS=16000;
const rd=(f)=>{const b=fs.readFileSync(f);let p=12;while(b.toString('ascii',p,p+4)!=='data')p+=8+b.readUInt32LE(p+4);const n=Math.min(b.readUInt32LE(p+4),b.length-p-8)>>1;const o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=b.readInt16LE(p+8+2*i)/32768;return o;};
const by=(w)=>{const m={};for(const f of fs.readdirSync(D+w).sort()){const s=f.split('_')[0];(m[s]??=[]).push(D+w+'/'+f);}return m;};
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const norm=(x)=>{let s=0;for(const v of x)s+=v*v;const r=Math.sqrt(s/x.length);return x.map(v=>v/r);};
const N={white:norm(rd(D+'_background_noise_/pink_noise.wav')),dish:norm(rd(D+'_background_noise_/doing_the_dishes.wav')),tap:norm(rd(D+'_background_noise_/running_tap.wav'))};
const C={near:{g:1,n:.0012,noise:'white',rev:0},mid:{g:.35,n:.0012,noise:'white',rev:.5},far:{g:.15,n:.0012,noise:'white',rev:1.2},noisy:{g:1,n:.006,noise:'tap',rev:.3}};
function reverb(x,amt){if(!amt)return x;const L=Math.floor(FS*.35),y=new Float32Array(x.length+L);for(let i=0;i<x.length;i++)y[i]=x[i];
  // atstarojumi: reti impulsi ar eksponenciālu dzišanu (RT60 ~0,45 s)
  const taps=[];for(let k=0;k<260;k++){const t=Math.floor(FS*.004+rnd()*(L-FS*.004));taps.push([t,(rnd()<.5?-1:1)*Math.exp(-6.9*t/(FS*.45))]);}
  let e=0;for(const t of taps)e+=t[1]**2;const k=amt/Math.sqrt(e);for(const [t,a] of taps)for(let i=0;i<x.length;i++)y[i+t]+=x[i]*a*k;return y;}
function hear(f,c){const segs=[];const ear=new M.Ear(FS,(s)=>segs.push(s));let x=rd(f),pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));if(pk<.02)return[];x=reverb(x,c.rev);const bg=N[c.noise];
  const o=new Float32Array(Math.floor(FS*3.4)),at=Math.floor(FS*1.2),off=Math.floor(rnd()*(bg.length-o.length));
  for(let i=0;i<o.length;i++)o[i]=bg[off+i]*c.n+(i>=at&&i-at<x.length?x[i-at]*c.g*.3/pk:0);
  for(let i=0;i<o.length;i+=1024)ear.feed(o.subarray(i,i+1024));return segs;}
const a=by(A),b=by(B),neg=['yes','happy','seven','up','on','off','go','forward','marvin'].filter(w=>w!==A&&w!==B).map(by);

const rs={};const inc=(c,k,w)=>{const o=(rs[c]??={})[k]??={n:0,ok:0,x:0,seg:0};o.n++;if(w==='seg')o.seg++;else if(w===k)o.ok++;else if(w)o.x++;};
const same=[],diff=[];let skip=+from,cnt=0;const T=process.argv[7]||'near,mid';
const full=(f,cn)=>{let r=[];const w=globalThis.R;return hear2(f,C[cn]);};
function hear2(f,c){const segs=[];const ear=new M.Ear(FS,(s,i)=>segs.push([s,i]));const xs=[].concat(f).map(rd).map(x=>{let pk=0;for(const v of x)pk=Math.max(pk,Math.abs(v));if(pk<.02)return null;let a=0,b=x.length-1;while(Math.abs(x[a])<.08*pk)a++;while(Math.abs(x[b])<.08*pk)b--;return (Array.isArray(f)?x.slice(Math.max(0,a-400),b+400):x).map(v=>v/pk);});if(xs.includes(null))return null;
  let L=0;for(const x of xs)L+=x.length+2400;let j=new Float32Array(L);L=0;for(const x of xs){j.set(x,L);L+=x.length+2400;}j=reverb(j,c.rev);const bg=N[c.noise];
  const o=new Float32Array(Math.floor(FS*1.8)+j.length),at=Math.floor(FS*1.2),off=Math.floor(rnd()*(bg.length-o.length));
  for(let i=0;i<o.length;i++)o[i]=bg[off+i]*c.n+(i>=at&&i-at<j.length?j[i-at]*c.g*.3:0);
  for(let i=0;i<o.length;i+=1024)ear.feed(o.subarray(i,i+1024));return segs;}
C.vfar={g:.07,n:.0012,noise:'white',rev:1.5};C.dish={g:.6,n:.004,noise:'dish',rev:.3};
for(const s of Object.keys(a)){if(!b[s]||a[s].length<5||b[s].length<5)continue;if(skip-->0)continue;if(cnt>=+max)break;
 const w={};for(const [k,l] of [['fire',a[s]],['stop',b[s]]]){w[k]=[];l.slice(0,3).forEach((f)=>{for(const cn of T.split(',')){if(cn==='mid'&&w[k].length>=5)continue;const h=hear2(f,C[cn]);if(h?.length===1)w[k].push(h[0][0]);}});}
 if(w.fire.length<3||w.stop.length<3)continue;cnt++;
 for(const k in w)w[k].forEach((x,i)=>w[k].slice(0,i).forEach(y=>same.push(M.distance(x,y))));for(const x of w.fire)for(const y of w.stop)diff.push(M.distance(x,y));
 const lim=M.limits(w);const rec=(h)=>{if(!h.length)return'seg';for(const [x,i] of h){const r=i.whole?M.recognise(x,w,lim,i.parts()):M.recognise(x,{...w},{fire:-1,stop:-1*0+lim.stop*(i.whole?1:0)},i.parts());if(r.word)return r.word;const p=i.parts();void p;}return null;};
 for(const c in C){for(const [k,l] of [['fire',a[s]],['stop',b[s]]])for(const f of l.slice(3,6)){const h=hear2(f,C[c]);if(h)inc(c,k,rec(h));}
  for(const m of neg)for(const f of(m[s]||[]).slice(0,1)){const h=hear2(f,C[c]);if(h)inc(c,'neg',rec(h));}}
 const oth=neg.flatMap(m=>(m[s]||[]).slice(0,1));
 for(const f of b[s].slice(3,5)){let h=hear2([f,f],C.near);if(h)inc('stopstop','stop',rec(h));if(oth[0]){h=hear2([oth[0],f],C.near);if(h)inc('word+stop','stop',rec(h));}}
 if(oth.length>2){const h=hear2(oth.slice(0,3),C.near);if(h)inc('talk','neg',rec(h));}
}
const q=(l,p)=>l.sort((x,y)=>x-y)[Math.floor(p*l.length)]?.toFixed(2);
console.log(A,B,'spk',cnt,'same p50/90/95',q(same,.5),q(same,.9),q(same,.95),'diff p5/10/50',q(diff,.05),q(diff,.1),q(diff,.5));
for(const c in rs)console.log(' ',c.padEnd(10),Object.entries(rs[c]).map(([k,o])=>`${k} ${k==='neg'?(100*o.x/o.n).toFixed(1)+'% viltus':(100*o.ok/o.n).toFixed(0)+'% sajaukts '+o.x+' nav segm '+o.seg} (${o.n})`).join(' | '));
