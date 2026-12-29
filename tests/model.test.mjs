import assert from "node:assert/strict";
import{test}from "node:test";
import{PLATES,INKS,DEFAULT,layout,color,normalize,createHistory}from "../site/model.mjs";
// Independent oracle counts unique unit cells using integer center tests.
function oracle(s){
  const areas=Array(16).fill(0),cells=[];
  for(let y=0;y<10;y++)for(let x=0;x<10;x++){
    let mask=0;
    PLATES[s.plate].forEach(([a,b,c,d],i)=>{
      const dx=i===s.layer?s.dx:0,dy=i===s.layer?s.dy:0;
      if(Math.floor(s.mask/2**i)%2&&x>=a+dx&&x<c+dx&&y>=b+dy&&y<d+dy)mask+=2**i;
    });
    areas[mask]++;cells.push({x,y,mask});
  }
  return {areas,cells};
}
// Exact integer rational rounding, independent from floating product/division.
function rgb(mask){
  const selected=INKS.filter((_,i)=>Math.floor(mask/2**i)%2);
  if(!selected.length)return [255,255,255];
  const den=255n**BigInt(selected.length-1);
  return [0,1,2].map(c=>{
    const num=selected.reduce((s,p)=>s*BigInt(p[c]),1n);
    return Number((2n*num+den)/(2n*den));
  });
}
test("all plates, layer moves, masks and exact color",()=>{
  for(let mask=0;mask<16;mask++)assert.deepEqual(color(mask),rgb(mask));
  for(const plate of Object.keys(PLATES))for(let layer=0;layer<4;layer++){
    for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let mask=0;mask<16;mask++){
      const s={plate,layer,dx,dy,mask},m=layout(s),o=oracle(s),exp=o.areas;
      assert.deepEqual(m.areas,exp);assert.equal(m.covered,100-exp[0]);
      assert.equal(m.allFour,exp[15]);
      assert.equal(m.selectedArea,o.cells.filter(c=>Math.floor(c.mask/2**layer)%2).length);
      for(const c of o.cells){
        const covering=m.regions.filter(r=>c.x>=r.x&&c.x<r.x+r.width&&
          c.y>=r.y&&c.y<r.y+r.height);
        assert.equal(covering.length,1);assert.equal(covering[0].mask,c.mask);
      }assert.equal(m.areas.reduce((a,b)=>a+b),100);
      for(const r of m.regions){
        assert.ok(r.width>0&&r.height>0);assert.deepEqual(r.color,rgb(r.mask));
      }
      assert.equal(m.regions.reduce((a,r)=>a+r.width*r.height,0),100);
    }
  }
});
test("bounded state and history",()=>{
  assert.deepEqual(normalize({plate:"bad",layer:20,dx:8,dy:-8,mask:99}),
    {plate:"block",layer:3,dx:1,dy:-1,mask:15});
  const h=createHistory();assert.deepEqual(h.current,DEFAULT);
  assert.equal(h.apply(DEFAULT),false);assert.equal(h.apply({...DEFAULT,dx:1}),true);
  assert.equal(h.undo(),true);assert.deepEqual(h.current,DEFAULT);
  h.apply({...DEFAULT,mask:0});h.reset();assert.equal(h.canUndo,false);
});
