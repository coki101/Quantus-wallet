import {useEffect,useRef,useState} from "react";

// Draw a responsive Chladni-inspired field without a heavyweight 3D runtime.
export default function Wave(){
 const canvas=useRef<HTMLCanvasElement>(null);
 const host=useRef<HTMLDivElement>(null);
 const [mode,setMode]=useState([4,3]);
 const [paused,setPaused]=useState(false);
 const modes=useRef([4,3]);
 useEffect(()=>{
  const c=canvas.current, el=host.current;if(!c||!el)return;
  const ctx=c.getContext("2d");if(!ctx)return;
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let width=0,height=0,raf=0,last=0,t=0,visible=true;
  function draw(now:number){
   if(!ctx)return;
   const m=modes.current[0],n=modes.current[1];
   if(!paused&&!motion.matches)t=now*.00035;
   ctx.clearRect(0,0,width,height);ctx.font="11px monospace";ctx.textAlign="center";
   const step=width<600?13:12;
   for(let y=7;y<height;y+=step){for(let x=7;x<width;x+=step){
    const u=x/width-.5,v=y/height-.5;
    const a=Math.cos(m*Math.PI*u)*Math.cos(n*Math.PI*v)-Math.cos(n*Math.PI*u)*Math.cos(m*Math.PI*v);
    const cross=Math.exp(-Math.abs(u)*33)+Math.exp(-Math.abs(v)*38);
    const strength=Math.max(0,1-Math.abs(a+Math.sin(t)*.07)*7)*.14+cross*.22;
    if(strength<.05)continue;
    ctx.fillStyle="rgba(255,105,51,"+Math.min(.65,strength)+")";
    ctx.fillText(strength>.28?"×":strength>.17?"+":"·",x,y);
   }}
  }
  function size(){if(!c||!el||!ctx)return;const r=el.getBoundingClientRect(),d=Math.min(devicePixelRatio,2);width=r.width;height=r.height;c.width=Math.round(width*d);c.height=Math.round(height*d);ctx.setTransform(d,0,0,d,0,0);draw(performance.now());}
  function frame(now:number){if(visible&&!document.hidden&&now-last>45&&!paused&&!motion.matches){draw(now);last=now;}raf=requestAnimationFrame(frame);}
  const observer=new ResizeObserver(size);observer.observe(el);
  const intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;});intersection.observe(el);
  const pointer=(event:PointerEvent)=>{if(paused||motion.matches)return;const r=el.getBoundingClientRect();const next=[Math.max(1,Math.min(8,Math.floor((event.clientX-r.left)/r.width*8)+1)),Math.max(1,Math.min(8,Math.floor((event.clientY-r.top)/r.height*8)+1))];if(next.join()!==modes.current.join()){modes.current=next;setMode(next);}};
  el.addEventListener("pointermove",pointer);size();raf=requestAnimationFrame(frame);
  return()=>{cancelAnimationFrame(raf);observer.disconnect();intersection.disconnect();el.removeEventListener("pointermove",pointer);};
 },[paused]);
 return <div className="wave" ref={host}><canvas ref={canvas} aria-hidden="true"/><div className="wave-control"><span>FIELD MODE ({mode.join(",")})</span><button type="button" onClick={()=>setPaused(p=>!p)} aria-pressed={paused}>{paused?"RESUME":"PAUSE"}</button></div></div>;
}