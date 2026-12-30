import {initializeApp,initializeServerApp,deleteApp} from "firebase/app";
import {getAuth,signInWithEmailAndPassword} from "firebase/auth";
import {getFirestore,doc,getDoc,runTransaction,deleteField} from "firebase/firestore/lite";
import {firebaseConfig} from "../src/firebaseConfig.js";
import {league,skills} from "../functions/league.mjs";
import {activityCredits,needsRelease} from "../src/learning/credits.js";
import {readRelease} from "../src/jamb/firestoreBank.js";

// Resolve the published bank with the student's existing access. Private review
// pages and client-supplied answer keys must never be used for league credit.
async function verifyActivity(req){
  if(!needsRelease(req.body))return activityCredits(req.body);
  const studentApp=initializeServerApp(firebaseConfig,{authIdToken:req.headers.authorization.slice(7)});
  try{
    await getAuth(studentApp).authStateReady();
    const reader=getFirestore(studentApp);
    const rows=await readRelease(async path=>(await getDoc(doc(reader,path))).data());
    return activityCredits(req.body,new Map(rows.map(q=>[q.id,q])));
  }finally{await deleteApp(studentApp)}
}

const app=initializeApp(firebaseConfig,"league-service");
const db=getFirestore(app);
const exams=["SAT","JAMB","WAEC","NECO"];
let login;

// Only this server-side Firebase app signs in as the writer. The caller's
// token is checked separately, never installed in the shared Firebase app.
async function connect(){
  if(!login){
    const {email,password}=JSON.parse(process.env.ACE_LEAGUE_LOGIN);
    login=signInWithEmailAndPassword(getAuth(app),email,password).catch(error=>{
      login=null;
      throw error;
    });
  }
  return (await login).user;
}

async function student(header){
  if(!/^Bearer [^\s]+$/.test(header||""))return null;
  const response=await fetch("https://identitytoolkit.googleapis.com/v1/accounts:lookup?key="+firebaseConfig.apiKey,{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({idToken:header.slice(7)}),signal:AbortSignal.timeout(6000)
  });
  if(!response.ok)return null;
  const user=(await response.json()).users?.[0];
  return user&&!user.disabled&&user.localId&&!user.localId.includes("/")?user.localId:null;
}

async function removePlayer(uid){
  await runTransaction(db,async transaction=>{
    const records=await Promise.all(exams.map(exam=>transaction.get(doc(db,"leaguePlayers",uid,"exams",exam))));
    for(const record of records){
      if(!record.exists())continue;
      const {room,alias}=record.data();
      if(room&&alias)transaction.update(doc(db,room),{["members."+alias]:deleteField()});
      transaction.delete(record.ref);
    }
  });
}

export default async function handler(req,res){
  res.setHeader("Cache-Control","private, no-store");
  if(req.method!=="POST")return res.status(405).end();
  try{
    const uid=await student(req.headers.authorization);
    if(!uid)return res.status(401).json({error:"Sign in again."});
    const {action="read",exam,skill,id,goal,answers}=req.body||{};
    if(action!=="removeAccount"&&(!exams.includes(exam)||!["read","goal","start","submit","activity"].includes(action)
      ||action==="start"&&!skills.slice(0,exam==="SAT"?3:5).some(s=>s[0]===skill)
      ||action==="goal"&&(!Number.isInteger(goal)||goal<1||goal>10)
      ||action==="submit"&&(typeof id!=="string"||!Array.isArray(answers)||answers.length!==5||!answers.every(v=>Number.isInteger(v)&&v>=0&&v<=3)))){
      return res.status(400).json({error:"Invalid drill request."});
    }
    if((await connect()).uid===uid)return res.status(403).end();
    if(action==="removeAccount"){
      await removePlayer(uid);
      return res.json({removed:true});
    }
    const verified=action==="activity"?await verifyActivity(req):[];
    const response=await runTransaction(db,transaction=>league({
      read:async path=>(await transaction.get(doc(db,path))).data(),
      write:(path,value)=>transaction.set(doc(db,path),value)
    },uid,{exam,action,skill,id,goal,answers},Date.now(),verified));
    return res.status(200).json(response);
  }catch(error){
    if(error.message==="Invalid activity")return res.status(400).json({error:"Unknown activity."});
    if(error.message==="Invalid attempt")return res.status(409).json({error:"Drill expired."});
    console.error("Study league unavailable",error.code||error.name);
    return res.status(503).json({error:"League unavailable."});
  }
}
