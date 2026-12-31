(function(){
"use strict";
function $(i){return document.getElementById(i)}
function el(t,h,c){var e=document.createElement(t);if(h!=null)e.innerHTML=h;if(c)e.className=c;return e}
function text(t,s){var e=document.createElement(t);e.textContent=s;return e}
var mem={get:function(k,d){try{var v=localStorage.getItem("car."+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem("car."+k,JSON.stringify(v))}catch(e){}}};
function nf(n,d){return Number(n).toLocaleString("en-US",{maximumFractionDigits:d||0}).replace(/,/g," ")}
var PLAY='<svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>',STOP='<svg viewBox="0 0 24 24"><rect x="6" y="6" width="12" height="12" rx="1"/></svg>';

/* Clock */
function clock(){var d=new Date();$("clock").textContent=d.getHours()+":"+("0"+d.getMinutes()).slice(-2);$("date").textContent=d.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}
clock();setInterval(clock,1000);

/* Weather */
var CITY=[["Tashkent",41.31,69.28],["Andijan",40.78,72.34],["Bukhara",39.77,64.42],["Chimgan",41.55,70.02],["Fergana",40.38,71.79],["Jizzakh",40.12,67.84],["Namangan",41,71.67],["Navoiy",40.1,65.37],["Nukus",42.46,59.61],["Qarshi",38.86,65.79],["Samarkand",39.65,66.96],["Termez",37.22,67.28],["Urgench",41.55,60.63]];
var ci=Math.max(0,CITY.map(function(c){return c[0]}).indexOf(mem.get("city","Tashkent")));
function sky(c){return c===0?["Clear","sun"]:c===1?["Mostly clear","sun"]:c===2?["Some cloud","part"]:c===3?["Cloudy","cloud"]:c<50?["Fog","fog"]:c<58?["Drizzle","rain"]:c<68?["Rain","rain"]:c<78?["Snow","snow"]:c<83?["Showers","rain"]:c<87?["Snow showers","snow"]:["Thunderstorm","storm"]}
var CL='<path d="M7 18h10a4 4 0 0 0 .6-7.950A6 6 0 0 0 6.100 9.100 4.500 4.500 0 0 0 7 18z"/>';
function wicon(k,night){return'<svg viewBox="0 0 24 24">'+(k==="sun"?(night?'<path d="M20 14A8.500 8.500 0 1 1 10 4a7 7 0 0 0 10 10z"/>':'<circle cx="12" cy="12" r="4.500"/><path d="M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M18.700 5.300l-1.400 1.400M6.700 17.300l-1.400 1.400"/>'):k==="fog"?'<path d="M4 9h16M6 13h12M4 17h16"/>':'<g transform="translate(0 '+(k==="cloud"||k==="part"?1:-3)+')">'+CL+'</g>'+(k==="rain"?'<path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>':k==="snow"?'<path d="M8 19h.01M12 19h.01M16 19h.01M10 22h.01M14 22h.01"/>':k==="storm"?'<path d="M12 15l-2 4h4l-2 4"/>':k==="part"?'<path d="M15 4.500a4 4 0 0 1 5 3.500"/>':""))+"</svg>"}
function deg(n){n=Math.round(n);return(n<0?"\u2212":"")+Math.abs(n)+"°"}
function getJSON(u){return new Promise(function(ok,no){var x=new XMLHttpRequest();x.open("GET",u);x.timeout=12000;x.onload=function(){try{x.status===200?ok(JSON.parse(x.responseText)):no(x.status)}catch(e){no(e)}};x.onerror=x.ontimeout=no;x.send()})}
function meteo(c){return getJSON("https://api.open-meteo.com/v1/forecast?latitude="+c[1]+"&longitude="+c[2]+"&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4").then(function(j){return{t:j.current.temperature_2m,c:j.current.weather_code,d:j.daily.time.map(function(d,i){return[d,j.daily.weather_code[i],j.daily.temperature_2m_max[i],j.daily.temperature_2m_min[i]]})}})}
function sym(s){s=s||"";return/thunder/.test(s)?95:/snow|sleet/.test(s)?73:/rain/.test(s)?63:/fog/.test(s)?45:/^cloudy/.test(s)?3:/partly/.test(s)?2:/fair/.test(s)?1:0}
function metno(c){return getJSON("https://api.met.no/weatherapi/locationforecast/2.0/compact?lat="+c[1]+"&lon="+c[2]).then(function(j){var s=j.properties.timeseries,by={},n=s[0].data;s.forEach(function(q){var l=new Date(new Date(q.time).getTime()+18e6).toISOString(),k=l.slice(0,10),T=q.data.instant.details.air_temperature,b=by[k]=by[k]||[k,0,-99,99];b[2]=Math.max(b[2],T);b[3]=Math.min(b[3],T);if(/T1[2-6]/.test(l)||!b[1])b[1]=Math.max(b[1],sym((q.data.next_1_hours||q.data.next_6_hours||{summary:{}}).summary.symbol_code))});
  return{t:n.instant.details.air_temperature,c:sym((n.next_1_hours||n.next_6_hours).summary.symbol_code),d:Object.keys(by).sort().slice(0,4).map(function(k){return by[k]})}})}
function showWeather(w){var c=CITY[ci],s=sky(w.c);Scene.weather(c[1],c[2],w.c);$("temp").textContent=deg(w.t);$("wtext").textContent=s[0]+", "+c[0];$("wicon").innerHTML=wicon(s[1],Scene.isNight());
  $("days").innerHTML="";w.d.forEach(function(d,i){var k=sky(d[1]),e=el("div");e.appendChild(text("span",i?new Date(d[0]+"T12:00").toLocaleDateString("en-GB",{weekday:"short"}):"Today"));e.insertAdjacentHTML("beforeend",wicon(k[1]));e.appendChild(text("b",deg(d[2])));e.appendChild(text("div",deg(d[3])+" at night")).className="sub";$("days").appendChild(e)})}
function weather(){var c=CITY[ci],k="w."+c[0],old=mem.get(k,null);if(old)showWeather(old.w);else{$("temp").textContent="Weather";$("wtext").textContent="Loading "+c[0];$("wicon").innerHTML="";$("days").innerHTML="";Scene.weather(c[1],c[2],0)}
  if(old&&Date.now()-old.at<12e5)return;
  meteo(c).catch(function(){return metno(c)}).then(function(w){mem.set(k,{at:Date.now(),w:w});if(CITY[ci]===c)showWeather(w)}).catch(function(){if(!old&&CITY[ci]===c)$("wtext").textContent="No connection. Tap to choose a city"})}
CITY.forEach(function(c,i){var o=text("option",c[0]);o.value=i;$("city").appendChild(o)});$("city").value=ci;
$("city").onchange=function(){ci=+this.value;mem.set("city",CITY[ci][0]);weather()};
$("weather").onclick=function(){$("shade").hidden=false;$("main").inert=$("rail").inert=true;$("box").focus()};
function shut(){$("shade").hidden=true;$("main").inert=$("rail").inert=false;$("weather").focus()}
$("shut").onclick=shut;$("shade").onclick=function(e){if(e.target===this)shut()};
weather();setInterval(weather,6e5);

/* Money */
var rate=mem.get("rate",null);
function sum(){var v=parseFloat($("usd").value);$("sum").textContent=rate?(v>=0?nf(v*rate.v)+" soʻm":"Type an amount"):"Rate not loaded"}
function rateText(){if(rate){$("rate").textContent="1 $ = "+nf(rate.v)+" soʻm, "+rate.d}sum()}
$("usd").oninput=sum;rateText();
getJSON("https://open.er-api.com/v6/latest/USD").then(function(j){rate={v:j.rates.UZS,d:new Date(j.time_last_update_unix*1000).toLocaleDateString("en-GB",{day:"numeric",month:"short"})};mem.set("rate",rate);rateText()}).catch(function(){if(!rate)$("rate").textContent="No connection for today's rate"});

/* Links and games */
[["YouTube","https://m.youtube.com","youtube"],["Yandex Music","https://music.yandex.ru","ru.yandex.music"],["Spotify","https://open.spotify.com","spotify"],["Telegram","https://web.telegram.org/a/","tg"],["Yandex Maps","https://yandex.uz/maps/","ru.yandex.yandexmaps"],["Google Maps","https://www.google.com/maps","com.google.android.apps.maps"],["Kinopoisk","https://www.kinopoisk.ru","ru.kinopoisk"],["News","https://www.gazeta.uz","gazeta"]].forEach(function(l){var a=el("a",'<img alt="" width="72" height="72" src="icons/'+l[2]+'.png">');a.href=l[1];a.appendChild(text("span",l[0]));$("links").appendChild(a)});
[["race"],["2048"],["chess"],["solitaire"],["blocks"]].forEach(function(m){var g=GAMES.filter(function(x){return x[0]===m[0]})[0],a=el("a","<i>"+ART[g[0]]+"</i>");a.href="#play/"+g[0];a.appendChild(document.createTextNode(g[1]));$("mini").appendChild(a)});
[[GAMES,"glist"],[KIDS,"klist"]].forEach(function(p){p[0].forEach(function(g){var a=el("a","<i>"+ART[g[0]]+"</i>","game");a.href="#play/"+g[0];a.appendChild(text("b",g[1]));a.appendChild(text("span",g[2]));$(p[1]).appendChild(a)})});

/* Radio */
var ST=[["Uzbekistan",[["Mars FM","Tashkent","https://marsfm.uz/stream.php"],["Temp FM","Tashkent","https://tempradio-live.uz/streamaac"],["Sezam FM","Uzbek hits","https://stream.zeno.fm/70r1uhccrchvv"],["Rytmabad","Uzbek music","https://dashboard.rytmabad.radio/listen/radio.mp3"]]],
["Russian",[["Русское Радио Азия","Russian hits","https://rusradioreg.hostingradio.ru/asia.rusradio128.mp3"],["Радио Ваня","Party songs","https://icecast-radiovanya.cdnvideo.ru/radiovanya"],["DFM Дискач 90-х","90s dance","https://dfm-disc90.hostingradio.ru/disc9096.aacp"],["DFM Russian Dance","Dance","https://dfm-dfmrusdance.hostingradio.ru/dfmrusdance96.aacp"],["Русский Рок","Rock","https://rr-russkijrok.hostingradio.ru/russkijrok96.aacp"],["Дискотека СССР","80s","https://pub0201.101.ru/stream/pro/aac/64/144"]]],
["Quiet",[["Lofi Beats","Lofi","https://lofi-beats.stream.laut.fm/lofi-beats"],["0nlineradio Chillout","Chill","https://0n-chillout.radionetz.de/0n-chillout.aac"],["Smooth Chill","Chill","https://media-ssl.musicradio.com/ChillMP3"],["Cafe Roma Lounge","Jazz lounge","https://cafe-roma-lounge.stream.laut.fm/cafe-roma-lounge"],["Radio Swiss Jazz","Jazz","https://stream.srg-ssr.ch/srgssr/rsj/aac/192"],["Klassik Radio","Classical","https://live.streams.klassikradio.de/klassikradio-deutschland/stream/mp3"]]],
["Dance and rock",[["Chillhouse Live","House","https://stream.chillhouse-live.com/live"],["Eurodance 90","90s dance","https://stream-eurodance90.fr/radio/8000/128.mp3"],["Heart 80s","80s hits","https://media-ssl.musicradio.com/Heart80sMP3"],["Intense Radio","Dance","https://secure.live-streams.nl/main"],["Joy Türk","Turkish pop","https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_TURK_SC"],["NS Rock","Rock, Kazakhstan","https://icecast.ns.kz/radions"]]]];
var all=[].concat.apply([],ST.map(function(g){return g[1]})),favs=mem.get("favs",[]),cur=mem.get("station",all[0]),au=new Audio(),state="off",wait=0;
au.preload="none";
function same(a,b){return a&&b&&a[2]===b[2]}
function paint(){
  var live=state!=="off",name=live&&state==="nature"?nature.name:cur[0],say={off:"Ready to play",load:"Connecting",on:"Live, "+cur[1],bad:"This station isn't answering. Try another one.",nature:nature.left()}[state];
  $("tname").textContent=name;$("tstate").textContent=state==="off"?cur[1]:say;$("bname").textContent=name;$("bstate").textContent=say;
  $("bar").hidden=!live;$("quiet").hidden=!live||state==="bad";document.body.classList.toggle("playing",live);$("next").hidden=state==="nature";
  [].forEach.call(document.querySelectorAll("[data-toggle]"),function(b){var stop=live&&state!=="bad";b.innerHTML=stop?STOP:PLAY;b.setAttribute("aria-label",(stop?"Stop ":"Play ")+name)});
  [].forEach.call(document.querySelectorAll(".st"),function(r){var on=(state==="on"||state==="load")&&r.dataset.u===cur[2];r.classList.toggle("on",on);r.querySelector(".dial").innerHTML=on?STOP:PLAY});
  [].forEach.call($("presets").children,function(b){b.setAttribute("aria-pressed",(state==="on"||state==="load")&&b.dataset.u===cur[2])});
  [].forEach.call(document.querySelectorAll(".scene"),function(b){b.setAttribute("aria-pressed",state==="nature"&&nature.id===b.dataset.id)});
}
function tune(s){nature.stop();cur=s;mem.set("station",s);state="load";paint();clearTimeout(wait);wait=setTimeout(function(){if(state==="load")fail()},15000);au.src=s[2];var p=au.play();if(p&&p.catch)p.catch(function(e){if(e.name!=="AbortError"&&same(cur,s)&&state==="load")fail()});
  if("mediaSession"in navigator&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:s[0],artist:s[1]})}
function hush(){clearTimeout(wait);au.pause();au.removeAttribute("src");au.load()}
function fail(){hush();state="bad";paint();clearTimeout(wait);wait=setTimeout(function(){if(state==="bad"){state="off";paint()}},9000)}
function off(){hush();nature.stop();state="off";paint()}
au.onplaying=function(){if(state==="off"||state==="nature")return;clearTimeout(wait);state="on";paint()};
au.onwaiting=function(){if(state==="on"){state="load";paint();clearTimeout(wait);wait=setTimeout(function(){if(state==="load")fail()},20000)}};
au.onerror=function(){if(au.getAttribute("src")&&(state==="load"||state==="on"))fail()};
au.onpause=function(){if(state==="on"&&au.paused&&!au.ended)off()}; // a phone call or another app took the sound
au.onended=function(){if(state==="on")tune(cur)};
function row(s){var d=el("div",null,"st"),b=el("button",'<span class="dial">'+PLAY+"</span>"),t=el("span",null,"t"),f=el("button",'<svg viewBox="0 0 24 24"><path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.300a4.300 4.300 0 0 1 7.500 2.500C19.500 15.400 12 20 12 20z"/></svg>',"fav"),on=favs.some(function(x){return same(x,s)});
  d.dataset.u=s[2];t.appendChild(text("b",s[0]));t.appendChild(text("small",s[1]));b.type=f.type="button";b.appendChild(t);b.onclick=function(){same(cur,s)&&(state==="on"||state==="load")?off():tune(s)};
  f.setAttribute("aria-pressed",on);f.setAttribute("aria-label",(on?"Remove ":"Keep ")+s[0]);f.onclick=function(){var had=favs.some(function(x){return same(x,s)});favs=had?favs.filter(function(x){return!same(x,s)}):favs.concat([s]);mem.set("favs",favs);lists();var again=[].filter.call(document.querySelectorAll(".st"),function(r){return r.dataset.u===s[2]}).pop();if(again)again.querySelector(".fav").focus({preventScroll:true})};d.appendChild(b);d.appendChild(f);return d}
var hits=[];
function fill(box,a){box.innerHTML="";a.forEach(function(s){box.appendChild(row(s))})}
function lists(){$("favs").hidden=!favs.length;fill($("favs").querySelector(".stations"),favs);$("stations").innerHTML="";ST.forEach(function(g){var s=el("section");s.appendChild(text("h2",g[0]));var b=el("div",null,"stations");fill(b,g[1]);s.appendChild(b);$("stations").appendChild(s)});fill($("results"),hits);
  $("presets").innerHTML="";favs.concat(all.filter(function(s){return!favs.some(function(f){return same(f,s)})})).slice(0,3).forEach(function(s){var b=text("button",s[0]);b.type="button";b.className="btn";b.dataset.u=s[2];b.onclick=function(){same(cur,s)&&(state==="on"||state==="load")?off():tune(s)};$("presets").appendChild(b)});paint()}
[].forEach.call(document.querySelectorAll("[data-toggle]"),function(b){b.onclick=function(){state==="off"||state==="bad"?tune(cur):off()}});
$("next").onclick=function(){var l=favs.length>1&&favs.some(function(f){return same(f,cur)})?favs:all,i=l.map(function(s){return s[2]}).indexOf(cur[2]);tune(l[(i+1)%l.length])};
document.querySelector(".find").onsubmit=function(e){e.preventDefault();var q=$("q").value.trim();if(!q){$("found").textContent="Type a station name first.";return}$("found").textContent="Searching";$("q").blur();
  var path="/json/stations/search?hidebroken=true&is_https=true&order=votes&reverse=true&limit=60&name="+encodeURIComponent(q);
  getJSON("https://de1.api.radio-browser.info"+path).catch(function(){return getJSON("https://all.api.radio-browser.info"+path)}).then(function(j){var seen={};hits=j.filter(function(s){var u=s.url_resolved||"";if(s.hls||u.indexOf("https://")||seen[u])return false;return seen[u]=1}).slice(0,18).map(function(s){return[s.name.trim().slice(0,60),s.country||s.tags.split(",")[0]||"Radio",s.url_resolved]});$("found").textContent=hits.length?hits.length+" found":"Nothing found for \u201c"+q+"\u201d. Try a shorter name.";fill($("results"),hits);paint()}).catch(function(){$("found").textContent="No connection. Check the internet and search again."})};

/* Relax: sounds are made here, so they work without internet */
var nature=(function(){
  var ac,out,nodes=[],loop=0,o={id:"",name:"",end:0};
  function noise(brown){var n=ac.sampleRate*4,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0),l=0,i,w;for(i=0;i<n;i++){w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}var s=ac.createBufferSource();s.buffer=b;s.loop=true;return s}
  function chain(src,type,f,q,g){var fl=ac.createBiquadFilter(),ga=ac.createGain();fl.type=type;fl.frequency.value=f;fl.Q.value=q;ga.gain.value=g;src.connect(fl);fl.connect(ga);ga.connect(out);if(src.start)src.start();nodes.push(src);return ga}
  function lfo(p,f,a){var x=ac.createOscillator(),g=ac.createGain();x.frequency.value=f;g.gain.value=a;x.connect(g);g.connect(p);x.start();nodes.push(x)}
  function blip(f,l,g,type){var x=ac.createOscillator(),a=ac.createGain(),t=ac.currentTime;x.type=type||"sine";x.frequency.value=f;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.008);a.gain.exponentialRampToValueAtTime(.0001,t+l);x.connect(a);a.connect(out);x.start(t);x.stop(t+l+.02)}
  var MAKE={rain:function(){chain(noise(),"lowpass",1500,.3,.2);chain(noise(),"highpass",5200,.3,.035);loop=setInterval(function(){if(Math.random()<.6)blip(900+Math.random()*1700,.05,.02)},90)},
    sea:function(){var a=chain(noise(1),"lowpass",700,.2,.55),b=chain(noise(),"bandpass",1700,.4,.05);lfo(a.gain,.09,.35);lfo(b.gain,.09,.045)},
    fire:function(){chain(noise(1),"lowpass",420,.3,.6);loop=setInterval(function(){if(Math.random()<.5){var s=ac.createBufferSource(),n=Math.floor(ac.sampleRate*.02),b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,6);s.buffer=b;var g=ac.createGain();g.gain.value=.12+Math.random()*.4;s.connect(g);g.connect(out);s.start()}},110)},
    night:function(){chain(noise(1),"lowpass",300,.3,.28);var k=0;loop=setInterval(function(){k++;if(k%9<4)blip(4300,.07,.035);if(k%23>18)blip(3700,.06,.018)},105)}};
  o.stop=function(){clearInterval(loop);nodes.forEach(function(n){try{n.stop()}catch(e){}n.disconnect()});nodes=[];if(out){out.disconnect();out=null}o.id=""};
  o.play=function(id,name){o.stop();var A=window.AudioContext||window.webkitAudioContext;ac=ac||new A();ac.resume();out=ac.createGain();out.gain.value=0;out.gain.linearRampToValueAtTime(.9,ac.currentTime+1.5);out.connect(ac.destination);o.id=id;o.name=name;MAKE[id]()};
  o.left=function(){var m=Math.ceil((o.end-Date.now())/6e4);return o.end?"Stops in "+m+" min":"Playing until you stop it"};
  return o})();
