import {english} from "./engine.js";

// Original close-reading exercises. The year identifies the reading list, never a past paper.
export const readingTitle="Wounds to Wings";
export const readingSet=[
 ["What occasion prompts the family outing at the start of the novel?",
  ["Jerry’s selection for a talent hunt","Ade’s achievement in his school examinations","Mr Mike’s return home","Uncle Deji’s birthday"],1,
  "The trip is a reward for Ade’s eight As and one B. The celebration makes the sudden crisis more striking."],
 ["Which sequence best captures the shift in mood on the journey?",
  ["Suspicion to relief","Boredom to curiosity","Anger to amusement","Anticipation to fear"],3,
  "Ade is looking forward to the zoo when his father falls ill at the wheel. The outing becomes a medical emergency."],
 ["Whose immediate intervention gets the family safely to medical help?",
  ["Uncle Deji’s","Jerry’s","Ade’s","Mr Mike’s"],0,
  "Uncle Deji takes control of the car when Mr Mike has a seizure and drives to the hospital."],
 ["What does the choice of narrator do for the hospital scene?",
  ["It reveals the doctor’s private thoughts.","It makes the emergency feel like a news report.","It limits the reader to what Ade knows and fears.","It gives every character equal time to speak."],2,
  "Ade tells the story himself. His uncertainty while waiting for news becomes the reader’s uncertainty too."],
 ["What does the doughnut episode suggest about Ade?",
  ["He tries to impress an audience.","He notices another person’s embarrassment and acts.","He expects Jerry to return a favour.","He refuses to get involved in small disputes."],1,
  "Jerry has already started eating when he discovers his money is missing. Ade quietly solves the problem by paying."],
 ["Which narrative technique introduces the circumstances of Ade’s first meeting with Jerry?",
  ["A flashback","A prediction","A soliloquy","A change of narrator"],0,
  "The narration returns to a meeting that occurred before the present action. That movement into an earlier event is a flashback."],
 ["Why is Jerry worried about the talent hunt?",
  ["He has already been disqualified.","He must compete against Ade.","He has forgotten the venue.","He fears letting down those who believe in him."],3,
  "Jerry feels the weight of other people’s expectations. Ade directs his attention to something he can control, his preparation."],
 ["Which study plan follows Ara’s example most closely?",
  ["Study every chapter on the final evening.","Wait for a friend to finish first.","Complete one planned section daily and keep time for revision.","Start with the last chapter and leave the rest to chance."],2,
  "Ara spreads the task across the available days. A small daily target leaves energy for another task."],
 ["Why does it matter that Ara and Agbara are given the same workload and deadline?",
  ["It makes their different use of time easier to see.","It proves they have identical physical strength.","It shows that the task cannot be finished.","It explains why both earn extra pay."],0,
  "With the task and deadline held constant, the contrast turns on steady effort versus delay."],
 ["What is the significance of Ara being able to accept another paid task?",
  ["The first job was never completed.","The employer has changed the deadline.","Planning creates opportunities beyond finishing the original job.","The reward comes from doing all the work at once."],2,
  "Ara finishes with enough energy for more work. The extra opportunity illustrates the wider benefit of pacing a task."]
].map(([question,options,answer,explanation],i)=>({
 id:"ab-jamb-wtw-ch1-"+String(i+1).padStart(2,"0"),exam:"JAMB",subject:english,year:2027,
 topic:readingTitle+" · Reality Check",questionType:"mcq",model:true,question,options,answer,explanation,
 source:{kind:"original-exercise",author:"AceBoard",reference:"Samuel Adekoya, Wounds to Wings, chapter 1"}
}));
