import React,{useEffect,useRef,useState} from "react";
import {AvatarPicker} from "./Avatar.jsx";
import {playLessonSound} from "./lessonFeedback.js";
import {MusicControl} from "./StudyMusic.jsx";
import {languages,useLanguage,changeLanguage,t} from "../website/language.js";
import "./profileSettings.css";
import {AccountSummary} from "./League.jsx";
import {openCookies} from "../StorageChoices.jsx";

const regions="AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(" ");
const names=new Intl.DisplayNames(["en"],{type:"region"});
const countries=regions.map(code=>names.of(code)).sort((a,b)=>a.localeCompare(b));
const icons={
 name:"M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0",
 school:"M2 9l10-6 10 6H2ZM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20",
 country:"M20 10q0 5-8 12-8-7-8-12a8 8 0 0 1 16 0ZM15 10a3 3 0 1 0-6 0 3 3 0 0 0 6 0",
 email:"M2 5h20v14H2zM2 5l10 8L22 5",
 language:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z",
 sound:"M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14",
 messages:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M8 14q4 5 8 0M9 9v1m6-1v1"
};
function Icon({id}){
 return <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icons[id]}/></svg>
}

// Retain only a small, re-encoded square thumbnail with the account.
async function thumbnail(file){
 if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>10*1024*1024)throw Error();
 const url=URL.createObjectURL(file);
 try{
   const image=new Image();
   image.src=url;
   await image.decode();
   const edge=Math.min(image.naturalHeight,image.naturalWidth);
   const canvas=document.createElement("canvas");
   canvas.width=canvas.height=160;
   const ctx=canvas.getContext("2d");
   ctx.fillStyle="white";ctx.fillRect(0,0,160,160);
   ctx.drawImage(image,(image.naturalWidth-edge)/2,(image.naturalHeight-edge)/2,edge,edge,0,0,160,160);
   return canvas.toDataURL("image/jpeg",.84);
 }finally{URL.revokeObjectURL(url)}
}

