import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const app=readFileSync(new URL("../src/main.tsx",import.meta.url),"utf8");
const config=readFileSync(new URL("../src/config.ts",import.meta.url),"utf8");
test("header and mobile CTA use the provider wallet page",()=>{assert.match(app,/<div className="header-buy"><DownloadWallet\/><\/div>/);assert.match(app,/<div className="mobile-buy"><DownloadWallet\/><\/div>/);assert.match(config,/wallet: "https:\/\/www\.quantus\.com\/wallet\/"/);assert.match(app,/href=\{p\.wallet\}/)});
test("header excludes the old information strip; publisher remains identified",()=>{assert.doesNotMatch(app,/className="identity"/);assert.match(app,/UNOFFICIAL COMMUNITY RESOURCE/);assert.doesNotMatch(app,/not operated by Quantus Labs/i)});
