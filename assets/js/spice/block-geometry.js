import {pointOnWire,RoutingScene} from './routing-model.js';
import {groupCollision} from './manual-groups.js';

export const shapes=['rectangle','rounded','circle','triangle'];
const identity=[1,0,0,1,0,0];
export function blockBase(base,n){
  if(!n.blockShape)return base;
  const rotated=!!n.editorMatrix?.[1],width=rotated?n.height:n.width,height=rotated?n.width:n.height;
  if(!base.isBlock||!shapes.includes(n.blockShape)||[width,height].some(v=>v<48||v>8192||v%4))throw Error('Invalid block shape or size.');
  const ports=base.ports.map(p=>({...p}));
  for(const side of ['NORTH','SOUTH','WEST','EAST']){
    const vertical=side==='WEST'||side==='EAST',axis=vertical?'y':'x',span=vertical?height:width;
    const row=ports.filter(p=>p.side===side).sort((a,b)=>a[axis]-b[axis]);
    if(span<Math.min(vertical?base.height:base.width,16*(row.length+1)))throw Error('Block too small for its pins.');
    row.forEach((p,i)=>{
      if(span!==(vertical?base.height:base.width))p[axis]=base[axis]+4*Math.round(span*(i+1)/(row.length+1)/4);
      if(vertical)p.x=base.x+(side==='WEST'?0:width);
      else p.y=base.y+(side==='NORTH'?0:height);
    });
  }
  return {...base,width,height,ports,blockShape:n.blockShape};
}

// Walk only the first straight run. Stop at other pins and at shared branches,
// including taps that land in the middle of an unsplit manual segment.
export function detachBlock(scene,n){
  const rest=scene.pins().filter(p=>p.owner!==n.id),out=[];
  for(const net of scene.connectivity()){
    const ends=n.ports.filter(p=>p.bit===net.bit);
    if(!ends.length){out.push(...net.segments);continue;}
    const same=(a,b)=>a.x===b.x&&a.y===b.y,key=p=>p.x+','+p.y;
    const edges=[],adj=new Map();
    for(const s of net.segments){
      const points=net.points.filter(p=>pointOnWire(p,s)).sort((a,b)=>a.x-b.x||a.y-b.y);
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],edge={a,b,bit:s.bit,original:s};edges.push(edge);
        for(const p of [a,b]){if(!adj.has(key(p)))adj.set(key(p),[]);adj.get(key(p)).push(edge);}
      }
    }
    const removed=new Set(),changed=new Set();
    for(const end of ends){
      let p=end,prev;
      while(!rest.some(q=>q.bit===net.bit&&same(q,p))){
        const next=(adj.get(key(p))||[]).filter(e=>e!==prev);
        if(next.length!==1)break;
        const e=next[0];
        if(prev&&(prev.a.x===prev.b.x)!==(e.a.x===e.b.x))break;
        removed.add(e);changed.add(e.original);prev=e;p=same(e.a,p)?e.b:e.a;
      }
    }
    for(const s of net.segments)if(!changed.has(s))out.push(s);
    for(const e of edges)if(changed.has(e.original)&&!removed.has(e)){
      const {a,b,bit}=e;out.push({a:{x:a.x,y:a.y},b:{x:b.x,y:b.y},bit});
    }
  }
  return out;
}

export function editBlock(scene,base,id,box,shape){
  const old=scene.components.find(n=>n.id===id);
  if(!old||!base?.isBlock)throw Error('Select a subcircuit.');
  if((old.blockShape||'rounded')===shape&&['x','y','width','height'].every(k=>box[k]===undefined||old[k]===box[k]))return false;
  const n={...old,...box,blockShape:shape},local=blockBase(base,n);
  const [a,b,c,d]=old.editorMatrix||identity,tx=a<0||c<0?n.width:0,ty=b<0||d<0?n.height:0;
  if(old.editorMatrix)n.editorMatrix=[a,b,c,d,tx,ty];
  n.ports=local.ports.map(p=>{
    const x=p.x-base.x,y=p.y-base.y;
    return {...p,x:n.x+a*x+c*y+tx,y:n.y+b*x+d*y+ty,side:old.ports.find(q=>q.pin===p.pin).side};
  });
  const components=scene.components.map(m=>m===old?n:m),segments=detachBlock(scene,old);
  const candidate=new RoutingScene({components,segments},{step:scene.step});
  if(components.some(m=>m!==n&&n.x<m.x+m.width&&m.x<n.x+n.width&&n.y<m.y+m.height&&m.y<n.y+n.height)||
    groupCollision(components,scene.manualGroups)||segments.some(s=>!candidate.validSegment(s,s.bit))||
    n.ports.some(p=>!candidate.onGrid(p)||candidate.pins().some(q=>q.bit!==p.bit&&q.x===p.x&&q.y===p.y)))
    throw Error('Block resize blocked by a component, group or wire.');
  scene.remember();scene.components=components;scene.segments=segments;return true;
}
