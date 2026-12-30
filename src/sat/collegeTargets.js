import {entryPolicies,guideColleges} from "../collegeGuide.js";

// Section percentiles cannot be added to infer a composite percentile.
const profiles={
  harvard:{
    source:"https://college.harvard.edu/resources/faq/do-i-need-minimum-required-sat-or-act-score",
    label:"Historical · Enrolled students · 10th–90th percentiles",
    sections:"Reading and Writing 670–790 · Math 680–800",
    note:"Harvard has no test score cutoff."
  },
  mit:{
    source:"https://mitadmissions.org/apply/process/stats/",
    label:"Class of 2030 · Admitted students · Middle 50%",
    sections:"Reading and Writing 740–770 · Math 780–800"
  },
  penn:{
    source:"https://admissions.upenn.edu/how-to-apply/resources-programs/incoming-class-profile",
    label:"Class of 2030 · Enrolled students · Middle 50%",
    range:[1440,1550]
  },
  brown:{
    source:"https://admission.brown.edu/explore/brown-admission-numbers",
    label:"Class of 2030 · Admitted students · Middle 50%",
    range:[1470,1550]
  }
};

export const satColleges=guideColleges.filter(({id})=>{
  const policy=entryPolicies[id];
  return policy.domestic.includes("SAT")&&policy.international.includes("SAT");
}).map(({id,name})=>({id,name,source:entryPolicies[id].url,...profiles[id]}));

export function matchColleges(query){
  const term=query.trim().toLowerCase();
  return satColleges.filter(c=>term ? (c.name+" "+c.id+(c.id==="mit"?" Massachusetts Institute of Technology":"")).toLowerCase().includes(term) : c.label);
}
