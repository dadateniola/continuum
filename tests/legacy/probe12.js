const { chromium } = require('playwright');
const port = process.argv[2] || 3213;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push(m.text().slice(0,200))});
const base='http://localhost:'+port;
const hover=()=>p.evaluate(()=>[...document.querySelectorAll('section')].find(s=>s.textContent.startsWith('Hovered'))?.innerText.replace(/\n/g,' '));
const final=async(l,ms=3800)=>{await p.waitForTimeout(ms); console.log(l,'FINAL', await p.evaluate(()=>[...document.querySelectorAll('[data-stage]')].map(s=>s.dataset.path+':'+s.dataset.stage+' style='+JSON.stringify(s.getAttribute('style'))).join(' | ')), '| curtains shown:', await p.evaluate(()=>[...document.querySelectorAll('[data-layer=curtain]')].filter(c=>getComputedStyle(c).visibility!=='hidden').length));};
await p.goto(base+'/'); await p.waitForTimeout(1200);
await p.selectOption('select >> nth=0', 'mix');

console.log('### 1. hover preview in mix mode (hover 3x)');
for (const i of [0,1,2]) { await p.hover('nav a[href="/atelier"]'); await p.waitForTimeout(100); console.log('  ', await hover()); await p.mouse.move(640,700); await p.waitForTimeout(100); }

console.log('### 2. 14 navigations, one at a time: enter vs exit transition, repeats');
const paths=['/atelier','/atelier/work','/reserve','/reserve/collection','/glasshouse','/glasshouse/collection','/','/glasshouse/enquire','/atelier','/reserve','/glasshouse','/atelier/work','/','/reserve/collection'];
const picks=[]; let agreeAll=true;
for (const to of paths) {
  await p.evaluate(h=>{const nav=[...document.querySelectorAll('a')].find(a=>a.getAttribute('href')===h && !a.closest('[inert]')); if(nav) nav.click(); else window.next.router.push(h);}, to);
  await p.waitForTimeout(120);
  const s = await p.evaluate(()=>({enter:document.querySelector('[data-stage=entering]')?.dataset.transition, exit:[...document.querySelectorAll('[data-stage=exiting]')].map(e=>e.dataset.transition)}));
  const agree = s.exit.every(x=>x===s.enter); agreeAll = agreeAll && agree;
  picks.push(s.enter); console.log(`   -> ${to.padEnd(24)} enter=${s.enter}  exit=${s.exit.join(',')}  ${agree?'agree':'MISMATCH'}`);
  await p.waitForTimeout(3600);
}
const repeats = picks.filter((t,i)=>i>0&&t===picks[i-1]).length;
console.log('   agree all:', agreeAll, '| consecutive repeats:', repeats, '| distinct:', new Set(picks).size, 'of', picks.length);
await final(' 2',100);

console.log('### 3. spam x2 in mix');
for (const i of [0,1]) { await p.locator('button',{hasText:'Spam'}).click(); await p.waitForTimeout(150*8+4000); await final(' 3.'+i, 0); }

console.log('### 4. back to Auto: Index -> Atelier should be curtain (pair rule)');
await p.selectOption('select >> nth=0', '');
await p.goto(base+'/'); await p.waitForTimeout(1200);
await p.hover('nav a[href="/atelier"]'); await p.waitForTimeout(100); console.log('  ', await hover());
await p.evaluate(()=>[...document.querySelectorAll('a[href="/atelier"]')].at(-1).click()); await p.waitForTimeout(150);
console.log('   entering with:', await p.evaluate(()=>document.querySelector('[data-stage=entering]')?.dataset.transition));
await final(' 4');
console.log('errors/warnings:', errs);
await b.close();})();