var SC=[["rain","Rain",R(0,0,160,100,"#2f4a78")+P("M0 70h160v30H0z","#22375e")+'<g stroke="#a9c6ee" stroke-width="1.500">'+[8,22,37,51,66,80,97,112,126,141,155].map(function(x,i){var y=(i*37)%60;return'<path d="M'+x+" "+y+"l-4 16M"+(x-3)+" "+((y+45)%95)+'l-4 16"/>'}).join("")+"</g>"],
["sea","Sea",R(0,0,160,100,"#ffcf9c")+C(118,40,13,"#fff3d6")+P("M0 46h160v54H0z","#2a9fb0")+P("M0 60q20-8 40 0t40 0 40 0 40 0v40H0z","#1f7f98")+P("M0 78q20-8 40 0t40 0 40 0 40 0v22H0z","#17617f")],
["fire","Fire",R(0,0,160,100,"#4a1f35")+P("M112 90c-22 0-30-16-22-32 3 6 7 7 9 5-4-18 6-32 20-42-2 16 20 24 18 46-1 14-11 23-25 23z","#ff7a45")+P("M113 90c-12 0-17-9-12-19 4 5 7 3 8 0 1-9 5-14 9-18 0 11 11 15 9 26-1 7-6 11-14 11z","#ffd166")+P("M84 92l58-8 1 6-58 8zM86 84l56 10-1 5-56-9z","#8a4a32")],
["night","Night crickets",R(0,0,160,100,"#142a5c")+C(120,28,12,"#f6efd9")+C(125,25,11,"#142a5c")+[[20,20],[44,34],[66,14],[88,38],[146,52],[34,56]].map(function(s){return C(s[0],s[1],1.1,"#fff")}).join("")+P("M0 82q30-16 70-4t90-8v30H0z","#0b1a3a")]];
SC.forEach(function(s){var b=el("button",svg(s[2]),"scene");b.type="button";b.dataset.id=s[0];b.appendChild(text("span",s[1]));b.onclick=function(){if(state==="nature"&&nature.id===s[0])return off();hush();nature.play(s[0],s[1]);setEnd();state="nature";paint()};$("scenes").appendChild(b)});
var mins=mem.get("mins",30);
function setEnd(){nature.end=mins?Date.now()+mins*6e4:0}
function timers(){[].forEach.call($("timer").children,function(b){b.setAttribute("aria-pressed",+b.dataset.min===mins)})}
$("timer").onclick=function(e){var b=e.target.closest("button");if(!b)return;mins=+b.dataset.min;mem.set("mins",mins);timers();setEnd();paint()};timers();
setInterval(function(){if(state!=="nature")return;if(nature.end&&Date.now()>nature.end)off();else $("bstate").textContent=$("tstate").textContent=nature.left()},5000);
lists();

