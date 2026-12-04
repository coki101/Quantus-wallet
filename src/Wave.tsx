import {useEffect,useRef,useState} from "react";

// Chladni field: two orthogonal standing waves with smooth mode interpolation.
export default function Wave(){
 const canvas=useRef<HTMLCanvasElement>(null),host=useRef<HTMLDivElement>(null);
 const [mode,setMode]=useState([4,3]),[paused,setPaused]=useState(false);
 const target=useRef([4,3]),current=useRef([4,3]),phase=useRef(0);
 useEffect(()=>{
  const c=canvas.current,el=host.current;if(!c||!el)return;
  const ctx=c.getContext("2d");if(!ctx)return;
  const motion=matchMedia("(prefers-reduced-motion: reduce)");
  let w=0,h=0,raf=0,last=0,visible=true;
  function draw(){
   if(!ctx||!w||!h)return;
   const [m,n]=current.current,t=phase.current;
   ctx.clearRect(0,0,w,h);
   const step=w<600?11:10;
   ctx.font=(step-1)+"px monospace";ctx.textAlign="center";ctx.textBaseline="middle";
   for(let y=step/2;y<h;y+=step)for(let x=step/2;x<w;x+=step){
    const u=(x-w/2)/Math.min(w,h),v=(y-h/2)/Math.min(w,h);
    const a=Math.cos(m*Math.PI*u)*Math.cos(n*Math.PI*v)-Math.cos(n*Math.PI*u)*Math.cos(m*Math.PI*v);
    const nodal=Math.exp(-Math.abs(a)*11);
    const axis=Math.exp(-Math.abs(u)*22)+Math.exp(-Math.abs(v)*22);
    const pulse=.78+.22*Math.sin(13*Math.hypot(u,v)-t);
    const strength=Math.min(.82,(.025+nodal*.37+axis*.27)*pulse);
    if(strength<.035)continue;
    ctx.fillStyle="rgba(255,105,51,"+strength.toFixed(3)+")";
    ctx.fillText(strength>.48?"×":strength>.25?"+":strength>.12?"·":".",x,y);
   }
  }
  function size(){if(!c||!el||!ctx)return;const r=el.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);w=r.width;h=r.height;c.width=Math.round(w*d);c.height=Math.round(h*d);ctx.setTransform(d,0,0,d,0,0);draw();}
  function tick(now:number){
   raf=0;
   if(!visible||document.hidden||paused||motion.matches)return;
   if(now-last>=33){
    const dt=last?Math.min(80,now-last):33;last=now;
    phase.current+=dt*.002;
    current.current=current.current.map((v,i)=>v+(target.current[i]-v)*.12);
    draw();
   }
   raf=requestAnimationFrame(tick);
  }
  function sync(){cancelAnimationFrame(raf);raf=0;last=0;if(visible&&!document.hidden&&!paused&&!motion.matches)raf=requestAnimationFrame(tick);else draw();}
  const observer=new ResizeObserver(size);observer.observe(el);
  const intersection=new IntersectionObserver(entries=>{visible=entries[0]?.isIntersecting??true;sync();});intersection.observe(el);
  const pointer=(event:PointerEvent)=>{if(paused||motion.matches)return;const r=el.getBoundingClientRect();const clamp=(v:number)=>Math.max(1,Math.min(8,Math.floor(v*8)+1));const next=[clamp((event.clientX-r.left)/r.width),clamp((event.clientY-r.top)/r.height)];if(next.join()!==target.current.join()){target.current=next;setMode(next);}};
  el.addEventListener("pointermove",pointer);
  document.addEventListener("visibilitychange",sync);motion.addEventListener("change",sync);size();sync();
  return()=>{cancelAnimationFrame(raf);observer.disconnect();intersection.disconnect();el.removeEventListener("pointermove",pointer);document.removeEventListener("visibilitychange",sync);motion.removeEventListener("change",sync);};
 },[paused]);
 return <div className="wave" ref={host}><canvas ref={canvas} aria-hidden="true"/><div className="wave-control"><span>WAVE MODE ({mode.join(",")}) <span className="wave-hint"> · MOVE CURSOR TO SHIFT FREQUENCY</span></span><button type="button" onClick={()=>setPaused(p=>!p)} aria-pressed={paused}>{paused?"RESUME":"PAUSE"}</button></div></div>;
}