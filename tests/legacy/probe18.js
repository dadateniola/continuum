// Flicker check: every frame of a reduced-motion crossfade, for several pages.
// Fails if the entering page is ever painted at more than its expected
// opacity before fading, or if its opacity ever goes backwards.
const { chromium } = require('playwright');
const port = process.argv[2] || 3223;
(async()=>{const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1280,height:800}, reducedMotion:'reduce'}); const p=await ctx.newPage();
const errs=[]; p.on('pageerror',e=>errs.push(e.message));
const pairs=[['/','/atelier'],['/atelier','/atelier/work'],['/atelier/work','/atelier/work/kiln-and-co'],['/reserve','/reserve/collection'],['/reserve/collection','/reserve/journal/the-night-the-river-rose'],['/glasshouse','/glasshouse/collection']];
let failures=0;
for (const [from,to] of pairs) {
  await p.goto('http://localhost:'+port+from); await p.waitForTimeout(900);
  const frames = await p.evaluate(h=>new Promise(res=>{
    const out=[]; const t0=performance.now();
    const tick=()=>{ const e=document.querySelector('[data-stage=entering]'); const exiting=document.querySelectorAll('[data-stage=exiting]').length;
      out.push({t:performance.now()-t0, enter: e? +getComputedStyle(e).opacity : null, exiting});
      if (performance.now()-t0<450) requestAnimationFrame(tick); else res(out); };
    [...document.querySelectorAll('a[href="'+h+'"]')].at(-1).click(); requestAnimationFrame(tick);
  }), to);
  const ops = frames.filter(f=>f.enter!==null).map(f=>f.enter);
  const firstPainted = ops[0];
  const backwards = ops.some((v,i)=>i>0 && v < ops[i-1]-0.001);
  const ok = firstPainted <= 0.35 && !backwards;
  if(!ok) failures++;
  console.log(`${ok?'PASS':'FAIL'} ${from} -> ${to}: ${ops.length} frames entering, first painted op=${firstPainted?.toFixed(2)}, ${backwards?'GOES BACKWARDS':'only rises'} | ${ops.map(v=>v.toFixed(2)).join(' ')}`);
  await p.waitForTimeout(500);
}
console.log(failures? `${failures} FAILED` : 'all pass', '| errors:', errs);
await b.close();})();
