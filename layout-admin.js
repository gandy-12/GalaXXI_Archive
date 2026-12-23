(function(){
"use strict";
const DEFAULT={order:["hero","featured","title","search","stats","categories","albums","empty","memorywall","comments"],visible:{},width:"1400",columns:3,columnsTablet:2,columnsMobile:1,featuredAlbum:"",featuredScale:"normal",sectionWidths:{}};
const labels={hero:"Hero",featured:"Featured Album",title:"Judul koleksi",search:"Pencarian",stats:"Statistik",categories:"Kategori",albums:"Galeri album",empty:"Pesan album kosong",memorywall:"The Hall of Memories",comments:"Guestbook"};
let sortable=null,current={...DEFAULT};
const $=id=>document.getElementById(id);

function setPreviewDevice(device){
 const frame=$("homepagePreview");if(!frame)return;
 const maxWidths={desktop:"none",tablet:"768px",mobile:"390px"};
 frame.style.width="100%";
 frame.style.maxWidth=maxWidths[device]||"none";
 frame.style.margin="0 auto";
 document.querySelectorAll("[data-preview-device]").forEach(button=>button.classList.toggle("active",button.dataset.previewDevice===device));
}

function say(message,error=false){const el=$("layoutStatus");if(el){el.textContent=message;el.style.color=error?"#fca5a5":"#c4b5fd";}}
function renderOrder(order){
 const list=$("layoutSortList");if(!list)return;
 const nodes=[...list.children];const map=new Map(nodes.map(n=>[n.dataset.section,n]));
 order.forEach(k=>{if(map.has(k))list.appendChild(map.get(k));});
}
function readControls(){
 current.order=[...$("layoutSortList").children].map(n=>n.dataset.section);
 current.width=$("layoutWidth").value;current.columns=Number($("layoutColumns").value);current.columnsTablet=Number($("layoutColumnsTablet").value);current.columnsMobile=Number($("layoutColumnsMobile").value);
 current.featuredAlbum=$("featuredAlbum").value;current.featuredScale=$("featuredScale").value;
 current.sectionWidths={hero:$("widthHero").value,featured:$("widthFeatured").value,stats:$("widthStats").value,albums:$("widthAlbums").value,memorywall:$("widthMemorywall").value,comments:$("widthComments").value};
 current.visible={};
 document.querySelectorAll("[data-visible]").forEach(input=>{if(!input.checked)current.visible[input.dataset.visible]=false;});
}
function preview(){readControls();const frame=$("homepagePreview");if(frame?.contentWindow)frame.contentWindow.postMessage({type:"galaxxi-layout-preview",config:current},location.origin);}
async function load(){
 const {data,error}=await db.from("archive_site_settings").select("config").eq("id","homepage").maybeSingle();
 if(error)throw error;
 current={...DEFAULT,...(data?.config||{}),visible:{...(data?.config?.visible||{})}};
 renderOrder(current.order);
 $("layoutWidth").value=String(current.width||"1400");
 $("layoutColumns").value=String(current.columns||3);$("layoutColumnsTablet").value=String(current.columnsTablet||2);$("layoutColumnsMobile").value=String(current.columnsMobile||1);
 $("featuredScale").value=current.featuredScale||"normal";
 $("featuredAlbum").value=current.featuredAlbum||"";
 $("widthHero").value=current.sectionWidths?.hero||"";$("widthFeatured").value=current.sectionWidths?.featured||"";$("widthStats").value=current.sectionWidths?.stats||"";$("widthAlbums").value=current.sectionWidths?.albums||"";$("widthComments").value=current.sectionWidths?.comments||"";$("widthMemorywall").value=current.sectionWidths?.memorywall||"";
 document.querySelectorAll("[data-visible]").forEach(input=>{input.checked=current.visible[input.dataset.visible]!==false;});
}
async function fillAlbums(){
 const select=$("featuredAlbum");const keep=select.value;
 const {data,error}=await db.from("archive_albums").select("id,title,is_published").eq("is_published",true).order("created_at",{ascending:false});
 if(error)throw error;
 const local=Array.isArray(window.albums)?window.albums:[];
 const options=[{value:"",label:"Otomatis (album terbaru/unggulan)"},...local.map(a=>({value:String(a.id),label:a.title+" · Arsip lama"})),...(data||[]).map(a=>({value:"supabase-"+a.id,label:a.title+(a.is_published?" · Publik":" · Draft")}))];
 select.innerHTML="";
 options.forEach(o=>{const option=document.createElement("option");option.value=o.value;option.textContent=o.label;select.appendChild(option);});
 select.value=keep||current.featuredAlbum||"";
}
async function save(){
 readControls();const button=$("layoutSaveButton");button.disabled=true;say("Menyimpan pengaturan tampilan...");
 try{
  const {data:{user},error:authError}=await db.auth.getUser();if(authError||!user)throw new Error("Sesi login berakhir. Login kembali.");
  await verifyAdmin(user);
  const {error}=await db.from("archive_site_settings").upsert({id:"homepage",config:current,updated_at:new Date().toISOString()},{onConflict:"id"});
  if(error)throw error;say("Tampilan homepage berhasil disimpan. Muat ulang website publik untuk melihat hasilnya.");
 }catch(error){say(error.message||"Pengaturan gagal disimpan.",true);}
 finally{button.disabled=false;}
}
async function reset(){
 if(!confirm("Pulihkan seluruh susunan dan pengaturan homepage ke default?"))return;
 current={...DEFAULT,order:[...DEFAULT.order],visible:{}};
 renderOrder(current.order);$("layoutWidth").value="1400";$("layoutColumns").value="3";$("layoutColumnsTablet").value="2";$("layoutColumnsMobile").value="1";$("featuredScale").value="normal";$("featuredAlbum").value="";["widthHero","widthFeatured","widthStats","widthAlbums","widthMemorywall","widthComments"].forEach(id=>$(id).value="");
 document.querySelectorAll("[data-visible]").forEach(input=>input.checked=true);
 preview();await save();
}
document.addEventListener("DOMContentLoaded",async()=>{
 if(!$("layoutEditorPanel"))return;
 try{
  if(window.Sortable)sortable=new Sortable($("layoutSortList"),{animation:180,handle:".drag-handle",ghostClass:"sortable-ghost",onEnd:preview});
  await Promise.all([load(),fillAlbums()]);
  $("homepagePreview").addEventListener("load",()=>{preview();setPreviewDevice("desktop");});
  document.querySelectorAll("[data-preview-device]").forEach(button=>button.addEventListener("click",()=>setPreviewDevice(button.dataset.previewDevice)));
  ["layoutWidth","layoutColumns","layoutColumnsTablet","layoutColumnsMobile","featuredAlbum","featuredScale","widthHero","widthFeatured","widthStats","widthAlbums","widthMemorywall","widthComments"].forEach(id=>$(id).addEventListener("change",preview));
  document.querySelectorAll("[data-visible]").forEach(input=>input.addEventListener("change",preview));
  $("layoutSaveButton").addEventListener("click",save);
  $("layoutResetButton").addEventListener("click",reset);
 }catch(error){say("Editor tampilan belum siap: "+(error.message||"Periksa koneksi."),true);}
});
})();