/* Trip */
var trip=null,watch=null,tick=0;
function dir(h){return["North","North-east","East","South-east","South","South-west","West","North-west"][Math.round(h/45)%8]}
function metres(a,b){var r=Math.PI/180,x=(b.longitude-a.longitude)*r*Math.cos((a.latitude+b.latitude)/2*r),y=(b.latitude-a.latitude)*r;return Math.sqrt(x*x+y*y)*6371000}
function tdraw(){var s=trip?Math.floor((Date.now()-trip.t0)/1000):0;$("time").textContent=s<3600?Math.floor(s/60)+":"+("0"+s%60).slice(-2):Math.floor(s/3600)+" h "+Math.floor(s%3600/60)+" min";$("dist").textContent=(trip?trip.m/1000:0).toFixed(1)+" km";$("top").textContent=Math.round(trip?trip.max:0)+" km/h";$("avg").textContent=Math.round(trip&&s>5?trip.m/s*3.6:0)+" km/h";if(trip&&trip.at&&Date.now()-trip.at>8000)$("speed").textContent="0"}
function say(m){$("gmsg").hidden=!m;$("gmsg").textContent=m||""}
function gpsOff(){if(watch!==null)navigator.geolocation.clearWatch(watch);watch=null;clearInterval(tick);$("gps").textContent="Start trip";$("speed").textContent="0"}
$("gps").onclick=function(){if(watch!==null){gpsOff();say("");tdraw();return}if(!navigator.geolocation){say("This browser has no GPS access. The car's own speed is always on the main display.");return}
  trip={t0:Date.now(),m:0,max:0,last:null,at:0};$("gps").textContent="Stop trip";say("Looking for GPS. Allow location if the browser asks.");clearInterval(tick);tick=setInterval(tdraw,1000);tdraw();
  watch=navigator.geolocation.watchPosition(function(p){var c=p.coords,v,d,dt;if(!trip)return;say("");if(trip.last){d=metres(trip.last.c,c);dt=(p.timestamp-trip.last.t)/1000}v=c.speed!=null&&!isNaN(c.speed)?c.speed*3.6:dt>0?d/dt*3.6:0;if(c.accuracy>60)v=trip.v||0;if(v>250)return;if(v<2)v=0;trip.v=v;trip.at=Date.now();if(!trip.last||d>Math.max(8,c.accuracy*.4)){if(trip.last&&c.accuracy<60)trip.m+=d;trip.last={c:c,t:p.timestamp}}trip.max=Math.max(trip.max,v);$("speed").textContent=Math.round(v);if(c.heading!=null&&!isNaN(c.heading)&&v>3)$("head").textContent=dir(c.heading);if(c.altitude!=null)$("alt").textContent=Math.round(c.altitude)+" m";tdraw()},
  function(e){if(e.code===1){gpsOff();trip=null;tdraw();say("Location is blocked. Allow location for this site in the browser settings, then start again.")}else say("No GPS signal yet. It works best outside.")},{enableHighAccuracy:true,maximumAge:1000,timeout:20000})};
