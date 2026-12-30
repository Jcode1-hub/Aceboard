import Ace from "./AceMascot.jsx";
import React, {useEffect, useState} from "react";
import { selectedExamSubjects } from "./personalization.js";
import { EXAM_LIST } from "../exams/registry.js";

export default function Rankings({ exam, profile, getLeaderboard, go }) {
  const [scope, select] = useState("exam:" + exam);
  const [revision, refresh] = useState(0);
  const [state, update] = useState({loading:true});
  const subjects = selectedExamSubjects(profile, exam, EXAM_LIST);
  useEffect(() => {
    let active = true;
    update({loading:true});
    getLeaderboard(scope).then(({entries}) => {
      if (active) update({entries});
    }).catch(() => {
      if (active) update({error:true});
    });
    return () => {active=false};
  }, [scope, revision, getLeaderboard]);

  return <main className="public-site study study-main"><div className="study-inner">
    <p className="kicker">Challenges · Top 100</p>
    <h1>Leaderboard</h1>
    <div className="line">
      <label>Standings <select aria-label="Standings" value={scope} onChange={e=>select(e.target.value)}>
        <option value={"exam:"+exam}>{exam} · All time</option>
        <optgroup label={exam+" subjects"}>{subjects.map(s=><option key={s} value={"subject:"+exam+":"+s}>{s}</option>)}</optgroup>
        <optgroup label="All exams"><option value="daily">Today · UTC</option><option value="weekly">This week · UTC</option><option value="global">All time</option></optgroup>
      </select></label>
      <button disabled={state.loading} onClick={()=>refresh(n=>n+1)}>Refresh</button>
      <button className="solid" onClick={()=>go("challenges")}>View challenges →</button>
    </div>
    <p>Each submitted challenge adds its percentage score to your points. A faster best attempt breaks a points tie.</p>
    {state.loading ? <p role="status"><Ace mood="fire"/> Loading standings…</p> :
      state.error ? <p role="alert">Couldn’t load standings. Check your connection and refresh.</p> :
      !state.entries.length ? <p role="status">No scores in this group yet. Finish a scheduled challenge to join the board.</p> :
      <table className="study-ranks">
        <thead><tr><th>Rank</th><th>Student</th><th>Points</th><th>Played</th></tr></thead>
        <tbody>{state.entries.map((row,i)=><tr key={i}>
          <td>{i+1}</td><th scope="row">{row.displayName}</th><td>{row.points}</td><td>{row.completedCount}</td>
        </tr>)}</tbody>
      </table>}
  </div></main>;
}
