const { chromium } = require('playwright');
const J='/reserve/journal/the-night-the-river-rose';
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text().slice(0,200))});
const go=h=>p.evaluate(h=>{const all=[...document.querySelectorAll('a[href="'+h+'"]')].filter(a=>!a.closest('[inert]')); all.at(-1).click();},h);
const st=()=>p.evaluate(()=>[...document.querySelectorAll('[data-stage-frame]')].map(f=>{const s=f.querySelector('[data-stage]');return `${s.dataset.path}:${s.dataset.stage}/${s.dataset.transition??'-'}${f.dataset.stale?' STALE':''} frameOpacity=${(+getComputedStyle(f).opacity).toFixed(2)} vis=${getComputedStyle(f).visibility}`}).join('\n     '));
const final=async(l)=>{await p.waitForTimeout(2300); console.log(l,'FINAL', (await st()).replace(/\n\s+/g,' | '), '| styles:', JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('[data-stage-frame],[data-stage]')].map(e=>e.getAttribute('style')))));};

console.log('### 1. Your case: Atelier -> Reserve -> Glasshouse at 350ms');
await p.goto('http://localhost:3224/atelier'); await p.waitForTimeout(900);
await go('/reserve'); await p.waitForTimeout(350); await go('/glasshouse');
await p.waitForTimeout(50); console.log(' +50ms\n     '+await st());
await p.waitForTimeout(650); console.log(' +700ms\n     '+await st()); await p.screenshot({path:'shots/fixed.png'});
await final(' 1');

console.log('### 2. Page ABOVE must keep animating: collection -> journal (swipe) -> /reserve (cover) at 300ms');
await p.goto('http://localhost:3224/reserve/collection'); await p.waitForTimeout(900);
await go(J); await p.waitForTimeout(300); await go('/reserve'); await p.waitForTimeout(100);
console.log(' +100ms\n     '+await st()); await final(' 2');

console.log('### 3. under then under: landing -> collection (reveal) -> journal (swipe) at 300ms');
await p.goto('http://localhost:3224/reserve'); await p.waitForTimeout(900);
await go('/reserve/collection'); await p.waitForTimeout(300); await go(J); await p.waitForTimeout(100);
console.log(' +100ms\n     '+await st()); await final(' 3');

console.log('### 4. over then under: / -> /reserve (cover) -> collection (reveal) at 300ms');
await p.goto('http://localhost:3224/'); await p.waitForTimeout(900);
await go('/reserve'); await p.waitForTimeout(300); await go('/reserve/collection'); await p.waitForTimeout(100);
console.log(' +100ms\n     '+await st()); await final(' 4');

console.log('### 5. three quick clicks: / -> atelier -> work -> case, 200ms apart');
await p.goto('http://localhost:3224/'); await p.waitForTimeout(900);
await go('/atelier'); await p.waitForTimeout(200); await go('/atelier/work'); await p.waitForTimeout(200); await go('/atelier/work/kiln-and-co'); await p.waitForTimeout(100);
console.log(' +100ms\n     '+await st()); await final(' 5');

console.log('### 6. Back/Forward rapid');
await p.goBack(); await p.waitForTimeout(150); await p.goBack(); await p.waitForTimeout(150); await p.goForward(); await final(' 6');

console.log('### 7. spam x2'); for (const i of [0,1]) { await p.locator('button',{hasText:'Spam'}).click(); await p.waitForTimeout(150*8+2600); await final(' 7.'+i); }
console.log('errors/warnings:', errs);
await b.close();})();
