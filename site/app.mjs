import{PLATES,DEFAULT,normalize,layout,createHistory}from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search).get("study");
const history=createHistory({...DEFAULT,plate:Object.hasOwn(PLATES,query)?query:DEFAULT.plate});
const plate=$("plate"),layer=$("layer"),dx=$("dx"),dy=$("dy");
const toggles=[0,1,2,3].map(i=>$("ink-"+i)),ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  return e;
}
function draft(){return normalize({plate:plate.value,layer:layer.value,dx:dx.value,dy:dy.value,
  mask:toggles.reduce((a,e,i)=>a+(e.checked?1<<i:0),0)});}
function reportDraft(){
  const d=draft(),c=history.current;
  $("draft-status").textContent=Object.keys(d).every(k=>d[k]===c[k])?
    "Applied settings":"Draft differs from applied settings";
}
function paint(){
  const m=layout(history.current),out=$("regions"),outlines=$("outlines"),table=$("rows");
  out.replaceChildren();outlines.replaceChildren();table.replaceChildren();
  for(const r of m.regions){
    out.append(node("rect",{x:30+r.x*34,y:30+r.y*34,width:r.width*34,height:r.height*34,
      fill:"rgb("+r.color.join(",")+")","data-mask":r.mask}));
  }
  m.rects.forEach(([x1,y1,x2,y2],i)=>{
    if(m.state.mask&(1<<i))
      outlines.append(node("rect",{x:30+x1*34,y:30+y1*34,width:(x2-x1)*34,
        height:(y2-y1)*34,"data-layer":i,class:i===m.state.layer?"chosen":""}));
  });
  m.areas.forEach((area,mask)=>{
    const tr=document.createElement("tr");
    for(const value of [mask.toString(2).padStart(4,"0"),area]){
      const td=document.createElement("td");td.textContent=String(value);tr.append(td);
    }
    table.append(tr);
  });
  $("applied").textContent=m.state.plate+" / layer "+(m.state.layer+1)+
    " / "+m.state.dx+", "+m.state.dy;
  $("covered").textContent=String(m.covered);$("all-four").textContent=String(m.allFour);
  $("selected-area").textContent=String(m.selectedArea);
  $("mask").textContent=m.state.mask.toString(2).padStart(4,"0");
  $("undo").disabled=!history.canUndo;
}
function sync(){
  const s=history.current;plate.value=s.plate;layer.value=String(s.layer);
  dx.value=String(s.dx);dy.value=String(s.dy);
  toggles.forEach((e,i)=>e.checked=Boolean(s.mask&(1<<i)));reportDraft();paint();
}
for(const e of [plate,layer,dx,dy,...toggles])e.addEventListener("change",reportDraft);
$("apply").addEventListener("click",()=>{history.apply(draft());sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();sync();});
sync();
