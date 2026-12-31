"use strict";
function $(i){return document.getElementById(i)}
var G={
  best:function(k,v,low){var c=null;try{c=JSON.parse(localStorage.getItem("car.best."+k))}catch(e){}if(v!=null&&(c===null||(low?v<c:v>c))){c=v;try{localStorage.setItem("car.best."+k,JSON.stringify(v))}catch(e){}}return c===null?0:c},
  over:function(t,s,label,fn){G.hide();var d=document.createElement("div"),b=document.createElement("div"),h=document.createElement("h2"),p=document.createElement("p"),x=document.createElement("button");d.id="over";h.textContent=t;p.textContent=s;x.textContent=label;x.className="b go";x.onclick=function(){G.hide();fn()};b.appendChild(h);b.appendChild(p);b.appendChild(x);d.appendChild(b);document.body.appendChild(d);setTimeout(function(){x.focus({preventScroll:true})},60)},
  hide:function(){var o=$("over");if(o)o.remove()},
  // largest square-ish area that fits beside (or above) the side panel
  fit:function(rw,rh){var tall=innerWidth<=innerHeight,w=tall?innerWidth-24:innerWidth-48-260-28,h=tall?innerHeight-24-190:innerHeight-32,k=Math.min(w/rw,h/rh);return{w:Math.floor(rw*k),h:Math.floor(rh*k)}},
  canvas:function(c,w,h,most){var d=Math.min(2,devicePixelRatio||1);if(most)d=Math.min(d,Math.max(.6,most/w));c.width=w*d;c.height=h*d;c.style.width=w+"px";c.style.height=h+"px";var x=c.getContext("2d");x.setTransform(d,0,0,d,0,0);return x},
  swipe:function(t,fn,live){var a=null;t.addEventListener("pointerdown",function(e){a={x:e.clientX,y:e.clientY}});t.addEventListener(live?"pointermove":"pointerup",function(e){if(!a)return;var x=e.clientX-a.x,y=e.clientY-a.y;if(Math.max(Math.abs(x),Math.abs(y))<26)return;a=live?{x:e.clientX,y:e.clientY}:null;fn(Math.abs(x)>Math.abs(y)?(x>0?"right":"left"):(y>0?"down":"up"))});addEventListener("pointerup",function(){a=null});addEventListener("pointercancel",function(){a=null})},
  keys:function(fn){addEventListener("keydown",function(e){var k={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"}[e.key];if(k&&!$("over")){e.preventDefault();fn(k)}})},
  shuffle:function(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a},
  tone:function(f,l,type,v){try{G.ac=G.ac||new(window.AudioContext||window.webkitAudioContext)();var c=G.ac,o=c.createOscillator(),g=c.createGain(),t=c.currentTime;if(c.state==="suspended")c.resume();o.type=type||"triangle";o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v||.2,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+l);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+l+.02)}catch(e){}}
};
addEventListener("contextmenu",function(e){e.preventDefault()});
addEventListener("keydown",function(e){if(e.key==="Escape"&&parent!==window)parent.document.getElementById("leave").click()});
