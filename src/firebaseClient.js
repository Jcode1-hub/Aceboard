import { initializeApp } from "firebase/app";
import { getAuth, onAuthStateChanged } from "firebase/auth";
import { getFirestore, getDoc, doc } from "firebase/firestore";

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
      const name=snapshot.data()?.profile?.name;
      if(request===version && typeof name==="string" && name.trim())
        update({firstName:name.trim().split(/\s+/)[0]});
    }catch{/* Keep the Firebase display name if the profile is unavailable. */}
  });
}
