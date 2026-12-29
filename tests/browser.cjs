const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/chromatic-overprint-archive/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const areas=async(expected)=>{
    const a=await l("regions").locator("rect").evaluateAll(es=>es.map(e=>({
      mask:Number(e.dataset.mask),x:Number(e.getAttribute("x")),y:Number(e.getAttribute("y")),
      w:Number(e.getAttribute("width")),h:Number(e.getAttribute("height")),
      fill:getComputedStyle(e).fill
    })));
    const counts=Array(16).fill(0);
    for(const r of a){
      assert.ok(r.w>0&&r.h>0&&r.x>=30&&r.y>=30&&r.x+r.w<=370&&r.y+r.h<=370);
      counts[r.mask]+=r.w*r.h/(34*34);assert.notEqual(r.fill,"none");
    }
    assert.deepEqual(counts,expected);assert.equal(counts.reduce((a,b)=>a+b),100);
    const rows=await l("rows").locator("tr").evaluateAll(es=>es.map(e=>
      Number(e.lastElementChild.textContent)));
    assert.deepEqual(rows,expected);
  };
  const outline=async(expected)=>{
    const r=l("outlines").locator('rect[data-layer="0"]');
    const values=await r.evaluate(e=>["x","y","width","height"].map(k=>
      Number(e.getAttribute(k))));
    assert.deepEqual(values,expected);
  };
  await text("applied","block / layer 1 / 0, 0");
  await text("covered",64);await text("all-four",4);await text("selected-area",25);
  await areas([36,9,9,6,9,6,0,0,9,0,6,0,6,0,0,4]);await outline([64,64,170,170]);
  const r=l("regions").locator('rect[data-mask="15"]');
  const g=await r.evaluate(e=>({values:["x","y","width","height"].map(k=>
    Number(e.getAttribute(k))),color:getComputedStyle(e).fill}));
  assert.deepEqual(g,{values:[166,166,68,68],color:"rgb(31, 24, 10)"});
  await l("dx").focus();await page.keyboard.press("End");
  await l("dy").focus();await page.keyboard.press("End");
  assert.equal(await l("dx").inputValue(),"1");await text("covered",64);
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("applied","block / layer 1 / 1, 1");await text("covered",59);
  await areas([41,4,9,6,9,6,0,0,8,1,4,2,4,2,0,4]);await outline([98,98,170,170]);
  await l("ink-0").uncheck();await l("apply").click();
  await text("covered",55);await text("all-four",0);await text("selected-area",0);
  await text("mask","1110");assert.equal(await l("outlines").locator('rect[data-layer="0"]').count(),0);
  await areas([45,0,15,0,15,0,0,0,9,0,6,0,6,0,4,0]);
  await l("undo").click();await text("covered",59);await text("mask","1111");
  await l("reset").click();await text("covered",64);
  assert.equal(await l("undo").isDisabled(),true);await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=stripe"]').click();
  await text("applied","stripe / layer 1 / 0, 0");await text("covered",80);
  await text("all-four",0);await text("selected-area",30);
  await areas([20,18,12,6,18,0,6,0,4,4,4,2,4,0,2,0]);await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted overprint journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
