import {sourceBox} from './source-bounds.js';
import {RoutingScene,pointOnWire} from './routing-model.js';
import {targets} from './label-layer.js';
import {simplifyNetGeometry} from './net-geometry.js';
import aPins from './ltspice-a-pins.json' with {type:'json'};

const ns='http://www.w3.org/2000/svg';
const unused=name=>/(?:^|[_./-])(?:unused|n[./]?c|no[_-]?connect|unconnected|dnp)\d*(?:$|[_./-])/i.test(name||'');
const pinId=(id,pin)=>id+'.'+pin;
const hide=node=>{node.setAttribute('data-view-hidden','');node.setAttribute('display','none');};
const path=(parent,d,kind)=>{
  const node=document.createElementNS(ns,'path');node.setAttribute('d',d);node.dataset.viewSymbol=kind;
  node.setAttribute('stroke-width','1.6');parent.append(node);return node;
};
export const levels=['Off','Transistors','Names','Values','Pins'];
export function labelLevel(c,node){
  if(node.classList.contains('ref'))return ['Q','M','J','Z'].includes(c?.kind)?1:2;
  if(node.hasAttribute('data-layout-label')&&c&&!c.synthetic)return 3;
  return 4;
}
export function sourceKind(c){
  if(!['V','I'].includes(c.kind))return null;
  return /\b(?:AC|SINE?|PULSE|PWL|EXP|SFFM|AM|TRNOISE|WAVEFILE|WAVE|RAND|NOISE)\b/i.test(c.value)?'port':'rail';
}

// Determine visibility from terminal identities, never from label overrides or the caller's pin aliases.
export function displayMask(circuit,{bulk,sources,unused:showUnused}){
  const parts=new Set(),pins=new Set(),replacements=new Map(),affected=new Set();
  if(bulk&&sources&&showUnused)return {parts,pins,replacements,affected};
  const referenced=new Set(circuit.components.flatMap(c=>[...c.controlSources||[],...c.coupledInductors||[]]));
  for(const c of circuit.components)for(const ref of c.value.matchAll(/\bI[x]?\(([^)]+)\)/gi))referenced.add(ref[1]);
  for(const c of circuit.components){
    // A block always exposes its full interface. Inside it, filter local ports normally.
    if(c.block)continue;
    const entries=Object.entries(c.terminals),name=c.layoutLabel||c.name;
    const explicitlyUnused=unused(name)||/^[a-z](?:unused|nc|dnp)\d*$/i.test(name);
    const isolated=entries.length&&entries.every(([,n])=>n!=='0'&&circuit.nodes[n].terminals.length===1)&&!referenced.has(c.name);
    if(!showUnused&&(explicitlyUnused||isolated))parts.add(c.name);
    if(!sources&&sourceKind(c))replacements.set(c.name,sourceKind(c));
    for(const [i,[pin,node]]of entries.entries()){
      const net=circuit.nodes[node];
      const fn=c.kind==='A'&&aPins[c.value.split(/\s+/)[0].toUpperCase()];
      const nc=unused(c.pinLabels?.[i])||unused(net.displayName.split('/').at(-1));
      const noPin=fn&&!Object.hasOwn(fn,i+1);
      if(parts.has(c.name)||!bulk&&c.kind==='M'&&pin==='B'||!showUnused&&(noPin||nc)||replacements.has(c.name)&&node==='0'){
        pins.add(pinId(c.name,pin));affected.add(node);
      }
    }
    if(!showUnused&&entries.length&&entries.every(([pin])=>pins.has(pinId(c.name,pin))))parts.add(c.name);
  }
  // Suppress dedicated body-bias supplies or ports only when no displayed load remains.
  if(!bulk)for(const c of circuit.components){
    if(!['V','I','PORT'].includes(c.kind)||referenced.has(c.name))continue;
    const signals=Object.values(c.terminals).filter(n=>n!=='0');
    if(!signals.length||!signals.every(n=>affected.has(n)&&circuit.nodes[n].terminals.every(t=>t.component===c.name||pins.has(pinId(t.component,t.pin)))))continue;
    parts.add(c.name);
    for(const [pin,node]of Object.entries(c.terminals)){pins.add(pinId(c.name,pin));affected.add(node);}
  }
  return {parts,pins,replacements,affected};
}

