import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { LabSceneProps } from "../../structures/Diagram";
import { layout, type VisualNode, type Point } from "../../structures/layout";
import { StudioLighting } from "./StudioLighting";
import { ValueLabel } from "./ValueLabel";
import { SoftHalo } from "./SoftHalo";
import { fitPerspectiveBounds } from "./camera";
function Node({node,dark,reduceMotion,duration}:{node:VisualNode;dark:boolean;reduceMotion:boolean;duration:number}) {
  const ref=useRef<THREE.Group>(null), invalidate=useThree(s=>s.invalidate), target=new THREE.Vector3(...node.position), initial=useRef(node.position);
  useEffect(()=>{invalidate();},[node.position.join(),node.active,invalidate]);
  useFrame((_,delta)=>{if(!ref.current)return;const alpha=reduceMotion?1:1-Math.exp(-9*Math.min(delta,0.05)/Math.max(0.3,duration*2));ref.current.position.lerp(target,alpha);if(ref.current.position.distanceTo(target)>.001)invalidate();else ref.current.position.copy(target);},-1);
  const color=node.tone==="dependency"?"#b6a3f5":node.active?"#ffc783":node.floating?"#7be4cf":"#a29cf3";
  return <group ref={ref} name={`lab-node-${node.id}`} position={initial.current}>
    <mesh castShadow receiveShadow><boxGeometry args={[0.95,0.58,0.78]}/><meshPhysicalMaterial color={color} metalness={0.2} roughness={0.23} clearcoat={0.8} emissive={color} emissiveIntensity={node.active?0.5:0.035}/></mesh>
    <ValueLabel value={node.value} dark={dark} position={[0,0.66,0]}/>
    {node.active&&<group position={[0,-0.34,0]}><SoftHalo color={color}/></group>}
  </group>;
}
function Pointer({from,to,reverse,wrap,active,directed=true}:{from:number;to:number;reverse:boolean;wrap:boolean;active?:boolean;directed?:boolean}) {
  const {scene}=useThree(), cone=useRef<THREE.Mesh>(null);
  const line=useMemo(()=>new THREE.Line(new THREE.BufferGeometry(),new THREE.LineBasicMaterial({color:active?"#ffca7c":reverse?"#e0a272":"#7bb8ca",transparent:true,opacity:0.9})),[reverse,active]);
  useEffect(()=>()=>{line.geometry.dispose();line.material.dispose();},[line]);
  useFrame(()=>{
    const a=scene.getObjectByName(`lab-node-${from}`),b=scene.getObjectByName(`lab-node-${to}`);if(!a||!b||!cone.current)return;
    const start=a.position.clone(),end=b.position.clone(),direction=end.clone().sub(start).normalize();
    start.addScaledVector(direction,0.57);end.addScaledVector(direction,-0.62);
    const offset=reverse?-0.21:0.21;start.y+=offset;end.y+=offset;
    let curve:THREE.CatmullRomCurve3;
    if(from===to) curve=new THREE.CatmullRomCurve3([start.clone().add(new THREE.Vector3(.5,0,0)),start.clone().add(new THREE.Vector3(1,0,-1)),end.clone().add(new THREE.Vector3(-1,0,-1)),end.clone().add(new THREE.Vector3(-.5,0,0))]);
    else {const mid=start.clone().lerp(end,.5);mid.y+=wrap?0.9:0.12;mid.z+=reverse?-.17:.17;curve=new THREE.CatmullRomCurve3([start,mid,end]);}
    line.geometry.setFromPoints(curve.getPoints(20));cone.current.position.copy(curve.getPoint(1));cone.current.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),curve.getTangent(1).normalize());
  });
  return <group name={`${reverse?"prev":"next"}-${from}-${to}`}><primitive object={line}/><mesh ref={cone} visible={directed}><coneGeometry args={[.085,.22,8]}/><meshBasicMaterial color={active?"#ffca7c":reverse?"#e0a272":"#7bb8ca"}/></mesh></group>;
}
export function StructureSculpture(props:LabSceneProps) {
  const {nodes,edges,slots}=layout(props.frame);
  return <group name="structure-sculpture">
    {slots.map(s=><mesh key={`slot-${s.slot}`} position={[s.position[0],s.position[1]-.42,s.position[2]]} receiveShadow><boxGeometry args={[1.15,.12,1]}/><meshStandardMaterial color={props.dark?"#344564":"#ccd8e8"} transparent opacity={.7}/></mesh>)}
    {nodes.map(n=><Node key={n.id} node={n} dark={props.dark} reduceMotion={props.reduceMotion} duration={props.duration}/>)}
    {edges.map(e=><Pointer key={`${e.from}-${e.to}-${e.reverse}`} {...e}/>)}
  </group>;
}
export function StructureEnvironment(props:LabSceneProps) {
  const {camera,size,gl,invalidate}=useThree(), current=useRef({yaw:props.yaw,zoom:props.zoom});
  const bounds=useMemo(()=>{
    const {nodes,slots}=layout(props.frame),points:Point[]=[...nodes.map(n=>n.position),...slots.map(n=>n.position),[-1,.1,-1],[1,1,1]];
    return new THREE.Box3().setFromPoints(points.map(p=>new THREE.Vector3(...p))).expandByVector(new THREE.Vector3(1,1.1,1));
  },[props.frame]);
  const fit=()=>{if(camera instanceof THREE.PerspectiveCamera&&size.width>0&&size.height>0)fitPerspectiveBounds(camera,size.width/size.height,bounds,current.current.zoom,new THREE.Vector3(Math.sin(current.current.yaw)*8,7,Math.cos(current.current.yaw)*8));};
  useLayoutEffect(()=>{if(props.reduceMotion)current.current={yaw:props.yaw,zoom:props.zoom};fit();invalidate();},[camera,size.width,size.height,bounds,props.yaw,props.zoom,props.reduceMotion,invalidate]);
  useFrame((_,delta)=>{const state=current.current;if(Math.abs(state.yaw-props.yaw)<.0001&&Math.abs(state.zoom-props.zoom)<.0001)return;const alpha=props.reduceMotion?1:1-Math.exp(-12*Math.min(delta,.05));state.yaw=THREE.MathUtils.lerp(state.yaw,props.yaw,alpha);state.zoom=THREE.MathUtils.lerp(state.zoom,props.zoom,alpha);fit();invalidate();});
  useEffect(()=>{const lost=(e:Event)=>{e.preventDefault();props.onContextLost();};gl.domElement.addEventListener("webglcontextlost",lost);return()=>gl.domElement.removeEventListener("webglcontextlost",lost);},[gl,props.onContextLost]);
  return null;
}
export default function StructureScene(props:LabSceneProps){return <Canvas shadows="soft" frameloop="demand" dpr={[1,1.5]} camera={{position:[4,7,8],fov:38}} gl={{alpha:true,antialias:true,powerPreference:"low-power"}} aria-hidden="true"><StructureEnvironment {...props}/><StudioLighting dark={props.dark} width={12}/><StructureSculpture {...props}/></Canvas>;}
