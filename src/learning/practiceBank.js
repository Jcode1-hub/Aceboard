import {LESSONS} from "./catalog.js";
import {readingSet} from "../jamb/reading.js";

// AceBoard lesson checks. These are independent of the past-paper archive.
const choices={
 "jamb-mat-algebra":["7a","3a − 3","5a + 3"],
 "jamb-english-inference":["The reader’s preference","An unrelated personal story","The number of paragraphs"],
 "jamb-physics-waves":["7 m/s","0.75 m/s","1.33 m/s"],
 "jamb-chemistry-mole":["6.02 × 10⁻²³","3.01 × 10²³","1.20 × 10²⁴"],
 "jamb-biology-photosynthesis":["Oxygen","Nitrogen","Hydrogen"],
 "waec-mat-ratio":["₦1,400","₦4,200","₦3,500"],
 "waec-physics-circuits":["48 A","0.33 A","8 A"],
 "waec-chemistry-mixtures":["Crystallisation","Chromatography","Fractional distillation"],
 "waec-biology-ecosystems":["Primary consumer","Secondary consumer","Decomposer"],
 "waec-economics-demand":["High income and a discount","Scarcity and high prices","Advertising and availability"],
 "waec-government-separation":["Legislature","Executive","Electoral commission"],
 "waec-english-main-idea":["Cancel the central argument","Introduce unrelated claims","Replace the central idea entirely"],
 "neco-mat-algebra":["22","7","9"],
 "neco-english-context":["Its length","The first dictionary entry alone","The number of syllables"],
 "neco-biology-nutrition":["Fibre","Water","Carbohydrate"],
 "neco-physics-motion":["The speed increases","The object moves at a positive constant speed","The object moves backwards"],
 "neco-chem-particles":["Liquid","Crystalline solid","Amorphous solid"]
};
export const checks=LESSONS.filter(l=>choices[l.id]).map((l,i)=>{
 const options=[...choices[l.id]],answer=(i*3+1)%4;
 options.splice(answer,0,l.quickCheck.answer);
 return {id:"check-"+l.id,exam:l.exam,subject:l.subject,question:l.quickCheck.prompt,options,answer,explanation:l.quickCheck.hint,lessonId:l.id,questionType:"mcq"};
});
export const practiceBank=[...checks,...readingSet];
