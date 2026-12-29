const freeze=a=>Object.freeze(a.map(r=>Object.freeze(r)));
export const PLATES=Object.freeze({
  block:freeze([[1,1,6,6],[4,1,9,6],[1,4,6,9],[4,4,9,9]]),
  stripe:freeze([[1,0,4,10],[3,1,7,9],[6,0,9,10],[0,4,10,6]]),
  corner:freeze([[0,0,6,6],[4,0,10,5],[0,5,7,10],[5,4,10,10]]),
  cross:freeze([[1,3,9,7],[3,1,7,9],[2,2,8,8],[4,0,6,10]])
});
export const INKS=freeze([[221,120,70],[95,165,180],[220,202,80],[110,100,160]]);
export const DEFAULT=Object.freeze({plate:"block",layer:0,dx:0,dy:0,mask:15});
function bound(v,lo,hi,fallback){
  const n=Number(v);return Number.isFinite(n)?Math.max(lo,Math.min(hi,Math.round(n))):fallback;
}
export function normalize(s){
  return {plate:Object.hasOwn(PLATES,s.plate)?s.plate:DEFAULT.plate,
    layer:bound(s.layer,0,3,0),dx:bound(s.dx,-1,1,0),dy:bound(s.dy,-1,1,0),
    mask:bound(s.mask,0,15,15)};
}
export function color(mask){
  const active=INKS.filter((_,i)=>mask&(1<<i));
  return [0,1,2].map(c=>active.length?Math.round(
    active.reduce((a,ink)=>a*ink[c],1)/255**(active.length-1)):255);
}
export function layout(state){
  const s=normalize(state),clamp=v=>Math.max(0,Math.min(10,v));
  const rects=PLATES[s.plate].map(([x1,y1,x2,y2],i)=>{
    const dx=i===s.layer?s.dx:0,dy=i===s.layer?s.dy:0;
    return [clamp(x1+dx),clamp(y1+dy),clamp(x2+dx),clamp(y2+dy)];
  });
  const xs=[0,10],ys=[0,10];
  rects.forEach(([x1,y1,x2,y2],i)=>{
    if(s.mask&(1<<i)){xs.push(x1,x2);ys.push(y1,y2);}
  });
  const unique=a=>[...new Set(a)].sort((a,b)=>a-b);
  const X=unique(xs),Y=unique(ys),areas=Array(16).fill(0),regions=[];
  for(let y=0;y<Y.length-1;y++)for(let x=0;x<X.length-1;x++){
    const [x1,x2,y1,y2]=[X[x],X[x+1],Y[y],Y[y+1]];
    const cx=(x1+x2)/2,cy=(y1+y2)/2;
    let mask=0;
    rects.forEach(([a,b,c,d],i)=>{
      if((s.mask&(1<<i))&&cx>=a&&cx<c&&cy>=b&&cy<d)mask|=1<<i;
    });
    const area=(x2-x1)*(y2-y1);areas[mask]+=area;
    regions.push({x:x1,y:y1,width:x2-x1,height:y2-y1,mask,color:color(mask)});
  }
  return {state:s,rects,regions,areas,covered:100-areas[0],allFour:areas[15],
    selectedArea:areas.reduce((a,v,i)=>a+((i&(1<<s.layer))?v:0),0)};
}
export function createHistory(initial=DEFAULT){
  let current=normalize(initial),past=[];
  return{
    get current(){return {...current};},
    get canUndo(){return past.length>0;},
    apply(next){
      next=normalize(next);
      if(Object.keys(next).every(k=>next[k]===current[k]))return false;
      past=[...past,current].slice(-30);current=next;return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){past=[];current=normalize(DEFAULT);}
  };
}
