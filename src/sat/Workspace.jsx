import ProfileSettings from "./ProfileSettings.jsx";
import {useLeague,StatusBar,Leaderboard,Drills,Connect} from "./League.jsx";
import {useAppearance} from "../website/Navigation.jsx";
import {AceLoader,countVisit} from "../StorageChoices.jsx";
import {MusicProvider} from "./StudyMusic.jsx";
import {playLessonSound} from "./lessonFeedback.js";
import PrepPath from "../platform/PrepPath.jsx";
import { AceButton, Coach, Cards } from "../platform/StudyTools.jsx";
import Vocabulary from "./Vocabulary.jsx";
import CollegeTarget from "./CollegeTarget.jsx";
import {satColleges} from "./collegeTargets.js";
import {estimateSAT} from "./scoring.js";
import React,{useEffect,useMemo,useRef,useState} from "react";
import Ace from "../platform/AceMascot.jsx";
import {available} from "../exams/availability.js";
import {EXAM_LIST} from "../exams/registry.js";
import {selectedExamSubjects} from "../platform/personalization.js";
import {goalScales,validScore} from "../website/setup.js";
import {byId,library,report,startSession,transition} from "./diagnostic.js";
import {matchingAttempt,readPublished,recentPerformance,recordSession,restoreStudy} from "./study.js";
import {Guidance,Lesson,Resources} from "./Teaching.jsx";
import Results,{Breakdown,percentage} from "./Results.jsx";
import Sidebar,{ExamPicker} from "./Sidebar.jsx";
import TestRoom from "./TestRoom.jsx";
import "./study.css";
import Jamb from "../jamb/Jamb.jsx";

const lessons=[...library.values()];
const sections=["Reading and Writing","Math"];
const dateOf=attempt=>new Date(attempt.submittedAt).toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"});

function Settings({account,exam,patch,go}){
  const current=account.preparation?.[exam]||{};
  const [school,chooseSchool]=useState(current.collegeId||null);
  const [score,chooseScore]=useState(current.target??"");
  const scale=goalScales[exam],grades=typeof scale[0]==="string";
  const subjects=EXAM_LIST.find(e=>e.id===exam).subjects.map(s=>s.name);
  const [choices,choose]=useState(()=>account.targets?.[exam]?.subjects?.length ? selectedExamSubjects(account,exam,EXAM_LIST).filter(s=>s!=="Use of English") : []);
  const need=exam==="JAMB"?3:1;
  const editSubjects=exam!=="SAT";
  function update(event){
    event.preventDefault();
    const data=new FormData(event.target), target=data.get("target");
    const preparation={...account.preparation,[exam]:{...current,date:data.get("date")||null,target:target?(grades?target:Number(target)):null}};
    if(exam==="SAT")preparation.SAT.collegeId=school;
    const targets={...account.targets};
    if(editSubjects){
      const next={...targets[exam],subjects:choices};
      if(grades)next.grades=target?Object.fromEntries(choices.map(s=>[s,target])):{};
      targets[exam]=next;
    }
    patch({preparation,targets});go("home");
  }
  return <form onSubmit={update} className="plan-form">
    <h1>{exam} plan settings</h1>
    <label>Exam date<input type="date" name="date" defaultValue={current.date||""}/></label>
    <label>Target {grades?"grade":"score"}{grades?<select name="target" defaultValue={scale.includes(current.target)?current.target:""}><option value="">Undecided</option>{scale.map(s=><option key={s}>{s}</option>)}</select>:
      <input name="target" type="number" min={scale[0]} max={scale[1]} step={scale[2]} placeholder={scale[0]+" – "+scale[1]} value={score} onChange={e=>chooseScore(e.target.value)}/>}</label>
    {exam==="SAT"&&<CollegeTarget selected={school} target={Number(score)} onSelect={chooseSchool} onTarget={chooseScore}/>}
    {editSubjects&&<><h2>Subjects</h2>
      <p>{exam==="JAMB"?"Use of English is included. Choose three more.":"Select your subjects."}</p>
      <div className="line">{subjects.filter(s=>s!=="Use of English").map(s=><button type="button" key={s} aria-pressed={choices.includes(s)} onClick={()=>choose(choices.includes(s)?choices.filter(x=>x!==s):[...choices,s])}>{s}</button>)}</div></>}
    <button className="solid" disabled={editSubjects&&(choices.length<need||need===3&&choices.length!==3)}>Save changes</button>
  </form>
}

