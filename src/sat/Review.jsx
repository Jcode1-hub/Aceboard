import React,{useState} from "react";
import "@fontsource-variable/instrument-sans/wght.css";
import "@fontsource-variable/dm-sans/wght.css";
import "@fontsource/instrument-serif/400-italic.css";
import "../website/website.css";
import "../website/motion.css";
import form from "../../content/sat/form.json";
import questions from "../../content/sat/questions.json";
import {checkBank} from "./diagnostic.js";
import Workspace from "./Workspace.jsx";

const preview=checkBank(form,questions,{draft:true});
// Development-only review, no auth session, profile, cloud writes or leaderboard submissions.
export default function Review(){
  const [area,go]=useState(new URLSearchParams(location.search).has("test")?"full":"home");
  const [bookmarks,set]=useState(()=>JSON.parse(localStorage.getItem("sat-editorial-saved")||"[]"));
  const [account,update]=useState(()=>JSON.parse(localStorage.getItem("sat-editorial-profile")||"null")||{exams:["SAT"],activeExam:"SAT"});
  function patch(p){const next={...account,...p};update(next);localStorage.setItem("sat-editorial-profile",JSON.stringify(next))}
  function toggle(id){
    const next=bookmarks.includes(id)?bookmarks.filter(k=>k!==id):[...bookmarks,id];
    localStorage.setItem("sat-editorial-saved",JSON.stringify(next));set(next);
  }
  return <Workspace preview={preview} user={{uid:"sat-editorial"}} area={area} go={go} exam="SAT"
    account={account} bookmarks={bookmarks} toggle={toggle} patch={patch}/>;
}
