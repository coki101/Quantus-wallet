import {useEffect,useState} from "react";
import {project as p} from "./config";
import {isVerifiedQtcMint,parseSolanaMarket,parseMarket,marketAvailability,usd} from "./market.mjs";
import type {Market,SolanaMarket} from "./market.mjs";

const mint=p.contractAddress.trim();
const valid=isVerifiedQtcMint(mint);
const solscan="https://solscan.io/token/"+encodeURIComponent(mint);
const cgPage="https://www.coingecko.com/en/coins/quantus";
type Snapshot=Market & {source:"DEXSCREENER"|"COINGECKO";scope:string;pairAddress?:string|null};

export function ContractAddress(){
 const [feedback,setFeedback]=useState("");
 async function copy(){
  try{await navigator.clipboard.writeText(mint);setFeedback("COPIED");}
  catch{setFeedback("Select the address to copy it manually.");}
 }
 useEffect(()=>{if(!feedback)return;const t=window.setTimeout(()=>setFeedback(""),3000);return()=>window.clearTimeout(t);},[feedback]);
 return <div className="contract-row">
  <span className="contract-label">CA <span>WRAPPED QTC / SOLANA</span></span>
  <code className="contract-value">{valid?mint:"UNVERIFIED / NOT CONFIGURED"}</code>
  <div className="contract-actions">
   <button type="button" onClick={copy} disabled={!valid}>COPY CA</button>
   {valid&&<a href={solscan} target="_blank" rel="noopener noreferrer">SOLSCAN ↗</a>}
   <a href={p.contractSource} target="_blank" rel="noopener noreferrer">VERIFY SOURCE ↗</a>
  </div>
  <span className="contract-feedback" role="status">{feedback}</span>
 </div>;
}

export default function MarketBar(){
 const [data,setData]=useState<Snapshot|null>(null);
 const [status,setStatus]=useState(valid?"CONNECTING":"UNVERIFIED CA");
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
    let next:Snapshot;
    try{
     const dex:SolanaMarket=parseSolanaMarket(await request("https://api.dexscreener.com/token-pairs/v1/solana/"+encodeURIComponent(mint)),mint);
     next=dex;
    }catch{
     if(!active)return;
     // Fallback is the global market of the same canonical asset, explicitly labelled.
     const query=new URLSearchParams({ids:p.coinGeckoId,vs_currencies:"usd",include_market_cap:"true",include_24hr_vol:"true",include_24hr_change:"true",include_last_updated_at:"true"});
     next={...parseMarket(await request("https://api.coingecko.com/api/v3/simple/price?"+query)),source:"COINGECKO",scope:"GLOBAL QTC MARKET",pairAddress:null};
    }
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
  ["NETWORK","SOLANA · WRAPPED QTC"],["STATUS",status]
 ];
 const source=data?.source==="DEXSCREENER"&&data.pairAddress?"https://dexscreener.com/solana/"+data.pairAddress:cgPage;
 return <div className="market" id="market-terminal"><ContractAddress/><div className="metric-grid">{metrics.map(([title,value])=><div className="metric" key={title}><span>{title}</span><strong className={title==="STATUS"&&status==="AVAILABLE"?"market-positive":title==="24H CHANGE"&&data?.change!=null?(data.change>0?"market-positive":data.change<0?"market-negative":""):""}>{value}</strong></div>)}</div><div className="market-meta"><span aria-live="polite">{data?data.scope+" · "+data.source:"AWAITING MARKET DATA"}{updated?" · "+updated:""}{status==="UNAVAILABLE"&&data?" · LAST KNOWN VALUES":""}</span>{data&&<a href={source} target="_blank" rel="noopener noreferrer">{data.source} ↗</a>}<button type="button" onClick={()=>setRetry(x=>x+1)} disabled={!valid}>REFRESH</button></div></div>;
}