function useStudy(uid,initial,sync){
  const key="aceboard:sat:1:"+uid;
  const [data,set]=useState(()=>{
    try{return restoreStudy(initial,localStorage.getItem(key))}
    catch{return restoreStudy(initial)}
  });
  const [notice,status]=useState("");
  const timer=useRef(),revision=useRef(data.updatedAt);
  function save(next,immediate=false){
    const updatedAt=Math.max(Date.now(),revision.current+1);
    revision.current=updatedAt;
    const snapshot={...next,updatedAt};
    const raw=JSON.stringify(snapshot);
    set(snapshot);
    let cached=false;
    try{localStorage.setItem(key,raw);cached=true}catch{/* cloud save below */}
    clearTimeout(timer.current);
    if(!sync){status(cached?"":"Device storage unavailable. Keep this tab open.");return}
    status("Saving…");
    const write=()=>sync(raw).then(()=>{if(revision.current===updatedAt)status("")},()=>{
      if(revision.current===updatedAt)status(cached?"Only saved on this device. Retry sync.":"Save failed. Retry sync.");
    });
    if(immediate)write();else timer.current=setTimeout(write,650);
  }
  useEffect(()=>{
    if(sync&&data.updatedAt>restoreStudy(initial).updatedAt)save(data);
    return ()=>clearTimeout(timer.current);
  },[]);
  return [data,save,notice];
}

