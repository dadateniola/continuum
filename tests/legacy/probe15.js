const { chromium } = require('playwright');
const port = process.argv[2] || 3220;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const errs=[]; p.on('pageerror',e=>errs.push('PAGEERROR '+e.message)); p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push('CONSOLE '+m.text().slice(0,200))});
const base='http://localhost:'+port;
const stages=()=>p.evaluate(()=>[...document.querySelectorAll('[data-stage]')].map(s=>s.dataset.path+':'+s.dataset.stage+'/'+(s.dataset.transition??'-')).join(' | '));
const final=async(l,ms=2600)=>{await p.waitForTimeout(ms); console.log(l,'FINAL', await stages(), '| leftover stage styles:', JSON.stringify(await p.evaluate(()=>[...document.querySelectorAll('[data-stage],[data-stage-portal]')].map(e=>e.getAttribute('style')).filter(Boolean))), '| scroller inert:', await p.evaluate(()=>document.querySelector('[data-scroller]').inert));};

console.log('### 1. Lightbox (/atelier/work)');
await p.goto(base+'/atelier/work'); await p.waitForTimeout(900);
// content element with a huge z-index, to prove the portal still wins
await p.evaluate(()=>{const d=document.createElement('div'); d.id='zbomb'; d.style.cssText='position:absolute;left:40%;top:45%;width:200px;height:60px;z-index:99999;background:red'; document.querySelector('[data-scroller] > div').append(d);});
await p.click('button:has-text("Preview")'); await p.waitForTimeout(450);
console.log('  ', JSON.stringify(await p.evaluate(()=>{const d=document.querySelector('[data-stage] [role=dialog]'); const z=document.getElementById('zbomb').getBoundingClientRect(); const top=document.elementFromPoint(z.x+5,z.y+5); const sc=document.querySelector('[data-scroller]');
  return {inSlot: !!d.closest('[data-stage-portal]'), inStage: !!d.closest('[data-stage]'), coversScreen: d.getBoundingClientRect().width===innerWidth && d.getBoundingClientRect().height===innerHeight,
          aboveZ99999: !!top.closest('[role=dialog]'), focus: document.activeElement.textContent, scrollerInert: sc.inert, scrollerOverflow: getComputedStyle(sc).overflowY,
          overlayAfterSlot: !!document.querySelector('[data-stage-portal] ~ [data-layer=overlay], [data-stage-portal] ~ * [data-layer=overlay]')};})));
const tabs=[]; for (let i=0;i<5;i++){ await p.keyboard.press('Tab'); tabs.push(await p.evaluate(()=>{const a=document.activeElement; return (a.closest('[role=dialog]')?'dialog:':a.closest('nav')?'navbar:':a.closest('[data-stage]')?'PAGE:':'other:')+a.textContent.trim().slice(0,18)})); }
const st=[]; for (let i=0;i<2;i++){ await p.keyboard.press('Shift+Tab'); st.push(await p.evaluate(()=>{const a=document.activeElement; return (a.closest('[role=dialog]')?'dialog:':'OUTSIDE:')+a.textContent.trim().slice(0,18)})); }
console.log('   Shift+Tab x2 ->', st.join(' | '));
console.log('   Tab x5 ->', tabs.join(' | '));
await p.keyboard.press('Escape'); await p.waitForTimeout(150);
console.log('   Escape +150ms: still mounted:', await p.evaluate(()=>!!document.querySelector('[data-stage] [role=dialog]')), '| focus:', await p.evaluate(()=>document.activeElement.textContent), '| scroller inert:', await p.evaluate(()=>document.querySelector('[data-scroller]').inert));
await p.waitForTimeout(500); console.log('   +650ms: mounted:', await p.evaluate(()=>!!document.querySelector('[data-stage] [role=dialog]')));
await p.click('button:has-text("Preview")'); await p.waitForTimeout(500);
await p.click('[role=dialog] a'); await p.waitForTimeout(250);
console.log('   link inside, +250ms:', await stages(), '| dialog lives in:', await p.evaluate(()=>[...document.querySelectorAll('[data-stage] [role=dialog]')].map(d=>d.closest('[data-stage]').dataset.path+':'+d.closest('[data-stage]').dataset.stage).join(',')));
await final('  1');

