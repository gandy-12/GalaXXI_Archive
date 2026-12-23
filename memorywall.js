(function(){
"use strict";
const API="https://jtrhxphcjkczrdsquycp.supabase.co/rest/v1";
const KEY="sb_publishable_Y1m4gNHjiiS6SVwBVpfmng_NRA8uO_7";
const root=document.getElementById("memoryWall");
if(!root)return;
const viewport=root.querySelector(".memory-viewport"),canvas=root.querySelector(".memory-canvas"),modal=root.querySelector(".memory-note-modal"),form=root.querySelector("#memoryNoteForm"),status=root.querySelector(".memory-note-status");
const colors=["vanilla","strawberry","sky","pistachio","lavender","peach"];
const rand=(min,max)=>Math.round(min+Math.random()*(max-min));
const shuffle=items=>items.map(x=>({x,k:Math.random()})).sort((a,b)=>a.k-b.k).map(v=>v.x);
function makePhoto(album,index){
 const fig=document.createElement("figure");fig.className="memory-photo";
 const col=index%4,row=Math.floor(index/4);
 fig.style.left=(150+col*760)+"px";fig.style.top=(145+row*420)+"px";fig.style.setProperty("--tilt",(Math.random()*3-1.5).toFixed(1)+"deg");
 const light=document.createElement("i");light.className="memory-light";
 const img=document.createElement("img");img.loading="lazy";img.src=album.src;img.alt=album.title;
 const cap=document.createElement("figcaption");cap.textContent=album.title;
 fig.append(light,img,cap);img.addEventListener("error",()=>fig.remove());return fig;
}
function makeNote(note,index){
 const el=document.createElement("article");el.className="memory-note memory-note-"+(colors.includes(note.color)?note.color:"vanilla");
 const p={x:Number(note.position_x??(260+(index%4)*690)),y:Number(note.position_y??(700+Math.floor(index/4)*260))};el.style.left=p.x+"px";el.style.top=p.y+"px";el.style.setProperty("--tilt",Number(note.rotation??rand(-5,5))+"deg");
 const pin=document.createElement("i");pin.className="memory-note-pin";
 const message=document.createElement("div");message.textContent=note.message||"";
 const name=document.createElement("small");name.textContent=note.name?"— "+note.name:"";
 el.append(pin,message);if(note.name)el.append(name);return el;
}
async function loadPhotos(){
 const items=[];
 (Array.isArray(window.albums)?window.albums:[]).forEach(a=>(a.covers||[a.cover]).filter(Boolean).forEach(src=>{if(!/\.JPG$/.test(src)||src!=="assets/covers/.JPG")items.push({src,title:a.title});}));
 try{
  const res=await fetch(API+"/archive_albums?select=id,title,cover_url,is_published&id=not.is.null&is_published=eq.true",{headers:{apikey:KEY,Authorization:"Bearer "+KEY}});
  if(res.ok){const albums=await res.json();for(const a of albums){if(a.cover_url)items.push({src:a.cover_url,title:a.title});}}
 }catch(e){console.info("Memory Wall: album tambahan belum tersedia.");}
 const unique=[...new Map(items.map(x=>[x.src,x])).values()];
 return shuffle(unique).slice(0,8);
}
async function loadNotes(){
 const res=await fetch(API+"/archive_memory_notes?select=id,name,message,color,created_at,position_x,position_y,rotation&status=eq.approved&order=created_at.desc&limit=40",{headers:{apikey:KEY,Authorization:"Bearer "+KEY}});
 if(!res.ok)throw new Error("Catatan belum dapat dimuat. Pastikan SQL Memory Wall sudah dijalankan.");
 return res.json();
}
async function render(){
 canvas.querySelectorAll(".memory-photo,.memory-note,.memory-ornament").forEach(el=>el.remove());
 const [photos,notes]=await Promise.all([loadPhotos(),loadNotes()]);
 photos.forEach((p,i)=>canvas.appendChild(makePhoto(p,i)));
 const decorations=[{kind:"crest",label:"GalaXXI",x:520,y:22,scale:1},{kind:"star",label:"✦",x:1640,y:35,scale:1.3},{kind:"orbit",label:"XXI",x:2780,y:18,scale:1}];
 decorations.forEach(d=>{const el=document.createElement("div");el.className="memory-ornament memory-ornament-"+d.kind;el.style.left=d.x+"px";el.style.top=d.y+"px";el.style.setProperty("--ornament-scale",d.scale);el.textContent=d.label;canvas.appendChild(el);});
 notes.forEach((n,i)=>canvas.appendChild(makeNote(n,i)));
}
root.querySelector("[data-memory-prev]").addEventListener("click",()=>viewport.scrollBy({left:-560,behavior:"smooth"}));
root.querySelector("[data-memory-next]").addEventListener("click",()=>viewport.scrollBy({left:560,behavior:"smooth"}));
root.querySelector("[data-memory-add]").addEventListener("click",()=>{modal.classList.add("open");modal.setAttribute("aria-hidden","false");setTimeout(()=>form.elements.name.focus(),250);});
root.querySelectorAll("[data-memory-close]").forEach(b=>b.addEventListener("click",closeModal));
function closeModal(){modal.classList.remove("open");modal.setAttribute("aria-hidden","true");status.textContent="";}
modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
form.addEventListener("submit",async e=>{
 e.preventDefault();const button=form.querySelector('[type="submit"]');const name=form.elements.name.value.trim().slice(0,40)||null;const message=form.elements.message.value.trim();const color=form.elements.color.value;
 if(!message){status.textContent="Tulis sedikit kenanganmu terlebih dahulu.";return;}
 button.disabled=true;status.textContent="Menerbitkan catatan...";
 try{
  const res=await fetch(API+"/archive_memory_notes",{method:"POST",headers:{apikey:KEY,Authorization:"Bearer "+KEY,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({name,message,color,status:"approved"})});
  if(!res.ok)throw new Error("Catatan gagal dikirim. Periksa pengaturan database.");
  form.reset();status.textContent="Catatanmu sudah terpajang di dinding. Terima kasih! ✨";
 }catch(err){status.textContent=err.message||"Ada kendala saat mengirim catatan.";}
 finally{button.disabled=false;}
});
render().catch(error=>{const p=document.createElement("p");p.className="memory-room-top";p.textContent=error.message;canvas.appendChild(p);});
})();