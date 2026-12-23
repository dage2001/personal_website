import {symbolBounds} from './source-bounds.js';
import {fitSymbol} from './layout-template.js';
import {restoreProjectScene} from './project-file.js';
import {manualUnits} from './manual-groups.js';
import {RoutingScene,pointOnWire} from './routing-model.js';
import {simplifyNetGeometry} from './net-geometry.js';

const translate=(n,x,y)=>({...n,x,y,ports:n.ports.map(p=>({...p,x:p.x+x-n.x,y:p.y+y-n.y}))});
const intersects=(n,s)=>Math.max(s.a.x,s.b.x)>=n.x&&Math.min(s.a.x,s.b.x)<=n.x+n.width&&Math.max(s.a.y,s.b.y)>=n.y&&Math.min(s.a.y,s.b.y)<=n.y+n.height;

// Start near existing neighbours. A clear margin to the right is always available as a last resort.
function placeNew(n,placed,groups,segments,step,compact){
  const units=manualUnits(placed.map(m=>symbolBounds(m,compact)),groups),bits=new Set(n.ports.map(p=>p.bit));
  const adjacent=placed.flatMap(c=>c.ports.filter(p=>bits.has(p.bit)));
  const free=(x,y)=>{
    const q=translate(n,x,y),box=symbolBounds(q,compact);
    return !units.some(m=>m.x<=box.x+box.width+step&&m.x+m.width>=box.x-step&&m.y<=box.y+box.height+step&&m.y+m.height>=box.y-step)
      &&!segments.some(s=>intersects(box,s)||q.ports.some(p=>pointOnWire(p,s)))&&q.ports.every(p=>p.x%step===0&&p.y%step===0)?q:null;
  };
  for(const anchor of [n,...adjacent.slice(0,6)]){
    const x=n.x+Math.round((anchor.x-n.x)/step)*step,y=n.y+Math.round((anchor.y-n.y)/step)*step;
    for(let i=0;i<=12;i++)for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
      const q=free(x+dx*i*step*3,y+dy*i*step*3);if(q)return q;
    }
  }
  const right=Math.max(0,...units.map(m=>m.x+m.width),...segments.map(s=>Math.max(s.a.x,s.b.x)));
  return translate(n,n.x+Math.ceil((right+16-n.x)/step)*step,n.y);
}

export function reconcileSnapshot(previous,base,validLabels,step=4,compact=false){
  const old=new Map(previous.components.map(n=>[n.id,n])),placed=[],added=[];
  for(const n of base.components){
    const before=old.get(n.id),part=before&&fitSymbol(before,n);
    if(part)placed.push(part);else added.push(n);
  }
  if(!placed.some(n=>!n.decoration))return null;
  const keep=new Set(placed.map(n=>n.id));
  const groups=(previous.manualGroups||[]).map(g=>({...g,members:g.members.filter(id=>keep.has(id))})).filter(g=>g.members.length>=2);
  const mapping=new Map(),changed=new Set(),byBit=new Map();
  for(const n of placed)for(const p of n.ports){
    const before=old.get(n.id).ports.find(q=>q.pin===p.pin);
    if(!mapping.has(before.bit))mapping.set(before.bit,new Set());
    mapping.get(before.bit).add(p.bit);
    if(!byBit.has(p.bit))byBit.set(p.bit,[]);
    byBit.get(p.bit).push(p);
  }
  for(const n of previous.components)if(!keep.has(n.id))for(const p of n.ports)changed.add(p.bit);
  const replacements=new Map();
  for(const [bit,nets]of mapping){
    if(nets.size!==1)continue; // A split cannot inherit a wire that would short the new nets.
    const [next]=nets;
    if(!changed.has(bit))continue;
    const oldWires=previous.segments.filter(s=>s.bit===bit);
    const {segments}=simplifyNetGeometry(oldWires,byBit.get(next),[],{partial:true,keepBreaks:true});
    replacements.set(bit,segments.map(s=>({...s,bit:next})));
  }
  const segments=previous.segments.flatMap(s=>{
    const nets=mapping.get(s.bit);if(nets?.size!==1)return [];
    if(replacements.has(s.bit)){const wires=replacements.get(s.bit);replacements.set(s.bit,[]);return wires;}
    return [{...s,bit:[...nets][0]}];
  });
  for(const n of added)placed.push(placeNew(n,placed,groups,segments,step,compact));
  const scene=new RoutingScene({...base,components:placed,segments},{step});
  const pins=scene.pins();
  scene.segments=scene.segments.filter(s=>!pins.some(p=>p.bit!==s.bit&&pointOnWire(p,s)));
  // Newly added terminals and split/merged nets intentionally remain flywires.
  // Only an explicit Auto-route may complete a user's unfinished work.
  scene.manualGroups=groups;
  scene.labelOverrides=(previous.labelOverrides||[]).filter(l=>keep.has(l.owner)&&validLabels.has(l.id));
  return restoreProjectScene(base,scene.snapshot(),step);
}
