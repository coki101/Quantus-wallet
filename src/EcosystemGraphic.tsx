import "./ecosystem-graphics.css";

type GraphicKind = "wallet" | "whitepaper" | "network";

// Lightweight vector illustrations, decorative only. No live network values are implied.
const nodes = [[160,99],[73,51],[246,51],[43,116],[276,116],[92,167],[228,167],[160,25],[160,190]] as const;
const edges = [[0,1],[0,2],[0,3],[0,4],[0,5],[0,6],[0,7],[0,8],[1,3],[1,7],[2,4],[2,7],[3,5],[4,6],[5,8],[6,8]] as const;
export default function EcosystemGraphic({kind}:{kind:GraphicKind}){
 const prefix="eco-"+kind;
 return <div className={"eco-visual eco-"+kind} aria-hidden="true">
  <svg viewBox="0 0 320 210" focusable="false" xmlns="http://www.w3.org/2000/svg">
   <defs>
    <linearGradient id={prefix+"-surface"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#24211f"/><stop offset="1" stopColor="#111111"/></linearGradient>
    <linearGradient id={prefix+"-metal"} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffba93"/><stop offset=".45" stopColor="#ff6933"/><stop offset="1" stopColor="#9b3417"/></linearGradient>
    <radialGradient id={prefix+"-halo"}><stop stopColor="#ff6933" stopOpacity=".12"/><stop offset="1" stopColor="#ff6933" stopOpacity="0"/></radialGradient>
    <pattern id={prefix+"-grid"} width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#262626" strokeWidth=".6"/></pattern>
   </defs>
   <rect x="14" y="12" width="292" height="186" fill={"url(#"+prefix+"-grid)"} opacity=".7"/>
   <ellipse cx="160" cy="111" rx="137" ry="89" fill={"url(#"+prefix+"-halo)"}/>
   <path d="M22 30V20H32M288 20H298V30M22 180V190H32M288 190H298V180" stroke="#555" fill="none"/>
   {kind==="wallet"&&<g>
    <ellipse cx="160" cy="179" rx="68" ry="13" fill="#050505" opacity=".8"/>
    <g className="eco-float">
     <path d="M106 42L184 27Q194 25 201 34L222 145Q224 155 214 159L137 178Q126 180 121 170L100 53Q98 46 106 42Z" fill="#111" stroke="#71432e"/>
     <path d="M103 35L177 20Q189 18 192 30L214 141Q216 153 204 155L130 171Q118 173 116 161L95 49Q93 39 103 35Z" fill={"url(#"+prefix+"-surface)"} stroke={"url(#"+prefix+"-metal)"} strokeWidth="1.4"/>
     <g transform="translate(107 42) rotate(-11)">
      <rect x="0" y="0" width="77" height="112" rx="5" fill="#131313" stroke="#48403a"/>
      <path d="M23 7H54" stroke="#57514d" strokeWidth="2" strokeLinecap="round"/>
      <path d="M10 19H66V52H10Z" fill="#1d1714" stroke="#72422e"/>
      <path d="M16 43L25 33 34 39 45 26 58 31" fill="none" stroke="#ff6933" strokeWidth="1.6"/>
      <path d="M12 64H64M12 72H47M12 96H65" stroke="#5b5048"/>
      <rect x="12" y="81" width="24" height="6" fill="#ff6933" opacity=".6"/>
      <rect x="43" y="81" width="22" height="6" fill="#39312c"/>
     </g>
    </g>
    <g className="eco-pulse" transform="translate(227 70)"><rect x="-18" y="-18" width="36" height="36" fill="#181411" stroke="#8e4328"/><path d="M0-10L10-6V2Q10 10 0 14Q-10 10-10 2V-6Z" fill="none" stroke="#ff8d59" strokeWidth="1.5"/><path d="M-5 1L-1 5 6-3" stroke="#ff6933" fill="none"/></g>
   </g>}
   {kind==="whitepaper"&&<g>
    <ellipse cx="159" cy="180" rx="90" ry="12" fill="#050505" opacity=".8"/>
    <g className="eco-float">
     <path d="M81 91L164 47 247 89 163 137Z M81 102L164 58 247 100 163 148Z M81 113L164 69 247 111 163 159Z" stroke="#75452f" strokeWidth="1.2" fill="#151413"/>
     <path d="M75 71L160 24 245 68 160 116Z" fill={"url(#"+prefix+"-surface)"} stroke={"url(#"+prefix+"-metal)"} strokeWidth="1.6"/>
     <path d="M75 71V85L160 130 245 82V68M160 116V130" fill="#181512" stroke="#a85533" strokeWidth="1.2"/>
     <path d="M96 70L160 35 223 68 160 103Z" stroke="#48403a" fill="#161616"/>
     <g fill="#ff8b57"><circle cx="130" cy="58" r="3"/><circle cx="160" cy="75" r="3"/><circle cx="190" cy="58" r="3"/><circle cx="160" cy="91" r="2"/></g>
     <path d="M130 58L160 75 190 58M160 75V91" fill="none" stroke="#ff6933" strokeWidth="1.2"/>
     <path d="M95 95L148 124M95 106L148 135M174 135L228 105" stroke="#8d5137" strokeWidth=".8"/>
     <path className="eco-scan" d="M113 53L197 98" stroke="#ffab7b" strokeWidth="1.4" strokeDasharray="5 5"/>
    </g>
   </g>}
   {kind==="network"&&<g>
    <ellipse cx="160" cy="106" rx="126" ry="72" fill="none" stroke="#34302d" strokeDasharray="2 7"/>
    {edges.map(([a,b],i)=><g key={i}><line x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke={a===0?"#865039":"#393431"} strokeWidth="1"/>{a===0&&<line className="eco-flow" style={{animationDelay:(i*-.42)+"s"}} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke="#ff8a54" strokeWidth="1.7" strokeDasharray="7 90"/>}</g>)}
    {nodes.slice(1).map(([x,y],i)=><g key={i} transform={"translate("+x+" "+y+")"}><path d="M0-8L7-4V4L0 8-7 4V-4Z" fill="#1b1917" stroke="#a45b3a"/><circle className="eco-pulse" style={{animationDelay:(i*-.31)+"s"}} r="2.5" fill="#ff8c56"/></g>)}
    <g transform="translate(160 99)"><circle className="eco-ring" r="23" stroke="#ff6933" fill="none" opacity=".55"/><path d="M0-19L17-10V10L0 19-17 10V-10Z" fill={"url(#"+prefix+"-surface)"} stroke={"url(#"+prefix+"-metal)"} strokeWidth="1.8"/><path d="M0-19V0L17 10M0 0L-17 10M0 0V19" fill="none" stroke="#ff8c56" strokeWidth=".9"/><circle r="3" fill="#ffab7b"/></g>
   </g>}
  </svg>
 </div>;
}
