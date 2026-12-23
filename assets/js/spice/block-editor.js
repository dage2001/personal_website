import {shapes,editBlock,moveBlockPin,snapBlockPin} from './block-geometry.js';
const ns='http://www.w3.org/2000/svg';
function make(tag,attrs){
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
  return e;
}
const icons=['<rect x="3" y="4" width="18" height="16"/>','<rect x="3" y="4" width="18" height="16" rx="5"/>','<circle cx="12" cy="12" r="9"/>','<path d="M5 3 21 12 5 21Z"/>'];
export function drawBlock(g,n){
  if(!n.blockShape)return;
  const w=n.width,h=n.height,cx=w/2,cy=h/2,rx=cx-4,ry=cy-4;
  const [a,b]=n.editorMatrix||[1,0];
  const triangle=n.blockShape==='triangle',circle=n.blockShape==='circle';
  const radius=Math.min(rx,ry);
  const vertices=[[1,0],[-1,1],[-1,-1]].map(([u,v])=>[cx+rx*(a*u-b*v),cy+ry*(b*u+a*v)]);
  const body=triangle?make('polygon',{points:vertices.map(p=>p.join(',')).join(' ')}):
    circle?make('circle',{cx,cy,r:radius}):make('rect',{x:4,y:4,width:w-8,height:h-8,rx:n.blockShape==='rounded'?8:0});
  body.setAttribute('class','subckt-body');
  g.querySelector('.subckt-body')?.remove();g.prepend(body);
  const pins=[...g.querySelectorAll('g')].filter(e=>e.hasAttribute('s:pid'));
  for(const p of n.ports){
    const x=p.x-n.x,y=p.y-n.y,dx=x-cx,dy=y-cy;
    const u=dx/rx,v=dy/ry;
    // Intersect the ray from the centre with the outline, including rotated triangles.
    const t=circle?radius/Math.hypot(dx,dy):triangle?1/Math.max(-a*u-b*v,a*u+b*v+2*Math.abs(-b*u+a*v)):0;
    const px=t?cx+t*dx:Math.max(4,Math.min(w-4,x)),py=t?cy+t*dy:Math.max(4,Math.min(h-4,y));
    const pin=pins.find(e=>e.getAttribute('s:pid')===p.pin);
    const lead=g.querySelector('[data-pin-lead="'+CSS.escape(p.pin)+'"]');
    const text=g.querySelector('[data-grid-pin-label="'+CSS.escape(p.pin)+'"]');
    pin.setAttribute('s:x',x);pin.setAttribute('s:y',y);
    pin.setAttribute('s:position',({WEST:'left',EAST:'right',NORTH:'top',SOUTH:'bottom'})[p.side]);
    lead.setAttribute('d','M'+x+' '+y+' L'+px+' '+py);
    lead.setAttribute('data-inner-x',px);lead.setAttribute('data-inner-y',py);
    body.after(lead);g.append(pin);
    if(text){
      // Keep the original text order so label overrides stay bound to the same pins.
      text.style.paintOrder='stroke';text.style.stroke='#fff';text.style.strokeWidth='2.5px';
      const left=p.side==='WEST',right=p.side==='EAST';
      text.setAttribute('x',left?10:right?w-10:x);
      text.setAttribute('y',left||right?y-4:p.side==='NORTH'?17:h-9);
      text.setAttribute('text-anchor',left?'start':right?'end':'middle');
    }
  }
}

