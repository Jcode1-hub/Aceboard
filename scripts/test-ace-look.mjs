import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {studentLook,outfitPatch} from "../src/platform/aceLook.js";

const old = {avatar:"Custom",looks:{
  JAMB:{color:"Mint",hat:"Halo",eyes:"joy",glasses:"Square",title:"Centurion"},
  SAT:{flame:"Solar"}
}};
assert.equal(studentLook(old,"NECO").color,"Mint");
assert.equal(studentLook(old,"SAT").title,undefined);
const change = {...studentLook(old,"JAMB"),color:"Violet",bg:"Ocean",skin:"Pilot"};
const updated = {...old,...outfitPatch(old,"JAMB",change,true)};
for (const exam of ["SAT","JAMB","NECO","WAEC"]) {
  const kit=studentLook(updated,exam);
  for(const name of ["color","hat","eyes","glasses","skin","bg"])assert.equal(kit[name],change[name]);
  assert.equal(kit.flame,exam==="SAT"?"Solar":undefined);
  assert.equal(kit.title,exam==="JAMB"?"Centurion":undefined);
}
const withTitle={...updated,...outfitPatch(updated,"SAT",{title:"First Flight"},false)};
assert.equal(studentLook(withTitle,"SAT").title,"First Flight");
assert.deepEqual(withTitle.aceStyle,updated.aceStyle);
assert.equal(old.looks.JAMB.color,"Mint");
assert.equal(studentLook(null,"JAMB").color,"");
for(const color of ["Blue","Mint","Peach","Rose","Violet"])assert(existsSync("public/mascot/"+color+".webp"));
console.log("Ace appearance and exam rewards passed");
