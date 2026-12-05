import test from "node:test";import assert from "node:assert/strict";
import {VERIFIED_QTC_MINT,isVerifiedQtcMint,parseSolanaMarket,marketAvailability} from "../src/market.mjs";
const pair=(extra={})=>({chainId:"solana",baseToken:{address:VERIFIED_QTC_MINT},priceUsd:"1.25",marketCap:100,volume:{h24:0},priceChange:{h24:-5},liquidity:{usd:20},...extra});
test("reject unverified mint and wrong base token or chain",()=>{assert.equal(isVerifiedQtcMint("other"),false);assert.throws(()=>parseSolanaMarket([pair()],"other"));assert.throws(()=>parseSolanaMarket([pair({chainId:"ethereum"}),pair({baseToken:{address:"other"}})],VERIFIED_QTC_MINT))});
test("select most liquid exact base mint",()=>{const r=parseSolanaMarket([pair(),pair({priceUsd:"2",liquidity:{usd:100}})],VERIFIED_QTC_MINT);assert.equal(r.price,2);assert.equal(r.volume,0);assert.equal(r.change,-5);assert.equal(marketAvailability(r),"AVAILABLE")});
test("missing cap is not substituted with FDV",()=>{const r=parseSolanaMarket([pair({marketCap:null,fdv:999})],VERIFIED_QTC_MINT);assert.equal(r.cap,null);assert.equal(marketAvailability(r),"PARTIAL DATA");assert.equal(marketAvailability(null),"UNAVAILABLE")});
test("invalid price fails closed",()=>{for(const v of ["",null,"Infinity",-1])assert.throws(()=>parseSolanaMarket([pair({priceUsd:v})],VERIFIED_QTC_MINT))});
