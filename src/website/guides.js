// Editorial guide notes, independent of the practice catalog. Reference metadata
// stays in the exam registry and examDates.js, outside student navigation.
export const guides = {
  JAMB: {
    format:"UTME · Computer-based test",
    structure:"180 multiple-choice questions in two hours. Use of English has 60 questions. Each of your other three subjects has 40.",
    sections:[["Use of English","Read the entire sentence before choosing a word. For comprehension, locate the line that supports your inference."],["Your other three subjects","Check your intended course’s combination before registering. A high total cannot fix a missing required subject."]],
    scoring:"Set a target out of 400. Keep a separate log of accuracy by subject. A raw percentage alone cannot tell you your UTME score.",
    day:"Check the venue and reporting time on your slip. Plan the journey in advance and follow your centre’s identification and device rules.",
    mistake:"Spending a full minute on every item would take three hours. Make a first pass through all four subjects and reserve time for harder items.",
  },
  WAEC: {
    format:"WASSCE · Subject papers",
    structure:"Each registered subject has its own paper combination and duration. Confirm your candidate category, country and examination series before making a timetable.",
    sections:[["Objective papers","Practise distinguishing closely related terms, then explain why the other choices fail."],["Theory","Circle the command word. A request to explain needs a reason, while a request to list only needs the items."],["Practical and oral work","Where required, rehearse observations, labelled diagrams or spoken responses separately from essay practice."]],
    scoring:"Plan around the grades your course requires in individual subjects. Check English and Mathematics requirements separately.",
    day:"Write down every paper code, start time and permitted instrument. Confirm practical arrangements with your school.",
    mistake:"A subject may appear more than once on the timetable. Check each paper before crossing a subject off your revision list.",
  },
  NECO: {
    format:"SSCE · Internal and external series",
    structure:"Use the timetable for your own series. A subject may include several papers with separate start times, materials and answer instructions.",
    sections:[["Objective and written work","Separate short recall exercises from longer answers. Allocate time according to the marks available."],["Practical preparation","Draw the table before recording measurements. Put units in each column heading and record observations before interpreting them."],["Language papers","Leave time to check the required length, audience and register before submitting a written response."]],
    scoring:"Use a separate grade goal for each subject you need. Coursework and paper requirements depend on the subject and series.",
    day:"Check the date, paper number and session with your centre, especially for practicals, oral work and papers sharing a day.",
    mistake:"An internal timetable may differ from the external series. Verify the heading on every timetable you use.",
  },
  IGCSE: {
    format:"Cambridge IGCSE · Syllabus and components",
    structure:"Match your syllabus code, examination year and administrative zone to your statement of entry. Some subjects offer a choice between Core and Extended.",
    sections:[["Choose the route","For subjects with tiers, confirm your entry with school before choosing practice papers. Check the grade range for that route."],["Match the components","Identify which components assess written reasoning, practical skills, coursework or speaking. Practise in that format."],["Read the mark allocation","For a multi-mark calculation, show the formula, substitution and final answer with units."]],
    scoring:"Check the grading scale for each syllabus. Component weightings and grade thresholds can vary. A mark on one component is only part of the result.",
    day:"Check the component code, permitted calculator and equipment. A paper for another zone or year may have different instructions.",
    mistake:"Do not spend all your time on a favourite component. Divide revision using the assessment weightings in your syllabus.",
  },
  SAT: {
    format:"Digital SAT · Two adaptive sections",
    structure:"Reading and Writing comes first. A ten-minute break separates it from Math. The first module in each section influences the second module you receive.",
    sections:[["Reading and Writing · 54 questions","Two 32-minute modules. Identify the task before reading the passage, then test each answer against the evidence."],["Math · 44 questions","Two 35-minute modules with multiple-choice and student-produced answers. Use the calculator when it saves time and check the requested quantity."],["Module review","Flag uncertain answers and revisit them before ending the module. You cannot return once the module closes."]],
    scoring:"Each section contributes 200–800 points to the 400–1600 total. Equal numbers of correct answers need not produce identical scores.",
    day:"Finish device setup before test day. Check your admission ticket, identification and power arrangements. Know where to find the calculator and reference sheet.",
    mistake:"Finishing early does not transfer time to the next module. Spend the remaining minutes checking marked or unanswered items.",
  },
  ACT: {
    format:"ACT · Enhanced format",
    structure:"English, Math and Reading form the core. Confirm Science and Writing requirements for your administration and intended universities.",
    sections:[["English and Math","For English, reread the sentence after making an edit. For Math, estimate the size of the answer before calculating."],["Reading","Find where the author changes position or introduces evidence. Distinguish the author’s view from a quoted opinion."],["Science and Writing","For Science, check axis labels and controls before interpreting trends. For Writing, compare perspectives and develop your own position."]],
    scoring:"The enhanced Composite averages English, Math and Reading on the 1–36 scale. Science and Writing are reported separately.",
    day:"Check whether your sitting is online or on paper. Confirm allowed equipment and whether your registration includes additional sections.",
    mistake:"A fixed time per passage ignores differences in difficulty. Set checkpoints for each section and move on from a stalled item.",
  },
  IELTS: {
    format:"IELTS · Academic or General Training",
    structure:"Both versions assess Listening, Reading, Writing and Speaking. Reading and Writing tasks differ by test type. Check which version your institution accepts.",
    sections:[["Listening and Reading","Predict whether the gap needs a name, number or phrase. Check the word limit, spelling and plural endings."],["Writing","Academic Task 1 asks you to describe visual information. General Training Task 1 asks for a letter. Reserve more time for Task 2, which carries more weight."],["Speaking","Give a direct answer, then a reason and a concrete detail. Practise the longer turn with brief notes instead of memorising a script."]],
    scoring:"Your overall band uses all four skill scores. Check for minimum bands in individual skills as well as the overall requirement.",
    day:"Bring the identification used for registration and confirm your speaking appointment separately. Check which tasks will be on computer or paper.",
    mistake:"Giving extra words can lose credit even when the answer contains the right detail. Read the limit for each group of items.",
  }
};
