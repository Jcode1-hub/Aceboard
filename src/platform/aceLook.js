import {createContext} from "react";

export const Look = createContext({});
const fields = ["color","skin","eyes","glasses","hat","bg","border","effect"];

function appearance(kit = {}) {
  return Object.fromEntries(fields.map(key => [key, typeof kit?.[key]==="string" ? kit[key] : ""]));
}

// Older profiles saved a complete outfit per exam. Keep earned badges,
// titles and flames local, and let the latest avatar travel with the student.
export function studentLook(account, exam) {
  const looks = account?.looks || {};
  const local = looks[exam] || {};
  const legacy = [local,...Object.values(looks)].find(kit => fields.some(k => kit?.[k]));
  return {...local,...appearance(account?.aceStyle || legacy)};
}

export function outfitPatch(account, exam, selection, custom) {
  const before = account.looks?.[exam] || {};
  const next = {...before};
  for(const key of ["flame","title","badge"]) if(key in selection)next[key]=selection[key];
  return {
    looks:{...account.looks,[exam]:next},
    ...(custom ? {avatar:"Custom",aceStyle:appearance(selection)} : {})
  };
}
