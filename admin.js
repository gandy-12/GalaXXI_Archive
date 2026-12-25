"use strict";
const SUPABASE_URL = "https://jtrhxphcjkczrdsquycp.supabase.co";
const SUPABASE_KEY = "sb_publishable_Y1m4gNHjiiS6SVwBVpfmng_NRA8uO_7";
const BUCKET = "galaxxi-album-photos";
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
const $ = id => document.getElementById(id);
const loginPanel = $("loginPanel"), dashboard = $("dashboard");
let editingAlbumId = null;
let editingPhotos = [];

function status(id, message, isError=false) {
  const el=$(id); el.textContent=message; el.style.color=isError?"#fca5a5":"#c4b5fd";
}
function safeDate(value) {
  return value ? new Intl.DateTimeFormat("id-ID",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(value+"T00:00:00Z")) : "Tanggal tidak ditentukan";
}
function escapeText(value) {
  return String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
async function verifyAdmin(user) {
  const {data,error}=await db.from("archive_admins").select("user_id").eq("user_id",user.id).maybeSingle();
  if(error) throw error;
  if(!data) throw new Error("Akun ini berhasil login, tetapi belum terdaftar sebagai admin arsip.");
}
async function showDashboard(user) {
  await verifyAdmin(user);
  loginPanel.classList.add("hidden"); dashboard.classList.remove("hidden");
  await loadAdminAlbums();
  window.dispatchEvent(new Event("galaxxi-admin-ready"));
}
async function loadAdminAlbums() {
  const list=$("albumList"); list.textContent="Memuat album...";
  const {data,error}=await db.from("archive_albums").select("id,title,category,event_date,photo_count,is_published,drive_url,description").order("created_at",{ascending:false});
  if(error) { list.textContent="Album belum dapat dimuat: "+error.message; return; }
  list.innerHTML="";
  if(!data.length) { list.textContent="Belum ada album baru dari Dashboard."; return; }
  data.forEach(album=>{
    const item=document.createElement("article"); item.className="album";
    const info=document.createElement("div"); info.className="album-main";
    const title=document.createElement("strong"); title.textContent=album.title;
    const meta=document.createElement("span"); meta.textContent=album.category+" • "+safeDate(album.event_date)+" • "+Number(album.photo_count||0)+" foto";
    const pill=document.createElement("span"); pill.className="pill"; pill.textContent=album.is_published?"Publik":"Draft";
    info.append(title,meta);
    const actions=document.createElement("div"); actions.className="album-actions";
    const edit=document.createElement("button"); edit.type="button"; edit.className="secondary"; edit.textContent="Edit";
    edit.addEventListener("click",()=>startEdit(album.id));
    const toggle=document.createElement("button"); toggle.type="button"; toggle.className=album.is_published?"secondary":"publish"; toggle.textContent=album.is_published?"Jadikan Draft":"Terbitkan";
    toggle.addEventListener("click",()=>togglePublish(album));
    const del=document.createElement("button"); del.type="button"; del.className="danger"; del.textContent="Hapus";
    del.addEventListener("click",()=>deleteAlbum(album));
    actions.append(edit,toggle,del); item.append(info,pill,actions); list.appendChild(item);
  });
}
function renderCurrentPhotos(photos) {
  const wrap=$("currentPhotos"); wrap.innerHTML="";
  if(!photos.length){wrap.classList.add("hidden");return;}
  photos.forEach(photo=>{
    const img=document.createElement("img"); img.src=photo.public_url; img.alt="Foto pratinjau saat ini"; img.loading="lazy"; wrap.appendChild(img);
  });
  wrap.classList.remove("hidden");
}
function resetEditor() {
  editingAlbumId=null; editingPhotos=[];
  $("albumForm").reset(); $("published").checked=true;
  $("formHeading").textContent="Buat album baru";
  $("saveButton").textContent="＋ Simpan & Terbitkan Album";
  $("cancelEditButton").classList.add("hidden");
  $("photoHelp").textContent="Wajib untuk album baru. Saat mengedit, pilih foto baru hanya jika ingin mengganti seluruh foto pratinjau. Format JPG, PNG, atau WebP, maksimal 5 MB per gambar.";
  $("currentPhotos").innerHTML=""; $("currentPhotos").classList.add("hidden");
  $("photos").value="";
  status("formStatus","");
}
async function startEdit(id) {
  const buttonList=$("albumList");
  try {
    buttonList.querySelectorAll("button").forEach(button=>button.disabled=true);
    status("formStatus","Mengambil data album...");
    const {data:album,error}=await db.from("archive_albums").select("*").eq("id",id).single();
    if(error) throw error;
    const {data:photos,error:photoError}=await db.from("archive_album_photos").select("id,storage_path,public_url").eq("album_id",id).order("created_at",{ascending:true});
    if(photoError) throw photoError;
    editingAlbumId=id; editingPhotos=photos||[];
    $("title").value=album.title||""; $("category").value=album.category||"";
    $("description").value=album.description||""; $("eventDate").value=album.event_date||"";
    $("photoCount").value=album.photo_count??0; $("driveUrl").value=album.drive_url||"";
    $("published").checked=!!album.is_published; $("photos").value="";
    $("formHeading").textContent="Edit album";
    $("saveButton").textContent="Simpan perubahan";
    $("cancelEditButton").classList.remove("hidden");
    $("photoHelp").textContent="Foto saat ini tetap digunakan jika tidak memilih file baru. Jika memilih foto baru, seluruh foto pratinjau lama akan diganti.";
    renderCurrentPhotos(editingPhotos);
    status("formStatus","Mode edit aktif. Perubahan belum disimpan.");
    $("albumForm").scrollIntoView({behavior:"smooth",block:"start"});
  } catch(error) {
    status("formStatus",error.message||"Gagal mengambil data album.",true);
  } finally {
    buttonList.querySelectorAll("button").forEach(button=>button.disabled=false);
  }
}
async function uploadPhotos(files,userId) {
  const uploadedPaths=[], rows=[];
  try {
    for(let i=0;i<files.length;i++){
      const file=files[i];
      const extension=(file.name.split(".").pop()||"jpg").toLowerCase().replace(/[^a-z0-9]/g,"");
      const path=userId+"/"+Date.now()+"-"+i+"-"+crypto.randomUUID()+"."+extension;
      const {error}=await db.storage.from(BUCKET).upload(path,file,{contentType:file.type,upsert:false});
      if(error) throw error;
      uploadedPaths.push(path);
      const {data:{publicUrl}}=db.storage.from(BUCKET).getPublicUrl(path);
      rows.push({storage_path:path,public_url:publicUrl});
    }
    return {rows,uploadedPaths};
  } catch(error) {
    if(uploadedPaths.length) await db.storage.from(BUCKET).remove(uploadedPaths);
    throw error;
  }
}
function validateAlbum(files,isEditing) {
  if(!isEditing&&!files.length) throw new Error("Pilih minimal 1 foto pratinjau untuk album baru.");
  if(files.length>5) throw new Error("Pilih maksimal 5 foto pratinjau.");
  if(files.some(file=>file.size>5*1024*1024)) throw new Error("Setiap foto harus berukuran maksimal 5 MB.");
  if(files.some(file=>!["image/jpeg","image/png","image/webp"].includes(file.type))) throw new Error("Gunakan format JPG, PNG, atau WebP.");
  const driveUrl=$("driveUrl").value.trim();
  if(!/^https:\/\/(drive\.google\.com|docs\.google\.com)\//i.test(driveUrl)) throw new Error("Masukkan link Google Drive atau Google Docs yang valid.");
}
$("albumForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const button=$("saveButton"), files=Array.from($("photos").files||[]), isEditing=!!editingAlbumId;
  try { validateAlbum(files,isEditing); }
  catch(error){status("formStatus",error.message,true);return;}
  button.disabled=true; $("cancelEditButton").disabled=true;
  let uploadedPaths=[], insertedPhotoIds=[];
  try {
    const {data:{user},error:authError}=await db.auth.getUser();
    if(authError||!user) throw new Error("Sesi login berakhir. Silakan masuk kembali.");
    await verifyAdmin(user);
    let newPhotoRows=[];
    if(files.length){
      status("formStatus","Mengunggah foto pratinjau...");
      const uploaded=await uploadPhotos(files,user.id);
      newPhotoRows=uploaded.rows; uploadedPaths=uploaded.uploadedPaths;
    }
    const payload={
      title:$("title").value.trim(), category:$("category").value.trim(),
      description:$("description").value.trim(), event_date:$("eventDate").value||null,
      photo_count:Number($("photoCount").value), drive_url:$("driveUrl").value.trim(),
      is_published:$("published").checked
    };
    if(!payload.title||!payload.category) throw new Error("Nama album dan kategori wajib diisi.");
    if(!Number.isInteger(payload.photo_count)||payload.photo_count<0) throw new Error("Jumlah foto harus berupa bilangan bulat minimal 0.");
    if(isEditing){
      if(files.length){
        status("formStatus","Menyimpan foto baru...");
        const rows=newPhotoRows.map(photo=>({...photo,album_id:editingAlbumId}));
        const {error}=await db.from("archive_album_photos").insert(rows);
        if(error) throw error;
        payload.cover_url=newPhotoRows[0].public_url;
      }
      status("formStatus","Memperbarui data album...");
      const {error:updateError}=await db.from("archive_albums").update(payload).eq("id",editingAlbumId);
      if(updateError) throw updateError;
      if(files.length){
        const oldIds=editingPhotos.map(photo=>photo.id).filter(Boolean);
        const {error:deleteRowsError}=oldIds.length?await db.from("archive_album_photos").delete().in("id",oldIds):{error:null};
        if(deleteRowsError) status("formStatus","Album tersimpan, tetapi foto lama belum terhapus: "+deleteRowsError.message,true);
        else {
          const oldPaths=editingPhotos.map(photo=>photo.storage_path).filter(Boolean);
          if(oldPaths.length){
            const {error:storageError}=await db.storage.from(BUCKET).remove(oldPaths);
            if(storageError) status("formStatus","Album tersimpan, tetapi sebagian foto lama masih tersimpan di storage: "+storageError.message,true);
          }
        }
      }
      if(!$("formStatus").textContent.startsWith("Album tersimpan")) status("formStatus","Perubahan album berhasil disimpan.");
    } else {
      if(!newPhotoRows.length) throw new Error("Foto pratinjau belum diunggah.");
      payload.cover_url=newPhotoRows[0].public_url;
      status("formStatus","Menyimpan album...");
      const {data:album,error:insertError}=await db.from("archive_albums").insert(payload).select("id").single();
      if(insertError) throw insertError;
      const rows=newPhotoRows.map(photo=>({...photo,album_id:album.id}));
      const {error:photoError}=await db.from("archive_album_photos").insert(rows);
      if(photoError){
        await db.from("archive_albums").delete().eq("id",album.id);
        throw photoError;
      }
      status("formStatus",payload.is_published?"Album berhasil diterbitkan ke website.":"Album berhasil disimpan sebagai Draft.");
    }
    resetEditor(); await loadAdminAlbums();
    if(isEditing) status("formStatus","Perubahan album berhasil disimpan.");
    else status("formStatus",payload.is_published?"Album berhasil diterbitkan ke website.":"Album berhasil disimpan sebagai Draft.");
  } catch(error) {
    if(insertedPhotoIds.length) await db.from("archive_album_photos").delete().in("id",insertedPhotoIds);
    if(uploadedPaths.length) await db.storage.from(BUCKET).remove(uploadedPaths);
    status("formStatus",error.message||"Album gagal disimpan. Periksa koneksi dan kebijakan Supabase.",true);
  } finally {
    button.disabled=false; $("cancelEditButton").disabled=false;
  }
});
async function togglePublish(album) {
  const action=album.is_published?"menjadikan Draft":"menerbitkan";
  if(!confirm("Yakin ingin "+action+" album \""+album.title+"\"?")) return;
  try {
    const {data:{user}}=await db.auth.getUser(); if(!user) throw new Error("Sesi login berakhir.");
    await verifyAdmin(user);
    const {error}=await db.from("archive_albums").update({is_published:!album.is_published}).eq("id",album.id);
    if(error) throw error;
    status("formStatus",album.is_published?"Album dipindahkan menjadi Draft.":"Album berhasil diterbitkan.");
    await loadAdminAlbums();
  } catch(error){status("formStatus",error.message||"Status album gagal diubah.",true);}
}
async function deleteAlbum(album) {
  if(!confirm("Hapus album \""+album.title+"\" beserta seluruh foto pratinjaunya? Tindakan ini tidak bisa dibatalkan.")) return;
  try {
    const {data:{user}}=await db.auth.getUser(); if(!user) throw new Error("Sesi login berakhir.");
    await verifyAdmin(user);
    const {data:photos,error:photoReadError}=await db.from("archive_album_photos").select("id,storage_path").eq("album_id",album.id);
    if(photoReadError) throw photoReadError;
    const {error:rowsError}=await db.from("archive_album_photos").delete().eq("album_id",album.id);
    if(rowsError) throw rowsError;
    const {error:albumError}=await db.from("archive_albums").delete().eq("id",album.id);
    if(albumError){
      if((photos||[]).length) await db.from("archive_album_photos").insert(photos.map(({id,...photo})=>({...photo,album_id:album.id})));
      throw albumError;
    }
    const paths=(photos||[]).map(photo=>photo.storage_path).filter(Boolean);
    if(paths.length){
      const {error:storageError}=await db.storage.from(BUCKET).remove(paths);
      if(storageError) throw new Error("Album terhapus, tetapi sebagian file foto belum terhapus dari storage: "+storageError.message);
    }
    status("formStatus","Album dan foto pratinjau berhasil dihapus.");
    if(editingAlbumId===album.id) resetEditor();
    await loadAdminAlbums();
  } catch(error){status("formStatus",error.message||"Album gagal dihapus.",true);}
}
$("cancelEditButton").addEventListener("click",resetEditor);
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
$("logoutButton").addEventListener("click",async()=>{
  await db.auth.signOut(); resetEditor(); dashboard.classList.add("hidden"); loginPanel.classList.remove("hidden");
  $("password").value=""; status("loginStatus","Kamu sudah keluar.");
});
(async()=>{
  const {data:{session}}=await db.auth.getSession();
  if(session?.user){try{await showDashboard(session.user);}catch(error){await db.auth.signOut();status("loginStatus",error.message,true);}}
})();