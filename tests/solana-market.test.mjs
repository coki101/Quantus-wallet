import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {VERIFIED_QTC_MINT,isVerifiedQtcMint,isSolanaAddress,parseSolanaMarket,marketAvailability} from "../src/market.mjs";
const custom="BokbeXrEGkcCvr7nZm1Ve2hmH9rMdCt7x5JpkFoTpump";
const other="So11111111111111111111111111111111111111112";
const pair=(extra={})=>({chainId:"solana",baseToken:{address:custom,name:"Independent token",symbol:"TEST"},priceUsd:"1.25",marketCap:100,volume:{h24:0},priceChange:{h24:-5},liquidity:{usd:20},...extra});
test("valid Solana addresses are not restricted to official QTC",()=>{
  for(const key of [custom,other,VERIFIED_QTC_MINT])assert.equal(isSolanaAddress(key),true);
  assert.equal(isVerifiedQtcMint(custom),false);
  assert.equal(isVerifiedQtcMint(VERIFIED_QTC_MINT),true);
  for(const key of ["",null,"other","0".repeat(32),"1".repeat(44),"z".repeat(44)])assert.equal(isSolanaAddress(key),false);
});
test("reject malformed mint, wrong base token, quote-only match and other chains",()=>{
  assert.throws(()=>parseSolanaMarket([pair()],"other"));
  assert.throws(()=>parseSolanaMarket([pair({chainId:"ethereum"}),pair({baseToken:{address:other},quoteToken:{address:custom}})],custom));
});
test("select most liquid exact base mint and identify its token",()=>{
 const r=parseSolanaMarket([pair(),pair({priceUsd:"2",liquidity:{usd:100}}),pair({baseToken:{address:other},liquidity:{usd:999}})],custom);
 assert.equal(r.price,2);assert.equal(r.volume,0);assert.equal(r.change,-5);assert.equal(r.liquidity,100);assert.equal(r.mint,custom);assert.equal(r.name,"Independent token");assert.equal(r.symbol,"TEST");assert.equal(marketAvailability(r),"AVAILABLE");
});
test("missing cap is not substituted with FDV",()=>{const r=parseSolanaMarket([pair({marketCap:null,fdv:999})],custom);assert.equal(r.cap,null);assert.equal(marketAvailability(r),"PARTIAL DATA");assert.equal(marketAvailability(null),"UNAVAILABLE")});
test("invalid price or missing pair fails closed",()=>{for(const v of ["",null,"Infinity",-1])assert.throws(()=>parseSolanaMarket([pair({priceUsd:v})],custom));assert.throws(()=>parseSolanaMarket([],custom))});
test("official QTC remains supported without relabelling independent tokens",()=>{const r=parseSolanaMarket([pair({baseToken:{address:VERIFIED_QTC_MINT,name:"Wrapped QTC",symbol:"QTC"}})],VERIFIED_QTC_MINT);assert.equal(r.name,"Wrapped QTC");assert.equal(r.mint,VERIFIED_QTC_MINT)});
test("market UI never falls back to unrelated QTC pricing and identifies nonofficial listings",()=>{const ui=readFileSync(new URL("../src/MarketBar.tsx",import.meta.url),"utf8");assert.doesNotMatch(ui,/api\.coingecko\.com|GLOBAL QTC MARKET/);assert.match(ui,/INDEPENDENT LISTING \/ NOT OFFICIAL QTC/);assert.match(ui,/isSolanaAddress\(mint\)/);assert.match(ui,/30000/)});