$("zero").onclick=function(){if(watch!==null){trip={t0:Date.now(),m:0,max:0,last:trip.last,at:trip.at}}else trip=null;$("head").textContent=$("alt").textContent="–";tdraw()};
var pin='<svg viewBox="0 0 24 24">',NEAR=[["Petrol","АЗС",'<path d="M5 20V5h9v15M3 20h13M8 9h3M14 11h3v5a1.500 1.500 0 0 0 3 0V9l-3-3"/>'],["EV charging","зарядка электромобилей",'<path d="M13 3L6 13h5l-1 8 8-11h-6z"/>'],["Car wash","автомойка",'<path d="M4 17v-3l2-1 2-4h8l2 4 2 1v3zM8 3v2M12 3v2M16 3v2"/>'],["Tyre repair","шиномонтаж",'<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="3"/><path d="M12 3.500V9M12 15v5.500M3.500 12H9M15 12h5.500"/>'],["Parking","парковка",'<path d="M8 20V4h5a4.500 4.500 0 0 1 0 9H8"/>'],["Food","кафе",'<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 1-4 5-4 9h4"/>'],["Pharmacy","аптека",'<path d="M9 4h6v5h5v6h-5v5H9v-5H4V9h5z"/>'],["Li Auto service","сервис Li Auto",'<path d="M14 6a4.500 4.500 0 0 1 6-1l-3 3 1 2 3-1a4.500 4.500 0 0 1-6 5l-6 6-3-3 6-6a4.500 4.500 0 0 1 2-5z"/>']];
NEAR.forEach(function(n){var a=el("a",pin+n[2]+"</svg>");a.href="https://yandex.uz/maps/?text="+encodeURIComponent(n[1]);a.appendChild(text("span",n[0]));$("near").appendChild(a)});
var fuel=mem.get("fuel",{fkm:"100",fl:"7",fp:""});
function cost(){var a=+fuel.fkm,b=+fuel.fl,c=+fuel.fp;var L=a*b/100,ok=a>0&&b>0;$("fsum").textContent=!ok?"–":c>0?nf(L*c)+" soʻm":nf(L,1)+" litres";$("fhint").textContent=!ok?"Type distance and litres":c>0?nf(L,1)+" litres of petrol":"Add a price to see the cost"}
["fkm","fl","fp"].forEach(function(i){$(i).value=fuel[i];$(i).oninput=function(){fuel[i]=this.value;mem.set("fuel",fuel);cost()}});cost();

