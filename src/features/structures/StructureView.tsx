import { lazy, Suspense, useRef, useState } from "react";
import { useVisualPreferences } from "../../lib/appearance";
import { RendererBoundary } from "../visuals/RendererBoundary";
import { useSceneAvailability } from "../visuals/useSceneAvailability";
import { Diagram } from "./Diagram";
import type { LabFrame } from "./engine";
const Scene=lazy(()=>import("@structure-renderer"));
export function StructureView({frame,view,speed}:{frame:LabFrame;view:"2d"|"3d";speed:number}) {
  const {dark,reduceMotion}=useVisualPreferences(),host=useRef<HTMLDivElement>(null), {active,webgl,fail}=useSceneAvailability(host,reduceMotion), [yaw,setYaw]=useState(.25),[zoom,setZoom]=useState(1),drag=useRef<number|null>(null);
  const fallback=<Diagram frame={frame} dimensional yaw={yaw} zoom={zoom}/>;
  return <div className="lab-view" ref={host}>
    <div className="lab-stage" onPointerDown={e=>{if(view!=="3d"||e.button!==0)return;drag.current=e.clientX;e.currentTarget.setPointerCapture?.(e.pointerId);}} onPointerMove={e=>{if(drag.current===null)return;const delta=(e.clientX-drag.current)/160;drag.current=e.clientX;setYaw(y=>Math.max(-Math.PI,Math.min(Math.PI,y+delta)));}} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null} onLostPointerCapture={()=>drag.current=null}>
      <div className="playground-aura"/>
      {view==="2d"?<Diagram frame={frame}/>:active&&webgl&&!reduceMotion?<RendererBoundary fallback={fallback} onFailure={fail}><Suspense fallback={fallback}><Scene frame={frame} dark={dark} reduceMotion={reduceMotion} yaw={yaw} zoom={zoom} duration={Math.min(.38,.5/speed)} onContextLost={fail}/></Suspense></RendererBoundary>:fallback}
      <span className="scene-view-label">{view==="2d"?"Pointer map · 2D":reduceMotion?"Reduced motion · dimensional preview":webgl?"Interactive 3D · drag to rotate":"Dimensional preview · WebGL unavailable"}</span>
    </div>
    {view==="3d"&&<div className="camera-controls"><label>Rotate<input aria-label="Lab camera rotation" type="range" min={-Math.PI} max={Math.PI} step=".01" value={yaw} onChange={e=>setYaw(Number(e.target.value))}/></label><label>Zoom<input aria-label="Lab camera zoom" type="range" min=".65" max="1.6" step=".05" value={zoom} onChange={e=>setZoom(Number(e.target.value))}/></label><button className="button" onClick={()=>{setYaw(.25);setZoom(1);}}>Reset camera</button></div>}
    <div className="lab-readout" aria-label="Structure values">{frame.model.items.length?frame.model.items.map((item,i)=><span className={frame.active.includes(item.id)?"is-active":""} key={item.id}><b>{item.value}</b><small>{frame.model.kind==="circularQueue"?`slot ${(frame.model.front+i)%frame.model.capacity}`:`#${item.id} · index ${i}`}</small></span>):<p>Empty structure</p>}</div>
  </div>;
}
