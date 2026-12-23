/** Two independent reveals share the selection, transform and history controls. */
export function createEditToolbar($){
  const modes=['edit','text'].map((name,i)=>({
    name,button:$(i?'label-edit':'interactive'),inner:$(name+'-tools-inner'),reveal:$(name+'-tools-reveal')
  }));
  const [edit,text]=modes,shared=[];
  for(const node of edit.inner.querySelectorAll(':scope > [data-editor-mode]:not([data-editor-mode="route"],[data-editor-mode="erase"],[data-editor-mode="symbol"]),:scope > .spice-arrange-tools,:scope > #spice-wire-undo,:scope > #spice-wire-redo')){
    const anchor=document.createComment('shared tool');node.before(anchor);shared.push({node,anchor});
  }
  let current='';
  function measure(){
    for(const m of modes)m.reveal.style.width=current===m.name?m.inner.scrollWidth+'px':'0px';
  }
  function set(name){
    current=name;
    for(const {node,anchor} of shared)if(name==='text')text.inner.append(node);else anchor.after(node);
    for(const {button,reveal,name:id} of modes){
      const open=id===name;
      button.setAttribute('aria-pressed',String(open));button.setAttribute('aria-expanded',String(open));
      button.title=id==='text'?(open?'Exit Text (T)':'Text tools (T)'):(open?'Exit Edit':'Edit schematic');
      button.setAttribute('aria-label',button.title);reveal.inert=!open;reveal.classList.toggle('is-open',open);
    }
    measure();
  }
  const resize=new ResizeObserver(measure);for(const {inner} of modes)resize.observe(inner);
  const controls=edit.button.parentElement;
  controls.addEventListener('wheel',event=>{
    if(controls.scrollWidth<=controls.clientWidth||event.ctrlKey||!event.deltaY)return;
    event.preventDefault();controls.scrollLeft+=event.deltaY;
  },{passive:false});
  set('');
  return {mode:()=>current,set,enabled:()=>current==='edit'};
}
