(function(){
"use strict";
function $(i){return document.getElementById(i)}
function el(t,c,s){var e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e}
function all(s,f,root){[].forEach.call((root||document).querySelectorAll(s),f)}
var mem={get:function(k,d){try{var v=localStorage.getItem("car."+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem("car."+k,JSON.stringify(v))}catch(e){}}};
function nf(n,d){return Number(n).toLocaleString("en-US",{maximumFractionDigits:d||0}).replace(/,/g," ")}
function getJSON(u,ms){return new Promise(function(ok,no){var x=new XMLHttpRequest();x.open("GET",u);x.timeout=ms||12000;x.onload=function(){try{x.status===200?ok(JSON.parse(x.responseText)):no(x.status)}catch(e){no(e)}};x.onerror=x.ontimeout=no;x.send()})}
function glyph(e,n){e.className="g g-"+n}
var page="",calm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;

/* Clock. The device's own time. */
function hm(d){return d.getHours()+":"+("0"+d.getMinutes()).slice(-2)}
function clock(){var d=new Date(),t=hm(d);if($("clock").textContent!==t){$("clock").textContent=t;$("bigclock").textContent=t;$("date").textContent=d.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}}
clock();setInterval(clock,1000);

/* Weather: open-meteo, then met.no. Kept for 20 minutes. */
var CITY=[["Tashkent",41.31,69.28],["Andijan",40.78,72.34],["Bukhara",39.77,64.42],["Chimgan",41.55,70.02],["Fergana",40.38,71.79],["Jizzakh",40.12,67.84],["Namangan",41,71.67],["Navoiy",40.1,65.37],["Nukus",42.46,59.61],["Qarshi",38.86,65.79],["Samarkand",39.65,66.96],["Termez",37.22,67.28],["Urgench",41.55,60.63]];
var ci=Math.max(0,CITY.map(function(c){return c[0]}).indexOf(mem.get("city","Tashkent"))),code=-1;
function sky(c){return c===0?["Clear","sun"]:c===1?["Mostly clear","sun"]:c===2?["Some cloud","part"]:c===3?["Cloudy","cloud"]:c<50?["Fog","fog"]:c<58?["Drizzle","rain"]:c<68?["Rain","rain"]:c<78?["Snow","snow"]:c<83?["Showers","rain"]:c<87?["Snow showers","snow"]:["Thunderstorm","storm"]}
function deg(n){n=Math.round(n);return(n<0?"\u2212":"")+Math.abs(n)+"°"}
// Height of the sun above the horizon, in degrees
function sunAlt(lat,lon,ms){var r=Math.PI/180,n=ms/864e5-10957.5,L=280.46+.9856474*n,g=(357.528+.9856003*n)*r,l=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r,ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),dec=Math.asin(Math.sin(e)*Math.sin(l)),ha=(18.697374558+24.06570982441908*n)*15*r+lon*r-ra;return Math.asin(Math.sin(lat*r)*Math.sin(dec)+Math.cos(lat*r)*Math.cos(dec)*Math.cos(ha))/r}
function isNight(){var c=CITY[ci];return sunAlt(c[1],c[2],Date.now())<-1}
var wallNow="",wallTop=false;
function wall(){var c=CITY[ci],t=Date.now(),a=sunAlt(c[1],c[2],t),up=sunAlt(c[1],c[2],t+6e5)>a,k=code<0?"":sky(code)[1],m=new Date().getMonth(),w;
  w=k==="rain"||k==="storm"?"rain":a<-6?(a<-13?"night":"evening"):k==="snow"?"snow":k==="fog"?"fog":a<1?(up?"dawn":"red"):a<9?(up?"dawn":"dusk"):k==="cloud"?"cloud":m>10||m<2?"day":"clear";
  if(w===wallNow)return;wallNow=w;var im=new Image();im.onload=function(){if(wallNow!==w)return;wallTop=!wallTop;var on=$(wallTop?"wallA":"wallB"),off=$(wallTop?"wallB":"wallA");on.style.backgroundImage="url(media/wall/"+w+".webp)";on.classList.add("on");off.classList.remove("on")};im.src="media/wall/"+w+".webp"}
function meteo(c){return getJSON("https://api.open-meteo.com/v1/forecast?latitude="+c[1]+"&longitude="+c[2]+"&current=temperature_2m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=4").then(function(j){return{t:j.current.temperature_2m,c:j.current.weather_code,d:j.daily.time.map(function(d,i){return[d,j.daily.weather_code[i],j.daily.temperature_2m_max[i],j.daily.temperature_2m_min[i]]})}})}
function sym(s){s=s||"";return/thunder/.test(s)?95:/snow|sleet/.test(s)?73:/rain/.test(s)?63:/fog/.test(s)?45:/^cloudy/.test(s)?3:/partly/.test(s)?2:/fair/.test(s)?1:0}
function metno(c){return getJSON("https://api.met.no/weatherapi/locationforecast/2.0/compact?lat="+c[1]+"&lon="+c[2]).then(function(j){var s=j.properties.timeseries,by={},n=s[0].data;s.forEach(function(q){var l=new Date(new Date(q.time).getTime()+18e6).toISOString(),k=l.slice(0,10),T=q.data.instant.details.air_temperature,b=by[k]=by[k]||[k,0,-99,99];b[2]=Math.max(b[2],T);b[3]=Math.min(b[3],T);if(/T1[2-6]/.test(l)||!b[1])b[1]=Math.max(b[1],sym((q.data.next_1_hours||q.data.next_6_hours||{summary:{}}).summary.symbol_code))});
  return{t:n.instant.details.air_temperature,c:sym((n.next_1_hours||n.next_6_hours).summary.symbol_code),d:Object.keys(by).sort().slice(0,4).map(function(k){return by[k]})}})}
function daysInto(box,d){box.textContent="";d.forEach(function(x,i){var e=el("div"),g=el("i");glyph(g,sky(x[1])[1]);e.appendChild(el("span","",i?new Date(x[0]+"T12:00").toLocaleDateString("en-GB",{weekday:"short"}):"Today"));e.appendChild(g);e.appendChild(el("b","",deg(x[2])));e.appendChild(el("span","",deg(x[3])));box.appendChild(e)})}
function showWeather(w){var c=CITY[ci],s=sky(w.c),n=isNight();code=w.c;$("temp").textContent=deg(w.t);$("wtext").textContent=s[0];$("wcity").textContent=c[0];glyph($("wicon"),n&&s[1]==="sun"?"moon":n&&s[1]==="part"?"partn":s[1]);daysInto($("days"),w.d);daysInto($("days2"),w.d);wall()}
function noWeather(t){code=-1;$("temp").textContent="";$("wtext").textContent=CITY[ci][0];$("wcity").textContent=t;glyph($("wicon"),isNight()?"moon":"sun");var d=[0,1,2,3].map(function(i){return[new Date(Date.now()+i*864e5).toISOString().slice(0,10),2,NaN,NaN]});daysInto($("days"),d);daysInto($("days2"),d);all(".days b,.days span:last-child",function(e){e.textContent="–"});wall()}
function weather(){var c=CITY[ci],k="w."+c[0],old=mem.get(k,null);if(old&&old.w&&old.w.d)showWeather(old.w);else{old=null;noWeather("Loading weather")}
  if(old&&Date.now()-old.at<12e5)return;
  meteo(c).catch(function(){return metno(c)}).then(function(w){mem.set(k,{at:Date.now(),w:w});if(CITY[ci]===c)showWeather(w)}).catch(function(){if(!old&&CITY[ci]===c)noWeather("No connection")})}
CITY.forEach(function(c,i){var o=el("option","",c[0]);o.value=i;$("city").appendChild(o)});$("city").value=ci;
$("city").onchange=function(){ci=+this.value;mem.set("city",CITY[ci][0]);weather()};
$("weather").onclick=function(){$("shade").hidden=false;$("main").inert=$("dock").inert=true;$("box").focus()};
function shut(){if($("shade").hidden)return;$("shade").hidden=true;$("main").inert=$("dock").inert=false;$("weather").focus()}
$("shut").onclick=shut;$("shade").onclick=function(e){if(e.target===this)shut()};
weather();setInterval(weather,6e5);setInterval(wall,3e5);

/* Dollar to soʻm */
var rate=mem.get("rate",null);
function sum(){var v=parseFloat($("usd").value);$("sum").textContent=rate?(v>=0?v*rate.v<1e14?nf(v*rate.v)+" soʻm":"Too big":"Type an amount"):"–"}
function rateText(){if(rate)$("rate").textContent="1 $ = "+nf(rate.v)+" soʻm, "+rate.d;sum()}
$("usd").value=mem.get("usd","100");$("usd").oninput=function(){mem.set("usd",this.value);sum()};rateText();
getJSON("https://open.er-api.com/v6/latest/USD").then(function(j){rate={v:j.rates.UZS,d:new Date(j.time_last_update_unix*1000).toLocaleDateString("en-GB",{day:"numeric",month:"short"})};mem.set("rate",rate);rateText()}).catch(function(){if(!rate)$("rate").textContent="No connection for today's rate"});

/* Apps on Home. Real icons; the two with see-through corners sit smaller on the tile. */
[["YouTube","https://m.youtube.com","youtube"],["Yandex Music","https://music.yandex.ru","ru.yandex.music"],["Spotify","https://open.spotify.com","spotify"],["Telegram","https://web.telegram.org/a/","tg"],["Yandex Maps","https://yandex.uz/maps/","ru.yandex.yandexmaps"],["Google Maps","https://www.google.com/maps","com.google.android.apps.maps"],["Kinopoisk","https://www.kinopoisk.ru","ru.kinopoisk"],["News","https://www.gazeta.uz","gazeta"]].forEach(function(l){var a=el("a"),i=el("i",""),m=el("img");a.href=l[1];m.alt="";m.src="media/home/"+l[2]+".webp";i.appendChild(m);a.appendChild(i);a.appendChild(el("span","",l[0]));$("links").appendChild(a)});

/* Radio. A station is [name, line under it, address, latitude, longitude, country code]. */
var TAS=[41.31,69.28];
var PICK=[["Mars FM","Tashkent, Uzbekistan","https://marsfm.uz/stream.php",TAS[0],TAS[1],"UZ"],["Temp FM","Tashkent, Uzbekistan","https://tempradio-live.uz/streamaac",TAS[0],TAS[1],"UZ"],["Sezam FM","Uzbek hits","https://stream.zeno.fm/70r1uhccrchvv",TAS[0],TAS[1],"UZ"],["Rytmabad","Uzbek music","https://dashboard.rytmabad.radio/listen/radio.mp3",TAS[0],TAS[1],"UZ"],
["Русское Радио Азия","Russian hits","https://rusradioreg.hostingradio.ru/asia.rusradio128.mp3",null,null,"RU"],["Радио Ваня","Party songs","https://icecast-radiovanya.cdnvideo.ru/radiovanya",null,null,"RU"],["DFM Дискач 90-х","90s dance","https://dfm-disc90.hostingradio.ru/disc9096.aacp",null,null,"RU"],["DFM Russian Dance","Dance","https://dfm-dfmrusdance.hostingradio.ru/dfmrusdance96.aacp",null,null,"RU"],["Русский Рок","Rock","https://rr-russkijrok.hostingradio.ru/russkijrok96.aacp",null,null,"RU"],["Дискотека СССР","80s","https://pub0201.101.ru/stream/pro/aac/64/144",null,null,"RU"],
["Lofi Beats","Lofi","https://lofi-beats.stream.laut.fm/lofi-beats"],["Smooth Chill","Chill","https://media-ssl.musicradio.com/ChillMP3"],["Cafe Roma Lounge","Jazz lounge","https://cafe-roma-lounge.stream.laut.fm/cafe-roma-lounge"],["Radio Swiss Jazz","Jazz","https://stream.srg-ssr.ch/srgssr/rsj/aac/192"],["Klassik Radio","Classical","https://live.streams.klassikradio.de/klassikradio-deutschland/stream/mp3"],["Chillhouse Live","House","https://stream.chillhouse-live.com/live"],["Heart 80s","80s hits","https://media-ssl.musicradio.com/Heart80sMP3"],["Joy Türk","Turkish pop","https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_TURK_SC",null,null,"TR"],["NS Rock","Rock, Kazakhstan","https://icecast.ns.kz/radions",null,null,"KZ"]];
var favs=mem.get("favs",[]),cur=mem.get("station",null),au=new Audio(),state="off",wait=0,queue=PICK,world=null,places=[],hits=null,tab="near",spot=null,land="UZ";
if(!Array.isArray(favs))favs=[];favs=favs.filter(function(s){return s&&s[2]});if(!cur||!cur[2])cur=PICK[0];
au.preload="none";
function same(a,b){return a&&b&&a[2]===b[2]}
function isFav(s){return favs.some(function(x){return same(x,s)})}
function playing(){return state==="on"||state==="load"}
function paint(){
  var np=$("np"),go=playing(),say={off:cur[1],load:"Connecting",on:"Live",bad:"Not answering",nature:""}[state];
  $("nname").textContent=cur[0];$("nstate").textContent=state==="on"&&cur[1]?"Live · "+cur[1]:say;
  np.className="np"+(state==="on"?" live":state==="bad"?" bad":"");
  glyph($("toggle").firstChild,go?"pause":"play");$("toggle").setAttribute("aria-label",(go?"Stop ":"Play ")+cur[0]);
  all(".st",function(r){var on=go&&r.dataset.u===cur[2];r.classList.toggle("on",on);r.classList.toggle("load",on&&state==="load");var n=r.querySelector(".n");if(on&&!n.firstChild.tagName){n.textContent="";var q=el("span","eq");q.appendChild(el("i"));q.appendChild(el("i"));q.appendChild(el("i"));n.appendChild(q)}else if(!on&&n.dataset.n!==n.textContent)n.textContent=n.dataset.n});
  seat();
}
// The one now-playing control sits in the page that has a place for it, or floats while something plays.
function seat(){var np=$("np"),home=page==="home"?$("slot-home"):page==="radio"?$("slot-radio"):document.body;if(np.parentNode!==home)home.appendChild(np);np.hidden=state==="nature"||(home===document.body&&state==="off");document.body.classList.toggle("floats",home===document.body&&!np.hidden)}
function tune(s,list){nature.stop();cur=s;if(list)queue=list;mem.set("station",s.slice(0,6));state="load";paint();clearTimeout(wait);wait=setTimeout(function(){if(state==="load")fail()},15000);au.src=s[2];var p=au.play();if(p&&p.catch)p.catch(function(e){if(e.name!=="AbortError"&&same(cur,s)&&state==="load")fail()});
  if("mediaSession"in navigator&&window.MediaMetadata)try{navigator.mediaSession.metadata=new MediaMetadata({title:s[0],artist:s[1]||"Radio"})}catch(e){}}
function hush(){clearTimeout(wait);au.pause();au.removeAttribute("src");au.load()}
function fail(){hush();state="bad";paint();clearTimeout(wait);wait=setTimeout(function(){if(state==="bad"){state="off";paint()}},9000)}
function off(){hush();nature.stop();state="off";paint()}
au.onplaying=function(){if(state==="off"||state==="nature")return;clearTimeout(wait);state="on";paint()};
au.onwaiting=function(){if(state==="on"){state="load";paint();clearTimeout(wait);wait=setTimeout(function(){if(state==="load")fail()},20000)}};
au.onerror=function(){if(au.getAttribute("src")&&playing())fail()};
au.onpause=function(){if(state==="on"&&au.paused&&!au.ended)off()}; // a phone call or another app took the sound
au.onended=function(){if(state==="on")tune(cur)};
$("toggle").onclick=function(){playing()?off():tune(cur)};
$("next").onclick=function(){var l=queue&&queue.length?queue:PICK,i=l.map(function(s){return s[2]}).indexOf(cur[2]);tune(l[(i+1)%l.length])};
function flip(s){favs=isFav(s)?favs.filter(function(x){return!same(x,s)}):favs.concat([s.slice(0,6)]);mem.set("favs",favs);if(tab==="fav"&&!hits)draw();else{all(".st",function(r){if(r.dataset.u===s[2])heart(r.lastChild,s)});paint()}}
if("mediaSession"in navigator)try{navigator.mediaSession.setActionHandler("pause",function(){scene?leave():off()});navigator.mediaSession.setActionHandler("play",function(){if(!scene)tune(cur)});navigator.mediaSession.setActionHandler("nexttrack",function(){scene?$("snext").onclick():$("next").onclick()})}catch(e){}

function heart(b,s){var f=isFav(s);glyph(b.firstChild,f?"heart-on":"heart");b.setAttribute("aria-pressed",f);b.setAttribute("aria-label",(f?"Remove ":"Save ")+s[0])}
function row(s,i,list){var d=el("div","st"),b=el("button"),n=el("span","n",i+1),t=el("span","t"),f=el("button","rnd flat fav");
  d.dataset.u=s[2];n.dataset.n=i+1;t.appendChild(el("b","",s[0]));if(s[1])t.appendChild(el("small","",s[1]));b.type=f.type="button";b.appendChild(n);b.appendChild(t);
  b.onclick=function(){same(cur,s)&&playing()?off():tune(s,list)};f.appendChild(el("i"));heart(f,s);f.onclick=function(){flip(s)};d.appendChild(b);d.appendChild(f);return d}
var names=window.Intl&&Intl.DisplayNames?new Intl.DisplayNames(["en"],{type:"region"}):null,EU="AT BE BG CH CZ DE DK EE ES FI FR GB GR HR HU IE IT LT LU LV NL NO PL PT RO RS SE SI SK".split(" ");
function country(c){if(c==="EU")return"Europe";try{return names?names.of(c):c}catch(e){return c}}
function km(a,b,c,d){var r=Math.PI/180,x=(d-b)*r*Math.cos((a+c)/2*r),y=(c-a)*r;return Math.sqrt(x*x+y*y)*6371}
function near(p){var out=[];places.forEach(function(q){var d=km(p.lat,p.lon,q.lat,q.lon);if(d<350)out.push([d,q])});out.sort(function(a,b){return a[0]-b[0]});return[].concat.apply([],out.map(function(x){return x[1].list})).slice(0,60)}
function inLand(c){var pick=PICK.filter(function(s){return c==="EU"?false:s[5]===c}),rest=(world||[]).filter(function(s){return(c==="EU"?EU.indexOf(s[5])>-1:s[5]===c)&&!pick.some(function(p){return same(p,s)})});return pick.concat(rest).slice(0,80)}
function draw(){
  var box=$("list"),list,hint="";
  all("#tabs button",function(b){b.setAttribute("aria-pressed",!hits&&b.dataset.tab===tab)});
  if(hits){list=hits;hint=list.length?list.length+(list.length===1?" station":" stations")+" found":"Nothing found. Try another word."}
  else if(tab==="fav"){list=favs;if(!list.length)hint="Tap the heart on a station to keep it here."}
  else if(tab==="top")list=PICK.concat((world||[]).filter(function(s){return!PICK.some(function(p){return same(p,s)})}).slice(0,60));
  else if(spot){list=near(spot);hint=spot.name+(spot.name!==spot.land?", "+spot.land:"")}
  else if(land){list=inLand(land);hint=country(land)+(world?"":" · loading more")}
  else{list=[];hint="Turn the globe to a point of light, or pick a country."}
  $("lhint").textContent=hint;$("lhint").hidden=!hint;box.textContent="";box.scrollTop=0;
  list.forEach(function(s,i){box.appendChild(row(s,i,list))});paint();
}
all("#tabs button",function(b){b.onclick=function(){tab=b.dataset.tab;hits=null;$("q").value="";$("qx").hidden=true;draw()}});
function search(){var raw=$("q").value.trim().toLowerCase(),w=raw.split(/\s+/);$("qx").hidden=!raw;if(!raw){hits=null;return draw()}
  var pool=PICK.concat(world||[]),seen={};hits=pool.filter(function(s){if(seen[s[2]])return false;var t=(s[0]+" "+s[1]+" "+(s[5]?country(s[5]):"")).toLowerCase();if(!w.every(function(x){return t.indexOf(x)>-1}))return false;return seen[s[2]]=true}).slice(0,60);draw()}
var typing=0;$("q").oninput=function(){clearTimeout(typing);typing=setTimeout(search,180)};
$("find").onsubmit=function(e){e.preventDefault();search();$("q").blur()};
$("qx").onclick=function(){$("q").value="";search()};
var JUMP=[["Uzbekistan","UZ",41.3,69.3,.9],["Russia","RU",55.75,37.6,1.1],["Kazakhstan","KZ",46,70,1],["Turkey","TR",39.5,33,.9],["Europe","EU",49,10,1.2]];
JUMP.forEach(function(j){var b=el("button","",j[0]);b.type="button";b.dataset.c=j[1];b.onclick=function(){go(j)};$("jump").appendChild(b)});
function jumps(){all("#jump button",function(b){b.setAttribute("aria-pressed",!spot&&b.dataset.c===land)})}
function go(j){spot=null;land=j[1];tab="near";hits=null;$("q").value="";$("qx").hidden=true;jumps();label();draw();if(earth)fly(j[2],j[3],j[4],900)}
function label(){var g=$("globe");if(spot){$("pname").textContent=spot.name;$("psub").textContent=(spot.name!==spot.land?spot.land+" · ":"")+spot.list.length+(spot.list.length===1?" station":" stations")}else if(land){$("pname").textContent=country(land);$("psub").textContent="Turn the globe to listen to other places"}else{$("pname").textContent="No stations here";$("psub").textContent="Turn to a point of light"}g.classList.toggle("hit",!!spot)}

/* The globe: globe.gl, loaded only when Radio is first opened. */
var earth=null,asked=false,booted=false,moved=false,settle=0,flying=0,nap=0;
function loadWorld(){if(asked)return;asked=true;
  getJSON("media/stations.json",30000).then(function(j){var by={};
    world=j.filter(function(s){return!/FLV|UNKNOWN|FLAC/.test(s[7])}).map(function(s){var c=country(s[2])||"",t=(s[6]||"").split(",").slice(0,2).join(",").trim(),uz=s[2]==="UZ",k=PICK.filter(function(p){return p[2]===s[1]})[0];
      return k||[s[0].replace(/^[#\s]+/,""),(s[3]&&s[3]!==c?s[3]+", ":"")+c+(t?" · "+t:""),s[1],uz?TAS[0]:s[4],uz?TAS[1]:s[5],s[2],s[3]]});
    PICK.concat(world).forEach(function(s){if(s[3]==null||s.seen)return;s.seen=1;var k=Math.round(s[3]*2)+","+Math.round(s[4]*2),p=by[k];if(!p){p=by[k]={lat:s[3],lon:s[4],list:[],name:s[5]==="UZ"?"Tashkent":s[6]||country(s[5]),land:country(s[5])};places.push(p)}p.list.push(s)});
    if(hits)search();else draw();if(earth){earth.pointsData(places);stir()}}).catch(function(){asked=false;$("lhint").textContent="Could not load the station list. The stations below still work.";$("lhint").hidden=false});
  if(booted)return;booted=true; // the list may be asked for again, the globe is built once
  var ok=false;try{var c=document.createElement("canvas");ok=!!(window.WebGLRenderingContext&&(c.getContext("webgl2")||c.getContext("webgl")))}catch(e){}
  if(!ok)return flat();
  var s=document.createElement("script");s.src="media/globe/globe.gl.min.js";s.onload=function(){try{build()}catch(e){flat()}};s.onerror=flat;document.head.appendChild(s)}
function flat(){earth=null;$("globe").classList.add("flat");$("v-radio").classList.add("noglobe");var s=$("find").parentNode;s.insertBefore($("jump"),$("tabs"))}
function fly(lat,lng,alt,ms){stir();flying=Date.now()+(ms||0)+200;var p={lat:lat,lng:lng};if(alt)p.altitude=alt;earth.pointOfView(p,calm?0:ms||0)}
function nearest(lat,lng,reach){var best=null,bd=reach;places.forEach(function(p){var d=km(lat,lng,p.lat,p.lon);if(Math.abs(lng-p.lon)>180)d=km(lat,lng>0?lng-360:lng+360,p.lat,p.lon);if(d<bd){bd=d;best=p}});return best}
function choose(p,play){spot=p;if(!p)land="";tab="near";hits=null;$("q").value="";$("qx").hidden=true;jumps();label();draw();if(p&&play&&!(playing()&&p.list.some(function(s){return same(s,cur)})))tune(p.list[0],near(p))}
function build(){
  var box=$("earth"),dpr=Math.min(window.devicePixelRatio||1,1.5),G=window.Globe;
  earth=new G(box,{animateIn:false,waitForGlobeReady:true,rendererConfig:{antialias:dpr<1.5,alpha:true,powerPreference:"high-performance"}});
  earth.width(box.clientWidth).height(box.clientHeight).backgroundColor("rgba(0,0,0,0)").globeImageUrl("media/globe/earth-night.jpg")
   .showAtmosphere(true).atmosphereColor("#6ea8ff").atmosphereAltitude(.13)
   .pointsData(places).pointLat("lat").pointLng("lon").pointAltitude(.003).pointRadius(function(p){return.13+Math.min(.27,Math.sqrt(p.list.length)*.04)}).pointColor(function(){return"#ffffff"}).pointResolution(8).pointsMerge(true).pointsTransitionDuration(0)
   .onGlobeReady(function(){$("globe").classList.add("ready");stir();watch()});
  earth.renderer().setPixelRatio(dpr);
  var c=earth.controls();c.enablePan=false;c.minDistance=145;c.maxDistance=420;c.zoomSpeed=.8;
  earth.pointOfView({lat:41.3,lng:69.3,altitude:$("earth").clientWidth<$("earth").clientHeight?2.15:1.6},0);
  c.addEventListener("start",function(){moved=true;clearInterval(settle);$("globe").classList.add("move")});
  // After the finger lifts the globe glides on. Wait until it is almost still, then pick the place in the middle.
  c.addEventListener("end",function(){$("globe").classList.remove("move");if(!moved)return;var was=earth.pointOfView(),n=0;clearInterval(settle);settle=setInterval(function(){var v=earth.pointOfView(),still=Math.abs(v.lat-was.lat)+Math.abs(v.lng-was.lng)<.25*Math.max(.3,v.altitude);was=v;if(still||++n>12){clearInterval(settle);rest()}},160)});
  // A short tap picks the place under the finger
  ["pointerdown","wheel","touchstart"].forEach(function(t){box.addEventListener(t,stir,{capture:true,passive:true})});
  var down=null;box.addEventListener("pointerdown",function(e){down=[e.clientX,e.clientY,Date.now()]});
  box.addEventListener("pointerup",function(e){if(!down||Date.now()-down[2]>450||Math.abs(e.clientX-down[0])+Math.abs(e.clientY-down[1])>12)return;var r=box.getBoundingClientRect(),g=earth.toGlobeCoords(e.clientX-r.left,e.clientY-r.top);if(!g)return;moved=false;clearInterval(settle);var a=earth.pointOfView().altitude,p=nearest(g.lat,g.lng,250+a*500);if(p){fly(p.lat,p.lon,Math.min(a,1.1),700);choose(p,true)}});
  if(window.ResizeObserver)new ResizeObserver(function(){if(box.clientWidth&&earth){earth.width(box.clientWidth).height(box.clientHeight);stir()}}).observe(box);
  awake();
}
function rest(){if(!earth||!moved)return;moved=false;var v=earth.pointOfView(),p=nearest(v.lat,v.lng,200+v.altitude*450);if(p)fly(p.lat,p.lon,0,450);choose(p,true)}
function zoom(k){if(!earth)return;var v=earth.pointOfView();fly(v.lat,v.lng,Math.max(.45,Math.min(3.2,v.altitude*k)),350)}
$("zin").onclick=function(){zoom(.68)};$("zout").onclick=function(){zoom(1.47)};
// The globe draws only while it is on screen and for a few seconds after the last touch, so the car's computer can rest.
function stir(){if(!earth||page!=="radio"||document.hidden)return;earth.resumeAnimation();clearTimeout(nap);nap=setTimeout(function(){if(earth&&!moved)earth.pauseAnimation();else stir()},7000)}
function awake(){if(!earth)return;if(page==="radio"&&!document.hidden)stir();else{clearTimeout(nap);earth.pauseAnimation()}}
// On a slow computer make the picture lighter instead of letting it stutter
function watch(){var n=0,t0=0;function f(t){if(page!=="radio"||document.hidden)return;if(!t0)t0=t;n++;if(t-t0<3000)return requestAnimationFrame(f);if(n/3<16&&earth){earth.renderer().setPixelRatio(1);earth.showAtmosphere(false)}}requestAnimationFrame(f)}
document.addEventListener("visibilitychange",function(){awake();if(state==="nature")document.hidden?nature.pause():nature.resume()});

/* Relax: real video with its recorded sound. [id, name, video, sound] */
var SC=[["rain","Forest rain","rain","rain"],["fire","Campfire","fire","fire"],["sea","Night sea","sea","sea"],["window","Rain on the window","window","window"],["waterfall","Waterfall","waterfall","waterfall"],["night","Evening crickets","night","night"],["hearth","Fireplace","hearth","fire"],["winter","Winter forest","winter","winter"],["mist","Misty forest","mist","mist"]];
var nature=(function(){var o={id:"",end:0,quiet:false},ac,gain,src,tag,want="";
  function vol(){if(gain&&ac)try{gain.gain.cancelScheduledValues(ac.currentTime);gain.gain.setTargetAtTime(o.quiet?0:1,ac.currentTime,.25)}catch(e){}if(tag)tag.volume=o.quiet?0:1}
  function plain(id){if(want!==id)return;tag=new Audio("media/scene/"+id+".ogg");tag.loop=true;vol();var p=tag.play();if(p&&p.catch)p.catch(function(){})}
  o.stop=function(){want="";o.id="";if(src){try{src.stop()}catch(e){}src.disconnect();src=null}if(tag){tag.pause();tag.removeAttribute("src");tag=null}};
  o.play=function(id){o.stop();o.id=want=id;var A=window.AudioContext||window.webkitAudioContext;if(!A||!window.fetch)return plain(id);
    try{ac=ac||new A();if(ac.state==="suspended")ac.resume();if(!gain){gain=ac.createGain();gain.connect(ac.destination)}gain.gain.value=0;vol()}catch(e){return plain(id)}
    fetch("media/scene/"+id+".ogg").then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).then(function(b){return new Promise(function(ok,no){ac.decodeAudioData(b,ok,no)})}).then(function(buf){if(want!==id)return;src=ac.createBufferSource();src.buffer=buf;src.loop=true;src.connect(gain);src.start()}).catch(function(){plain(id)})};
  o.mute=function(q){o.quiet=q;vol()};
  o.pause=function(){if(ac&&src)ac.suspend();if(tag)tag.pause()};
  o.resume=function(){if(ac)ac.resume();if(tag)tag.play()};
  return o})();
SC.forEach(function(s){var a=el("a","scene"),m=el("img");a.href="#relax/"+s[0];m.alt="";m.loading="lazy";m.src="media/scene/"+s[2]+".webp";m.onerror=function(){a.remove();s.gone=true};a.appendChild(m);a.appendChild(el("span","",s[1]));a.appendChild(el("i","g"));$("scenes").appendChild(a)});
var mins=mem.get("mins2",0),showClock=mem.get("sclock",false),idle=0,scene=null,lock=null,canBack=false;
function left(){var t=$("sleft");if(!nature.end){t.textContent="";return}var m=Math.ceil((nature.end-Date.now())/6e4);t.textContent="Stops in "+m+" min"}
function stageUI(){all("#timer button",function(b){b.setAttribute("aria-pressed",+b.dataset.min===mins)});$("sclock").setAttribute("aria-pressed",showClock);$("bigclock").hidden=!showClock;glyph($("ssound").firstChild,nature.quiet?"mute":"sound");$("ssound").setAttribute("aria-label",nature.quiet?"Sound on":"Sound off");left()}
var eat=0;
function wake(e){var s=$("stage");if(e&&e.type==="pointerdown")eat=s.classList.contains("idle")?Date.now():0;s.classList.remove("idle");clearTimeout(idle);idle=setTimeout(function(){s.classList.add("idle")},4500)}
function openScene(s,end){var v=$("film");scene=s;hush();state="nature";$("stage").hidden=false;$("main").inert=$("dock").inert=true;document.body.style.overflow="hidden";
  $("sname").textContent=s[1];$("still").style.backgroundImage="url(media/scene/"+s[2]+".webp)";
  v.classList.remove("on");v.textContent="";[["mp4","video/mp4"],["webm","video/webm"]].forEach(function(t){var e=document.createElement("source");e.src="media/scene/"+s[2]+"."+t[0];e.type=t[1];v.appendChild(e)});
  v.muted=true;v.load();var p=v.play();if(p&&p.catch)p.catch(function(){});
  nature.play(s[3]);nature.end=end||(mins?Date.now()+mins*6e4:0);stageUI();paint();wake();
  if(navigator.wakeLock&&!lock)navigator.wakeLock.request("screen").then(function(l){lock=l;l.onrelease=function(){lock=null}}).catch(function(){})}
function closeScene(){if(!scene)return;var v=$("film");scene=null;clearTimeout(idle);v.pause();v.textContent="";v.removeAttribute("src");v.load();v.classList.remove("on");nature.stop();if(state==="nature")state="off";$("stage").hidden=true;$("main").inert=$("dock").inert=false;document.body.style.overflow="";if(lock){lock.release();lock=null}paint()}
$("film").addEventListener("playing",function(){this.classList.add("on")});
function leave(){if(canBack){canBack=false;history.back()}else location.replace("#relax")}
$("leave").onclick=leave;
$("snext").onclick=function(){var l=SC.filter(function(s){return!s.gone}),i=l.indexOf(scene);location.replace("#relax/"+l[(i+1)%l.length][0])};
$("ssound").onclick=function(){nature.mute(!nature.quiet);stageUI()};
$("sclock").onclick=function(){showClock=!showClock;mem.set("sclock",showClock);stageUI()};
$("timer").onclick=function(e){var b=e.target.closest("button");if(!b)return;mins=+b.dataset.min;mem.set("mins2",mins);nature.end=mins?Date.now()+mins*6e4:0;stageUI()};
["pointerdown","pointermove","keydown"].forEach(function(t){$("stage").addEventListener(t,wake,true)});
// The first tap on a bare video only brings the buttons back
$("stage").addEventListener("click",function(e){if(eat&&Date.now()-eat<1500){eat=0;e.stopPropagation();e.preventDefault()}},true);
setInterval(function(){if(state!=="nature")return;if(nature.end&&Date.now()>nature.end)leave();else left()},5000);

/* Games: official sites only. [name, what it is, address, cover] */
var GAMES=[["Chess","Against the computer","https://www.chess.com/play/computer","chesscom"],["Subway Surfers","Endless runner","https://poki.com/en/g/subway-surfers","subway"],["Temple Run 2","Endless runner","https://poki.com/en/g/temple-run-2","temple"],["Drive Mad","Get the car to the finish","https://poki.com/en/g/drive-mad","drive"],["Moto X3M","Bike stunts","https://poki.com/en/g/moto-x3m","moto"],["Monkey Mart","Run a small shop","https://poki.com/en/g/monkey-mart","monkey"],["8 Ball Billiards","Pool","https://www.crazygames.com/game/8-ball-billiards-classic","pool",1],["PolyTrack","Fast track racing","https://www.crazygames.com/game/polytrack","poly",1],["Tetris","The official game","https://tetris.com/play-tetris","tetris",1],["2048","Number puzzle","https://play2048.co","2048"],["Sudoku","Number puzzle","https://sudoku.com","sudoku"],["Solitaire","Card game","https://www.solitr.com","solitaire"],["skribbl","Draw and guess with friends","https://skribbl.io","skribbl"]];
var MORE=[["Poki","Hundreds of free games","https://poki.com","poki"],["CrazyGames","Hundreds of free games","https://www.crazygames.com","crazy"],["Yandex Games","Games in Russian","https://yandex.com/games/","yandex"]];
function cover(g){var a=el("a","cover"+(g[4]?" w":"")),m=el("img");a.href=g[2];m.alt="";m.loading="lazy";m.src="media/games/"+g[3]+".webp";a.appendChild(m);a.appendChild(el("b","",g[0]));a.appendChild(el("span","",g[1]));return a}
(function(){var f=$("feature"),m=el("img"),d=el("div");f.href="https://slowroads.io";m.alt="";m.src="media/games/slow.webp";f.appendChild(m);d.appendChild(el("small","","Calm driving"));d.appendChild(el("b","","Slow Roads"));d.appendChild(el("p","","An endless quiet road. No goal and no rush."));d.appendChild(el("span","btn pri","Play"));f.appendChild(d)})();
GAMES.forEach(function(g){$("covers").appendChild(cover(g))});
MORE.forEach(function(g){var c=cover(g);if(g[3]==="yandex"){c.firstChild.style.objectFit="contain";c.firstChild.style.background="#fc3f1d"}$("portals").appendChild(c)});

/* My car */
var jobs=mem.get("jobs",{});if(!jobs||typeof jobs!=="object")jobs={};
function iso(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function ago(v){if(!v)return"No date yet";var n=Math.round((new Date(iso(new Date())+"T12:00")-new Date(v+"T12:00"))/864e5);return n===0?"Done today":n<0?"Planned in "+-n+(n===-1?" day":" days"):n===1?"Done yesterday":"Done "+n+" days ago"}
["Engine oil and filter","Cabin air filter","Washer fluid","Tyres","Brakes","Insurance"].forEach(function(j){var d=el("div"),t=el("div"),i=el("input"),b=el("button","btn","Done today"),p=el("p","sub",ago(jobs[j]));t.appendChild(el("h3","",j));t.appendChild(p);i.type="date";i.value=jobs[j]||"";i.className=i.value?"":"none";i.setAttribute("aria-label",j+" date");i.onchange=function(){jobs[j]=i.value;mem.set("jobs",jobs);i.className=i.value?"":"none";p.textContent=ago(i.value)};b.type="button";b.setAttribute("aria-label",j+" done today");b.onclick=function(){i.value=iso(new Date());i.onchange()};d.appendChild(t);d.appendChild(i);d.appendChild(b);$("jobs").appendChild(d)});
$("notes").value=mem.get("notes","");$("notes").oninput=function(){mem.set("notes",this.value)};
[["red","Oil pressure","Stop and switch off. Driving on can ruin the engine.","l-oil"],["red","Engine too hot","Stop and let it cool. Never open a hot coolant cap.","l-coolant-temperature"],["red","12 V battery","The small battery isn't charging. Drive to a service, don't switch off on the way.","l-car-battery"],["red","Brakes","If the parking brake is off and it stays on, stop and call for help.","l-car-brake-alert"],["red","Airbag","The airbags may not work. Get it checked now.","l-airbag"],["red","Seat belt","Someone isn't wearing a belt.","l-seatbelt"],["amber","Tyre pressure","A tyre is low. Check all four and add air.","l-car-tire-alert"],["amber","Engine check","Drive gently and have the fault read. If it blinks, stop.","l-engine"],["amber","ABS","Normal brakes work, but wheels can lock. Leave more distance.","l-car-brake-abs"],["amber","Skidding","Blinking means the road is slippery and the car is helping. Slow down.","l-car-esp"],["amber","Washer fluid","The bottle is almost empty. Use winter fluid below zero.","l-wiper-wash"],["amber","Service due","Open Car Center to see which service.","l-car-wrench"],["green","Lights","Low beam is on. The one with an A switches by itself.","l-car-light-dimmed"]].forEach(function(l){var d=el("div","light"),i=el("i",l[0]),t=el("div");i.appendChild(el("span","g g-"+l[3]));t.appendChild(el("h3","",l[1]));t.appendChild(el("p","",l[2]));d.appendChild(i);d.appendChild(t);$("lights").appendChild(d)});
function tabs(bar,body){function show(t){all("button",function(b){b.setAttribute("aria-pressed",b.dataset.t===t)},bar);all("[data-p]",function(p){p.hidden=p.dataset.p!==t},body);body.scrollTop=0}
  bar.onclick=function(e){var b=e.target.closest("button");if(b)show(b.dataset.t)};show(bar.querySelector("button").dataset.t)}
tabs($("cartabs"),$("carbody"));tabs($("pctabs"),$("pcbody"));

/* Pages. The address decides what is shown, so Back always works. */
var V=["home","radio","relax","games","car","pc"],TITLE={home:"Car screen",radio:"Radio",relax:"Relax",games:"Games",car:"My car",pc:"PC"};
function route(){var h=location.hash.slice(1)||"home",m=/^relax\/(\w+)$/.exec(h),s=m&&SC.filter(function(x){return x[0]===m[1]&&!x.gone})[0];
  if(m)h="relax";if(V.indexOf(h)<0)h="home";shut();
  if(page!==h){page=h;V.forEach(function(v){$("v-"+v).hidden=v!==h});all("#dock a",function(a){if(a.getAttribute("href")==="#"+h)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});scrollTo(0,0);document.title=TITLE[h];if(h==="radio"){loadWorld();draw()}}
  if(s){if(scene!==s){var end=scene?nature.end:0;if(scene)closeScene();openScene(s,end)}}else closeScene();
  seat();awake()}
addEventListener("hashchange",function(e){if(!/#relax\/\w+$/.test(e.oldURL||""))canBack=true;route()});
addEventListener("keydown",function(e){if(e.key!=="Escape")return;if(!$("shade").hidden)shut();else if(scene)leave()});
jumps();label();route();paint();
})();
