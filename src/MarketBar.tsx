import {useEffect,useState} from "react";
import {project as p} from "./config";
import {isVerifiedQtcMint,isSolanaAddress,parseSolanaMarket,marketAvailability,usd} from "./market.mjs";
import type {SolanaMarket} from "./market.mjs";

const mint=p.contractAddress.trim();
const valid=isSolanaAddress(mint);
const official=isVerifiedQtcMint(mint);
const solscan="https://solscan.io/token/"+encodeURIComponent(mint);
const dexPage="https://dexscreener.com/solana/"+encodeURIComponent(mint);
type Snapshot=SolanaMarket;

export function ContractAddress({data}:{data:Snapshot|null}){
 const [feedback,setFeedback]=useState("");
 async function copy(){
  try{await navigator.clipboard.writeText(mint);setFeedback("COPIED");}
  catch{setFeedback("Select the address to copy it manually.");}
 }
 useEffect(()=>{if(!feedback)return;const t=window.setTimeout(()=>setFeedback(""),3000);return()=>window.clearTimeout(t);},[feedback]);
 return <div className="contract-row">
  <span className="contract-label">CA <span>{data?.name||"SOLANA TOKEN"}{data?.symbol?" ("+data.symbol+")":""} · {official?"WRAPPED QTC":"INDEPENDENT LISTING / NOT OFFICIAL QTC"}</span></span>
  <code className="contract-value">{valid?mint:"INVALID / NOT CONFIGURED"}</code>
  <div className="contract-actions">
   <button type="button" onClick={copy} disabled={!valid}>COPY CA</button>
   {valid&&<a href={solscan} target="_blank" rel="noopener noreferrer">SOLSCAN ↗</a>}
   {valid&&<a href={official?p.contractSource:dexPage} target="_blank" rel="noopener noreferrer">{official?"VERIFY SOURCE":"DEXSCREENER"} ↗</a>}
  </div>
  <span className="contract-feedback" role="status">{feedback}</span>
 </div>;
}

export default function MarketBar(){
 const [data,setData]=useState<Snapshot|null>(null);
 const [status,setStatus]=useState(valid?"CONNECTING":"INVALID CA");
 const [updated,setUpdated]=useState("");
 const [retry,setRetry]=useState(0);
 useEffect(()=>{
  if(!valid)return;
  let active=true,busy=false,controller:AbortController|undefined;
  async function request(url:string){
   controller=new AbortController();
   const timeout=window.setTimeout(()=>controller?.abort(),8000);
   try{const res=await fetch(url,{signal:controller.signal,cache:"no-store"});if(!res.ok)throw Error("HTTP "+res.status);return await res.json();}
   finally{window.clearTimeout(timeout);}
  }
  async function load(){
   if(!active||busy||document.hidden)return;
   busy=true;
   try{
    // Always query the configured mint. Never substitute another asset's market data.
    const next=parseSolanaMarket(await request("https://api.dexscreener.com/token-pairs/v1/solana/"+encodeURIComponent(mint)),mint);
    if(active){setData(next);setStatus(marketAvailability(next));setUpdated(next.timestamp?new Date(next.timestamp*1000).toLocaleString():new Date().toLocaleString());}
   }catch{if(active)setStatus("UNAVAILABLE");}
   finally{busy=false;}
  }
  void load();
  const timer=window.setInterval(load,30000);
  const visible=()=>{if(!document.hidden)void load();};
  document.addEventListener("visibilitychange",visible);
  return()=>{active=false;window.clearInterval(timer);controller?.abort();document.removeEventListener("visibilitychange",visible);};
 },[retry]);
 const metrics=[
  ["PRICE",usd(data?.price??null)],["MARKET CAP",usd(data?.cap??null)],
  ["24H VOLUME",usd(data?.volume??null)],["24H CHANGE",data?.change==null?"—":(data.change>0?"+":"")+data.change.toFixed(2)+"%"],
  ["LIQUIDITY",usd(data?.liquidity??null)],["NETWORK","SOLANA"],["STATUS",status]
 ];
 const source=data?.pairAddress?"https://dexscreener.com/solana/"+data.pairAddress:dexPage;
 return <div className="market" id="market-terminal"><ContractAddress data={data}/><div className="metric-grid">{metrics.map(([title,value])=><div className="metric" key={title}><span>{title}</span><strong className={title==="STATUS"&&status==="AVAILABLE"?"market-positive":title==="24H CHANGE"&&data?.change!=null?(data.change>0?"market-positive":data.change<0?"market-negative":""):""}>{value}</strong></div>)}</div><div className="market-meta"><span aria-live="polite">{data?data.scope+" · "+data.source:"AWAITING MARKET DATA"}{updated?" · "+updated:""}{status==="UNAVAILABLE"&&data?" · LAST KNOWN VALUES":""}</span>{data&&<a href={source} target="_blank" rel="noopener noreferrer">{data.source} ↗</a>}<button type="button" onClick={()=>setRetry(x=>x+1)} disabled={!valid}>REFRESH</button></div></div>;
}
