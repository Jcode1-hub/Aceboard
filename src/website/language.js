import { useSyncExternalStore } from "react";

export const languages = {en:"English", fr:"Français", es:"Español"};
const key = "aceboard.language";
let current = "en";
try {
  const saved = localStorage.getItem(key);
  if (Object.hasOwn(languages,saved)) current = saved;
} catch { /* The in-memory selection works without storage. */ }

const listeners = new Set();
const subscribe = fn => { listeners.add(fn); return () => listeners.delete(fn); };
export function changeLanguage(code) {
  if (!Object.hasOwn(languages,code)) return;
  current = code;
  document.documentElement.lang = current;
  try { localStorage.setItem(key,code); } catch { /* Session only. */ }
  listeners.forEach(fn=>fn());
}
export function useLanguage() {
  return useSyncExternalStore(subscribe,()=>current,()=>"en");
}
export function t(en,fr,es) {
  return current==="fr" ? fr : current==="es" ? es : en;
}
