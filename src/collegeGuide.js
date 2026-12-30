import { COLLEGES } from "./colleges.js";
import { getExamConfig } from "./exams/registry.js";

// First-year study. List evidence only for the routes described by each institution.
// A test accepted as evidence of English is not an academic entry qualification.
const tests = ["SAT", "ACT"];
const language = ["IELTS"];
const policy = (url, domestic, international = domestic, purpose = "testing") =>
  ({ url, domestic, international, purpose });
const english = (url, exams = language) => policy(url, exams, exams, "english");
export const entryPolicies = {
  aun: policy("https://aun.edu.ng/index.php/admissions/undergraduate-requirements",
    ["JAMB","WAEC","NECO","IGCSE"], ["IGCSE"], "external"),
  babcock: policy("https://babcock.edu.ng/admission/requirements", ["JAMB","NECO"], ["JAMB","NECO"], "external"),
  georgetown: policy("https://uadmissions.georgetown.edu/apply/international-applicants/", tests),
  notre_dame: policy("https://admissions.nd.edu/apply/standardized-testing-policy/", tests),
  columbia: policy("https://communications.news.columbia.edu/news/update-columbia-college-and-columbia-engineering-testing-policy", tests),
  ucl: english("https://www.ucl.ac.uk/study/prospective-students/undergraduate/how-apply/english-language-requirements"),
  mcgill: english("https://www.mcgill.ca/undergraduate-admissions/apply/english-proficiency"),
  melbourne: english("https://study.unimelb.edu.au/how-to-apply/english-language-requirements"),
  harvard: policy("https://college.harvard.edu/admissions/apply/international-applicants", tests),
  mit: policy("https://mitadmissions.org/apply/firstyear/international/", tests),
  yale: policy("https://admissions.yale.edu/standardized-testing", tests),
  princeton: policy("https://admission.princeton.edu/apply/standardized-testing", tests),
  penn: policy("https://ask.admissions.upenn.edu/support/solutions/articles/157000361048-what-is-the-required-testing-to-apply-to-penn-", tests),
  brown: policy("https://admission.brown.edu/first-year/standardized-tests", tests),
  dartmouth: policy("https://admissions.dartmouth.edu/apply/testing-policy", tests),
  cornell: policy("https://admissions.cornell.edu/policies/standardized-testing-policy", tests),
  stanford: policy("https://admission.stanford.edu/apply/first-year/testing.html", tests),
  caltech: policy("https://www.admissions.caltech.edu/apply/first-year-applicants/standardized-tests", tests),
  johns_hopkins: policy("https://apply.jhu.edu/how-to-apply/application-deadlines-requirements/standardized-testing/", tests),
  gatech: policy("https://admission.gatech.edu/first-year/standardized-tests", tests),
  purdue: policy("https://admissions.purdue.edu/become-student/first-year-criteria/", tests),
  duke: policy("https://admissions.duke.edu/first-year-applicants/", tests),
  vanderbilt: policy("https://admissions.vanderbilt.edu/apply/testing-policies/", tests),
  bu: policy("https://www.bu.edu/admissions/apply/first-year/test-policy/", tests),
  manchester: policy("https://www.manchester.ac.uk/study/undergraduate/applying/before-you-apply/entry-requirements/", ["IGCSE"], ["IGCSE"], "secondary"),
  edinburgh: english("https://study.ed.ac.uk/undergraduate/entry-requirements/english-language", ["IELTS","IGCSE"]),
  ubc: english("https://you.ubc.ca/applying-ubc/requirements/english-language-competency"),
  waterloo: english("https://uwaterloo.ca/future-students/admissions/english-language-requirements"),
  toronto: english("https://future.utoronto.ca/english-language-requirements"),
  monash: english("https://www.monash.edu/admissions/entry-requirements/english-language"),
  unsw: english("https://www.unsw.edu.au/study/how-to-apply/english-language-requirements"),
};

export function supportsBothRoutes(rule) {
  return !!rule?.url && ["domestic","international"].every(key =>
    rule[key]?.some(id => getExamConfig(id)?.id === id));
}

export const guideColleges = COLLEGES.filter(school => supportsBothRoutes(entryPolicies[school.id]));
