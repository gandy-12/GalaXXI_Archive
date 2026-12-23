"use strict";
const SUPABASE_URL = "https://jtrhxphcjkczrdsquycp.supabase.co";
const SUPABASE_KEY = "sb_publishable_Y1m4gNHjiiS6SVwBVpfmng_NRA8uO_7";
const BUCKET = "galaxxi-album-photos";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = id => document.getElementById(id);
const loginPanel = $("loginPanel"), dashboard = $("dashboard");
function status(id, message, isError=false) { const el=$(id); el.textContent=message; el.style.color=isError?"#fca5a5":"#c4b5fd"; }
function safeDate(value) { return value ? new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(value+"T00:00:00Z")) : "Tanggal tidak ditentukan"; }

async function verifyAdmin(user) {
  const {data,error}=await db.from("archive_admins").select("user_id").eq("user_id",user.id).maybeSingle();
  if(error) throw error;
  if(!data) throw new Error("Akun ini berhasil login, tetapi belum terdaftar sebagai admin arsip.");
}
async function showDashboard(user) {
  await verifyAdmin(user);
  loginPanel.classList.add("hidden"); dashboard.classList.remove("hidden");
  await loadAdminAlbums();
}
async function loadAdminAlbums() {
  const list=$("albumList"); list.textContent="Memuat album...";
  const {data,error}=await db.from("archive_albums").select("id,title,category,event_date,photo_count,is_published,drive_url").order("created_at",{ascending:false});
  if(error) { list.textContent="Album belum dapat dimuat: "+error.message; return; }
  list.innerHTML="";
  if(!data.length) { list.textContent="Belum ada album baru dari Dashboard."; return; }
  data.forEach(album=>{
    const item=document.createElement("article"); item.className="album";
    const info=document.createElement("div"); const title=document.createElement("strong"); title.textContent=album.title;
    const meta=document.createElement("span"); meta.textContent=album.category+" • "+safeDate(album.event_date)+" • "+Number(album.photo_count||0)+" foto";
    info.append(title,meta); const pill=document.createElement("span"); pill.className="pill"; pill.textContent=album.is_published?"Publik":"Draft";
    item.append(info,pill); list.appendChild(item);
  });
}
$("loginForm").addEventListener("submit",async event=>{
  event.preventDefault(); const button=$("loginButton"); button.disabled=true; status("loginStatus","Memeriksa akun...");
  try {
    const {data,error}=await db.auth.signInWithPassword({email:$("email").value.trim(),password:$("password").value});
    if(error) throw error;
    await showDashboard(data.user);
  } catch(error) {
    await db.auth.signOut();
    status("loginStatus",error.message||"Login gagal.",true);
  } finally { button.disabled=false; }
});
$("logoutButton").addEventListener("click",async()=>{await db.auth.signOut();dashboard.classList.add("hidden");loginPanel.classList.remove("hidden");$("password").value="";status("loginStatus","Kamu sudah keluar.");});
$("albumForm").addEventListener("submit",async event=>{
  event.preventDefault(); const button=$("saveButton"); const files=Array.from($("photos").files||[]);
  if(!files.length||files.length>5){status("formStatus","Pilih 1 sampai 5 foto pratinjau.",true);return;}
  if(files.some(file=>file.size>5*1024*1024)){status("formStatus","Setiap foto harus berukuran maksimal 5 MB.",true);return;}
  if(files.some(file=>!["image/jpeg","image/png","image/webp"].includes(file.type))){status("formStatus","Gunakan format JPG, PNG, atau WebP.",true);return;}
  const driveUrl=$("driveUrl").value.trim();
  if(!/^https:\/\/(drive\.google\.com|docs\.google\.com)\//i.test(driveUrl)){status("formStatus","Masukkan link Google Drive atau Google Docs yang valid.",true);return;}
  button.disabled=true; status("formStatus","Mengunggah foto pratinjau...");
  let uploadedPaths=[];
  try {
    const {data:{user},error:authError}=await db.auth.getUser(); if(authError||!user) throw new Error("Sesi login berakhir. Silakan masuk kembali.");
    await verifyAdmin(user);
    const photoRows=[];
    for(let i=0;i<files.length;i++){
      const file=files[i]; const extension=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");
      const path=user.id+"/"+Date.now()+"-"+i+"-"+crypto.randomUUID()+"."+extension;
      const {error:uploadError}=await db.storage.from(BUCKET).upload(path,file,{contentType:file.type,upsert:false});
      if(uploadError) throw uploadError;
      uploadedPaths.push(path);
      const {data:{publicUrl}}=db.storage.from(BUCKET).getPublicUrl(path);
      photoRows.push({storage_path:path,public_url:publicUrl});
    }
    status("formStatus","Menyimpan data album...");
    const albumPayload={
      title:$("title").value.trim(),category:$("category").value.trim(),
      description:$("description").value.trim(),event_date:$("eventDate").value||null,
      photo_count:Number($("photoCount").value),drive_url:driveUrl,
      cover_url:photoRows[0].public_url,is_published:$("published").checked
    };
    const {data:album,error:insertError}=await db.from("archive_albums").insert(albumPayload).select("id").single();
    if(insertError) throw insertError;
    const rows=photoRows.map(photo=>({...photo,album_id:album.id}));
    const {error:photoError}=await db.from("archive_album_photos").insert(rows);
    if(photoError){
      await db.from("archive_albums").delete().eq("id",album.id);
      throw photoError;
    }
    $("albumForm").reset(); $("published").checked=true;
    status("formStatus", "Album berhasil disimpan. "+(albumPayload.is_published?"Album publik akan tampil di website setelah halaman diperbarui.":"Album tersimpan sebagai draft."));
    await loadAdminAlbums();
  } catch(error) {
    if(uploadedPaths.length) await db.storage.from(BUCKET).remove(uploadedPaths);
    status("formStatus",error.message||"Album gagal disimpan. Periksa koneksi dan kebijakan Supabase.",true);
  } finally { button.disabled=false; }
});
(async()=>{
  const {data:{session}}=await db.auth.getSession();
  if(session?.user){try{await showDashboard(session.user);}catch(error){await db.auth.signOut();status("loginStatus",error.message,true);}}
})();