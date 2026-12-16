import { useId } from "react";
import { layout, type Point } from "./layout";
import type { LabFrame } from "./engine";
import { useVisualPreferences } from "../../lib/appearance";
export type LabSceneProps = { frame: LabFrame; dark: boolean; reduceMotion: boolean; yaw: number; zoom: number; duration: number; onContextLost: () => void };
const project=(p:Point):[number,number]=>[p[0]*76, p[2]*66-p[1]*57];
/** SVG remains accessible and independent of graphics packages, including the dimensional fallback. */
export function Diagram({frame,dimensional=false,yaw=0,zoom=1}:{frame:LabFrame;dimensional?:boolean;yaw?:number;zoom?:number}) {
  const id=useId().replace(/:/g,""), {reduceMotion}=useVisualPreferences(), {nodes,edges,slots}=layout(frame);
  const points=[...nodes.map(n=>project(n.position)),...slots.map(s=>project(s.position)),[-80,-80] as [number,number],[80,40] as [number,number]];
  const minX=Math.min(...points.map(p=>p[0]))-78,maxX=Math.max(...points.map(p=>p[0]))+78,minY=Math.min(...points.map(p=>p[1]))-65,maxY=Math.max(...points.map(p=>p[1]))+78;
  return <svg className={`lab-diagram ${dimensional?"is-dimensional":""}`} viewBox={`${minX} ${minY} ${maxX-minX} ${maxY-minY}`} role="img" aria-label={`${dimensional?"Dimensional":"2D"} ${frame.model.kind}: ${frame.model.items.map(x=>x.value).join(", ")||"empty"}`}>
    <defs><marker id={`arrow-${id}`} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto" markerUnits="strokeWidth"><path d="M0,0 L6,3 L0,6 Z" fill="currentColor" /></marker><linearGradient id={`node-${id}`} x2="1" y2="1"><stop stopColor="var(--surface)"/><stop offset="1" stopColor="var(--purple-soft)"/></linearGradient></defs>
    <g style={{transform: dimensional?`translate(${(minX+maxX)/2}px, ${(minY+maxY)/2}px) scale(${zoom}) skewY(${Math.sin(yaw)*6}deg) translate(${-(minX+maxX)/2}px, ${-(minY+maxY)/2}px)`:undefined}}>
    {slots.map(s=>{const [x,y]=project(s.position);return <g key={`slot-${s.slot}`} transform={`translate(${x},${y})`} className="lab-empty-slot"><rect x="-34" y="-26" width="68" height="52" rx="12"/><text y="51">slot {s.slot}</text></g>;})}
    {edges.map(e=>{const from=nodes.find(n=>n.id===e.from),to=nodes.find(n=>n.id===e.to);if(!from||!to)return null;const [x,y]=project(from.position),[tx,ty]=project(to.position),dx=tx-x,dy=ty-y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,offset=e.reverse?16:-12;const path=e.from===e.to?`M${x+28},${y-16} C${x+100},${y-110} ${x-100},${y-110} ${x-28},${y-16}`:e.wrap?`M${x},${y+29} C${x},${y+96} ${tx},${ty+96} ${tx},${ty+29}`:`M${x+ux*39},${y+uy*30+offset} Q${(x+tx)/2},${(y+ty)/2+offset} ${tx-ux*39},${ty-uy*30+offset}`;return <g key={`${e.from}-${e.to}-${e.reverse}`}><path className={`lab-link ${e.active?"is-traversed":""} ${e.reverse?"is-prev":""}`} d={path} style={{animation:reduceMotion?"none":undefined}} markerEnd={e.directed===false?undefined:`url(#arrow-${id})`}><title>{e.reverse?"prev":"next"}: #{e.from} → #{e.to}</title></path>{e.label&&<text x={(x+tx)/2} y={(y+ty)/2-12} className="edge-weight">{e.label}</text>}</g>;})}
    {nodes.map(n=>{const [x,y]=project(n.position);return <g key={n.id} className={`lab-node ${n.active?"is-active":""} ${n.floating?"is-floating":""}`} style={{transform:`translate(${x}px,${y}px)`,transition:reduceMotion?"none":`transform 380ms cubic-bezier(.22,1,.36,1)`}}>
      {dimensional&&<rect className="node-depth" x="-28" y="-20" width="68" height="52" rx="12"/>}<rect className="node-face" x="-34" y="-26" width="68" height="52" rx="12" fill={`url(#node-${id})`}/><text className="node-value" y="6">{n.value}</text><text className="node-identity" y="-36">{n.label||`#${n.id}`}</text>{!slots.length&&<text className="node-index" y="47">#{n.id}</text>}
    </g>;})}
    {!nodes.length&&<text className="lab-empty-message" x="0" y="0">Empty · ready for your first element</text>}
    </g>
  </svg>;
}
export default function FallbackScene(props:LabSceneProps){return <Diagram frame={props.frame} dimensional yaw={props.yaw} zoom={props.zoom}/>;}
