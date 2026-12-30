import assert from "node:assert/strict";
import {compare} from "./compare-jamb-gaps.mjs";

const a={question:"Which element?",subject:"Chemistry",options:["He","H","C","N"],sourceId:"a",sourceKey:"B"};
const b={...a,options:["H","C","N","He"],sourceId:"b",sourceKey:"A"};
assert.equal(compare(a,b),"agree");
assert.equal(compare(a,{...b,sourceKey:"B"}),"conflict");
assert.equal(compare(a,{...b,sourceId:"a"}),"");
assert.equal(compare(a,{...b,imageKey:"illustration"}),"");
assert.equal(compare(a,{...b,passage:"Different context"}),"");
assert.equal(compare(a,{...b,options:["H","C","P","Fe"]}),"");
assert.equal(compare(a,{...b,options:["H","H","C","N"]}),"");
assert.equal(compare(a,{...b,subject:"Biology"}),"");
assert.equal(compare(a,{...b,options:["h","C","N","He"]}),"conflict");
console.log("JAMB comparison checks passed");
