(function(){
"use strict";
const $=id=>document.getElementById(id);
const list=$("memoryAdminList"),status=$("memoryAdminStatus");
if(!list)return;
function say(message,error=false){status.textContent=message;status.style.color=error?"#fca5a5":"#c4b5fd";}
async function load(){
 list.textContent="Memuat catatan Memory Wall...";
 try{
  const {data,error}=await db.from("archive_memory_notes").select("id,name,message,color,status,created_at,position_x,position_y,rotation").order("created_at",{ascending:false}).limit(100);
  if(error)throw error;
  list.replaceChildren();
  if(!data.length){list.textContent="Belum ada sticky note yang masuk.";return;}
  data.forEach(note=>{
   const item=document.createElement("article");item.className="album";
   const info=document.createElement("div");info.className="album-main";
   const title=document.createElement("strong");title.textContent=(note.name||"Anonymous")+" · "+note.status.toUpperCase();
   const body=document.createElement("p");body.textContent=note.message;body.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;color:#cbd5e1;margin:7px 0";
   const meta=document.createElement("span");meta.textContent=new Date(note.created_at).toLocaleString("id-ID")+" · warna "+note.color;
   const position=document.createElement("div");position.className="memory-position-controls";
   const fields=[["X", "position_x",note.position_x??(205+(data.indexOf(note)%5)*455)],["Y","position_y",note.position_y??690],["Sudut","rotation",note.rotation??0]];
   fields.forEach(([label,key,value])=>{const wrap=document.createElement("label");wrap.textContent=label;const input=document.createElement("input");input.type="number";input.step=key==="rotation"?"0.5":"1";input.value=value;input.dataset.positionKey=key;wrap.append(input);position.append(wrap);});
   const savePosition=document.createElement("button");savePosition.className="secondary";savePosition.textContent="Simpan posisi";savePosition.onclick=()=>saveNotePosition(note.id,position);position.append(savePosition);
   info.append(title,body,meta,position);
   const actions=document.createElement("div");actions.className="album-actions";
   if(note.status!=="approved"){const approve=document.createElement("button");approve.className="publish";approve.textContent="Setujui";approve.onclick=()=>change(note.id,"approved");actions.append(approve);}
   if(note.status!=="rejected"){const reject=document.createElement("button");reject.className="secondary";reject.textContent="Tolak";reject.onclick=()=>change(note.id,"rejected");actions.append(reject);}
   const del=document.createElement("button");del.className="danger";del.textContent="Hapus";del.onclick=()=>remove(note.id);actions.append(del);
   item.append(info,actions);list.append(item);
  });
 }catch(error){list.textContent="Gagal memuat catatan: "+error.message;say("Pastikan SQL Memory Wall sudah dijalankan.",true);}
}
async function saveNotePosition(id,container){
 try{const patch={};container.querySelectorAll("[data-position-key]").forEach(input=>{patch[input.dataset.positionKey]=Number(input.value);});if(patch.position_x<0||patch.position_x>2450||patch.position_y<0||patch.position_y>850)throw new Error("Posisi di luar area dinding (X 0–2450, Y 0–850).");if(patch.rotation < -15||patch.rotation>15)throw new Error("Sudut harus antara -15° hingga 15°.");const {data:{user}}=await db.auth.getUser();if(!user)throw new Error("Sesi admin berakhir.");await verifyAdmin(user);const {error}=await db.from("archive_memory_notes").update(patch).eq("id",id);if(error)throw error;say("Posisi sticky note berhasil disimpan.");await load();}catch(error){say(error.message||"Gagal menyimpan posisi.",true);}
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
