import test from "node:test";import assert from "node:assert/strict";import {parseMarket,usd,probabilities} from "../src/market.mjs";
test("zero is valid and unavailable data remains null",()=>{const p=parseMarket({quantus:{usd:0,usd_market_cap:null,usd_24h_vol:0,usd_24h_change:-12}});assert.equal(p.price,0);assert.equal(p.cap,null);assert.equal(p.volume,0);assert.equal(p.change,-12)});
test("reject unrelated assets, invalid price and empty responses",()=>{for(const p of [{},{bitcoin:{usd:1}},{quantus:{usd:"5"}},{quantus:{usd:NaN}}])assert.throws(()=>parseMarket(p))});
test("no invented price",()=>{assert.equal(usd(null),"—");assert.equal(usd(0),"$0.00")});
test("qubit probabilities normalize and match endpoints",()=>{assert.deepEqual(probabilities(0),[1,0]);assert.deepEqual(probabilities(180),[0,1]);for(const a of [0,15,45,90,150,180]){const [x,y]=probabilities(a);assert.ok(Math.abs(x+y-1)<1e-12);assert.ok(x>=0&&y>=0)}});
