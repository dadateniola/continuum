const { chromium } = require('playwright');
const port = process.argv[2] || 3224;
const motion = process.argv[3] || 'no-preference';
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1280,height:800}, reducedMotion:motion}); const p=await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR '+e.message)); p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push('CONSOLE '+m.text().slice(0,200))});
const base='http://localhost:'+port;
const vp=()=>p.evaluate(()=>{const v=document.querySelector('[data-viewport]'); const m=new DOMMatrix(getComputedStyle(v).transform); const dim=v.querySelector(':scope > [data-layer=dim]');
  return `viewport x=${m.e.toFixed(0)} y=${m.f.toFixed(0)} rot=${(Math.atan2(m.b,m.a)*180/Math.PI).toFixed(1)} scale=${Math.hypot(m.a,m.b).toFixed(2)} inert=${v.inert} dim=${(+getComputedStyle(dim).opacity).toFixed(2)}`});
const stages=()=>p.evaluate(()=>[...document.querySelectorAll('[data-stage]')].map(s=>`${s.dataset.path}:${s.dataset.stage}/${s.dataset.transition??'-'} op=${(+getComputedStyle(s).opacity).toFixed(2)}`).join(' | '));
const panels=()=>p.evaluate(()=>[...document.querySelectorAll('[role=dialog][aria-label]')].map(d=>`${d.getAttribute('aria-label')}: vis=${getComputedStyle(d).visibility}${d.style.clipPath?' clip='+d.style.clipPath:''}`).join(' | '));
const clean=async(l)=>console.log(l,'FINAL', await stages(), '\n        ', await vp(), '| inline styles left:', JSON.stringify(await p.evaluate(()=>[document.querySelector('[data-viewport]'),document.querySelector('[data-viewport] > [data-layer=dim]'),...document.querySelectorAll('[role=dialog][aria-label]'),...document.querySelectorAll('[role=dialog][aria-label] > div'),...document.querySelectorAll('[data-stage]')].map(e=>e.getAttribute('style')).filter(Boolean))), '| focus:', await p.evaluate(()=>document.activeElement?.textContent?.trim().slice(0,20)));
const btn=(t)=>p.locator('button',{hasText:t}).first();
const navLink=(label,href)=>p.evaluate(([l,h])=>[...document.querySelectorAll(`[role=dialog][aria-label="${l}"] a[href="${h}"]`)][0].click(),[label,href]);
const T = motion==='reduce' ? 0.2 : 1;

console.log(`######## motion: ${motion}`);
console.log('### 1. Menu open / Escape');
await p.goto(base+'/atelier'); await p.waitForTimeout(900);
await btn('Menu').click(); await p.waitForTimeout(1300*T+50);
console.log('  open  :', await vp(), '|', await panels(), '| focus:', await p.evaluate(()=>document.activeElement.textContent));
await p.keyboard.press('Escape'); await p.waitForTimeout(1300*T+80);
await clean('  1');

console.log('### 2. Menu takeover: open, click "Atelier · Work"');
await btn('Menu').click(); await p.waitForTimeout(1300*T+50);
await navLink('Menu','/atelier/work');
await p.waitForTimeout(500*T+20); console.log('  +500ms', await stages(), '\n         ', await vp(), '|', await panels());
await p.waitForTimeout(1200*T+300); await clean('  2');

console.log('### 3. Menu takeover from half-open, cross-site link (would be a curtain)');
await btn('Menu').click(); await p.waitForTimeout(450*T+20);
await navLink('Menu','/reserve'); await p.waitForTimeout(200*T+20);
console.log('  +200ms', await stages(), '| curtain visible:', await p.evaluate(()=>[...document.querySelectorAll('[data-layer=curtain]')].some(c=>getComputedStyle(c).visibility!=='hidden')), '\n         ', await vp());
await p.waitForTimeout(1500*T+300); await clean('  3');

console.log('### 4. Navigate while the menu is still closing (no takeover: route transition)');
await p.goto(base+'/atelier'); await p.waitForTimeout(900);
await btn('Menu').click(); await p.waitForTimeout(1300*T+50); await p.keyboard.press('Escape'); await p.waitForTimeout(300*T);
await p.evaluate(()=>[...document.querySelectorAll('a[href="/atelier/work"]')].filter(a=>!a.closest('[inert]')&&a.closest('[data-stage]')).at(-1)?.click());
await p.waitForTimeout(300*T+20); console.log('  +300ms', await stages(), '\n         ', await vp());
await p.waitForTimeout(1500*T+300); await clean('  4');

console.log('### 5. Sheet · push: open, click "Atelier" (route transition inside, pages slide back)');
await p.goto(base+'/atelier/work'); await p.waitForTimeout(900);
await btn('Sheet · push').click(); await p.waitForTimeout(1000*T+50);
console.log('  open  :', await vp(), '|', await panels());
await navLink('Sheet (push)','/atelier'); await p.waitForTimeout(400*T+20);
console.log('  +400ms', await stages(), '\n         ', await vp());
await p.waitForTimeout(1500*T+300); await clean('  5');

console.log('### 6. Sheet · takeover: open, click "Atelier · Work" (forced fade)');
await btn('Sheet · takeover').click(); await p.waitForTimeout(1000*T+50);
await navLink('Sheet (takeover)','/atelier/work'); await p.waitForTimeout(400*T+20);
console.log('  +400ms', await stages(), '\n         ', await vp());
await p.waitForTimeout(1200*T+300); await clean('  6');

console.log('### 7. Spam with the menu open');
await btn('Menu').click(); await p.waitForTimeout(1300*T+50);
await p.locator('button',{hasText:'Spam'}).click(); await p.waitForTimeout(150*8+4500*T);
await clean('  7');

console.log('### 8. Sheet takeover, then spam right after');
await btn('Sheet · takeover').click(); await p.waitForTimeout(1000*T+50);
await navLink('Sheet (takeover)','/atelier'); await p.waitForTimeout(120);
await p.locator('button',{hasText:'Spam'}).click(); await p.waitForTimeout(150*8+4500*T);
await clean('  8');

console.log('### 9. Tab trap + focus restore (menu)');
await btn('Menu').click(); await p.waitForTimeout(1300*T+50);
const seen=new Set(); for(let i=0;i<30;i++){await p.keyboard.press(i%7===6?'Shift+Tab':'Tab'); seen.add(await p.evaluate(()=>document.activeElement.closest('[role=dialog]')?.getAttribute('aria-label')??'OUTSIDE:'+document.activeElement.tagName+':'+document.activeElement.textContent.trim().slice(0,15)));}
console.log('  focus visited:', [...seen]);
console.log('  page scroll locked (stage inert):', await p.evaluate(()=>document.querySelector('[data-viewport]').inert));
await p.keyboard.press('Escape'); await p.waitForTimeout(1300*T+80);
await clean('  9');
console.log('errors/warnings:', errs);
await b.close();})();
