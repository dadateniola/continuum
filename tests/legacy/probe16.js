const { chromium } = require('playwright');
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1280,height:800}, reducedMotion:'reduce'}); const p=await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR '+e.message)); p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push('CONSOLE '+m.text().slice(0,200))});
const base='http://localhost:3224';
const go=h=>p.evaluate(h=>[...document.querySelectorAll('a[href="'+h+'"]')].filter(a=>!a.closest('[inert]')).at(-1).click(),h);
const stages=()=>p.evaluate(()=>[...document.querySelectorAll('[data-stage]')].map(s=>`${s.dataset.path}:${s.dataset.stage}/${s.dataset.transition??'-'} op=${(+getComputedStyle(s).opacity).toFixed(2)}`).join(' | '));
const final=async(l,ms=900)=>{await p.waitForTimeout(ms); console.log(l,'FINAL', await stages(), '| styles:', JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('[data-stage],[data-stage-frame]')].map(e=>e.getAttribute('style')).filter(Boolean))), '| curtains visible:', await p.evaluate(()=>[...document.querySelectorAll('[data-layer=curtain]')].filter(c=>getComputedStyle(c).visibility!=='hidden').length));};

console.log('### 1. Reduced motion: every transition becomes the crossfade');
await p.goto(base+'/'); await p.waitForTimeout(900);
await p.hover('nav a[href="/atelier"]'); await p.waitForTimeout(80);
console.log('  hover preview:', await p.evaluate(()=>[...document.querySelectorAll('section')].find(s=>s.textContent.startsWith('Hovered'))?.innerText.replace(/\n/g,' ')));
for (const [label,to] of [['Index -> Atelier (was curtain)','/atelier'],['Atelier -> Work (was parallax)','/atelier/work'],['-> Reserve (was curtain)','/reserve'],['-> Collection (was radialReveal, under)','/reserve/collection'],['-> Journal (was cardSwipe, under)','/reserve/journal/the-night-the-river-rose']]) {
  await go(to); await p.waitForTimeout(100);
  console.log(`  ${label}: +100ms`, await stages(), '| curtain visible:', await p.evaluate(()=>[...document.querySelectorAll('[data-layer=curtain]')].some(c=>getComputedStyle(c).visibility!=='hidden')));
  await p.waitForTimeout(400); console.log('     +500ms', await stages());
}
await final('  1');

console.log('### 2. Interrupted crossfade + spam');
await p.goto(base+'/glasshouse'); await p.waitForTimeout(900);
await go('/glasshouse/collection'); await p.waitForTimeout(100); await go('/glasshouse/enquire'); await p.waitForTimeout(60);
console.log('  ', await stages()); await final('  2a');
for (const i of [0,1]) { await p.locator('button',{hasText:'Spam'}).click(); await p.waitForTimeout(150*8+1200); await final('  2.'+i, 0); }

console.log('### 3. Presence + CSS under reduced motion (lightbox)');
await p.goto(base+'/atelier/work'); await p.waitForTimeout(900);
await p.click('button:has-text("Preview")'); await p.waitForTimeout(20);
console.log('  open +20ms:', await p.evaluate(()=>{const d=document.querySelector('[role=dialog]'); return d?'op='+(+getComputedStyle(d).opacity).toFixed(2)+' panelY='+new DOMMatrix(getComputedStyle(d.querySelector('[data-panel]')).transform).f.toFixed(1)+' focus='+document.activeElement.textContent:'none'}));
await p.keyboard.press('Escape'); await p.waitForTimeout(20);
console.log('  close +20ms: mounted=', await p.evaluate(()=>!!document.querySelector('[role=dialog]')), '| focus:', await p.evaluate(()=>document.activeElement.textContent), '| scroller inert:', await p.evaluate(()=>document.querySelector('[data-scroller]').inert));
console.log('  CSS transition-duration on a link:', await p.evaluate(()=>getComputedStyle(document.querySelector('nav a')).transitionDuration));

console.log('### 4. Switching the setting live (no reload)');
await p.emulateMedia({reducedMotion:'no-preference'});
await go('/atelier'); await p.waitForTimeout(100); console.log('  motion on : ', await stages()); await p.waitForTimeout(1300);
await p.emulateMedia({reducedMotion:'reduce'});
await go('/atelier/work'); await p.waitForTimeout(100); console.log('  motion off: ', await stages()); await p.waitForTimeout(600);
await p.emulateMedia({reducedMotion:'no-preference'});
await go('/atelier'); await p.waitForTimeout(100); console.log('  motion on : ', await stages());
await final('  4', 1500);
console.log('errors/warnings:', errs);
await b.close();})();