console.log('### 2. Floating button (/reserve): scroll, then radial reveal');
await p.goto(base+'/reserve'); await p.waitForTimeout(900);
const btn=()=>p.evaluate(()=>{const a=[...document.querySelectorAll('[data-stage-portal] a')].find(a=>a.textContent.includes('Plan')); if(!a) return 'none'; const r=a.getBoundingClientRect(); return `right=${Math.round(r.right)} bottom=${Math.round(r.bottom)} in ${a.closest('[data-stage]').dataset.path}:${a.closest('[data-stage]').dataset.stage}`});
console.log('   before scroll:', await btn());
await p.evaluate(()=>{const c=document.querySelector('[data-scroller] > div'); c.style.minHeight='300vh'; document.querySelector('[data-scroller]').scrollTop=900;}); await p.waitForTimeout(100);
console.log('   after scroll :', await btn(), '| scrollTop', await p.evaluate(()=>document.querySelector('[data-scroller]').scrollTop));
await p.evaluate(()=>{document.querySelector('[data-scroller]').scrollTop=0; document.querySelector('[data-scroller] > div').style.minHeight='';});
await p.mouse.move(1180,740);
await p.evaluate(()=>[...document.querySelectorAll('[data-stage-portal] a')].find(a=>a.textContent.includes('Plan')).click());
await p.waitForTimeout(500);
console.log('   +500ms', await stages(), '| button:', await btn(), '| old stage hole:', await p.evaluate(()=>document.querySelector('[data-stage=exiting]')?.style.getPropertyValue('--hole')));
await p.screenshot({path:'shots/portal2-reveal.png'});
await final('  2');

console.log('### 3. Sheet (/glasshouse/enquire): link inside -> slider');
await p.goto(base+'/glasshouse/enquire'); await p.waitForTimeout(900);
await p.click('button:has-text("Request a callback")'); await p.waitForTimeout(150);
console.log('   +150ms panel x:', await p.evaluate(()=>Math.round(document.querySelector('[data-panel]').getBoundingClientRect().x)), '| focus:', await p.evaluate(()=>document.activeElement.textContent));
await p.waitForTimeout(500); console.log('   open panel x:', await p.evaluate(()=>Math.round(document.querySelector('[data-panel]').getBoundingClientRect().x)));
await p.click('[role=dialog] a');
for (const t of [300,700]) { await p.waitForTimeout(t===300?300:400); console.log(`   +${t}ms`, await stages(), '| sheet panel x/w:', await p.evaluate(()=>{const pn=document.querySelector('[data-stage=exiting] [data-panel]'); if(!pn) return 'gone'; const r=pn.getBoundingClientRect(); return Math.round(r.x)+'/'+Math.round(r.width)})); }
await p.screenshot({path:'shots/portal2-slider.png'});
await final('  3');

console.log('### 4. Interrupt: open lightbox, click link, then Index at +200ms (curtain)');
await p.goto(base+'/atelier/work'); await p.waitForTimeout(900);
await p.click('button:has-text("Preview")'); await p.waitForTimeout(400); await p.click('[role=dialog] a'); await p.waitForTimeout(200);
await p.evaluate(()=>[...document.querySelectorAll('a[href="/"]')].filter(a=>!a.closest('[inert]')).at(-1).click());
await final('  4', 4000);

console.log('### 5. spam x2');
for (const i of [0,1]) { await p.locator('button',{hasText:'Spam'}).click(); await p.waitForTimeout(150*8+4000); await final('  5.'+i, 0); }
console.log('errors/warnings:', errs);
await b.close();})();
