(function(){
"use strict";
const $=id=>document.getElementById(id);
const list=$("memoryAdminList"),board=$("memoryAdminBoard"),status=$("memoryAdminStatus");
if(!list)return;
const colors={vanilla:"#f7e7ad",strawberry:"#f5cbd2",sky:"#cfe6f4",pistachio:"#d8e8c5",lavender:"#ded2f0",peach:"#f8d7c0"};
function say(message,error=false){status.textContent=message;status.style.color=error?"#fca5a5":"#c4b5fd";}
async function auth(){const {data:{user}}=await db.auth.getUser();if(!user)throw new Error("Sesi admin berakhir.");await verifyAdmin(user);}
async function savePosition(id,x,y){
 await auth();
 const {error}=await db.from("archive_memory_notes").update({position_x:Math.round(x),position_y:Math.round(y)}).eq("id",id);
 if(error)throw error;
}
async function savePhotoPosition(url,x,y,rotation){
 await auth();
 const {error}=await db.from("archive_memory_photo_positions").upsert({photo_url:url,position_x:Math.round(x),position_y:Math.round(y),rotation:Math.round(rotation*100)/100},{onConflict:"photo_url"});
 if(error)throw error;
}
function getWallPhotos(){
 const source=Array.isArray(window.albums)?window.albums:(typeof albums!=="undefined"&&Array.isArray(albums)?albums:[]);
 const photos=[];
 source.forEach(album=>{
  const candidates=[album.cover,...(Array.isArray(album.covers)?album.covers:[])].filter(Boolean);
  candidates.forEach(src=>{
   const clean=String(src).trim();
   const file=clean.split(/[?#]/,1)[0].split("/").pop().toLowerCase();
   if(!clean||file===".jpg"||file==="undefined")return;
   try{photos.push({src:new URL(clean,document.baseURI).href,title:album.title||"GalaXXI"});}catch(_){}
  });
 });
 return [...new Map(photos.map(p=>[p.src,p])).values()]
  .sort(()=>Math.random()-.5).slice(0,14);
}
async function renderBoard(notes){
 board.replaceChildren();
 const photos=getWallPhotos();
 let savedPositions=[];
 try{
  const {data,error}=await db.from("archive_memory_photo_positions").select("photo_url,position_x,position_y,rotation");
  if(error)throw error;savedPositions=data||[];
 }catch(error){say("Jalankan SQL posisi foto Memory Wall terlebih dahulu.",true);}
 const savedMap=new Map(savedPositions.map(p=>[p.photo_url,p]));
 const positions=photos.map((photo,i)=>{
  const saved=savedMap.get(photo.src);
  return saved?{x:Number(saved.position_x),y:Number(saved.position_y),rotation:Number(saved.rotation||0)}:{
   x:Math.max(55,Math.min(3870,70+(i%7)*585+Math.round(Math.random()*48-24))),
   y:i<7?220:440,rotation:Math.round(Math.random()*8)-4
  };
 });
 photos.forEach((photo,i)=>{
  const frame=document.createElement("figure");frame.className="memory-admin-photo";
  frame.style.left=positions[i].x+"px";frame.style.top=positions[i].y+"px";
  frame.style.setProperty("--tilt",positions[i].rotation+"deg");
  const img=document.createElement("img");img.src=photo.src;img.alt=photo.title;img.loading="lazy";
  img.onerror=()=>{frame.remove();};
  const caption=document.createElement("figcaption");caption.textContent=photo.title;
  frame.append(img,caption);board.append(frame);
  frame.title="Seret untuk mengatur posisi foto";
  let dragging=false,startX=0,startY=0,left=0,top=0;
  frame.addEventListener("pointerdown",e=>{
   if(e.button!==undefined&&e.button!==0)return;
   dragging=true;frame.setPointerCapture(e.pointerId);startX=e.clientX;startY=e.clientY;
   left=parseFloat(frame.style.left);top=parseFloat(frame.style.top);
  });
  frame.addEventListener("pointermove",e=>{
   if(!dragging)return;
   frame.style.left=Math.max(0,Math.min(3870,left+e.clientX-startX))+"px";
   frame.style.top=Math.max(0,Math.min(760,top+e.clientY-startY))+"px";
  });
  const finish=async()=>{
   if(!dragging)return;dragging=false;
   try{await savePhotoPosition(photo.src,parseFloat(frame.style.left),parseFloat(frame.style.top),positions[i].rotation);say("Posisi foto tersimpan.");}
   catch(error){say(error.message||"Gagal menyimpan posisi foto.",true);}
  };
  frame.addEventListener("pointerup",finish);frame.addEventListener("pointercancel",finish);
 });
 [{x:520,label:"GalaXXI"},{x:1640,label:"✦"},{x:2780,label:"XXI"}].forEach(p=>{
  const ornament=document.createElement("div");ornament.className="memory-admin-ornament";
  ornament.style.left=p.x+"px";ornament.textContent=p.label;board.append(ornament);
 });
 notes.filter(n=>n.status==="approved").forEach((note,i)=>{
  const el=document.createElement("div");el.className="memory-admin-note";
  el.style.background=colors[note.color]||colors.vanilla;
  const x=Number(note.position_x??(420+(i%6)*620)),y=Number(note.position_y??(340+Math.floor(i/6)*130));
  el.style.left=(x/4200*100)+"%";el.style.top=(Math.max(25,Math.min(500,y))/1080*100)+"%";
  el.style.transform="rotate("+Number(note.rotation||0)+"deg)";
  const message=document.createElement("span");message.textContent=note.message;el.append(message);
  if(note.name){const small=document.createElement("small");small.textContent="— "+note.name;el.append(small);}
  el.title="Tarik untuk mengatur posisi";
  let dragging=false,startX=0,startY=0,left=0,top=0;
  el.addEventListener("pointerdown",e=>{
   if(e.button!==undefined&&e.button!==0)return;
   dragging=true;el.setPointerCapture(e.pointerId);startX=e.clientX;startY=e.clientY;
   left=parseFloat(el.style.left);top=parseFloat(el.style.top);
  });
  el.addEventListener("pointermove",e=>{
   if(!dragging)return;const rect=board.getBoundingClientRect();
   if(!rect.width||!rect.height)return;
   el.style.left=Math.max(0,Math.min(95,left+(e.clientX-startX)/rect.width*100))+"%";
   el.style.top=Math.max(0,Math.min(46.3,top+(e.clientY-startY)/rect.height*100))+"%";
  });
  const finishDrag=async()=>{
   if(!dragging)return;dragging=false;
   try{await savePosition(note.id,parseFloat(el.style.left)/100*4200,parseFloat(el.style.top)/100*1080);say("Posisi sticky note tersimpan.");}
   catch(error){say(error.message||"Gagal menyimpan posisi.",true);await load();}
  };
  el.addEventListener("pointerup",finishDrag);el.addEventListener("pointercancel",finishDrag);
  board.append(el);
 });
}
async function load(){
 list.textContent="Memuat sticky notes...";
 try{
  const {data,error}=await db.from("archive_memory_notes").select("id,name,message,color,status,created_at,position_x,position_y,rotation").order("created_at",{ascending:false}).limit(150);
  if(error)throw error;
  renderBoard(data||[]);
  list.replaceChildren();
  if(!data?.length){list.textContent="Belum ada sticky notes.";return;}
  data.forEach(note=>{
   const item=document.createElement("article");item.className="album";
   const info=document.createElement("div");info.className="album-main";
   const title=document.createElement("strong");title.textContent=(note.name||"Anonim")+" · "+new Date(note.created_at).toLocaleString("id-ID");
   const body=document.createElement("p");body.textContent=note.message;body.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;color:#cbd5e1;margin:7px 0";
   const meta=document.createElement("span");meta.textContent="Warna "+note.color+" · Posisi "+(note.position_x??"otomatis")+", "+(note.position_y??"otomatis");
   info.append(title,body,meta);
   const actions=document.createElement("div");actions.className="album-actions";
   const del=document.createElement("button");del.className="danger";del.textContent="Hapus";del.onclick=()=>remove(note.id);actions.append(del);
   item.append(info,actions);list.append(item);
  });
 }catch(error){list.textContent="Gagal memuat sticky notes: "+error.message;say("Pastikan SQL Memory Wall versi terbaru sudah dijalankan.",true);}
}
async function remove(id){
 if(!confirm("Hapus sticky note ini secara permanen?"))return;
 try{await auth();const {error}=await db.from("archive_memory_notes").delete().eq("id",id);if(error)throw error;say("Sticky note dihapus.");await load();}
 catch(error){say(error.message||"Gagal menghapus catatan.",true);}
}
$("memoryRefresh").addEventListener("click",load);
window.addEventListener("galaxxi-admin-ready",load);
})();