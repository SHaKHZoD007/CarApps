/* The menu's glass lens. It slides to the chosen page, swells on the way, bends and magnifies the icons under it, then settles.
   It can also be dragged with a finger. Used by index.html and apps.html. */
(function(){
"use strict";
var dock=document.getElementById("dock"),links=[].slice.call(dock.querySelectorAll("a")),calm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
function el(t,c){var e=document.createElement(t);if(c)e.className=c;return e}
var lens=el("div"),view=el("div","view"),copy=el("div","dock copy"),rim=el("div","rim");lens.id="lens";lens.setAttribute("aria-hidden","true");
links.forEach(function(a){var b=el("span","a"+(a.classList.contains("last")?" last":""));b.setAttribute("aria-current","page");b.dataset.p=a.getAttribute("href").replace(/^\.\//,"");b.innerHTML=a.innerHTML;copy.appendChild(b)});
view.appendChild(copy);lens.appendChild(view);lens.appendChild(rim);dock.parentNode.insertBefore(lens,dock.nextSibling);
// The bend: a picture whose red and green say how far each point is pushed. Flat in the middle, strong at the rim.
var N=200,cv=el("canvas"),cx=cv.getContext("2d");cv.width=cv.height=N;
(function(){var d=cx.createImageData(N,N),x,y,i,u,v,q,r=.3;for(y=0;y<N;y++)for(x=0;x<N;x++){u=(x+.5)/N*2-1;v=(y+.5)/N*2-1;
  var ax=Math.max(Math.abs(u)-(1-r*2),0)/(r*2),ay=Math.max(Math.abs(v)-(1-r*2),0)/(r*2),e=Math.min(1,Math.sqrt(ax*ax+ay*ay));q=e*e*(3-2*e);q*=e;i=(y*N+x)*4;
  d.data[i]=128-127*q*(u<0?-1:1)*(ax/(e||1));d.data[i+1]=128-127*q*(v<0?-1:1)*(ay/(e||1));d.data[i+2]=128;d.data[i+3]=255}cx.putImageData(d,0,0)})();
var ns="http://www.w3.org/2000/svg",svg=document.createElementNS(ns,"svg");svg.setAttribute("width","0");svg.setAttribute("height","0");svg.style.position="absolute";svg.setAttribute("aria-hidden","true");
svg.innerHTML='<filter id="warp" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB" x="0" y="0" width="80" height="80"><feImage result="m" x="0" y="0" width="80" height="80" preserveAspectRatio="none" href="'+cv.toDataURL()+'"/><feDisplacementMap in="SourceGraphic" in2="m" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>';
document.body.appendChild(svg);var F=svg.firstChild,im=F.childNodes[0],dm=F.childNodes[1];
var box,tall,W,H,mid=[],pos=null,vel=0,to=0,k=0,kv=0,drag=null,press=-1,raf=0,last=0,cur=0;
function measure(){box=dock.getBoundingClientRect();tall=box.height>box.width;mid=links.map(function(a){var r=a.getBoundingClientRect();return tall?r.top-box.top+r.height/2:r.left-box.left+r.width/2});
  var r=links[0].getBoundingClientRect();W=Math.round(r.width);H=Math.round(r.height);if(!W)return;
  lens.style.width=W+"px";lens.style.height=H+"px";copy.style.width=box.width+"px";copy.style.height=box.height+"px";
  [F,im].forEach(function(n){n.setAttribute("width",W);n.setAttribute("height",H)})}
function draw(){
  var s=Math.min(1,Math.abs(vel)/1700),along=1+.2*k+.34*s,across=1+.17*k-.06*s,sx=tall?across:along,sy=tall?along:across,mag=1+.1*k,P=3;
  // It stays inside the menu: never wider than it and never past its ends
  sx=Math.min(sx,(box.width-2*P)/W);sy=Math.min(sy,(box.height-2*P)/H);
  var cxp=Math.max(P+W*sx/2,Math.min(box.width-P-W*sx/2,tall?box.width/2:pos)),cyp=Math.max(P+H*sy/2,Math.min(box.height-P-H*sy/2,tall?pos:box.height/2));
  lens.style.transform="translate("+(box.left+cxp-W/2)+"px,"+(box.top+cyp-H/2)+"px) scale("+sx+","+sy+")";
  // The copy of the menu stays in place and unstretched; only the magnifying is added
  copy.style.transform="translate("+W/2+"px,"+H/2+"px) scale("+mag/sx+","+mag/sy+") translate("+-cxp+"px,"+-cyp+"px)";
  lens.style.setProperty("--k",k.toFixed(3));
  if(k>.03){dm.setAttribute("scale",(k*W*.17).toFixed(1));if(!view.style.filter)view.style.filter="url(#warp)"}else if(view.style.filter)view.style.filter="";
  // Cut the real icons out where the lens lies
  var c0=tall?cyp:cxp,half=(tall?H*sy:W*sx)/2,L=tall?H:W;links.forEach(function(a,i){var A=Math.round(c0-half-mid[i]+L/2),B=Math.round(c0+half-mid[i]+L/2),m="";if(B>-6&&A<L+6)m="linear-gradient("+(tall?"180deg":"90deg")+",#000 "+A+"px,transparent "+A+"px,transparent "+B+"px,#000 "+B+"px)";if(a._m!==m){a._m=m;a.style.webkitMaskImage=a.style.maskImage=m}})}
function step(t){var dt=Math.min(.5,Math.max(.001,(t-last)/1000)),m=Math.ceil(dt/.008);last=t; // real time in small steps, also on a slow screen
  for(var n=0;n<m;n++){var h=dt/m,f=(to-pos)*(drag?900:190)-vel*(drag?52:21);vel+=f*h;pos+=vel*h;var kt=drag||press>=0?1:Math.min(1,Math.abs(to-pos)/26);kv+=((kt-k)*420-kv*31)*h;k=Math.max(0,Math.min(1.15,k+kv*h))}
  if(!drag&&press<0&&Math.abs(to-pos)<.2&&Math.abs(vel)<4&&k<.01){pos=to;vel=k=kv=0;draw();raf=0;return}
  draw();raf=requestAnimationFrame(step)}
function run(){if(!raf){last=performance.now();raf=requestAnimationFrame(step)}}
function go(i,jump){if(i<0)return;cur=i;if(!mid.length||!W)measure();if(!W)return;to=mid[i];try{sessionStorage.setItem("car.dock",i)}catch(e){}if(pos===null||jump||calm){pos=to;vel=k=kv=0;draw()}else run()}
function active(){for(var i=0;i<links.length;i++)if(links[i].hasAttribute("aria-current"))return i;return-1}
function near(p){var b=0;mid.forEach(function(m,i){if(Math.abs(m-p)<Math.abs(mid[b]-p))b=i});return b}
var leaving=0;function open_(i){clearTimeout(leaving);var a=links[i],h=a.getAttribute("href");if(h.charAt(0)==="#"&&!/^apps/.test(h)){location.hash=h;go(i);return}go(i);leaving=setTimeout(function(){location.href=a.href},calm?0:260)}
dock.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a");if(!a)return;e.preventDefault();if(dock._skip){dock._skip=false;return}var i=links.indexOf(a);clearTimeout(leaving);if(a.hasAttribute("aria-current")&&i===cur&&location.hash===a.getAttribute("href"))return;open_(i)});
// The lens goes to an item as soon as it is touched. The page opens when the finger is lifted.
dock.addEventListener("pointerdown",function(e){dock._skip=false;if(e.button||dock._d)return;measure();drag=null;dock._d=[e.pointerId,tall?e.clientY:e.clientX];var a=e.target.closest&&e.target.closest("a");press=a?links.indexOf(a):-1;if(press>=0&&pos!==null){clearTimeout(leaving);to=mid[press];if(calm){pos=to;draw()}else run()}});
dock.addEventListener("contextmenu",function(e){e.preventDefault()});
addEventListener("pointermove",function(e){var d=dock._d;if(!d||d[0]!==e.pointerId)return;var p=tall?e.clientY:e.clientX;if(!drag&&Math.abs(p-d[1])>14){drag=true;press=-1;run()}if(drag)to=Math.max(mid[0],Math.min(mid[mid.length-1],p-(tall?box.top:box.left)))});
function up(e){var d=dock._d;if(!d||d[0]!==e.pointerId)return;dock._d=null;var was=press,u;press=-1;run();
  if(!drag){if(was<0)return;u=e.type==="pointerup"&&document.elementFromPoint(e.clientX,e.clientY);u=u&&u.closest?u.closest("#dock a"):null;if(u!==links[was]){go(Math.max(0,active()));return}dock._skip=true;setTimeout(function(){dock._skip=false},80);if(was===active())go(was);else open_(was);return}
  drag=null;dock._skip=true;setTimeout(function(){dock._skip=false},80);if(e.type==="pointercancel"){go(Math.max(0,active()));return}var i=near(to);if(i===active())go(i);else open_(i)}
addEventListener("pointerup",up);addEventListener("pointercancel",up);
dock.addEventListener("dragstart",function(e){e.preventDefault()});
addEventListener("resize",function(){measure();go(Math.max(0,active()),true)});
// From one html page to the other the lens starts where it was
var was=null;try{was=sessionStorage.getItem("car.dock")}catch(e){}
var first=true;function sync(){var i=active();if(i<0)return;if(!first){if(i!==cur)go(i);return}first=false;measure();if(was!==null&&links[was]&&+was!==i&&!calm){go(+was,true);setTimeout(function(){go(i)},60)}else go(i,true)}
window.Dock={sync:sync};sync();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){measure();if(!raf&&!first&&!(to!==pos))go(Math.max(0,active()),true)});
addEventListener("pageshow",function(e){if(e.persisted){measure();go(Math.max(0,active()),true)}});
})();