export default function ProfileSettings({onCollection,onStats,account,user,save,close,children,preview,s,name,appearance,openPlan,initialTab=0}){
 const dialog=useRef(null),file=useRef(null);
 const current=useLanguage();
 const [base,setBase]=useState(()=>({
   name:account.name||user.displayName||"",school:account.school||"",country:account.country||"",
   avatar:account.avatar||"Default",picture:account.picture||"",interfaceLanguage:current,
   lessonSounds:account.lessonSounds??false,lessonMessages:account.lessonMessages??true
 }));
 const [data,set]=useState(base),[tab,show]=useState(initialTab),[busy,wait]=useState(false),[status,say]=useState("");
 const [soundStatus,soundCheck]=useState("");
 function previewSound(){
   soundCheck("Playing…");
   playLessonSound({lessonSounds:true},ok=>soundCheck(ok?"Chime played":"Audio unavailable. Check your browser’s sound settings."));
 }
 const dirty=Object.keys(base).some(k=>base[k]!==data[k]);
 useEffect(()=>{
   const el=dialog.current;
   el.showModal();
   return ()=>el.close();
 },[]);
 function change(values){set(prev=>({...prev,...values}));say("")}
 async function upload(e){
   const image=e.target.files?.[0];e.target.value="";
   if(!image)return;
   wait(true);
   try{change({picture:await thumbnail(image),avatar:"Default"})}
   catch{say("Choose a readable JPG, PNG or WebP image up to 10 MB.")}
   finally{wait(false)}
 }
 async function submit(e){
   e.preventDefault();
   if(busy||!dirty||!data.name.trim())return;
   wait(true);
   const next={...data,name:data.name.trim(),school:data.school.trim()};
   try{
     await save(next);
     changeLanguage(next.interfaceLanguage);
     setBase(next);set(next);say(preview?"Saved on this device.":t("Changes saved.","Modifications enregistrées.","Cambios guardados."));
   }catch{say("Couldn’t save changes. Check your connection and try again.")}
   finally{wait(false)}
 }
 function dismiss(){
   if(!busy&&(!dirty||window.confirm("Discard your unsaved profile changes?")))close();
 }
 const tabs=[t("Account","Compte","Cuenta"),t("Membership","Abonnement","Membresía"),t("Your tutors","Vos professeurs","Tus tutores"),t("Appearance","Apparence","Apariencia"),t("Progress","Progrès","Progreso"),t("Study preferences","Préférences","Preferencias"),t("Security","Sécurité","Seguridad")];
 return <div className="public-site study settings-layer">
 <dialog className="account-settings" ref={dialog} aria-labelledby="settings-title" onCancel={e=>{e.preventDefault();dismiss()}}>
  <header><div><h2 id="settings-title">{t("Settings","Paramètres","Ajustes")}</h2>
    <button disabled={busy} aria-label="Close settings" onClick={dismiss}>×</button></div>
    <nav aria-label="Account settings">{tabs.map((title,i)=><button key={i} aria-current={i===tab?"page":undefined} onClick={()=>{show(i);dialog.current.scrollTop=0}}>{title}</button>)}</nav>
  </header>
  {tab===1||tab===2?<section className="settings-soon"><img src="/ace.webp" width="80" alt=""/><h3>{tabs[tab]}</h3><p>{t("Coming soon","Bientôt disponible","Próximamente")}</p></section>:
  <div className="settings-body">
   {tab===0&&s.exam&&<div className="joined-line">
    {user.metadata?.creationTime&&<span>Joined {new Date(user.metadata.creationTime).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})}</span>}
    <span>{s.exam} · {account.preparation?.[s.exam]?.date||"Exam date not set"}</span>
   </div>}
   {(tab===0||tab===4)&&s.exam&&<AccountSummary {...{s,user,account,name}} progress={tab===4}/>}
   {(tab===0||tab===4)&&s.exam&&<div className="line">
    <button className="solid" disabled={busy} onClick={()=>{if(!dirty||confirm("Discard your unsaved profile changes?"))onCollection(true)}}>Customize avatar</button>
    <button disabled={busy} onClick={()=>{if(!dirty||confirm("Discard your unsaved profile changes?"))onCollection()}}>Your collection</button>
    <button disabled={busy} onClick={()=>{if(!dirty||confirm("Discard your unsaved profile changes?"))onStats()}}>View Stats →</button>
   </div>}
   {tab===3&&<div className="academy"><h3>Appearance</h3>{["system","light","dark"].map(mode=><button key={mode} className="option" aria-pressed={appearance[0]===mode} onClick={()=>appearance[1](mode)}>{mode[0].toUpperCase()+mode.slice(1)}</button>)}</div>}
   {tab===5&&<div className="academy"><h3>Study preferences</h3>{s.exam&&<button className="option" onClick={()=>{if(!dirty||window.confirm("Discard your unsaved profile changes?"))openPlan()}}>{s.exam} plan settings →</button>}<MusicControl/></div>}
   <form onSubmit={submit} hidden={tab!==0&&tab!==5}>
    <fieldset disabled={busy}>
    <div hidden={tab!==0}><h3>{t("Profile picture","Photo de profil","Foto de perfil")}</h3>
    <AvatarPicker profile={data} user={{...user,photoURL:data.picture||user.photoURL}} onSelect={avatar=>change({avatar})}>
     <input hidden ref={file} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose picture" onChange={upload}/>
     <button type="button" className="upload-photo" onClick={()=>file.current.click()}>{t("Upload picture","Importer une photo","Subir foto")}</button>
     {data.picture&&<button className="remove-photo" type="button" onClick={()=>change({picture:""})}>Remove</button>}
     <small>JPG, PNG or WebP, up to 10 MB</small>
    </AvatarPicker>
    <div className="profile-fields">
    <label><Icon id="name"/>{t("Name","Nom","Nombre")}<input required maxLength={60} autoComplete="name" value={data.name} onChange={e=>change({name:e.target.value})}/></label>
    <label><Icon id="school"/>{t("School","École","Escuela")}<input maxLength={120} autoComplete="organization" value={data.school} onChange={e=>change({school:e.target.value})}/></label>
    <label><Icon id="country"/>{t("Country","Pays","País")}<select autoComplete="country-name" value={data.country} onChange={e=>change({country:e.target.value})}><option value="">Select country</option>
     {data.country&&!countries.includes(data.country)&&<option>{data.country}</option>}{countries.map(c=><option key={c}>{c}</option>)}</select></label>
    <label><Icon id="email"/>Email<input readOnly value={user.email||""} placeholder={preview?"Local preview":"No email on file"}/></label>
    <label><Icon id="language"/>{t("Interface language","Langue de l’interface","Idioma de la interfaz")}<select value={data.interfaceLanguage} onChange={e=>change({interfaceLanguage:e.target.value})}>{Object.entries(languages).map(([code,name])=><option key={code} value={code}>{name}</option>)}</select></label>
    <small>{t("Some study materials are available only in English.","Certains contenus sont uniquement disponibles en anglais.","Algunos materiales solo están disponibles en inglés.")}</small>
    </div>
    </div><div hidden={tab!==5}><h3>{t("Lesson experience","Expérience de cours","Experiencia de aprendizaje")}</h3>
    <div className="lesson-prefs">{[["lessonSounds","sound",t("Sound effects","Effets sonores","Efectos de sonido")],["lessonMessages","messages",t("Motivational messages","Encouragements","Mensajes de ánimo")]].map(([key,id,label])=>
      <label key={key}><input type="checkbox" checked={data[key]} onChange={e=>{
        change({[key]:e.target.checked});
        if(key==="lessonSounds"){if(e.target.checked)previewSound();else soundCheck("")}
      }}/><Icon id={id}/>{label}</label>)}</div>
    {data.lessonSounds&&<div className="sound-preview"><button type="button" disabled={soundStatus==="Playing…"} onClick={previewSound}>▶ Test sound</button><small role="status">{soundStatus}</small></div>}
    </div>
    </fieldset>
    <div className="settings-save"><button disabled={!dirty||busy||!data.name.trim()} type="submit">{busy?"Please wait…":t("Save changes","Enregistrer","Guardar cambios")}</button><small role="status">{status}</small></div>
   </form>
   {tab===6&&<><h3>Security & privacy</h3><button type="button" onClick={openCookies}>Cookie settings →</button>{children||<p>Account controls are available after sign-in.</p>}</>}
  </div>}
 </dialog></div>
}
