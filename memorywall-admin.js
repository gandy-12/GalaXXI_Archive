(function(){
"use strict";
const $=id=>document.getElementById(id),list=$("memoryAdminList"),board=$("memoryAdminBoard"),status=$("memoryAdminStatus");
if(!list||!board)return;
const colors={vanilla:"#f7e7ad",strawberry:"#f5cbd2",sky:"#cfe6f4",pistachio:"#d8e8c5",lavender:"#ded2f0",peach:"#f8d7c0"};
let pending=new Map();
function say(message,error=false){status.textContent=message;status.style.color=error?"#fca5a5":"#c4b5fd";}
async function auth(){const {data:{user}}=await db.auth.getUser();if(!user)throw new Error("Sesi admin berakhir.");await verifyAdmin(user);}
function getWallPhotos(){
 const source=Array.isArray(window.albums)?window.albums:(typeof albums!=="undefined"&&Array.isArray(albums)?albums:[]);
 const photos=[];
 source.forEach(album=>[album.cover,...(Array.isArray(album.covers)?album.covers:[])].filter(Boolean).forEach(src=>{
  const clean=String(src).trim(),file=clean.split(/[?#]/,1)[0].split("/").pop().toLowerCase();
  if(!clean||file===".jpg"||file==="undefined")return;
  try{photos.push({src:new URL(clean,document.baseURI).href,title:album.title||"GalaXXI"});}catch(_){}
 }));
 return [...new Map(photos.map(p=>[p.src,p])).values()].slice(0,14);
}
function attachDrag(el,onDrop){
 let active=false,sx=0,sy=0,ox=0,oy=0;
 el.addEventListener("pointerdown",e=>{
  if(e.button!==undefined&&e.button!==0)return;
  active=true;el.setPointerCapture(e.pointerId);sx=e.clientX;sy=e.clientY;
  ox=parseFloat(el.style.left)||0;oy=parseFloat(el.style.top)||0;el.classList.add("is-dragging");e.preventDefault();
 });
 el.addEventListener("pointermove",e=>{
  if(!active)return;
  const rect=board.getBoundingClientRect(),scaleX=4200/rect.width,scaleY=1080/rect.height;
  const x=Math.max(0,Math.min(4000,ox+(e.clientX-sx)*scaleX));
  const y=Math.max(25,Math.min(760,oy+(e.clientY-sy)*scaleY));
  el.style.left=x+"px";el.style.top=y+"px";
 });
 const finish=()=>{
  if(!active)return;active=false;el.classList.remove("is-dragging");
  onDrop(Math.round(parseFloat(el.style.left)),Math.round(parseFloat(el.style.top)));
  updateSaveButton();
 };
 el.addEventListener("pointerup",finish);el.addEventListener("pointercancel",finish);
}
function updateSaveButton(){
 const b=$("memorySaveChanges");if(!b)return;
 b.disabled=!pending.size;b.textContent=pending.size?"Simpan Perubahan ("+pending.size+")":"Simpan Perubahan";
}
async function renderBoard(notes){
 board.replaceChildren();pending.clear();
 const photos=getWallPhotos();
 const {data:saved,error}=await db.from("archive_memory_photo_positions").select("photo_url,position_x,position_y,rotation");
 if(error)throw error;
 const map=new Map((saved||[]).map(p=>[p.photo_url,p]));
 photos.forEach((photo,i)=>{
  const p=map.get(photo.src)||{position_x:55+(i%7)*585,position_y:i<7?190:520,rotation:(i%5)-2};
  const frame=document.createElement("figure");frame.className="memory-admin-photo";
  frame.style.left=Number(p.position_x)+"px";frame.style.top=Number(p.position_y)+"px";frame.style.setProperty("--tilt",Number(p.rotation||0)+"deg");
  const img=document.createElement("img");img.src=photo.src;img.alt=photo.title;img.onerror=()=>frame.remove();
  const cap=document.createElement("figcaption");cap.textContent=photo.title;frame.append(img,cap);board.append(frame);
  frame.title="Seret untuk mengatur posisi foto";
  attachDrag(frame,(x,y)=>pending.set("photo:"+photo.src,{kind:"photo",photo_url:photo.src,position_x:x,position_y:y,rotation:Number(p.rotation||0)}));
 });
 [{x:520,label:"GalaXXI"},{x:1640,label:"✦"},{x:2780,label:"XXI"}].forEach(p=>{
  const o=document.createElement("div");o.className="memory-admin-ornament";o.style.left=p.x+"px";o.textContent=p.label;board.append(o);
 });
 notes.filter(n=>n.status==="approved").forEach(note=>{
  const el=document.createElement("div");el.className="memory-admin-note";el.style.background=colors[note.color]||colors.vanilla;
  el.style.left=Number(note.position_x??400)+"px";el.style.top=Number(note.position_y??340)+"px";
  const msg=document.createElement("span");msg.textContent=note.message;el.append(msg);
  if(note.name){const small=document.createElement("small");small.textContent="— "+note.name;el.append(small);}
  el.title="Seret untuk mengatur posisi sticky note";board.append(el);
  attachDrag(el,(x,y)=>pending.set("note:"+note.id,{kind:"note",id:note.id,position_x:x,position_y:y}));
 });
 updateSaveButton();
}
async function saveAll(){
 if(!pending.size){say("Tidak ada perubahan yang perlu disimpan.");return;}
 const b=$("memorySaveChanges");if(b)b.disabled=true;
 try{
  await auth();
  for(const item of pending.values()){
   const result=item.kind==="photo"
    ?await db.from("archive_memory_photo_positions").upsert({photo_url:item.photo_url,position_x:item.position_x,position_y:item.position_y,rotation:item.rotation},{onConflict:"photo_url"})
    :await db.from("archive_memory_notes").update({position_x:item.position_x,position_y:item.position_y}).eq("id",item.id);
   if(result.error)throw result.error;
  }
  pending.clear();say("Semua perubahan berhasil disimpan ke Supabase.");await load();
 }catch(error){say("Gagal menyimpan: "+(error.message||"Periksa koneksi dan izin admin."),true);updateSaveButton();}
}
async function load(){
 list.textContent="Memuat sticky notes...";
 try{
  const {data,error}=await db.from("archive_memory_notes").select("id,name,message,color,status,created_at,position_x,position_y,rotation").order("created_at",{ascending:false}).limit(150);
  if(error)throw error;await renderBoard(data||[]);list.replaceChildren();
  if(!data?.length){list.textContent="Belum ada sticky notes.";return;}
  data.forEach(note=>{
   const item=document.createElement("article");item.className="album";
   const info=document.createElement("div");info.className="album-main";
   const title=document.createElement("strong");title.textContent=(note.name||"Anonim")+" · "+new Date(note.created_at).toLocaleString("id-ID");
   const body=document.createElement("p");body.textContent=note.message;body.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;color:#cbd5e1;margin:7px 0";
   const meta=document.createElement("span");meta.textContent="Warna "+note.color+" · Posisi "+(note.position_x??"otomatis")+", "+(note.position_y??"otomatis");
   info.append(title,body,meta);const actions=document.createElement("div");actions.className="album-actions";
   const del=document.createElement("button");del.className="danger";del.textContent="Hapus";del.onclick=()=>remove(note.id);actions.append(del);
   item.append(info,actions);list.append(item);
  });
 }catch(error){list.textContent="Gagal memuat sticky notes: "+error.message;say("Periksa tabel posisi foto dan izin admin.",true);}
}
async function remove(id){
 if(!confirm("Hapus sticky note ini secara permanen?"))return;
 try{await auth();const {error}=await db.from("archive_memory_notes").delete().eq("id",id);if(error)throw error;say("Sticky note dihapus.");await load();}
 catch(error){say(error.message||"Gagal menghapus catatan.",true);}
}
$("memoryRefresh").addEventListener("click",load);
$("memorySaveChanges")?.addEventListener("click",saveAll);
window.addEventListener("galaxxi-admin-ready",load);
})();