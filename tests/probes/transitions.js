// Starter site: shared elements, scroll restore, intros, menu/contact push panels.
const { chromium } = require('playwright');
const port = process.argv[2] || 3230, motion = process.argv[3] || 'no-preference', shots = process.argv[4];
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:900}, reducedMotion:motion}); const p=await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR '+e.message)); p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push('CONSOLE '+m.text().slice(0,200))});
const base='http://localhost:'+port; const T = motion==='reduce'?0.25:1;
const shot=async(n)=>{ if(shots) await p.screenshot({path:`${shots}/t-${motion}-${n}.png`}); };
const state=()=>p.evaluate(()=>{
  const stages=[...document.querySelectorAll('[data-stage]')].map(s=>`${s.dataset.path}:${s.dataset.stage}${s.dataset.transition?'/'+s.dataset.transition:''}`).join(' | ');
  const flights=document.querySelectorAll('[data-shared-flight]').length;
  const vp=document.querySelector('[data-viewport]');
  return `${stages} | flights=${flights} | vp=${vp.getAttribute('style')||'-'}`;
});
const clean=async(l)=>{ const r=await p.evaluate(()=>{
  const active=document.querySelector('[data-stage=active]');
  const sc=active.querySelector('[data-scroller]');
  const left=[document.querySelector('[data-viewport]'),document.querySelector('[data-viewport] > [data-layer=dim]'),...document.querySelectorAll('[data-stage]'),...document.querySelectorAll('[data-stage] > [data-layer]'),...document.querySelectorAll('[data-scroller]')].map(e=>e.getAttribute('style')).filter(Boolean);
  const hidden=[...active.querySelectorAll('[data-shared]')].filter(e=>getComputedStyle(e).visibility==='hidden').length;
  const title=active.querySelector('h1 [data-line]'); const tt=title?getComputedStyle(title).transform:'-';
  return {stages:[...document.querySelectorAll('[data-stage]')].length, path:active.dataset.path, scrollTop:Math.round(sc.scrollTop), flights:document.querySelectorAll('[data-shared-flight]').length, leftover:left, hiddenShared:hidden, titleTransform:tt, focus:document.activeElement?.textContent?.trim().slice(0,24)};
}); console.log(l,'FINAL',JSON.stringify(r)); };
const scrollTo=async(sel)=>{ await p.evaluate((sel)=>{const a=document.querySelector('[data-stage=active]'); const el=a.querySelector(sel); const sc=a.querySelector('[data-scroller]'); sc.scrollTop += el.getBoundingClientRect().top - 150;}, sel); await p.waitForTimeout(1200); };
const clickIn=async(sel)=>{ await p.evaluate((sel)=>document.querySelector('[data-stage=active]').querySelector(sel).click(), sel); };

console.log(`######## motion: ${motion}`);
await p.goto(base+'/'); await p.waitForTimeout(4600*T+300);
console.log('### 0. first load: loader gone, intro played');
await clean('  0'); console.log('  loader present:', await p.evaluate(()=>!!document.querySelector('.z-5')));

console.log('### 1. Home card -> project (shared)');
await scrollTo('[data-shared="project-cobbled-hours"]');
const from=await p.evaluate(()=>document.querySelector('[data-stage=active] [data-shared="project-cobbled-hours"]').getBoundingClientRect().toJSON());
await clickIn('a[href="/projects/cobbled-hours"]');
for (const ms of [80, 500, 1000]) { await p.waitForTimeout(ms===80?80:ms-(ms===500?80:500)); const f=await p.evaluate(()=>{const c=document.querySelector('[data-shared-flight]'); if(!c) return 'no flight'; const r=c.getBoundingClientRect(); return `flight ${Math.round(r.x)},${Math.round(r.y)} ${Math.round(r.width)}x${Math.round(r.height)}`}); console.log(`  +${ms}ms`, f, '|', await state()); if(ms===500) await shot('1-mid'); }
console.log('  card rect was', Math.round(from.x), Math.round(from.y), Math.round(from.width)+'x'+Math.round(from.height));
await p.waitForTimeout(1600*T); await clean('  1'); await shot('1-end');

console.log('### 2. Project -> next project via band (shared)');
await scrollTo('a[href="/projects/wisteria-season"] [data-shared]');
await p.waitForTimeout(400);
await clickIn('a[href="/projects/wisteria-season"]');
await p.waitForTimeout(500*T); console.log('  +500ms', await state()); await shot('2-mid');
await p.waitForTimeout(2000*T); await clean('  2');

console.log('### 3. Back: cobbled-hours restored at the band, hero flies back into it');
await p.goBack(); await p.waitForTimeout(500*T); console.log('  +500ms', await state()); await shot('3-mid');
await p.waitForTimeout(2000*T); await clean('  3');

console.log('### 4. Back again: home restored at the card');
await p.goBack(); await p.waitForTimeout(400*T); console.log('  +400ms', await state());
await p.waitForTimeout(2200*T); await clean('  4'); await shot('4-end');

console.log('### 5. Menu: open, then Projects (lift inside, pages slide back)');
await p.locator('header button',{hasText:'Menu'}).click(); await p.waitForTimeout(1300*T);
console.log('  open:', await state(), '| inert:', await p.evaluate(()=>document.querySelector('[data-viewport]').inert), '| focus:', await p.evaluate(()=>document.activeElement.textContent.trim().slice(0,20))); await shot('5-open');
await p.locator('#site-menu a[href="/projects"]').click(); await p.waitForTimeout(450*T); console.log('  +450ms', await state()); await shot('5-mid');
await p.waitForTimeout(1800*T); await clean('  5');

console.log('### 6. Contact from navbar, Escape');
await p.locator('header button',{hasText:'Contact'}).click(); await p.waitForTimeout(1300*T);
console.log('  open:', await state()); await shot('6-open');
await p.keyboard.press('Escape'); await p.waitForTimeout(1200*T); await clean('  6');

console.log('### 7. Menu -> Contact (hand-off), then click the pages to close');
await p.locator('header button',{hasText:'Menu'}).click(); await p.waitForTimeout(1300*T);
await p.locator('#site-menu button',{hasText:'Contact'}).click(); await p.waitForTimeout(1300*T);
console.log('  contact open:', await state()); await shot('7-contact');
await p.mouse.click(700, 60); await p.waitForTimeout(1200*T); await clean('  7');

console.log('### 8. Spam');
await p.locator('button',{hasText:'Spam'}).click(); await p.waitForTimeout(150*8+4000*T); await clean('  8');

console.log('errors/warnings:', errs);
await b.close();})();
