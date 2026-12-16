import { isLinked, type LabFrame, type Model } from "./engine";
export type Point = [number, number, number];
export type VisualNode = { id: number; value: number; position: Point; slot: number; label: string; active: boolean; tone?: "dependency"; floating?: boolean };
export type Edge = { from: number; to: number; reverse: boolean; wrap: boolean; label?: string; directed?: boolean; active?: boolean };
export function slotPosition(model: Model, index: number): Point {
  if(model.kind==="stack") return [0,0.65+index*0.85,0];
  if(model.kind==="circularQueue" || model.kind==="circular") {
    const count=model.kind==="circularQueue"?model.capacity:Math.max(1,model.items.length), radius=Math.max(2,count*0.29), angle=index/count*Math.PI*2-Math.PI/2;
    return [Math.cos(angle)*radius,0.8,Math.sin(angle)*radius];
  }
  const columns=Math.min(6,model.kind==="array"?model.capacity:Math.max(1,model.items.length+1));
  return [(index%6-(columns-1)/2)*1.65,0.8,Math.floor(index/6)*2.1-0.6];
}
export function pointerLabel(model: Model, index: number) {
  const n=model.items.length;
  if(model.kind==="stack") return index===n-1?"top":"";
  if(model.kind==="array") return `index ${index}`;
  return [index===0?(model.kind.includes("Queue")||model.kind==="queue"||model.kind==="deque"?"front":"head"):"",index===n-1?(model.kind.includes("Queue")||model.kind==="queue"||model.kind==="deque"?"rear":"tail"):""].filter(Boolean).join(" · ");
}
export function layout(frame: LabFrame): { nodes: VisualNode[]; edges: Edge[]; slots: {slot:number;position:Point}[] } {
  if(frame.visual)return frame.visual;
  const { model }=frame;
  const nodes:VisualNode[]=model.items.filter(item=>item.id!==frame.detached).map(item=>{
    const i=model.items.findIndex(x=>x.id===item.id), slot=model.kind==="circularQueue"?(model.front+i)%model.capacity:frame.slots?.[item.id]??i;
    return {...item,slot,position:slotPosition(model,slot),label:pointerLabel(model,i),active:frame.active.includes(item.id)};
  });
  if(frame.floating && !nodes.some(x=>x.id===frame.floating!.id)) nodes.push({...frame.floating,slot:-1,position:[-3.8,2.3,1.7],label:"staged node",active:true,floating:true});
  const edges:Edge[]=[];
  if(isLinked(model.kind)) for(let i=0;i<model.items.length;i++){
    const next=i+1<model.items.length?i+1:model.kind==="circular"?0:-1;
    if(next>=0) edges.push({from:model.items[i].id,to:model.items[next].id,reverse:false,wrap:next===0});
    if((model.kind==="doubly"||model.kind==="deque")&&i>0) edges.push({from:model.items[i].id,to:model.items[i-1].id,reverse:true,wrap:false});
  }
  return {nodes,edges,slots:model.kind==="circularQueue"||model.kind==="array"?Array.from({length:model.capacity},(_,slot)=>({slot,position:slotPosition(model,slot)})):[]};
}
