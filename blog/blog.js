(function(){
"use strict";
var MESES=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
function fecha(f){var p=f.split("-");return (+p[2])+" de "+MESES[+p[1]-1]+" de "+p[0];}
function esc(s){return String(s||"").replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
var state={entradas:[],vistas:{},tubo:""};
function populares(excluir){return state.entradas.slice().filter(function(e){return e.slug!==excluir;})
 .sort(function(a,b){return (state.vistas[b.slug]||b.vistas_base||0)-(state.vistas[a.slug]||a.vistas_base||0);}).slice(0,5);}
function popHTML(excluir,link){return '<section><h3>Entradas más populares</h3><div class="ks-pop">'+
 populares(excluir).map(function(e){return '<a href="'+link(e)+'"><img src="'+esc(e.portada)+'" alt=""><h4>'+esc(e.titulo)+'</h4><time>'+fecha(e.fecha)+'</time></a>';}).join("")+"</div></section>";}
function tagsHTML(e,link){if(!e.etiquetas||!e.etiquetas.length)return"";
 return '<div class="ks-tags">'+e.etiquetas.map(function(t){return '<a class="ks-tag" href="'+link(t)+'">'+esc(t)+"</a>";}).join("")+"</div>";}
function shareHTML(e,url){var u=encodeURIComponent(url),t=encodeURIComponent(e.titulo);
 return '<span class="ks-btns"><a href="#" data-copy="'+esc(url)+'">Obtener vínculo</a>'+
 '<a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u='+u+'">Facebook</a>'+
 '<a target="_blank" rel="noopener" href="https://wa.me/?text='+t+"%20"+u+'">WhatsApp</a>'+
 '<a target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text='+t+"&url="+u+'">X</a>'+
 '<a target="_blank" rel="noopener" href="https://pinterest.com/pin/create/button/?url='+u+"&description="+t+'">Pinterest</a>'+
 '<a href="mailto:?subject='+t+"&body="+u+'">Correo</a></span>';}
function tuboHTML(){if(!state.tubo)return"";var t=esc(state.tubo)+" • ";
 return '<div class="tubo" aria-hidden="true"><div class="tubo-texto">'+t.repeat(4)+'</div><div class="tubo-gusano"></div></div>';}
function headHTML(niche){return '<div class="ks-head"><a class="ks-title" href="'+(niche?"#":"/blog/")+'" '+(niche?'data-ks-home="1"':"")+">Keller's Shots</a>"+
 '<button class="ks-burger" aria-label="Abrir menú del blog" aria-haspopup="true" aria-expanded="false" data-ks-menu="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg></button></div>'+
 '<nav class="ks-menu" aria-label="Menú del blog"><div class="ks-menu-top"><button class="ks-menu-close" aria-label="Cerrar menú del blog" data-ks-menu-close="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="12" x2="20" y2="12"/><polyline points="13 5 20 12 13 19"/></svg></button></div>'+
 '<div class="ks-menu-logo"><span><img src="/LETREROKELLER.png" alt="Letrero KELLER" width="1280" height="660"></span></div>'+
 '<section class="ks-menu-section" aria-label="Etiquetas"><button class="ks-tags-toggle" aria-expanded="false" data-ks-tags-toggle="1"><span>Etiquetas</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg></button>'+
 '<span data-ks-tags hidden></span></section>'+
 '<section class="ks-menu-section" aria-label="Conéctate con •K e l £ ǝ r•"><h2 class="ks-connect-title">Conéctate con •K e l £ ǝ r•</h2>'+
 '<a class="ks-connect" href="https://www.instagram.com/kelleretoro/" target="_blank" rel="noopener noreferrer">Instagram</a>'+
 '<a class="ks-connect" href="https://www.facebook.com/kelleretoroph" target="_blank" rel="noopener noreferrer">Facebook</a>'+
 '<a class="ks-connect" href="https://kelleretoro.com/" target="_blank" rel="noopener noreferrer">•K e l £ ǝ r• Site</a></section></nav>';}
function menuTags(root,link){var tags=[];state.entradas.forEach(function(e){(e.etiquetas||[]).forEach(function(t){if(tags.indexOf(t)<0)tags.push(t);});});
 var box=root.querySelector("[data-ks-tags]");if(box)box.innerHTML=tags.map(function(t){return '<a href="'+link(t)+'">'+esc(t)+"</a>";}).join("")+
 '<a href="'+link("__todas")+'">Ver todas las etiquetas</a>';}
function bindCommon(root,scroller){
 var menu=root.querySelector(".ks-menu");
 var burger=root.querySelector("[data-ks-menu]");
 burger.addEventListener("click",function(){var open=menu.classList.toggle("open");burger.setAttribute("aria-expanded",open?"true":"false");});
 var close=root.querySelector("[data-ks-menu-close]");
 if(close)close.addEventListener("click",function(){menu.classList.remove("open");burger.setAttribute("aria-expanded","false");});
 var tt=root.querySelector("[data-ks-tags-toggle]");
 if(tt)tt.addEventListener("click",function(){var list=root.querySelector("[data-ks-tags]");var open=list.hidden;list.hidden=!open;tt.setAttribute("aria-expanded",open?"true":"false");});
 root.querySelectorAll("[data-copy]").forEach(function(a){a.addEventListener("click",function(ev){ev.preventDefault();
   if(navigator.clipboard)navigator.clipboard.writeText(a.getAttribute("data-copy"));a.textContent="Vínculo copiado";});});
 var arrow=root.querySelector(".ks-arrow");
 function onScroll(){var y=scroller?scroller.scrollTop:window.scrollY;arrow.classList.toggle("show",y>400);}
 (scroller||window).addEventListener("scroll",onScroll,{passive:true});onScroll();
 arrow.addEventListener("click",function(){(scroller||window).scrollTo({top:0,behavior:"smooth"});});
}
function entryURL(e){return "/blog/?entrada="+encodeURIComponent(e.slug);}
function tagURL(t){return t==="__todas"?"/blog/?etiquetas=1":"/blog/?etiqueta="+encodeURIComponent(t);}
function principalHTML(e,link,tagLink){return '<article class="ks-principal"><div class="foto"><img src="'+esc(e.portada)+'" alt="">'+
 '<h2><a href="'+link(e)+'">'+esc(e.titulo)+'</a></h2><span class="ks-fecha">'+fecha(e.fecha)+"</span></div>"+
 '<div class="ks-sumario">'+esc(e.sumario)+'<div class="ks-btns" style="justify-content:space-between;margin-top:10px">'+
 shareHTML(e,"https://kelleretoro.com"+entryURL(e))+
 '<a href="'+link(e)+'#comentarios">PUBLICAR COMENTARIO</a><a class="ks-leer" href="'+link(e)+'">LEER MÁS</a></div>'+
 tagsHTML(e,tagLink)+"</div></article>";}
function rowHTML(e,link,tagLink){return '<article class="ks-row"><a href="'+link(e)+'"><img src="'+esc(e.portada)+'" alt=""></a><div>'+
 '<h3><a href="'+link(e)+'">'+esc(e.titulo)+'</a></h3><div class="ks-meta">'+fecha(e.fecha)+"</div><p>"+esc(e.sumario)+"</p>"+
 '<div class="ks-btns">'+shareHTML(e,"https://kelleretoro.com"+entryURL(e))+
 '<a href="'+link(e)+'#comentarios">PUBLICAR COMENTARIO</a><a class="ks-leer" href="'+link(e)+'">LEER MÁS</a></div>'+
 tagsHTML(e,tagLink)+"</div></article>";}
function renderIndex(root,opts){
 opts=opts||{};var page=opts.page||1,per=5;
 var list=state.entradas.slice().sort(function(a,b){return b.fecha<a.fecha?-1:1;});
 if(opts.tag)list=list.filter(function(e){return (e.etiquetas||[]).indexOf(opts.tag)>=0;});
 var pages=Math.max(1,Math.ceil(list.length/per));page=Math.min(page,pages);
 var slice=list.slice((page-1)*per,page*per);
 var link=opts.link||entryURL,tagLink=opts.tagLink||tagURL;
 var html=headHTML(false);
 if(opts.tag)html+='<p><span class="ks-grey">Entradas con la etiqueta</span> <a class="ks-tag" href="'+tagLink(opts.tag)+'">'+esc(opts.tag)+
   '</a> <a href="'+tagLink("__todas")+'">Ver todas las etiquetas</a></p>';
 if(slice.length){html+=principalHTML(slice[0],link,tagLink)+tuboHTML();
   html+=slice.slice(1).map(function(e){return rowHTML(e,link,tagLink);}).join("");}
 html+=popHTML(null,link);
 if(pages>1){html+='<nav class="ks-pag">';
   if(page>1)html+='<a href="/blog/?pagina='+(page-1)+'">← Entradas más recientes</a>';
   if(page<pages)html+='<a href="/blog/?pagina='+(page+1)+'">Entradas anteriores →</a>';
   html+="</nav>";}
 html+='<button class="ks-arrow" aria-label="Regresar al inicio">↑</button>';
 root.innerHTML=html;menuTags(root,tagLink);bindCommon(root,null);
 document.title="By kellerEToro ▲ | Keller's Shots";
}
function renderTags(root){var tags=[];state.entradas.forEach(function(e){(e.etiquetas||[]).forEach(function(t){if(tags.indexOf(t)<0)tags.push(t);});});
 root.innerHTML=headHTML(false)+'<p><span class="ks-grey">← Volver a Entradas con la etiqueta</span></p><h2>Etiquetas</h2>'+
 '<div class="ks-tags">'+tags.map(function(t){return '<a class="ks-tag" href="'+tagURL(t)+'">'+esc(t)+"</a>";}).join("")+"</div>"+
 '<p><a href="/blog/">← Volver al índice del blog</a></p><button class="ks-arrow" aria-label="Regresar al inicio">↑</button>';
 menuTags(root,tagURL);bindCommon(root,null);}
function renderEntry(root,e,opts){
 opts=opts||{};var link=opts.link||entryURL,tagLink=opts.tagLink||tagURL;
 var sorted=state.entradas.slice().sort(function(a,b){return a.fecha<b.fecha?-1:1;});
 var i=sorted.findIndex(function(x){return x.slug===e.slug;});
 var prev=sorted[i-1],next=sorted[i+1];
 var html=headHTML(!!opts.niche)+'<article class="ks-entry"><h1>'+esc(e.titulo)+'</h1>'+
 '<div class="ks-meta">'+fecha(e.fecha)+'</div><img class="portada" src="'+esc(e.portada)+'" alt="">'+
 '<div class="ks-tray"><span class="ks-autor">Por: '+esc(e.autor||"•K e l £ ǝ r•")+'</span>'+
 '<p class="sum">'+esc(e.sumario)+"</p>"+shareHTML(e,"https://kelleretoro.com"+entryURL(e))+"</div>"+
 '<div class="ks-body">'+String(e.cuerpo||"").split(/\n\n+/).map(function(p){return "<p>"+esc(p)+"</p>";}).join("")+"</div>"+
 (e.etiquetas&&e.etiquetas.length?'<p>Etiquetas: '+tagsHTML(e,tagLink)+"</p>":"")+
 '<div id="comentarios"><div class="fb-comments" data-href="https://kelleretoro.com'+entryURL(e)+'" data-width="100%" data-numposts="5"></div></div>'+
 '<p style="text-align:center"><a class="ks-leer" href="#" data-ks-pop="1">LEER MÁS</a></p><div data-ks-popbox></div>'+
 '<nav class="ks-nav">'+
 (prev?'<a href="'+link(prev)+'">← Entrada anterior<span class="t">'+esc(prev.titulo)+"</span></a>":"<span></span>")+
 (next?'<a href="'+link(next)+'" style="text-align:right">Entrada más reciente →<span class="t">'+esc(next.titulo)+"</span></a>":"")+
 "</nav></article>"+(opts.niche?'<a class="ks-exit" href="/blog/">- Ir a <b>Keller\'s Shots</b></a>':"")+
 '<button class="ks-arrow" aria-label="Regresar al inicio">↑</button>';
 root.innerHTML=html;menuTags(root,tagLink);bindCommon(root,opts.scroller||null);
 document.title="by kellerEToro ▲ | "+e.titulo;
 var popBtn=root.querySelector("[data-ks-pop]");
 popBtn.addEventListener("click",function(ev){ev.preventDefault();popBtn.parentNode.remove();
   root.querySelector("[data-ks-popbox]").innerHTML=popHTML(e.slug,link);});
 if(window.FB&&FB.XFBML)FB.XFBML.parse(root);
 fetch("/.netlify/functions/views",{method:"POST",headers:{"content-type":"application/json"},
   body:JSON.stringify({slug:e.slug})}).then(function(r){return r.json();})
   .then(function(v){state.vistas=v;}).catch(function(){});
}
function renderNiche(root){
 root.classList.add("ks","ks-niche");
 var scroller=root;
 function showPrincipal(){
   var list=state.entradas.slice().sort(function(a,b){return b.fecha<a.fecha?-1:1;});
   var e=list[0];
   root.innerHTML=headHTML(true)+principalHTML(e,function(x){return "#";},function(){return "#";})+
    '<p style="text-align:center"><a class="ks-leer" href="#" data-ks-leer="1">LEER MÁS</a></p>'+
    '<a class="ks-exit" href="/blog/">- Ir a <b>Keller\'s Shots</b></a><div data-ks-popbox></div>'+
    '<button class="ks-arrow" aria-label="Regresar al inicio del nicho">↑</button>';
   menuTags(root,function(t){return "#";});
   root.querySelectorAll(".ks-menu [data-ks-tags] a").forEach(function(a){
     a.addEventListener("click",function(ev){ev.preventDefault();
       var t=a.textContent;
       if(t==="Ver todas las etiquetas"){showTags();}
       else{showTag(t);}});});
   root.querySelectorAll(".ks-principal a").forEach(function(a){
     if(a.getAttribute("href")==="#")a.addEventListener("click",function(ev){ev.preventDefault();showEntry(e);});});
   root.querySelector("[data-ks-leer]").addEventListener("click",function(ev){ev.preventDefault();
     ev.target.parentNode.remove();
     var box=root.querySelector("[data-ks-popbox]");
     box.innerHTML=popHTML(e.slug,function(){return "#";})+'<a class="ks-exit" href="/blog/">- Ir a <b>Keller\'s Shots</b></a>';
     box.querySelectorAll(".ks-pop a").forEach(function(a,idx){
       a.addEventListener("click",function(ev2){ev2.preventDefault();showEntry(populares(e.slug)[idx]);});});});
   bindCommon(root,scroller);bindHome();
 }
 function bindHome(){var h=root.querySelector("[data-ks-home]");
   if(h)h.addEventListener("click",function(ev){ev.preventDefault();showPrincipal();scroller.scrollTop=0;});}
 function showEntry(e){renderEntry(root,e,{niche:true,scroller:scroller,
   link:function(){return "#";},tagLink:function(){return "#";}});
   root.querySelectorAll(".ks-nav a,.ks-tag").forEach(function(a){
     a.addEventListener("click",function(ev){ev.preventDefault();
       var t=a.querySelector(".t");
       if(t){var dest=state.entradas.find(function(x){return x.titulo===t.textContent;});if(dest)showEntry(dest);}
       else showTag(a.textContent);});});
   bindHome();scroller.scrollTop=0;}
 function showTag(t){var list=state.entradas.filter(function(e){return (e.etiquetas||[]).indexOf(t)>=0;});
   root.innerHTML=headHTML(true)+'<p><span class="ks-grey">Entradas con la etiqueta</span> <span class="ks-tag">'+esc(t)+'</span></p>'+
    list.map(function(e){return rowHTML(e,function(){return "#";},function(){return "#";});}).join("")+
    '<a class="ks-exit" href="/blog/">- Ir a <b>Keller\'s Shots</b></a><button class="ks-arrow" aria-label="Regresar al inicio del nicho">↑</button>';
   menuTags(root,function(){return "#";});bindCommon(root,scroller);bindHome();
   root.querySelectorAll(".ks-row h3 a,.ks-row>a,.ks-leer").forEach(function(a){
     a.addEventListener("click",function(ev){ev.preventDefault();
       var title=a.closest(".ks-row").querySelector("h3").textContent;
       var dest=state.entradas.find(function(x){return x.titulo===title;});if(dest)showEntry(dest);});});}
 function showTags(){var tags=[];state.entradas.forEach(function(e){(e.etiquetas||[]).forEach(function(t){if(tags.indexOf(t)<0)tags.push(t);});});
   root.innerHTML=headHTML(true)+"<h2>Etiquetas</h2>"+'<div class="ks-tags">'+
    tags.map(function(t){return '<a class="ks-tag" href="#">'+esc(t)+"</a>";}).join("")+"</div>"+
    '<a class="ks-exit" href="/blog/">- Ir a <b>Keller\'s Shots</b></a><button class="ks-arrow" aria-label="Regresar al inicio del nicho">↑</button>';
   menuTags(root,function(){return "#";});bindCommon(root,scroller);bindHome();
   root.querySelectorAll(".ks-tags a").forEach(function(a){a.addEventListener("click",function(ev){
     ev.preventDefault();showTag(a.textContent);});});}
 showPrincipal();
}
function load(){
 return Promise.all([
  fetch("/content/blog.json").then(function(r){return r.json();}),
  fetch("/content/site.json").then(function(r){return r.json();}).catch(function(){return{};}),
  fetch("/.netlify/functions/views").then(function(r){return r.json();}).catch(function(){return{};})
 ]).then(function(res){
  state.entradas=res[0].entradas||[];state.tubo=res[1].tubo_texto||"";state.vistas=res[2]||{};
  state.entradas.forEach(function(e){if(!(e.slug in state.vistas))state.vistas[e.slug]=e.vistas_base||0;});
  var niche=document.querySelector("[data-ks-niche]");
  if(niche)renderNiche(niche);
  var root=document.querySelector("[data-ks-blog]");
  if(root){root.classList.add("ks");
    var q=new URLSearchParams(location.search);
    if(q.get("etiquetas"))renderTags(root);
    else if(q.get("entrada")){var e=state.entradas.find(function(x){return x.slug===q.get("entrada");});
      if(e)renderEntry(root,e,{});else renderIndex(root,{});}
    else renderIndex(root,{page:+(q.get("pagina")||1),tag:q.get("etiqueta")||null});}
 });
}
document.addEventListener("DOMContentLoaded",load);
})();
