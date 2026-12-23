// Display geometry only. The electrical source and its hidden return pin stay intact.
export function sourceBox(p,kind){
  const {x,y,side}=p;
  if(kind==='rail')return {x:x-16,y:y-3,width:32,height:6};
  if(side==='WEST'||side==='EAST')return {x:side==='WEST'?x:x-16,y:y-5,width:16,height:10};
  return {x:x-5,y:side==='NORTH'?y:y-16,width:10,height:16};
}

export function collisionBoxes(n,compact){
  if(!compact||!n.sourceView)return [n];
  const {kind,pins}=n.sourceView;
  const boxes=n.ports.filter(p=>pins.includes(p.pin)).map(p=>sourceBox(p,kind));
  return boxes.length?boxes:[n];
}

export function symbolBounds(n,compact){
  if(!compact||!n.sourceView)return n;
  const boxes=collisionBoxes(n,true);
  const x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y));
  return {...n,x,y,width:Math.max(...boxes.map(b=>b.x+b.width))-x,height:Math.max(...boxes.map(b=>b.y+b.height))-y};
}

const overlaps=(a,b)=>a.x<b.x+b.width-.001&&a.x+a.width>b.x+.001&&a.y<b.y+b.height-.001&&a.y+a.height>b.y+.001;
export function symbolsOverlap(a,b,compact){
  if(!compact||!a.sourceView&&!b.sourceView)return overlaps(a,b);
  return collisionBoxes(a,true).some(x=>collisionBoxes(b,true).some(y=>overlaps(x,y)));
}