export function blockEditor(preview,$,state,select,render,message){
  const menu=document.createElement('div');
  menu.id='spice-shape-menu';menu.setAttribute('role','toolbar');menu.setAttribute('aria-label','Block shape');
  menu.hidden=true;$('app').append(menu);
  let drag=null;
  const close=()=>{menu.hidden=true;};
  function commit(box,shape){
    const {scene,n,base}=state();close();if(!n)return;
    try{if(editBlock(scene,base,n.id,box,shape))message('Symbol updated. Detached pin connections are shown as flywires.');}
    catch(error){message(error.message,{severity:'warning'});}
    render();
  }
  shapes.forEach((shape,i)=>{
    const button=document.createElement('button');button.type='button';button.dataset.shape=shape;
    button.title=['Rectangle','Rounded rectangle','Circle','Triangle'][i];
    button.setAttribute('aria-label',button.title);button.className='spice-icon-button';
    button.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">'+icons[i]+'</svg>';
    button.onclick=()=>{commit({},shape);preview.focus({preventScroll:true});};menu.append(button);
  });
  function reset(){close();drag=null;delete preview.dataset.isolating;}
  function overlay(){
    reset();
    const {svg,n,active}=state();if(!svg)return;
    for(const e of svg.querySelectorAll('[data-block-active]'))e.removeAttribute('data-block-active');
    if(!active||!n)return;
    preview.dataset.isolating='true';
    svg.getElementById('cell_'+n.id).dataset.blockActive='true';
    const layer=make('g',{'data-editor-overlay':'true','data-block-handles':'true',fill:'white',stroke:'#36775b'});
    layer.append(make('rect',{x:n.x,y:n.y,width:n.width,height:n.height,fill:'none','stroke-dasharray':'4 3','vector-effect':'non-scaling-stroke'}));
    const size=10/Math.hypot(svg.getScreenCTM().a,svg.getScreenCTM().b);
    for(const key of ['nw','n','ne','e','se','s','sw','w']){
      const x=n.x+n.width*(key.includes('w')?0:key.includes('e')?1:.5);
      const y=n.y+n.height*(key.includes('n')?0:key.includes('s')?1:.5);
      layer.append(make('rect',{x:x-size/2,y:y-size/2,width:size,height:size,'data-resize':key,'vector-effect':'non-scaling-stroke',style:'cursor:'+key+'-resize','pointer-events':'all'}));
    }
    // Pin grips are round. Move coincident square resize handles outside the edge.
    for(const h of layer.querySelectorAll('[data-resize]')){
      const key=h.dataset.resize;
      if(key.length!==1)continue;
      const x=+h.getAttribute('x')+size/2,y=+h.getAttribute('y')+size/2;
      if(n.ports.some(p=>Math.hypot(p.x-x,p.y-y)<size*1.4)){
        h.dataset.offset=key;h.setAttribute('transform',offset(key,size));
      }
    }
    for(const p of n.ports){
      const grip=make('circle',{cx:p.x,cy:p.y,r:size*.55,'data-block-pin':p.pin,
        fill:'#36775b',stroke:'white','stroke-width':1.5,'vector-effect':'non-scaling-stroke',
        style:'cursor:grab','pointer-events':'all'});
      const title=make('title',{});
      title.textContent='Drag pin '+(svg.getElementById('cell_'+n.id).querySelector('[data-grid-pin-label="'+CSS.escape(p.pin)+'"]')?.textContent||p.pin);
      grip.append(title);layer.append(grip);
    }
    svg.append(layer);
  }
  const offset=(key,size)=>'translate('+((key==='w'?-1:key==='e'?1:0)*size*1.5)+' '+((key==='n'?-1:key==='s'?1:0)*size*1.5)+')';
  const point=(event,svg)=>new DOMPoint(event.clientX,event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const stop=e=>{e.preventDefault();e.stopImmediatePropagation();};
  function choose(e){
    const {n}=state(),id=e.target.closest('[data-instance]')?.dataset.editorComponent||(e.target.closest('[data-block-handles]')?n?.id:null);
    if(!n&&id)select(id);
    else if(n&&!id&&!e.target.dataset.resize)select('');
    return id&&id===state().n?.id;
  }
  preview.addEventListener('pointerdown',e=>{
    const {active,n,svg}=state();if(!active||e.shiftKey||e.button!==0)return;
    stop(e);close();preview.focus({preventScroll:true});
    const dir=e.target.dataset.resize,pin=e.target.dataset.blockPin;
    if((!dir&&!pin)||!n){choose(e);return;}
    drag={dir,pin,start:point(e,svg),pointer:e.pointerId};
    preview.setPointerCapture(e.pointerId);
  },true);
  preview.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.pointer)return;
    stop(e);const {n,svg,scene}=state(),p=point(e,svg),{dir,start}=drag;
    if(drag.pin){
      const grip=svg.querySelector('[data-block-pin="'+CSS.escape(drag.pin)+'"]');
      const target=snapBlockPin(n,p,scene.step);
      drag.target=target;
      grip.setAttribute('cx',target.x);grip.setAttribute('cy',target.y);
      grip.setAttribute('fill',n.ports.some(q=>q.pin!==drag.pin&&q.x===target.x&&q.y===target.y)?'#ba493a':'#1465aa');
      grip.style.cursor='grabbing';grip.parentNode.append(grip);
      return;
    }
    const d=scene.snap({x:p.x-start.x,y:p.y-start.y});
    const x=n.x+(dir.includes('w')?Math.min(d.x,n.width-48):0),y=n.y+(dir.includes('n')?Math.min(d.y,n.height-48):0);
    const width=Math.max(48,n.width+n.x-x+(dir.includes('e')?d.x:0)),height=Math.max(48,n.height+n.y-y+(dir.includes('s')?d.y:0));
    drag.box={x,y,width,height};
    const layer=svg.querySelector('[data-block-handles]');
    layer.setAttribute('transform','translate('+x+' '+y+') scale('+width/n.width+' '+height/n.height+') translate('+(-n.x)+' '+(-n.y)+')');
  },true);
  preview.addEventListener('pointerup',e=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    stop(e);const {box,pin,target}=drag;drag=null;
    if(pin&&target){
      const {scene,base,n}=state();
      try{
        if(moveBlockPin(scene,base,n.id,pin,target))message('Moved '+n.id+'.'+pin+' to '+target.side.toLowerCase()+'.');
      }catch(error){message(error.message,{severity:'warning'});}
      render();
    }else if(box)commit(box,state().n.blockShape||'rounded');
  },true);
  preview.addEventListener('pointercancel',()=>{if(drag)render();},true);
  preview.addEventListener('contextmenu',e=>{
    if(!state().active)return;
    stop(e);if(!choose(e))return;
    menu.hidden=false;
    for(const b of menu.children)b.setAttribute('aria-pressed',String(b.dataset.shape===(state().n.blockShape||'rounded')));
    menu.style.left=Math.min(innerWidth-menu.offsetWidth-8,e.clientX)+'px';
    menu.style.top=Math.min(innerHeight-menu.offsetHeight-8,e.clientY)+'px';
  });
  document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))close();},true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden&&!e.altKey){stop(e);close();preview.focus({preventScroll:true});}},true);
  function rescale(){
    const {svg,active}=state();if(!active||!svg||drag)return;
    const m=svg.getScreenCTM(),size=10/Math.hypot(m.a,m.b);
    for(const grip of svg.querySelectorAll('[data-block-pin]'))grip.setAttribute('r',size*.55);
    for(const h of svg.querySelectorAll('[data-resize]')){
      if(h.dataset.offset)h.setAttribute('transform',offset(h.dataset.offset,size));
      const delta=(+h.getAttribute('width')-size)/2;
      h.setAttribute('x',+h.getAttribute('x')+delta);h.setAttribute('y',+h.getAttribute('y')+delta);
      h.setAttribute('width',size);h.setAttribute('height',size);
    }
  }
  new ResizeObserver(rescale).observe(preview);
  window.addEventListener('resize',close);
  $('app').addEventListener('spice:workspacechange',close);
  return {overlay,reset,rescale};
}