function replaceSource(g,c,kind,ports,mask,circuit){
  // Keep the original text slots, so a saved label always refers to the same owner/index.
  for(const node of g.querySelectorAll('path,circle,rect,polygon,line,polyline'))if(!node.hasAttribute('data-editor-body-hit'))hide(node);
  const visible=ports.filter(p=>!mask.pins.has(pinId(c.name,p.pin)));
  const names=[];
  for(const p of visible){
    const x=p.x,y=p.y,name=circuit.nodes[c.terminals[p.pin]].displayName.split('/').at(-1);
    names.push((visible.length>1?p.pin+' ':'')+name);
    if(kind==='rail')path(g,'M'+(x-16)+' '+y+'h32',kind);
    else {
      const shape=path(g,'M0 0 L-6 -5 H-16 V5 H-6 Z',kind);
      shape.setAttribute('transform','translate('+x+' '+y+') rotate('+({NORTH:-90,SOUTH:90,WEST:180,EAST:0}[p.side]||0)+')');
    }
  }
  const ref=g.querySelector('text.ref');
  if(ref)ref.textContent=names.join(' / ');
  if(visible.length===1)g.dataset.viewAnchor=JSON.stringify(sourceBox(visible[0],kind));
}

// Trim only branches that ended on a hidden pin. Shared supply and signal trunks survive.
function trimNets(svg,mask,circuit,pins){
  if(!mask.affected.size)return;
  const hits=new Map([...svg.querySelectorAll('[data-editor-wire]')].map(e=>[e.dataset.editorWire,e]));
  for(const name of mask.affected){
    const net=circuit.nodes[name],visible=pins.filter(p=>p.bit===net.bit&&!mask.pins.has(p.id));
    const elements=[...svg.children].filter(e=>e.dataset.net===name);
    const segments=elements.filter(e=>e.localName==='line').map(e=>({a:{x:+e.getAttribute('x1'),y:+e.getAttribute('y1')},b:{x:+e.getAttribute('x2'),y:+e.getAttribute('y2')},e}));
    const result=simplifyNetGeometry(segments,visible,[],{partial:true,keepBreaks:true});
    for(const e of elements)if(e.localName==='circle'&&!result.junctions.some(p=>p.x===+e.getAttribute('cx')&&p.y===+e.getAttribute('cy')))hide(e);
    for(const s of segments){
      const hit=hits.get(s.e.dataset.segmentIndex);
      const kept=result.segments.filter(t=>pointOnWire(t.a,s)&&pointOnWire(t.b,s));
      const length=t=>Math.abs(t.a.x-t.b.x)+Math.abs(t.a.y-t.b.y);
      if(Math.abs(kept.reduce((n,t)=>n+length(t),0)-length(s))<.001)continue;
      // A branch can join halfway along a manually drawn line. Clip its hit area too.
      for(const element of [s.e,hit].filter(Boolean)){
        for(const {a,b} of kept){
          const part=element.cloneNode(true);
          part.dataset.viewSymbol='branch';
          part.setAttribute('x1',a.x);part.setAttribute('y1',a.y);
          part.setAttribute('x2',b.x);part.setAttribute('y2',b.y);
          element.before(part);
        }
        hide(element);
      }
    }
    // Hidden pins may have joined two visible islands in the original flywire tree.
    const air=[...svg.querySelectorAll('[data-air-net]')].filter(e=>+e.dataset.airNet===net.bit);
    if(air.length){
      air.forEach(hide);
      const scene=new RoutingScene({
        components:visible.map(p=>({id:p.owner,ports:[p]})),
        segments:result.segments.map(s=>({...s,bit:net.bit}))
      });
      for(const {a,b} of scene.airwires()){
        const line=air[0].cloneNode(false);
        line.removeAttribute('display');line.removeAttribute('data-view-hidden');
        Object.assign(line.dataset,{viewSymbol:'flywire',fromPin:a.id||'',toPin:b.id||'',fromOwner:a.owner||'',toOwner:b.owner||''});
        line.setAttribute('x1',a.x);line.setAttribute('y1',a.y);line.setAttribute('x2',b.x);line.setAttribute('y2',b.y);
        air[0].parentNode.append(line);
      }
    }
    if(name==='0'&&!visible.some(p=>!p.decoration))for(const p of visible)if(p.decoration){
      hide(svg.getElementById('cell_'+p.owner));mask.pins.add(p.id);
    }
  }
}