/* My car */
var jobs=mem.get("jobs",{});
function iso(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function ago(v){if(!v)return"No date yet";var n=Math.round((new Date(iso(new Date())+"T12:00")-new Date(v+"T12:00"))/864e5);return n===0?"Done today":n<0?"Planned in "+-n+(n===-1?" day":" days"):n===1?"Done yesterday":"Done "+n+" days ago"}
function jobList(){$("jobs").innerHTML="";["Engine oil and filter","Cabin air filter","Washer fluid","Tyres","Brakes","Insurance"].forEach(function(j){var d=el("div"),t=el("div"),i=el("input"),b=text("button","Done today");t.appendChild(text("h3",j));t.appendChild(text("p",ago(jobs[j]))).className="sub";i.type="date";i.value=jobs[j]||"";i.setAttribute("aria-label",j+" date");i.onchange=function(){jobs[j]=i.value;mem.set("jobs",jobs);t.lastChild.textContent=ago(i.value)};b.className="btn";b.type="button";b.setAttribute("aria-label",j+" done today");b.onclick=function(){i.value=iso(new Date());i.onchange()};d.appendChild(t);d.appendChild(i);d.appendChild(b);$("jobs").appendChild(d)})}
jobList();$("notes").value=mem.get("notes","");$("notes").oninput=function(){mem.set("notes",this.value)};
[["red","Oil pressure","Stop and switch off. Driving on can ruin the engine.",'<path d="M2 11l4 1 2-2h7l4 3 3-1-4 6H8v-5l-2 1zM11 10V8M9 8h4M22 17v.5"/>'],["red","Engine too hot","Stop and let it cool. Never open a hot coolant cap.",'<path d="M12 14V4M12 6h3M12 9h3M4 20q2-2 4 0t4 0 4 0 4 0"/><circle cx="12" cy="15" r="2"/>'],["red","12 V battery","The small battery isn't charging. Drive to a service, don't switch off on the way.",'<path d="M3 8h18v11H3zM6 8V5h3v3M15 8V5h3v3M6 13h4M14 13h4M16 11v4"/>'],["red","Brakes","If the parking brake is off and it stays on, stop and call for help.",'<circle cx="12" cy="12" r="6.500"/><path d="M12 8.500v4M12 15.500v.01M3 7a11 11 0 0 0 0 10M21 7a11 11 0 0 1 0 10"/>'],["red","Airbag","The airbags may not work. Get it checked now.",'<circle cx="8" cy="5" r="2"/><path d="M8 9l1 6h6l2 5M5 11l1 7h6"/><circle cx="15.500" cy="10.500" r="3"/>'],["red","Seat belt","Someone isn't wearing a belt.",'<circle cx="12" cy="5" r="2.500"/><path d="M7 20v-7a5 5 0 0 1 10 0v7M8 11l8 8"/>'],["amber","Tyre pressure","A tyre is low. Check all four and add air.",'<path d="M7 19H17M7 19C3 14 4 9 6 5M17 19c4-5 3-10 1-14M12 8v5M12 16v.01"/>'],["amber","Engine check","Drive gently and have the fault read. If it blinks, stop.",'<path d="M4 9v8M4 13h3M7 9h3l2-2h4v3h2l1 2h2v6h-2v-2h-1l-2 3H9l-2-3zM10 4.500h6M13 4.500V7"/>'],["amber","ABS","Normal brakes work, but wheels can lock. Leave more distance.",'<circle cx="12" cy="12" r="7"/><path d="M2.500 7a12 12 0 0 0 0 10M21.500 7a12 12 0 0 1 0 10M9.500 14.500L12 9l2.500 5.500M10.400 13h3.200"/>'],["amber","Skidding","Blinking means the road is slippery and the car is helping. Slow down.",'<path d="M6 12v-3l2-1 1.500-3h5L16 8l2 1v3zM8 15c-3 2 2 3-1 6M16 15c-3 2 2 3-1 6"/>'],["amber","Washer fluid","The bottle is almost empty. Use winter fluid below zero.",'<path d="M3 14c4-5 14-5 18 0l-3 5H6zM12 14V7M12 7c-1-3-4-3-5-1M12 7c1-3 4-3 5-1"/>'],["amber","Service due","Open Car Center to see which service.",'<path d="M14 6a4.500 4.500 0 0 1 6-1l-3 3 1 2 3-1a4.500 4.500 0 0 1-6 5l-8 8-3-3 8-8a4.500 4.500 0 0 1 2-5z"/>'],["green","Lights","Low beam is on. The one with an A switches by itself.",'<path d="M13 5h1a7 7 0 0 1 0 14h-1q-3-7 0-14zM9 7L3 9M8.500 11l-6 2M9 16l-6 2"/>']].forEach(function(l){var d=el("div",'<svg class="'+l[0]+'" viewBox="0 0 24 24">'+l[3]+"</svg>","light"),t=el("div");t.appendChild(text("h3",l[1]));t.appendChild(text("p",l[2]));d.appendChild(t);$("lights").appendChild(d)});

/* Pages. The address (#radio, #play/chess) decides what is shown, so Back always works. */
var V=["home","radio","games","drive","relax","car","pc"],shown="",frame=null,back="games",deep=false;
function route(){var h=location.hash.slice(1)||"home",m=/^play\/(\w+)$/.exec(h),g=m&&GAMES.concat(KIDS).filter(function(x){return x[0]===m[1]})[0];
  if(frame){frame.remove();frame=null}
  $("stage").hidden=!g;document.body.style.overflow=g?"hidden":"";$("main").inert=$("rail").inert=!!g;
  if(g){Scene.show(false);$("gname").textContent=g[1];frame=document.createElement("iframe");frame.title=g[1];frame.src="games/"+g[0]+".html";$("stage").appendChild(frame);frame.onload=function(){try{this.contentWindow.focus()}catch(e){}};return}
  document.body.classList.toggle("at-home",h==="home"||V.indexOf(h)<0);
  if(V.indexOf(h)<0)h="home";back=h;$("shade").hidden=true;
  V.forEach(function(v){$("v-"+v).hidden=v!==h});[].forEach.call($("rail").children,function(a){if(a.getAttribute("href")==="#"+h)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});var now=$("rail").querySelector("[aria-current]");$("rail").scrollLeft=now?now.offsetLeft-innerWidth/2+41:0;
  if(shown!==h)scrollTo(0,0);shown=h;Scene.show(h==="home");document.title=h==="home"?"Car screen":$("v-"+h).querySelector("h1").textContent}
$("leave").onclick=function(){if(deep)history.back();else location.replace("#games")};
addEventListener("hashchange",function(){deep=true;route()});
addEventListener("keydown",function(e){if(e.key==="Escape"&&!$("shade").hidden)shut()});
route();
})();
