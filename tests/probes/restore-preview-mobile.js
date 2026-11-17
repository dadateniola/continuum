// Starter site: reveals above a restored scroll position, the index hover preview, mobile.
const { chromium } = require('playwright');
const port = process.argv[2] || 3230, shots = process.argv[3];
(async()=>{const b=await chromium.launch();
const errs=[]; const watch=(p)=>{p.on('pageerror',e=>errs.push('PAGEERROR '+e.message)); p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push('CONSOLE '+m.text().slice(0,200))});};
const base='http://localhost:'+port;
// Reveals still hidden that are already on screen or scrolled past (should be none)
const hiddenReveals=(p)=>p.evaluate(()=>{const a=document.querySelector('[data-stage=active]'); return [...a.querySelectorAll('[data-reveal]')].filter(e=>{const cs=getComputedStyle(e); const r=e.getBoundingClientRect(); return r.top<innerHeight*0.85 && (cs.clipPath.includes('100%')||Number(cs.opacity)<0.05)}).map(e=>e.dataset.reveal+':'+(e.textContent.trim().slice(0,20)||e.querySelector('img')?.alt.slice(0,20)))});
{ const p=await (await b.newContext({viewport:{width:1440,height:900}})).newPage(); watch(p);
  await p.goto(base+'/'); await p.waitForTimeout(4800);
  console.log('### 1. Restore: home scrolled deep, open a card, Back, then scroll to the top');
  await p.evaluate(()=>{const s=document.querySelector('[data-stage=active] [data-scroller]'); s.scrollTop=document.querySelector('[data-stage=active] [data-shared="project-station-exit"]').getBoundingClientRect().top+s.scrollTop-200;}); await p.waitForTimeout(1500);
  await p.evaluate(()=>document.querySelector('[data-stage=active] a[href="/projects/station-exit"]').click()); await p.waitForTimeout(2500);
  await p.goBack(); await p.waitForTimeout(2600);
  console.log('  restored at', await p.evaluate(()=>document.querySelector('[data-stage=active] [data-scroller]').scrollTop));
  console.log('  hidden reveals at the restored position:', JSON.stringify(await hiddenReveals(p)));
  console.log('### 2. Projects index: hover preview');
  await p.goto(base+'/projects'); await p.waitForTimeout(4800);
  // The index row (not the grid card, which holds the shared image)
  const row=await p.evaluate(()=>{const a=[...document.querySelectorAll('[data-stage=active] a[href="/projects/red-line"]')].find(a=>!a.querySelector('[data-shared]')); a.scrollIntoView({block:'center'}); const r=a.getBoundingClientRect(); return {x:r.x+r.width*0.4,y:r.y+r.height/2}});
  await p.waitForTimeout(800);
  await p.mouse.move(row.x-100,row.y-20); await p.mouse.move(row.x,row.y,{steps:8}); await p.waitForTimeout(900);
  console.log('  preview:', await p.evaluate(()=>{const pr=document.querySelector('[data-stage=active] [data-stage-portal] > div'); const cs=getComputedStyle(pr); return `vis=${cs.visibility} img=${pr.querySelector('img')?.alt.slice(0,30)} in portal=${!!pr.closest('[data-stage-portal]')}`}));
  if(shots) await p.screenshot({path:shots+'/u-preview.png'});
  console.log('  hidden reveals on projects (scrolled):', (await hiddenReveals(p)).length);
}
{ const ctx=await b.newContext({...require('playwright').devices['iPhone 13']}); const p=await ctx.newPage(); watch(p);
  console.log('### 3. Mobile');
  await p.goto(base+'/'); await p.waitForTimeout(4800); if(shots) await p.screenshot({path:shots+'/m-home.png'});
  await p.locator('header button',{hasText:'Menu'}).click(); await p.waitForTimeout(1400); if(shots) await p.screenshot({path:shots+'/m-menu.png'});
  await p.locator('#site-menu a[href="/projects"]').click(); await p.waitForTimeout(2600); if(shots) await p.screenshot({path:shots+'/m-projects.png'});
  await p.evaluate(()=>document.querySelector('[data-stage=active] a[href="/projects/wisteria-season"]').click()); await p.waitForTimeout(2800); if(shots) await p.screenshot({path:shots+'/m-project.png'});
  console.log('  horizontal overflow:', await p.evaluate(()=>{const s=document.querySelector('[data-stage=active] [data-scroller]'); return s.scrollWidth>s.clientWidth}));
}
console.log('errors/warnings:', errs); await b.close();})();
