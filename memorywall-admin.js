(function(){
"use strict";
const $=id=>document.getElementById(id);
const list=$("memoryAdminList"),status=$("memoryAdminStatus");
if(!list)return;
function say(message,error=false){status.textContent=message;status.style.color=error?"#fca5a5":"#c4b5fd";}
async function load(){
 list.textContent="Memuat catatan Memory Wall...";
 try{
  const {data,error}=await db.from("archive_memory_notes").select("id,name,message,color,status,created_at").order("created_at",{ascending:false}).limit(100);
  if(error)throw error;
  list.replaceChildren();
  if(!data.length){list.textContent="Belum ada sticky note yang masuk.";return;}
  data.forEach(note=>{
   const item=document.createElement("article");item.className="album";
   const info=document.createElement("div");info.className="album-main";
   const title=document.createElement("strong");title.textContent=(note.name||"Anonymous")+" · "+note.status.toUpperCase();
   const body=document.createElement("p");body.textContent=note.message;body.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;color:#cbd5e1;margin:7px 0";
   const meta=document.createElement("span");meta.textContent=new Date(note.created_at).toLocaleString("id-ID")+" · warna "+note.color;
   info.append(title,body,meta);
   const actions=document.createElement("div");actions.className="album-actions";
   if(note.status!=="approved"){const approve=document.createElement("button");approve.className="publish";approve.textContent="Setujui";approve.onclick=()=>change(note.id,"approved");actions.append(approve);}
   if(note.status!=="rejected"){const reject=document.createElement("button");reject.className="secondary";reject.textContent="Tolak";reject.onclick=()=>change(note.id,"rejected");actions.append(reject);}
   const del=document.createElement("button");del.className="danger";del.textContent="Hapus";del.onclick=()=>remove(note.id);actions.append(del);
   item.append(info,actions);list.append(item);
  });
 }catch(error){list.textContent="Gagal memuat catatan: "+error.message;say("Pastikan SQL Memory Wall sudah dijalankan.",true);}
}
async function change(id,next){
 try{const {data:{user}}=await db.auth.getUser();if(!user)throw new Error("Sesi admin berakhir.");await verifyAdmin(user);
 const {error}=await db.from("archive_memory_notes").update({status:next}).eq("id",id);if(error)throw error;say("Status catatan diperbarui.");await load();
 }catch(error){say(error.message||"Gagal memperbarui catatan.",true);}
}
async function remove(id){
 if(!confirm("Hapus sticky note ini secara permanen?"))return;
 try{const {data:{user}}=await db.auth.getUser();if(!user)throw new Error("Sesi admin berakhir.");await verifyAdmin(user);
 const {error}=await db.from("archive_memory_notes").delete().eq("id",id);if(error)throw error;say("Sticky note dihapus.");await load();
 }catch(error){say(error.message||"Gagal menghapus catatan.",true);}
}
$("memoryRefresh").addEventListener("click",load);
window.addEventListener("galaxxi-admin-ready",load);
})();