export default function Workspace(props){
  return <MusicProvider key={props.user.uid} uid={props.user.uid}><WorkspaceContent {...props}/></MusicProvider>
}
function WorkspaceContent({user,account,exam,area,go,patch,logout,bookmarks,toggle,initial,sync,loadBank,preview,admin,renderProfile,saveProfile,prep,readPdf,savedPlans,children,leagueRequest,pushAlert,securityOpen}){
  const s=useLeague(exam,user,preview,leagueRequest,area);
  const appearance=useAppearance();
  const visited=useRef(null);
  useEffect(()=>{
    if(visited.current!==area)countVisit(area);
    visited.current=area;
  },[area]);
  const sat=exam==="SAT", name=account.name?.trim()||user.displayName||"Student";
  const [study,save,notice]=useStudy(user.uid,initial,sync);
  const [bundle,loaded]=useState(preview),[retry,reload]=useState(0);
  const [lesson,select]=useState(null),[attemptId,view]=useState(null),[subject,filter]=useState("");
  const [query,search]=useState("");
  const [testing,enter]=useState(false);
  const [tour,setTour]=useState(false);
  const [settingsOpen,settingsVisible]=useState(false);
  const [cheer,encourage]=useState(0);
  useEffect(()=>{
    if(!cheer)return;
    const timer=setTimeout(()=>encourage(0),3400);
    return ()=>clearTimeout(timer);
  },[cheer]);
  function closeSettings(){
    settingsVisible(false);
    if(area==="about")navigate("home");
  }
  function markRead(){
    const done=study.read.includes(lesson);
    save({...study,read:done?study.read.filter(id=>id!==lesson):[...study.read,lesson]},true);
    if(!done)playLessonSound(account);
    encourage(!done&&account.lessonMessages!==false?Date.now():0);
  }
  const load=useRef(loadBank);load.current=loadBank;
  useEffect(()=>{
    if(!sat||preview||bundle)return;
    let alive=true;
    load.current().then(readPublished).then(value=>{if(alive)loaded(value)}).catch(e=>{
      if(alive)loaded({reason:e.code==="functions/failed-precondition"?"Test 1 is not yet available.":"Test 1 is unavailable right now."});
    });
    return ()=>{alive=false};
  },[sat,retry]);
  const form=bundle?.form,bank=useMemo(()=>byId(bundle?.questions||[]),[bundle]);
  const compatible=s=>matchingAttempt(s,form,bank);
  const history=study.history.filter(compatible);
  const session=compatible(study.session)?study.session:null;
  const current=recentPerformance(history,bank);
  const focus=current?.weak.find(item=>item.total>item.skipped)||current?.weak[0];
  const plan=account.preparation?.[exam]||{};
  function navigate(next){
    if(["about","progress-settings","security"].includes(next)){settingsVisible(next);return}
    settingsVisible(false);
    search("");filter("");go(next);window.scrollTo(0,0);
  }
  function switchTo(id){
    if(!available(id))return;
    patch({activeExam:id,exams:[...new Set([...account.exams,id])]});
    navigate("home");
  }
  function open(id){select(id);navigate("lesson")}
  function results(s){view(s.attemptId);enter(false);navigate("results")}
  function update(s){
    save(recordSession(study,s),s.phase==="complete"||s.phase==="break"||s.phase==="directions");
    if(s.phase==="complete")results(s);
  }
  function begin(ids=null){
    if(!form){navigate(ids?"bank":"full");return}
    if(study.session){navigate("resume");return}
    update(startSession(form,ids));enter(true);window.scrollTo(0,0);
  }
  function practice(id){begin(form?.practiceIds.filter(k=>bank.get(k).lessonId===id)||[])}
  function resume(){
    const next=transition(session,form,"tick");
    update(next);
    if(next.phase!=="complete")enter(true);
    window.scrollTo(0,0);
  }
  function subset(section){navigate("learn");filter(section)}
  const offline=<div className="example" role="status">{!bundle?"Checking test availability…":<>
    <h3>{bundle.reason}</h3><p>Study a worked example or use official practice materials while the AceBoard test is unavailable.</p>
    <div className="line"><button onClick={()=>navigate("learn")}>Explore lessons</button>
      <button onClick={()=>navigate("resources")}>Official resources</button>
      <button onClick={()=>{loaded(null);reload(retry+1)}}>Reload test</button>
      {import.meta.env.DEV&&<a href="/?sat-review&test=1">Try Test 1 locally ↗</a>}</div></>}</div>;
  const resumeCard=study.session&&form&&!session?<div className="example"><h3>Different test version</h3><p>Your previous attempt is saved. Its question set is unavailable.</p><button onClick={()=>{if(confirm("Discard the unfinished attempt for the earlier version?")){save({...study,session:null},true);navigate("home")}}}>Discard unfinished attempt</button></div>:session&&<div className="example"><h3>{session.practice?"Skill practice":form.title} in progress</h3>
    <p>{Object.values(session.responses).filter(x=>x!=null&&String(x).trim()).length} of {session.questionIds.length} answered. {session.deadline?"The clock continues while away.":""}</p>
    <div className="line"><button className="solid" onClick={resume}>Resume →</button>
    <button onClick={()=>{if(confirm("Discard this unfinished attempt? Completed results will stay in Progress.")){save({...study,session:null},true);navigate("home")}}}>Discard attempt</button></div>
  </div>;
  const status=sat&&notice&&<div className="sync" role="status">{notice} {sync&&notice!=="Saving…"&&<button onClick={()=>save(study,true)}>Retry</button>}</div>;
  if(testing&&session&&sat)return <div className="public-site study in-test">
    {preview&&<small className="preview-note">Local practice · Saved on this device</small>}{status}
    <TestRoom session={session} form={form} bank={bank} uid={user.uid} bookmarks={bookmarks} toggle={toggle} save={update} exit={()=>enter(false)}/>
  </div>;
  const saved=bookmarks.filter(id=>bank.has(id));
  const missed=current?.rows.filter(r=>r.state!=="Correct").map(r=>r.q.id)||[];
  const attempt=history.find(s=>s.attemptId===attemptId);
  function content(){
    if(area==="exam-selection"||!exam&&area!=="about")return <ExamPicker account={account} switchTo={switchTo}/>;
    if(area==="settings")return <Settings account={account} exam={exam} patch={patch} go={navigate}/>;
    if(area==="guide"||area==="study")return <Guidance exam={exam} study={area==="study"} go={navigate}/>;
    if(!preview && area==="cards")return <Cards key={exam} uid={user.uid} exam={exam} readPdf={readPdf}/>;
    if(!preview && area==="coach")return <><Coach key={exam} exam={exam} go={navigate}/>{savedPlans}</>;
    if(area==="leaderboard")return <Leaderboard key={exam} s={s} go={navigate}/>;
    if(area==="practice")return <Drills key={exam} {...{s,user,account,name}} go={navigate}/>;
    if(["community","duels"].includes(area))return <Connect area={area} go={navigate}/>;
    if(exam==="JAMB" && prep && ["home","full","analytics","bank","saved"].includes(area))
      return <Jamb {...{prep,account,user,area:area==="bank"?"practice":area,bookmarks,toggle,preview,children,admin}} go={navigate}/>;
    if(!sat && area==="bank" && prep)return <PrepPath {...prep} practice exam={exam} account={account} go={navigate}/>;
    if(area==="home")return <>
      <div className="welcome">
        <div><p className="kicker">{exam} · Preparation plan</p>
        <h1>{preview?"Your "+exam+" ":"Welcome back, "}<em>{preview?"study plan":name.split(" ")[0]}</em></h1>
        <button className="target" onClick={()=>navigate("settings")}>{[validScore(exam,plan.target,goalScales)&&"Target "+plan.target,sat&&satColleges.find(c=>c.id===plan.collegeId)?.name,plan.date&&"Exam "+plan.date].filter(Boolean).join("  ·  ")||"Set your exam date and target"} ↗</button></div>
        <Ace className="ace-art"/>
      </div>
      {sat?<>{resumeCard||(!form&&bundle?<><h2>Start with an SAT lesson</h2>{offline}</>:<div className="main-step">
        <div className="kicker">{focus?"Suggested next lesson":current?"Next step":"First step"}</div>
        <h2>{focus?focus.name:current?"Keep practising":"Take your first full-length test"}</h2>
        <p>{focus?focus.correct+" of "+focus.total+" correct across your latest answers. "+library.get(focus.lesson).title:current?"Try a different skill or revisit a saved question.":"Patterns show up after your first full-length test. Set aside 2 hours and 24 minutes, including a 10-minute break."}</p>
        <div className="line"><button className="solid" onClick={()=>focus?open(focus.lesson):navigate(current?"practice":"full")}>{focus?"Open lesson":current?"Choose a skill":"View test"} →</button>
          <button onClick={()=>navigate(current?"analytics":"learn")}>{current?"See progress":"Study a lesson first"}</button></div>
      </div>)}
      <h2>Study by section</h2>
      {sections.map(section=>{
        const list=lessons.filter(l=>l.subject===section);
        return <button className="study-row" key={section} onClick={()=>subset(section)}><b>{section}</b><span>{list.filter(l=>study.read.includes(l.id)).length}/{list.length} lessons read →</span></button>
      })}
      {history.length>0&&<><h2>Last attempt</h2><HistoryRow attempt={history[0]} bank={bank} results={results}/></>}
      </>:<PrepPath {...prep} exam={exam} account={account} go={navigate}/>}
      {!preview&&<div className="line"><button onClick={()=>navigate("challenges")}>Challenges →</button><button onClick={()=>navigate("leaderboard")}>Leaderboard →</button></div>}
    </>;
    if(!sat)return null;
    if(area==="words")return <Vocabulary study={study} history={history} bank={bank} save={save} open={open}/>;
    if(area==="resources")return <Resources go={navigate} preview={preview}/>;
    if(area==="lesson"&&lesson)return <Lesson key={lesson} id={lesson} open={open} back={()=>navigate("learn")} practice={practice}
      completed={study.read.includes(lesson)} complete={markRead}/>;
    if(area==="full")return <><div className="kicker">SAT · Practice library</div><h1>Full-length tests</h1>
      <div className="test-one"><div className="line"><span className="test-number">01</span><h2>SAT Practice Test 1</h2></div>
      <p>Original AceBoard diagnostic · Fixed modules · AceBoard score estimate</p>
      <div className="study-row">Reading and Writing <strong>2 × 27 questions · 32 min each</strong></div>
      <div className="study-row">Break <strong>10 min</strong></div>
      <div className="study-row">Math <strong>2 × 22 questions · 35 min each</strong></div>
      <p>Use the on-screen pen or hide the pad. The timer starts when you begin each module.</p>
      {!form?offline:resumeCard||<button className="solid" onClick={()=>begin()}>Start test →</button>}
      {history.filter(s=>!s.practice).map(s=><HistoryRow key={s.attemptId} attempt={s} bank={bank} results={results}/>)}</div>
      <UpcomingTests/></>;
    if(area==="learn"||area==="bank"){
      const drilling=area==="bank";
      const list=lessons.filter(l=>(!subject||l.subject===subject)&&[l.title,l.skill,l.domain,l.subject,l.explanation].join(" ").toLowerCase().includes(query.toLowerCase().trim()));
      const pool=form?.practiceIds.filter(id=>list.some(l=>l.id===bank.get(id).lessonId))||[];
      return <><h1>{drilling?"Question bank":"SAT lessons"}</h1>
        {drilling&&!form&&offline}
        {drilling&&resumeCard}
        <div className="line">{["",...sections].map(s=><button key={s} aria-pressed={s===subject} onClick={()=>filter(s)}>{s||"All skills"}</button>)}</div>
        <input type="search" value={query} aria-label="Find a skill" placeholder="Find a skill or topic" onChange={e=>search(e.target.value)}/>
        {drilling&&form&&pool.length>1&&<button className="solid" onClick={()=>begin(pool)}>Mixed practice · {pool.length} questions →</button>}
        {!list.length&&<p>No matching skills. Try another term or section.</p>}
        {[...new Set(list.map(l=>l.domain))].map(domain=><section key={domain}><h2>{domain}</h2>
          {list.filter(l=>l.domain===domain).map(l=><button className="study-row" key={l.id} onClick={()=>drilling&&form?practice(l.id):open(l.id)}>
            <span><b>{l.skill}</b><small>{l.title}</small></span><span>{drilling?form?"Practise":"Study":study.read.includes(l.id)?"✓ Read":"Lesson"} →</span>
          </button>)}</section>)}</>
    }
    if(area==="resume")return resumeCard||offline;
    if(area==="results"&&attempt)return <Results key={attemptId} uid={user.uid} attempt={attempt} bank={bank} lesson={open} practice={practice} go={navigate} bookmarks={bookmarks} toggle={toggle} retry={begin}/>;
    if(area==="analytics")return <><h1>SAT progress</h1>
      <p>{study.read.length} of {lessons.length} lessons marked as read.</p>
      {!form?offline:!current?<><p>Complete a test or a practice set to see your results.</p><button onClick={()=>navigate("full")}>View diagnostic →</button></>:<>
        <h2>Attempt history</h2>
        {history.map(s=><HistoryRow key={s.attemptId} attempt={s} bank={bank} results={results}/>)}
        <h2>Current skill accuracy</h2><p>Latest submitted answer to each question, including retries. Select a skill to study it.</p>
        <Breakdown items={current.skills} lesson={open}/>
      </>}
      {!preview&&<button onClick={()=>navigate("sat-resources")}>Self-reported Bluebook results →</button>}</>;
    if(area==="saved"||area==="missed"){
      const ids=area==="saved"?saved:missed;
      return <><h1>Question review</h1>
        <div className="line"><button aria-pressed={area==="saved"} onClick={()=>navigate("saved")}>Saved</button><button aria-pressed={area==="missed"} onClick={()=>navigate("missed")}>Missed & skipped</button></div>
        {!form?offline:resumeCard||(!ids.length?<><p>{area==="saved"?"Choose Save question during practice to keep it here.":"No missed or skipped questions from completed attempts."}</p><button onClick={()=>navigate("practice")}>Choose a skill →</button></>:<>
          <button className="solid" onClick={()=>begin(ids)}>Retry all · {ids.length}</button>
          {ids.map(id=><div key={id} className="study-row"><button onClick={()=>begin([id])}>{bank.get(id).skill} · Retry →<small>{(bank.get(id).passage||bank.get(id).question).slice(0,95)}</small></button>
            <button onClick={()=>toggle(id)}>{saved.includes(id)?"Remove":"Save"}</button></div>)}</>)}</>
    }
    return null;
  }
  const page=content();
  return <div className="study-shell">
    <div className="public-site study"><Sidebar key={exam} profileEnabled={!!saveProfile||!!renderProfile||!!patch} uid={user.uid} photo={account.picture||user.photoURL} tour={tour} setTour={setTour} {...{account,exam,area,name,preview,logout,admin,switchTo}} go={navigate}/></div>
    <div className="academy-content">
    {exam&&<div className="public-site study"><StatusBar key={exam} {...{s,name,user,account,pushAlert}} go={navigate}/></div>}
    <AceLoader key={area} brief/>
    {page?<main className="public-site study study-main"><div className="study-inner" key={area==="lesson"?area+lesson:area}>
      {preview&&!["practice","leaderboard"].includes(area)&&<small className="mobile-preview">Local practice · Saved on this device</small>}
      {status}{page}
    </div></main>:area==="about"?<main className="public-site study study-main"/>:<div className="public-site study study-existing">{children}</div>}
    </div>
    {cheer!==0&&area==="lesson"&&<div className="public-site study settings-layer"><div role="status" className="lesson-cheer"><Ace/>Lesson complete. Try a question while it’s fresh.</div></div>}
    {(settingsOpen||area==="about")&&<ProfileSettings {...{s,name,appearance}} initialTab={settingsOpen==="progress-settings"?4:settingsOpen==="security"||securityOpen?6:0} openPlan={()=>navigate("settings")} account={account} user={user} save={saveProfile||patch} close={closeSettings} preview={!!preview}>
      {renderProfile?.(()=>{closeSettings();setTour(true)},()=>navigate("exam-selection"))}
    </ProfileSettings>}
    {!preview && exam && !tour && !["coach","about","exam-selection","content-review"].includes(area) && <AceButton key={exam} exam={exam} go={navigate}/>}
  </div>
}

function HistoryRow({attempt,bank,results}){
  const {total,skills,subjects}=report(attempt,bank);
  const scores=estimateSAT(attempt,subjects);
  return <button className="study-row" onClick={()=>results(attempt)}>
    <span>{attempt.practice?skills.length===1?skills[0].name:"Mixed practice":"SAT Practice Test 1"}<small>{dateOf(attempt)}</small></span>
    <strong>{scores?scores.total+" / 1600":total.correct+"/"+total.total+" · "+percentage(total)} →</strong>
  </button>
}

function UpcomingTests(){
  return <ol className="upcoming-tests" start={2}>
    {Array.from({length:10},(_,i)=><li key={i} style={{"--order":i}} aria-disabled="true">
      <span className="test-number">{String(i+2).padStart(2,"0")}</span>
      <b>SAT Practice Test {i+2}</b>
      <small><svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 4v3"/></svg> Not yet available</small>
    </li>)}
  </ol>
}
