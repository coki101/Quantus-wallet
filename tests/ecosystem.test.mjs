import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const read=path=>readFileSync(new URL("../"+path,import.meta.url),"utf8");
test("Ecosystem uses three dedicated illustrations and keeps its destinations",()=>{
 const app=read("src/main.tsx");
 const section=app.split("\n").find(line=>line.includes('<Section id="ecosystem"'));
 assert.ok(section);
 assert.match(section,/<EcosystemGraphic kind=\{kind\}/);
 assert.doesNotMatch(section,/className="diagram"/);
 for(const name of ["wallet","whitepaper","network"])assert.ok(section.includes('"'+name+'"'));
 for(const link of ["p.wallet","p.whitepaper","p.explorer"])assert.ok(section.includes(link));
});
test("illustrations are decorative and respect reduced motion",()=>{
 const graphic=read("src/EcosystemGraphic.tsx"),css=read("src/ecosystem-graphics.css");
 assert.match(graphic,/aria-hidden="true"/);
 assert.match(css,/prefers-reduced-motion:reduce/);
 assert.match(css,/animation:none!important/);
 assert.doesNotMatch(graphic,/https?:\/\/(?!www\.w3\.org)/);
});