export function applyDisplay(svg,circuit,options,labels){
  for(const shaft of svg.querySelectorAll('[data-mos-shaft]'))shaft.setAttribute('d',options.bulk?'M38,55 H58':'M38,70 H55');
  for(const node of svg.querySelectorAll('[data-mos-arrow]')){
    if(!node.dataset.originalArrow)node.dataset.originalArrow=node.getAttribute('d');
    node.setAttribute('d',options.bulk?node.dataset.originalArrow:node.dataset.mosArrow==='p'?'M46,68 L39,70 46,72 Z':'M47,68 L54,70 47,72 Z');
  }
  for(const node of svg.querySelectorAll('[data-view-anchor]'))node.removeAttribute('data-view-anchor');
  for(const node of svg.querySelectorAll('[data-view-symbol]'))node.remove();
  for(const node of svg.querySelectorAll('[data-view-hidden]')){node.removeAttribute('display');node.removeAttribute('data-view-hidden');}
  for(const t of svg.querySelectorAll('[data-source-ref]')){t.textContent=t.dataset.sourceRef;t.removeAttribute('data-source-ref');}
  const byName=new Map(circuit.components.map(c=>[c.name,c])),mask=displayMask(circuit,options),pins=[];
  const hidden=new Set(labels.filter(l=>l.hidden).map(l=>l.id));
  const style=svg.querySelector('style');
  if(style)style.textContent=style.textContent.replace(/font-family:[^;]+;/,"font-family:'"+options.font+"',Arial,sans-serif;")
    .replace(/font-size:[\d.]+px/,'font-size:'+options.fontSize+'px')
    .replace(/\.pin-label\s*\{font-size:[\d.]+px/,'.pin-label{font-size:'+Math.max(8,options.fontSize-2)+'px');
  if(mask.affected.size||mask.replacements.size){
    for(const g of svg.querySelectorAll('g[id^="cell_"]')){
      const owner=g.id.slice(5),c=byName.get(owner),ports=[];
      if(mask.parts.has(owner))hide(g);
      for(const node of g.querySelectorAll('g')){
        const pin=node.getAttribute('s:pid');if(!pin)continue;
        const id=pinId(owner,pin),bit=circuit.nodes[c?c.terminals[pin]:'0']?.bit;
        const coord=new DOMPoint(+node.getAttribute('s:x'),+node.getAttribute('s:y'));
        const local=coord.matrixTransform(g.getCTM().inverse().multiply(node.parentNode.getCTM()));
        const p=local.matrixTransform(svg.getCTM().inverse().multiply(g.getCTM()));
        pins.push({id,owner,pin,bit,x:Math.round(p.x*1000)/1000,y:Math.round(p.y*1000)/1000,decoration:!c});
        const w=+g.getAttribute('s:width'),h=+g.getAttribute('s:height');
        ports.push({pin,x:local.x,y:local.y,side:local.x<.01?'WEST':local.x>w-.01?'EAST':local.y<h/2?'NORTH':'SOUTH'});
        if(mask.pins.has(id))hide(node);
      }
      for(const node of g.querySelectorAll('[data-pin-lead],[data-grid-pin-label]')){
        if(mask.pins.has(pinId(owner,node.dataset.pinLead||node.dataset.gridPinLabel)))hide(node);
      }
      if(mask.replacements.has(owner)&&!mask.parts.has(owner)){
        const ref=g.querySelector('text.ref');if(ref)ref.dataset.sourceRef=ref.textContent;
        replaceSource(g,c,mask.replacements.get(owner),ports,mask,circuit);
      }
    }
    trimNets(svg,mask,circuit,pins);
    for(const e of svg.querySelectorAll('[data-editor-pin]'))if(mask.pins.has(e.dataset.editorPin))hide(e);
  }
  for(const {node,owner,id}of targets(svg)){
    const c=byName.get(owner);
    if(hidden.has(id)||(!(c?.block&&node.hasAttribute('data-grid-pin-label'))&&options.verbosity<labelLevel(c,node))||node.classList.contains('pin-label')&&!node.hasAttribute('data-layout-label')&&mask.pins.has(pinId(owner,node.textContent)))hide(node);
  }
}
