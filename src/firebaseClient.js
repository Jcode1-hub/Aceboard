import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { getFirestore, getDoc, doc } from "firebase/firestore";

import {studentLook} from "./platform/aceLook.js";
import {firebaseConfig} from "./firebaseConfig.js";

export const firebaseApp = initializeApp(firebaseConfig);
export const auth = getAuth(firebaseApp);
export const db = getFirestore(firebaseApp);

// The public header follows the same Firebase session as the workspace.
export function watchStudent(update) {
  let version=0;
  return onAuthStateChanged(auth,async user=>{
    const request=++version;
    if(!user){update(null);return}
    const fallback=user.displayName?.trim().split(/\s+/)[0]||"";
    update({firstName:fallback});
    try{
      const snapshot=await getDoc(doc(db,"users",user.uid));
      const profile=snapshot.data()?.profile;
      const name=profile?.name;
      if(request===version) update({
        firstName:typeof name==="string"&&name.trim()?name.trim().split(/\s+/)[0]:fallback,
        look:profile?.avatar==="Custom"?studentLook(profile,profile.activeExam):null
      });
    }catch{/* Keep the Firebase display name if the profile is unavailable. */}
  });
}
