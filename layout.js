(function(){
"use strict";
const API="https://jtrhxphcjkczrdsquycp.supabase.co/rest/v1";
const KEY="sb_publishable_Y1m4gNHjiiS6SVwBVpfmng_NRA8uO_7";
const DEFAULT={order:["hero","featured","title","search","stats","categories","albums","empty","memorywall","comments"],visible:{},width:"1400",columns:3,columnsTablet:2,columnsMobile:1,featuredAlbum:"",featuredScale:"normal",sectionWidths:{}};
function apply(config){
 const c={...DEFAULT,...(config||{}),visible:{...(config?.visible||{})}};
 const root=document.getElementById("homepageSections");
 if(!root)return;
 c.order.forEach(key=>{const node=root.querySelector('[data-layout-section="'+key+'"]');if(node)root.appendChild(node);});
 root.querySelectorAll("[data-layout-section]").forEach(node=>{
  const key=node.dataset.layoutSection;
  node.hidden=c.visible[key]===false;
  node.style.setProperty("--section-width",c.width==="100%"?"100%":c.width+"px");
  node.style.width=c.sectionWidths?.[key]||"";
  node.classList.toggle("layout-width-full",c.width==="100%");
 });
 const grid=document.getElementById("albumContainer");
 if(grid){
  grid.style.setProperty("--layout-columns",String([2,3,4].includes(Number(c.columns))?Number(c.columns):3));
  grid.style.setProperty("--layout-columns-tablet",String([1,2,3].includes(Number(c.columnsTablet))?Number(c.columnsTablet):2));
  grid.style.setProperty("--layout-columns-mobile",String([1,2].includes(Number(c.columnsMobile))?Number(c.columnsMobile):1));
 }
 const featured=document.querySelector(".featured-dashboard");
 if(featured)featured.dataset.featuredScale=["compact","normal","large"].includes(c.featuredScale)?c.featuredScale:"normal";
 const setFeatured=()=>{
  if(!window.GalaXXIApp)return;
  const app=window.GalaXXIApp;
  if(c.featuredAlbum){
   app.state.albums.forEach(a=>a.featured=String(a.id)===String(c.featuredAlbum));
   app.renderFeatured();
  }
 };
 if(window.galaxxiAppInitialized)setFeatured();
 else window.addEventListener("galaxxi:app-ready",setFeatured,{once:true});
}
window.addEventListener("message",event=>{if(event.origin!==location.origin||event.data?.type!=="galaxxi-layout-preview")return;apply(event.data.config||{});});
document.addEventListener("DOMContentLoaded",async()=>{
 try{
  const response=await fetch(API+"/archive_site_settings?id=eq.homepage&select=config",{headers:{apikey:KEY,Authorization:"Bearer "+KEY},signal:AbortSignal.timeout(7000)});
  if(!response.ok)throw new Error("Layout settings unavailable");
  const rows=await response.json();if(rows[0]?.config)apply(rows[0].config);
 }catch(error){console.info("Menggunakan tata letak default GalaXXI.",error);}
});
})();