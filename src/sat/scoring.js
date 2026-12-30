/* ============================ SAT Scoring Engine ============================ */
/* NOTE: College Board's real scoring curve is proprietary and varies slightly per
   test form. This is a reasonable smoothed approximation for practice purposes only. */

const SAT_CURVE_ANCHORS = [
  [0, 200], [10, 290], [20, 370], [30, 440], [40, 500],
  [50, 560], [60, 610], [70, 660], [80, 710], [90, 760], [100, 800],
];

export function pctToScaledScore(pct) {
  for (let i = 0; i < SAT_CURVE_ANCHORS.length - 1; i++) {
    const [p1, s1] = SAT_CURVE_ANCHORS[i];
    const [p2, s2] = SAT_CURVE_ANCHORS[i + 1];
    if (pct >= p1 && pct <= p2) {
      const t = (pct - p1) / (p2 - p1);
      return Math.round((s1 + t * (s2 - s1)) / 10) * 10;
    }
  }
  return pct <= 0 ? 200 : 800;
}


export function estimateSAT(attempt,subjects){
  if(attempt.practice || subjects.length!==2)return null;
  const reading=subjects.find(s=>s.name==="Reading and Writing");
  const math=subjects.find(s=>s.name==="Math");
  if(reading?.total!==54||math?.total!==44)return null;
  const rwScore=pctToScaledScore(reading.correct/54*100);
  const mathScore=pctToScaledScore(math.correct/44*100);
  return {rwScore,mathScore,total:rwScore+mathScore};
}
