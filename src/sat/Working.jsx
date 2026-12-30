import React,{useRef,useState,useEffect} from "react";

// Keep hand-written work on this device, separate from scored responses.
function workStore(key, value) {
  return new Promise((resolve,reject)=>{
    const open=indexedDB.open("aceboard-working",1);
    open.onupgradeneeded=()=>open.result.createObjectStore("pages");
    open.onerror=()=>reject(open.error);
    open.onsuccess=()=>{
      const db=open.result;
      const transaction=db.transaction("pages",value===undefined?"readonly":"readwrite");
      const store=transaction.objectStore("pages");
      const request=value===undefined?store.get(key):value===null?store.delete(key):store.put(value,key);
      transaction.oncomplete=()=>{db.close();resolve(request.result)};
      transaction.onabort=()=>{db.close();reject(transaction.error)};
    };
  });
}
export default function Working({page,exam="SAT",diagram=null,allowPhoto=true}) {
  const canvas=useRef(null),pointer=useRef(null);
  const [tool,setTool]=useState("Pen"),[error,setError]=useState(false),[ready,setReady]=useState(false);
  const [photo,setPhoto]=useState(null);
  const paper=allowPhoto&&["WAEC","NECO","IELTS"].includes(exam);
  useEffect(()=>{
    let active=true;
    const c=canvas.current;
    c.getContext("2d").clearRect(0,0,c.width,c.height);
    setPhoto(null);setReady(false);setError(false);pointer.current=null;
    (async()=>{
      try {
        const blob=await workStore(page);
        if (blob) {
          const image=await createImageBitmap(blob);
          if(active)c.getContext("2d").drawImage(image,0,0);
          image.close();
        }
        if(paper){
          const file=await workStore(page+":photo");
          if(file&&active)setPhoto(file);
        }
      } catch {if(active)setError(true)}
      finally {if(active)setReady(true)}
    })();
    return ()=>{active=false};
  },[page,paper]);
  const save=(key,blob)=>workStore(key,blob).catch(()=>setError(true));
  function draw(event,start) {
    if(!ready || (!start&&pointer.current!==event.pointerId))return;
    const c=canvas.current,ctx=c.getContext("2d"),box=c.getBoundingClientRect();
    const x=(event.clientX-box.left)*c.width/box.width,y=(event.clientY-box.top)*c.height/box.height;
    if(start){
      if(pointer.current!==null)return;
      pointer.current=event.pointerId;c.setPointerCapture(pointer.current);
      ctx.beginPath();ctx.moveTo(x-.1,y);
    }
    ctx.globalCompositeOperation=tool==="Pen"?"source-over":"destination-out";
    ctx.lineWidth=(tool==="Pen"?2:22)*c.width/box.width;
    ctx.lineCap=ctx.lineJoin="round";ctx.strokeStyle="#183f9b";ctx.lineTo(x,y);ctx.stroke();
  }
  function stop(e){
    if(pointer.current!==e.pointerId)return;
    pointer.current=null;
    canvas.current.toBlob(blob=>blob?save(page,blob):setError(true));
  }
  return <div className="workpad">
    <div className="line">{["Pen","Eraser"].map(t=><button type="button" key={t} aria-pressed={tool===t} onClick={()=>setTool(t)}>{t}</button>)}
      <button type="button" disabled={!ready} onClick={()=>{canvas.current.getContext("2d").clearRect(0,0,canvas.current.width,canvas.current.height);save(page,null)}}>Clear</button>
      <small>{error?"Working could not be saved":"Only on this device · ungraded"}</small>
    </div>
    <canvas ref={canvas} width="1000" height={diagram?1000:560} aria-label={diagram?"Draw on diagram":"Scratch paper"}
     style={diagram?{backgroundColor:"white",backgroundImage:"url("+JSON.stringify(diagram)+")",backgroundRepeat:"no-repeat",backgroundSize:"contain",backgroundPosition:"center",maxWidth:"min(100%,62vh)",margin:"auto"}:undefined}
     onPointerDown={e=>draw(e,true)} onPointerMove={e=>draw(e,false)} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={stop}/>
    {paper&&<><label>Attach paper working <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{
      const file=e.target.files[0]; if(!file)return;
      if(file.size>8000000 || !["image/jpeg","image/png","image/webp"].includes(file.type)){setError(true);return}
      const reader=new FileReader();reader.onload=()=>{setPhoto(reader.result);save(page+":photo",reader.result)};
      reader.onerror=()=>setError(true);reader.readAsDataURL(file);
    }}/></label>{photo&&<><img alt="Paper working" src={photo}/><button type="button" onClick={()=>{save(page+":photo",null);setPhoto(null)}}>Remove image</button></>}</>}
  </div>;
}
