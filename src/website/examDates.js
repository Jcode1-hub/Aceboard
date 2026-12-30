// Source dates are calendar dates, not timestamps or a feed of available seats.
// Each sitting is [first day, last day?]. Keep provider scopes separate.
export const schedules = {
  JAMB: [{
    label: "UTME",
    url: "https://www.jamb.gov.ng/uploads/news/4e9e0d7e-3c1c-48ad-8c50-36264d9670b0.pdf",
    dates: [["2027-03-15","2027-03-25"]],
    note: "Check your examination slip for your assigned day, time and venue.",
  }],
  WAEC: [{
    label: "WASSCE · Nigeria", lookup: "School timetable",
    url: "https://waecnigeria.org/node/30",
    note: "Ask your school for your subject timetable. Private candidates follow a separate schedule.",
  }],
  NECO: [{
    label: "SSCE Internal",
    url: "https://neco.gov.ng/exams/ssce-internal",
    dates: [["2027-04-01","2027-05-11"]],
    note: "Check the NECO timetable for each of your papers.",
  }],
  IGCSE: [{
    label: "Cambridge IGCSE", lookup: "Dates by zone",
    url: "https://www.cambridgeinternational.org/exam-administration/cambridge-exams-officers-guide/phase-1-preparation/timetabling-exams/exam-timetables/",
    note: "Confirm your administrative zone with your school, then match your syllabus and paper codes to the timetable.",
  }],
  SAT: [{
    label: "SAT Weekend",
    url: "https://satsuite.collegeboard.org/sat/dates-deadlines",
    dates: [["2027-03-06"],["2027-05-01"],["2027-06-05"]],
  }],
  ACT: [{
    label: "ACT International",
    url: "https://www.act.org/content/dam/act/unsecured/documents/pdfs/Test-Date-Schedule-International-2026-2027.pdf",
    dates: [["2027-02-12","2027-02-13"],["2027-04-02","2027-04-03"],["2027-06-11","2027-06-12"],["2027-07-09","2027-07-10"]],
  },{
    label: "ACT US national",
    url: "https://www.act.org/content/act/en/products-and-services/the-act/registration/test-dates.html",
    dates: [["2027-02-27"],["2027-04-10"],["2027-06-12"],["2027-07-10"]],
  }],
  IELTS: [{
    label: "IELTS", lookup: "Dates by centre",
    url: "https://ielts.org/take-a-test/booking-your-test",
    note: "Dates depend on test type, location and format. Confirm your booking with your test centre.",
  }],
};

export function localDay(now = new Date()) {
  return Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
}

const format = new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
export function sittings(schedule, today) {
  return (schedule.dates || []).filter(([start,end=start])=>Date.parse(end)>=today)
    .map(([start,end=start])=>{
      const days = (Date.parse(start)-today)/86400000;
      return {
        start, end, days,
        date: format.formatRange(new Date(start),new Date(end)),
        countdown: days<0 ? "In progress" : days===0 ? (start===end ? "Today" : "Starts today")
          : days===1 ? "Tomorrow" : "In "+days+" days",
      };
    });
}
