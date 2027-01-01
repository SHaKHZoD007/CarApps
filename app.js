(function(){
"use strict";
function $(i){return document.getElementById(i)}
function el(t,c,s){var e=document.createElement(t);if(c)e.className=c;if(s!=null)e.textContent=s;return e}
function all(s,f,root){[].forEach.call((root||document).querySelectorAll(s),f)}
var mem={get:function(k,d){try{var v=localStorage.getItem("car."+k);return v===null?d:JSON.parse(v)}catch(e){return d}},set:function(k,v){try{localStorage.setItem("car."+k,JSON.stringify(v))}catch(e){}}};
function nf(n,d){return Number(n).toLocaleString("en-US",{maximumFractionDigits:d||0}).replace(/,/g," ")}
function getJSON(u,ms){return new Promise(function(ok,no){var x=new XMLHttpRequest();x.open("GET",u);x.timeout=ms||12000;x.onload=function(){try{x.status===200?ok(JSON.parse(x.responseText)):no(x.status)}catch(e){no(e)}};x.onerror=x.ontimeout=no;x.send()})}
// A full-screen view hides the page behind it, so nothing there can be reached (this browser has no "inert")
function cover(on){["main","dock","lens"].forEach(function(i){if($(i))$(i).style.visibility=on?"hidden":""})}
function glyph(e,n){e.className="g g-"+n}
var page="",calm=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;

/* Clock. The device's own time. */
function hm(d){return d.getHours()+":"+("0"+d.getMinutes()).slice(-2)}
function clock(){var d=new Date(),t=hm(d);if($("clock").textContent!==t){$("clock").textContent=t;$("bigclock").textContent=$("nclock").textContent=t;$("date").textContent=$("ndate").textContent=d.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"})}}
clock();setInterval(clock,1000);

/* Weather: open-meteo (14 days), then met.no (about 9 days). Kept for 20 minutes. Place = [name, lat, lon, region] */
var CITY=[["Tashkent",41.31,69.28],["Samarkand",39.65,66.96],["Bukhara",39.77,64.42],["Andijan",40.78,72.34],["Fergana",40.38,71.79],["Namangan",41,71.67],["Chimgan",41.55,70.02],["Jizzakh",40.12,67.84],["Navoiy",40.1,65.37],["Qarshi",38.86,65.79],["Termez",37.22,67.28],["Urgench",41.55,60.63],["Nukus",42.46,59.61]];
var place=mem.get("place",null),code=-1,wx=null;if(!place||!isFinite(place[1]))place=CITY[0];
function sky(c){return c===0?["Clear","sun"]:c===1?["Mostly clear","sun"]:c===2?["Some cloud","part"]:c===3?["Cloudy","cloud"]:c<50?["Fog","fog"]:c<58?["Drizzle","rain"]:c<68?["Rain","rain"]:c<78?["Snow","snow"]:c<83?["Showers","rain"]:c<87?["Snow showers","snow"]:["Thunderstorm","storm"]}
function deg(n){if(n==null||!isFinite(n))return"–";n=Math.round(n);return(n<0?"\u2212":"")+Math.abs(n)+"°"}
// Height of the sun above the horizon, in degrees
function sunAlt(lat,lon,ms){var r=Math.PI/180,n=ms/864e5-10957.5,L=280.46+.9856474*n,g=(357.528+.9856003*n)*r,l=(L+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r,ra=Math.atan2(Math.cos(e)*Math.sin(l),Math.cos(l)),dec=Math.asin(Math.sin(e)*Math.sin(l)),ha=(18.697374558+24.06570982441908*n)*15*r+lon*r-ra;return Math.asin(Math.sin(lat*r)*Math.sin(dec)+Math.cos(lat*r)*Math.cos(dec)*Math.cos(ha))/r}
function dark(ms){return sunAlt(place[1],place[2],ms)<-1}
function icon(c,ms){var k=sky(c)[1],n=ms!=null&&dark(ms);return n&&k==="sun"?"moon":n&&k==="part"?"partn":k}
var wallNow="",cardNow="",wallTop=false,look=mem.get("look","green")==="night"?"night":"green";
function wall(){var t=Date.now(),a=sunAlt(place[1],place[2],t),up=sunAlt(place[1],place[2],t+6e5)>a,k=code<0?"":sky(code)[1],m=new Date().getMonth(),w;
  w=k==="rain"||k==="storm"?"rain":a<-6?(a<-13?"night":"evening"):k==="snow"?"snow":k==="fog"?"fog":a<1?(up?"dawn":"red"):a<9?(up?"dawn":"dusk"):k==="cloud"?"cloud":m>10||m<2?"day":"clear";
  if(look==="green")w="green";if(w!==cardNow){cardNow=w;$("wnow").style.backgroundImage="url(media/wall/"+w+".webp)"}  // with the night background, the Weather card shows the real sky
  w=look;if(w===wallNow)return;wallNow=w;mem.set("wall",w);var im=new Image();im.onload=function(){if(wallNow!==w)return;wallTop=!wallTop;var on=$(wallTop?"wallA":"wallB"),off=$(wallTop?"wallB":"wallA");on.style.backgroundImage="url(media/wall/"+w+".webp)";on.classList.add("on");off.classList.remove("on")};im.src="media/wall/"+w+".webp"}
// The background is the person's choice: green hills or the night sky
function dress(){var n=look==="night";glyph($("look").firstChild,n?"leaf":"moon");$("look").setAttribute("aria-label",n?"Green background":"Night background");$("full").setAttribute("aria-label",(n?"Night sky":"Green hills")+", full screen");$("night").classList.toggle("green",!n);wall()}
$("look").onclick=function(){look=look==="night"?"green":"night";mem.set("look",look);dress()};
// Both sources become {t, c, feel, hum, wind, dir, off, d:[[date, code, max, min, rain %, sunrise, sunset, uv]], h:[[ms, t, code, rain %]]}
function meteo(c){return getJSON("https://api.open-meteo.com/v1/forecast?latitude="+c[1]+"&longitude="+c[2]+"&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,weather_code,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max&timezone=auto&forecast_days=14&wind_speed_unit=ms&timeformat=unixtime").then(function(j){
  var n=j.current,D=j.daily,H=j.hourly,off=j.utc_offset_seconds*1000,now=Date.now()-36e5;
  return{t:n.temperature_2m,c:n.weather_code,feel:n.apparent_temperature,hum:n.relative_humidity_2m,wind:n.wind_speed_10m,dir:n.wind_direction_10m,off:off,
    d:D.time.map(function(t,i){return[new Date(t*1000+off).toISOString().slice(0,10),D.weather_code[i],D.temperature_2m_max[i],D.temperature_2m_min[i],D.precipitation_probability_max[i],D.sunrise[i]*1000,D.sunset[i]*1000,D.uv_index_max[i]]}),
    h:H.time.map(function(t,i){return[t*1000,H.temperature_2m[i],H.weather_code[i],H.precipitation_probability[i]]}).filter(function(h){return h[0]>now}).slice(0,25)}})}
function sym(s){s=s||"";return/thunder/.test(s)?95:/snow|sleet/.test(s)?73:/rain/.test(s)?63:/fog/.test(s)?45:/^cloudy/.test(s)?3:/partly/.test(s)?2:/fair/.test(s)?1:0}
// How far a city's clock is from UTC, in ms. Without a zone: this device's own clock
function tzOff(tz,t){if(tz)try{var o={};new Intl.DateTimeFormat("en-US",{timeZone:tz,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"}).formatToParts(new Date(t)).forEach(function(p){o[p.type]=+p.value});return Math.round((Date.UTC(o.year,o.month-1,o.day,o.hour,o.minute)-t)/9e5)*9e5}catch(e){}return-new Date(t).getTimezoneOffset()*6e4}
function metno(c){return getJSON("https://api.met.no/weatherapi/locationforecast/2.0/complete?lat="+c[1].toFixed(3)+"&lon="+c[2].toFixed(3)).then(function(j){var s=j.properties.timeseries,by={},n=s[0].data,x=n.instant.details,off=tzOff(c[4],Date.now());
  function k(q){return sym((q.data.next_1_hours||q.data.next_6_hours||{summary:{}}).summary.symbol_code)}
  s.forEach(function(q){var l=new Date(new Date(q.time).getTime()+off).toISOString(),d=l.slice(0,10),i=q.data.instant.details,six=(q.data.next_6_hours||{}).details||{},b=by[d]=by[d]||[d,0,-99,99,null,null,null,null];b[2]=Math.max(b[2],i.air_temperature);b[3]=Math.min(b[3],i.air_temperature);if(six.air_temperature_max!=null&&+l.slice(11,13)<18){b[2]=Math.max(b[2],six.air_temperature_max);b[3]=Math.min(b[3],six.air_temperature_min)}if(i.ultraviolet_index_clear_sky!=null)b[7]=Math.max(b[7]||0,i.ultraviolet_index_clear_sky);if(/T1[0-7]/.test(l)||!b[1])b[1]=Math.max(b[1],k(q))});
  return{t:x.air_temperature,c:k(s[0]),feel:x.apparent_air_temperature,hum:x.relative_humidity,wind:x.wind_speed,dir:x.wind_from_direction,off:off,d:Object.keys(by).sort().slice(0,10).map(function(q){return by[q]}),h:s.slice(0,25).filter(function(q){return q.data.next_1_hours}).map(function(q){return[new Date(q.time).getTime(),q.data.instant.details.air_temperature,k(q),null]})}})}
function air(c){return getJSON("https://air-quality-api.open-meteo.com/v1/air-quality?latitude="+c[1]+"&longitude="+c[2]+"&current=us_aqi").then(function(j){return j.current.us_aqi}).catch(function(){return null})}
function weekday(d,i,long){return i?new Date(d+"T12:00").toLocaleDateString("en-GB",{weekday:long?"long":"short"}):"Today"}
function at(ms,off){var d=new Date(ms+off);return d.getUTCHours()+":"+("0"+d.getUTCMinutes()).slice(-2)}
function gl(n,c){var g=el("i",c);g.className="g g-"+n+(c?" "+c:"");return g}
function where(){return place[0]}
function showWeather(w){var s=sky(w.c),ic=icon(w.c,Date.now()),d0=w.d[0];wx=w;code=w.c;
  $("temp").textContent=$("wt").textContent=deg(w.t);$("wtext").textContent=$("ws").textContent=s[0];$("wcity").textContent=$("fcity").textContent=$("wc").textContent=where();$("wr").textContent=place[3]||"";glyph($("wicon"),ic);$("wi").className="g g-"+ic;
  $("whl").textContent="High "+deg(d0[2])+", low "+deg(d0[3])+(w.feel!=null?". Feels like "+deg(w.feel):"");
  var box=$("days");box.textContent="";w.d.slice(0,5).forEach(function(x,i){var e=el("span","day");e.appendChild(el("small","",weekday(x[0],i)));e.appendChild(gl(sky(x[1])[1]));e.appendChild(el("b","",deg(x[2])));e.appendChild(el("small","",deg(x[3])));box.appendChild(e)});
  facts(w);
  box=$("hours");box.textContent="";w.h.forEach(function(h,i){var e=el("div","hour");e.appendChild(el("small","",i?at(h[0],w.off):"Now"));e.appendChild(gl(icon(h[2],h[0])));e.appendChild(el("b","",deg(i?h[1]:w.t)));e.appendChild(el("em","",h[3]>=10?h[3]+"%":""));box.appendChild(e)});
  var lo=Math.min.apply(0,w.d.map(function(x){return x[3]})),hi=Math.max.apply(0,w.d.map(function(x){return x[2]})),q=Math.max(1,hi-lo);
  box=$("fort");box.textContent="";$("fh").textContent=$("fdn").textContent=w.d.length+" days";w.d.forEach(function(x,i){var e=el("div","frow"),a=el("span","fd"),t=el("span","track"),b=el("i");a.appendChild(el("b","",weekday(x[0],i,1)));a.appendChild(el("small","",new Date(x[0]+"T12:00").toLocaleDateString("en-GB",{day:"numeric",month:"short"})));e.appendChild(a);e.appendChild(gl(sky(x[1])[1]));e.appendChild(el("em","",x[4]>=10?x[4]+"%":""));e.appendChild(el("span","lo",deg(x[3])));b.style.left=(x[3]-lo)/q*100+"%";b.style.right=(hi-x[2])/q*100+"%";t.appendChild(b);e.appendChild(t);e.appendChild(el("span","hi",deg(x[2])));e.title=sky(x[1])[0];box.appendChild(e)});
  wall()}
function facts(w){var d=w.d[0],box=$("facts"),W=["north","north-east","east","south-east","south","south-west","west","north-west"],a=w.aqi;box.textContent="";
  [["wind","Wind",w.wind!=null&&w.wind.toFixed(w.wind<10?1:0)+" m/s",w.dir!=null?"From the "+W[Math.round(w.dir/45)%8]:""],["umb","Chance of rain",d[4]!=null&&d[4]+"%","Today"],["hum","Humidity",w.hum!=null&&Math.round(w.hum)+"%",w.hum==null?"":w.hum<30?"Dry air":w.hum<65?"Comfortable":"Humid"],["air","Air quality",a!=null&&""+Math.round(a),a==null?"":a<51?"Good":a<101?"Moderate":a<151?"Bad for sensitive people":a<201?"Unhealthy":a<301?"Very unhealthy":"Dangerous"],["rise","Sunrise",d[5]!=null&&at(d[5],w.off),d[6]!=null?"Sunset "+at(d[6],w.off):""],["uv","UV index",d[7]!=null&&""+Math.round(d[7]),d[7]==null?"":d[7]<3?"Low":d[7]<6?"Medium, use sun cream":d[7]<8?"High":"Very high"]].forEach(function(f){if(!f[2])return;var e=el("div","fact"),t=el("span");t.appendChild(gl(f[0]));t.appendChild(document.createTextNode(f[1]));e.appendChild(t);e.appendChild(el("b","",f[2]));e.appendChild(el("small","",f[3]));box.appendChild(e)})}
function noWeather(t){wx=null;code=-1;$("temp").textContent="";$("wt").textContent="–";$("wtext").textContent=$("wc").textContent=$("fcity").textContent=where();$("wr").textContent=place[3]||"";$("wcity").textContent=$("ws").textContent=t;$("whl").textContent="";glyph($("wicon"),dark(Date.now())?"moon":"sun");$("wi").className=$("wicon").className;["days","hours","fort","facts"].forEach(function(i){$(i).textContent=""});$("days").appendChild(el("small","",t));wall()}
// Saved weather: hours and days that are over are dropped, and the temperature of this hour is used
function fresh(o){var w=o.w,now=Date.now(),day=new Date(now+w.off).toISOString().slice(0,10);if(now-o.at<36e5)return w;
  var h=w.h.filter(function(x){return x[0]>now-36e5}),d=w.d.filter(function(x){return x[0]>=day});if(!h.length||!d.length)return null;
  var n={};for(var k in w)n[k]=w[k];n.h=h;n.d=d;n.t=h[0][1];n.c=h[0][2];n.feel=n.hum=n.wind=n.aqi=null;return n}
var trying=0,busy=0;
function weather(){var c=place,k="w14",old=mem.get(k,null),w=null;if(old&&old.p===c[1]+","+c[2]&&old.w&&old.w.d&&old.w.h&&Date.now()-old.at<864e5)w=fresh(old);if(w)showWeather(w);else{old=null;noWeather("Loading weather")}
  if(old&&Date.now()-old.at<12e5)return;var my=++trying;busy=my;
  meteo(c).catch(function(){return metno(c)}).then(function(w){if(!w.d.length)throw 0;return air(c).then(function(a){w.aqi=a;mem.set(k,{at:Date.now(),p:c[1]+","+c[2],w:w});if(place===c)showWeather(w)})}).catch(function(){if(place!==c||my!==trying)return;if(!old)return noWeather("No connection");var m=Math.round((Date.now()-old.at)/6e4);$("whl").textContent="No connection. Weather from "+(m<60?m+" min":Math.round(m/60)+" h")+" ago"}).then(function(){if(busy===my)busy=0})}
addEventListener("online",weather);
function settle_(p){place=p;auto=false;mem.set("auto",false);mem.set("place",p);pick(false);weather();moved()}
/* Where the car is. Asked for when the page opens and every 5 minutes, until a city is picked by hand.
   The name comes from this list, so the position goes only to the weather services. */
var TOWN=CITY.concat([["Kokand",40.53,70.94],["Margilan",40.47,71.72],["Chirchiq",41.47,69.58],["Angren",41.02,70.14],["Olmaliq",40.85,69.6],["Guliston",40.49,68.78],["Shahrisabz",39.06,66.83],["Kattaqurgan",39.9,66.26],["Urgut",39.4,67.24],["Khiva",41.38,60.36],["Denov",38.27,67.9],["Zarafshan",41.57,64.2]]);
var auto=mem.get("auto",true),here=mem.get("here",null);if(!Array.isArray(here)||!isFinite(here[0]))here=null;
function km(a,b,c,d){var r=Math.PI/180,x=Math.sin((c-a)*r/2),y=Math.sin((d-b)*r/2);return 12742*Math.asin(Math.sqrt(x*x+Math.cos(a*r)*Math.cos(c*r)*y*y))}
function me(){return here||[place[1],place[2]]}
function locate(bad,now){if(!navigator.geolocation){if(bad)bad(0);return}navigator.geolocation.getCurrentPosition(function(p){var a=+p.coords.latitude.toFixed(2),o=+p.coords.longitude.toFixed(2),t=TOWN.map(function(x){return[km(a,o,x[1],x[2]),x[0]]}).sort(function(x,y){return x[0]-y[0]})[0],first=!here;here=[a,o];mem.set("here",here);
    if(auto&&(bad||first||place[3]!=="Your location"||km(a,o,place[1],place[2])>4)){place=[t[0]<30?t[1]:t[0]<90?"Near "+t[1]:"My location",a,o,"Your location"];mem.set("place",place);weather()}moved(bad);if(bad)pick(false)},
  function(e){if(bad)bad(e.code)},{timeout:15000,maximumAge:bad||now?0:3e5})}
// Choosing a place: cities of Uzbekistan, any city by name, or where the car is
function pick(on){$("cpick").hidden=!on;$("v-weather").classList.toggle("choosing",on);$("cbtn").setAttribute("aria-expanded",on);if(on){$("cq").value="";cities(CITY);$("cmsg").textContent="";scrollTo(0,0)}}
function cities(l){var b=$("clist");b.textContent="";l.forEach(function(c){var e=el("button","btn");e.type="button";e.appendChild(el("b","",c[0]));if(c[3])e.appendChild(el("small","",c[3]));e.setAttribute("aria-pressed",c[1]===place[1]&&c[2]===place[2]);e.onclick=function(){settle_(c)};b.appendChild(e)})}
$("cbtn").onclick=function(){pick($("cpick").hidden)};
var ask=0;function seek(){var q=$("cq").value.trim(),me=++ask;if(q.length<2){cities(CITY);$("cmsg").textContent="";return}$("cmsg").textContent="Searching";
  getJSON("https://geocoding-api.open-meteo.com/v1/search?count=8&language="+(/[\u0400-\u04ff]/.test(q)?"ru":"en")+"&format=json&name="+encodeURIComponent(q)).then(function(j){if(me!==ask)return;var r=(j.results||[]).map(function(x){return[x.name,x.latitude,x.longitude,[x.admin1!==x.name?x.admin1:"",x.country].filter(Boolean).join(", "),x.timezone]});cities(r);$("cmsg").textContent=r.length?"":"Nothing found. Check the spelling."}).catch(function(){if(me===ask)$("cmsg").textContent="No connection. Try again."})}
var ct=0;$("cq").oninput=function(){clearTimeout(ct);ct=setTimeout(seek,350)};$("cfind").onsubmit=function(e){e.preventDefault();clearTimeout(ct);seek();$("cq").blur()};
$("cme").onclick=function(){auto=true;mem.set("auto",true);$("cmsg").textContent="Finding where you are";locate(function(k){$("cmsg").textContent=k===1?"Location is blocked in this browser. Allow it in the browser settings, or pick a city.":"No location signal. Pick a city instead."})};
dress();weather();setInterval(weather,6e5);setInterval(function(){if(auto&&!document.hidden)locate()},3e5);setInterval(wall,3e5);

/* Apps on Home. Real icons; the two with see-through corners sit smaller on the tile. */
[["YouTube","https://m.youtube.com","youtube"],["KINOM","https://kinom.uz/","kinom"],["Yandex Music","https://music.yandex.ru","ru.yandex.music"],["Spotify","https://open.spotify.com","spotify"],["Telegram","https://web.telegram.org/a/","tg"],["Yandex Maps","https://yandex.uz/maps/","ru.yandex.yandexmaps"],["Google Maps","https://www.google.com/maps","com.google.android.apps.maps"],["Kinopoisk","https://www.kinopoisk.ru","ru.kinopoisk"]].forEach(function(l){var a=el("a"),i=el("i",""),m=el("img");a.href=l[1];m.alt="";m.src="media/home/"+l[2]+".webp";i.appendChild(m);a.appendChild(i);a.appendChild(el("span","",l[0]));$("links").appendChild(a)});

/* Radio. A station is [name, line under it, address, latitude, longitude, country code]. */
var TAS=[41.31,69.28];
var PICK=[["Mars FM","Tashkent, Uzbekistan","https://marsfm.uz/stream.php",TAS[0],TAS[1],"UZ"],["Temp FM","Tashkent, Uzbekistan","https://tempradio-live.uz/streamaac",TAS[0],TAS[1],"UZ"],["Sezam FM","Uzbek hits","https://stream.zeno.fm/70r1uhccrchvv",TAS[0],TAS[1],"UZ"],["Rytmabad","Uzbek music","https://dashboard.rytmabad.radio/listen/radio.mp3",TAS[0],TAS[1],"UZ"],
["Русское Радио Азия","Russian hits","https://rusradioreg.hostingradio.ru/asia.rusradio128.mp3",null,null,"RU"],["Радио Ваня","Party songs","https://icecast-radiovanya.cdnvideo.ru/radiovanya",null,null,"RU"],["DFM Дискач 90-х","90s dance","https://dfm-disc90.hostingradio.ru/disc9096.aacp",null,null,"RU"],["DFM Russian Dance","Dance","https://dfm-dfmrusdance.hostingradio.ru/dfmrusdance96.aacp",null,null,"RU"],["Русский Рок","Rock","https://rr-russkijrok.hostingradio.ru/russkijrok96.aacp",null,null,"RU"],["Дискотека СССР","80s","https://pub0201.101.ru/stream/pro/aac/64/144",null,null,"RU"],
["Lofi Beats","Lofi","https://lofi-beats.stream.laut.fm/lofi-beats"],["Smooth Chill","Chill","https://media-ssl.musicradio.com/ChillMP3"],["Cafe Roma Lounge","Jazz lounge","https://cafe-roma-lounge.stream.laut.fm/cafe-roma-lounge"],["Radio Swiss Jazz","Jazz","https://stream.srg-ssr.ch/srgssr/rsj/aac/192"],["Klassik Radio","Classical","https://live.streams.klassikradio.de/klassikradio-deutschland/stream/mp3"],["Chillhouse Live","House","https://stream.chillhouse-live.com/live"],["Heart 80s","80s hits","https://media-ssl.musicradio.com/Heart80sMP3"],["Joy Türk","Turkish pop","https://playerservices.streamtheworld.com/api/livestream-redirect/JOY_TURK_SC",null,null,"TR"],["NS Rock","Rock, Kazakhstan","https://icecast.ns.kz/radions",null,null,"KZ"]];
var favs=mem.get("favs",[]),cur=mem.get("station",null),au=new Audio(),state="off",wait=0,queue=PICK,world=null,places=[],hits=null,tab="near",spot=null,land="UZ";
if(!Array.isArray(favs))favs=[];favs=favs.filter(function(s){return s&&s[2]});if(!cur||!cur[2])cur=PICK[0];
au.preload="none";
var vol=mem.get("vol",80),quiet=false,mins=mem.get("mins3",0),endAt=0,scene=null;if(!(vol>=0&&vol<=100))vol=80;
function same(a,b){return a&&b&&a[2]===b[2]}
function isFav(s){return favs.some(function(x){return same(x,s)})}
function playing(){return state==="on"||state==="load"}
function paint(){
  var np=$("np"),go=playing(),say={off:cur[1],load:"Connecting",on:"Live",bad:"Not answering",nature:""}[state];
  $("nname").textContent=cur[0];$("nstate").textContent=state==="on"&&cur[1]?"Live · "+cur[1]:say;
  np.className="np"+(state==="on"?" live":state==="bad"?" bad":"");
  glyph($("toggle").firstChild,go?"pause":"play");$("toggle").setAttribute("aria-label",(go?"Stop ":"Play ")+cur[0]);
  all(".st",function(r){var on=go&&r.dataset.u===cur[2];r.classList.toggle("on",on);r.classList.toggle("load",on&&state==="load");var n=r.querySelector(".n");if(on&&!n.firstChild.tagName){n.textContent="";var q=el("span","eq");q.appendChild(el("i"));q.appendChild(el("i"));q.appendChild(el("i"));n.appendChild(q)}else if(!on&&n.dataset.n!==n.textContent)n.textContent=n.dataset.n});
  $("heart").hidden=state==="bad";heart($("heart"),cur);knobs();seat();
}
// Volume and stop timer are shared by the radio and the videos
function knobs(){var v=quiet?0:vol,g=v===0?"vol0":v<50?"vol1":"vol2";all(".vol input",function(i){if(+i.value!==v)i.value=v;i.style.setProperty("--v",v+"%")});all(".mute",function(b){glyph(b.firstChild,g);b.setAttribute("aria-label",v?"Sound off":"Sound on");b.setAttribute("aria-pressed",!v)});
  var m=endAt?Math.max(1,Math.ceil((endAt-Date.now())/6e4)):0;all(".sleep",function(b){b.classList.toggle("set",mins>0);b.lastChild.textContent=mins?(m||mins)+" min":"Timer";b.setAttribute("aria-label",mins?"Stops in "+(m||mins)+" minutes. Tap to change":"Stop timer, off. Tap to set")})}
function loud(){var v=quiet?0:vol;if(endAt&&endAt-Date.now()<2e4)v=v*Math.max(0,(endAt-Date.now())/2e4);au.volume=v/100;if(yt&&yt.setVolume)try{yt.unMute();yt.setVolume(Math.round(v))}catch(e){}}
function arm(){endAt=mins?Date.now()+mins*6e4:0}
function setVol(v){vol=Math.max(0,Math.min(100,Math.round(v)));quiet=false;mem.set("vol",vol);loud();knobs()}
all(".vol input",function(i){i.oninput=function(){setVol(+i.value)}});
all(".mute",function(b){b.onclick=function(){if(!vol&&!quiet)vol=40;else quiet=!quiet;loud();knobs()}});
all(".sleep",function(b){b.onclick=function(){var T=[0,15,30,60,120];mins=T[(T.indexOf(mins)+1)%T.length];mem.set("mins3",mins);arm();loud();knobs()}});
setInterval(function(){if(!endAt)return;if(!playing()&&!scene){if(Date.now()>=endAt){endAt=0;knobs()}return}if(Date.now()>=endAt){endAt=0;scene?leave():off();loud()}else{loud();knobs()}},1000);
// The one now-playing control sits in the page that has a place for it, or floats while something plays.
function seat(){var np=$("np"),home=page==="home"?$("slot-home"):page==="radio"?$("slot-radio"):document.body;if(np.parentNode!==home)home.appendChild(np);np.hidden=state==="nature"||(home===document.body&&state==="off");document.body.classList.toggle("floats",home===document.body&&!np.hidden)}
function tune(s,list){if(scene)return;cur=s;if(list)queue=list;mem.set("station",s.slice(0,6));if(!playing()||!endAt)arm();state="load";loud();paint();clearTimeout(wait);wait=setTimeout(function(){if(state==="load")fail()},15000);au.src=s[2];var p=au.play();if(p&&p.catch)p.catch(function(e){if(e.name!=="AbortError"&&same(cur,s)&&state==="load")fail()});
  if("mediaSession"in navigator&&window.MediaMetadata)try{navigator.mediaSession.metadata=new MediaMetadata({title:s[0],artist:s[1]||"Radio"})}catch(e){}}
function hush(){clearTimeout(wait);au.pause();au.removeAttribute("src");au.load()}
function fail(){hush();state="bad";paint();clearTimeout(wait);wait=setTimeout(function(){if(state==="bad"){state="off";paint()}},9000)}
function off(){hush();endAt=0;state="off";paint()}
au.onplaying=function(){if(state==="off"||state==="nature")return;clearTimeout(wait);state="on";paint()};
au.onwaiting=function(){if(state==="on"){state="load";paint();clearTimeout(wait);wait=setTimeout(function(){if(state==="load")fail()},20000)}};
au.onerror=function(){if(au.getAttribute("src")&&playing())fail()};
au.onpause=function(){if(state==="on"&&au.paused&&!au.ended)off()}; // a phone call or another app took the sound
au.onended=function(){if(state==="on")tune(cur)};
$("toggle").onclick=function(){playing()?off():tune(cur)};
function step(d){var l=queue&&queue.length?queue:PICK,i=l.map(function(s){return s[2]}).indexOf(cur[2]);tune(l[(i<0?0:i+d+l.length)%l.length])}
$("next").onclick=function(){step(1)};$("prev").onclick=function(){step(-1)};$("heart").onclick=function(){flip(cur)};
function flip(s){favs=isFav(s)?favs.filter(function(x){return!same(x,s)}):favs.concat([s.slice(0,6)]);mem.set("favs",favs);if(tab==="fav"&&!hits)draw();else{all(".st",function(r){if(r.dataset.u===s[2])heart(r.lastChild,s)});paint()}}
if("mediaSession"in navigator)try{navigator.mediaSession.setActionHandler("pause",function(){scene?yt&&yt.pauseVideo&&yt.pauseVideo():off()});navigator.mediaSession.setActionHandler("play",function(){scene?yt&&yt.playVideo&&yt.playVideo():tune(cur)});navigator.mediaSession.setActionHandler("nexttrack",function(){scene?hop(1):step(1)});navigator.mediaSession.setActionHandler("previoustrack",function(){scene?hop(-1):step(-1)})}catch(e){}

function heart(b,s){var f=isFav(s);glyph(b.firstChild,f?"heart-on":"heart");b.setAttribute("aria-pressed",f);b.setAttribute("aria-label",(f?"Remove ":"Save ")+s[0])}
function row(s,i,list){var d=el("div","st"),b=el("button"),n=el("span","n",i+1),t=el("span","t"),f=el("button","rnd flat fav");
  d.dataset.u=s[2];n.dataset.n=i+1;t.appendChild(el("b","",s[0]));if(s[1])t.appendChild(el("small","",s[1]));b.type=f.type="button";b.appendChild(n);b.appendChild(t);
  b.onclick=function(){same(cur,s)&&playing()?off():tune(s,list)};f.appendChild(el("i"));heart(f,s);f.onclick=function(){flip(s)};d.appendChild(b);d.appendChild(f);return d}
var names=window.Intl&&Intl.DisplayNames?new Intl.DisplayNames(["en"],{type:"region"}):null,EU="AT BE BG CH CZ DE DK EE ES FI FR GB GR HR HU IE IT LT LU LV NL NO PL PT RO RS SE SI SK".split(" ");
function country(c){if(c==="EU")return"Europe";try{return names?names.of(c):c}catch(e){return c}}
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
// Places can also be typed in Russian
var ru=null;try{ru=new Intl.DisplayNames(["ru"],{type:"region"})}catch(e){}
var RUS={tashkent:"ташкент",samarkand:"самарканд",moscow:"москва",petersburg:"петербург",istanbul:"стамбул",ankara:"анкара",almaty:"алматы",astana:"астана",bishkek:"бишкек",dushanbe:"душанбе",baku:"баку","bakı":"баку",tbilisi:"тбилиси",kyiv:"киев",minsk:"минск",kazan:"казань",paris:"париж",london:"лондон",berlin:"берлин",dubai:"дубай",jazz:"джаз",rock:"рок",news:"новости",pop:"поп",classic:"классика",dance:"танцевальная"};
function rus(s,t){var o="";if(ru&&/^[A-Z]{2}$/.test(s[5]||""))try{o=ru.of(s[5])}catch(e){}for(var k in RUS)if(t.indexOf(k)>-1)o+=" "+RUS[k];return" "+o.toLowerCase()}
function search(){var raw=$("q").value.trim().toLowerCase(),w=raw.split(/\s+/);$("qx").hidden=!raw;if(!raw){hits=null;return draw()}
  var pool=PICK.concat(world||[]),seen={};hits=pool.filter(function(s){if(seen[s[2]])return false;var t=(s[0]+" "+s[1]+" "+(s[5]?country(s[5]):"")).toLowerCase();if(/[\u0400-\u04ff]/.test(raw))t+=rus(s,t);if(!w.every(function(x){return t.indexOf(x)>-1}))return false;return seen[s[2]]=true}).slice(0,60);draw()}
var typing=0;$("q").oninput=function(){clearTimeout(typing);typing=setTimeout(search,180)};
$("find").onsubmit=function(e){e.preventDefault();search();$("q").blur()};
$("qx").onclick=function(){$("q").value="";search()};
var JUMP=[["Uzbekistan","UZ",41.3,69.3,3.9],["Russia","RU",58,60,2.1],["Kazakhstan","KZ",48,67,3],["Turkey","TR",39,35,4],["Europe","EU",49,12,3]];
JUMP.forEach(function(j){var b=el("button","",j[0]);b.type="button";b.dataset.c=j[1];b.onclick=function(){go(j)};$("jump").appendChild(b)});
// The first button brings the globe back to the car
var mine=el("button","me");mine.type="button";mine.appendChild(gl("locate"));mine.appendChild(el("span","","Where I am"));mine.onclick=function(){touched=true;wantMe=me().join();home_();locate(null,true)};$("jump").insertBefore(mine,$("jump").firstChild);
function home_(){var m=me(),n=null,d=1e9;places.forEach(function(p){var x=km(m[0],m[1],p.lat,p.lon);if(x<d){d=x;n=p}});go(["",n&&n.list[0][5]||"UZ",m[0],m[1],4.6]);$("jump").scrollTo({left:0})}
function spotme(){var m=me();return{type:"Feature",properties:{},geometry:{type:"Point",coordinates:[m[1],m[0]]}}}
// The position has changed: move the blue dot, and the globe too if it was not touched yet
var touched=false,wantMe="";function moved(){var s=earth&&earth.getSource&&earth.getSource("me");if(s)s.setData(spotme());if(wantMe){var w=wantMe;wantMe="";if(w!==me().join())home_();return}if(earth&&!touched&&!spot){var m=me();earth.jumpTo({center:[m[1],m[0]]})}}
function jumps(){all("#jump button",function(b){b.setAttribute("aria-pressed",!spot&&b.dataset.c===land)})}
function go(j){var chip=document.querySelector('#jump [data-c="'+j[1]+'"]');if(chip)chip.scrollIntoView({inline:"center",block:"nearest"});spot=null;land=j[1];tab="near";hits=null;$("q").value="";$("qx").hidden=true;jumps();label();draw();if(earth)earth.flyTo({center:[j[3],j[2]],zoom:j[4],duration:calm?0:1600})}
function label(){var g=$("globe");if(spot){$("pname").textContent=spot.name;$("psub").textContent=(spot.name!==spot.land?spot.land+" · ":"")+spot.list.length+(spot.list.length===1?" station":" stations")}else if(land){$("pname").textContent=country(land);$("psub").textContent="Turn the globe or tap a light"}else{$("pname").textContent="No stations here";$("psub").textContent="Move to a light"}g.classList.toggle("hit",!!spot)}

/* The globe: MapLibre with Natural Earth shapes, loaded only when Radio is first opened. It draws only when something moves. */
var earth=null,asked=false,booted=false,held=false;
function dots(){return{type:"FeatureCollection",features:places.map(function(p,i){return{type:"Feature",geometry:{type:"Point",coordinates:[p.lon,p.lat]},properties:{i:i,n:Math.min(p.list.length,12)}}})}}
function loadWorld(){if(asked)return;asked=true;
  getJSON("media/stations.json",30000).then(function(j){var by={};
    world=j.filter(function(s){return!/FLV|UNKNOWN|FLAC/.test(s[7])}).map(function(s){var c=country(s[2])||"",t=(s[6]||"").split(",").slice(0,2).join(",").trim(),uz=s[2]==="UZ",k=PICK.filter(function(p){return p[2]===s[1]})[0];
      return k||[s[0].replace(/^[#\s]+/,""),(s[3]&&s[3]!==c?s[3]+", ":"")+c+(t?" · "+t:""),s[1],uz?TAS[0]:s[4],uz?TAS[1]:s[5],s[2],s[3]]});
    PICK.concat(world).forEach(function(s){if(s[3]==null||s.seen)return;s.seen=1;var k=Math.round(s[3]*2)+","+Math.round(s[4]*2),p=by[k];if(!p){p=by[k]={lat:s[3],lon:s[4],list:[],name:s[5]==="UZ"?"Tashkent":s[6]||country(s[5]),land:country(s[5])};places.push(p)}p.list.push(s)});
    if(hits)search();else draw();lights()}).catch(function(){asked=false;$("lhint").textContent="Could not load the station list. The stations below still work.";$("lhint").hidden=false});
  if(booted)return;booted=true; // the list may be asked for again, the globe is built once
  var ok=false;try{ok=!!document.createElement("canvas").getContext("webgl2")}catch(e){}
  if(!ok)return flat();
  var s=document.createElement("script");s.src="media/map/maplibre-gl.js";s.onload=function(){try{build()}catch(e){flat()}};s.onerror=flat;document.head.appendChild(s)}
function flat(){earth=null;$("globe").classList.add("flat");$("v-radio").classList.add("noglobe");var s=$("find").parentNode;s.insertBefore($("jump"),$("tabs"))}
function lights(){var s=earth&&earth.getSource("st");if(s)s.setData(dots())}
function choose(p,play){spot=p;land="";tab="near";hits=null;$("q").value="";$("qx").hidden=true;jumps();label();draw();if(play&&!(playing()&&p.list.some(function(s){return same(s,cur)})))tune(p.list[0],near(p))}
function build(){
  var M=window.maplibregl,wide=$("earth").clientWidth>=$("earth").clientHeight,name=["coalesce",["get","name_en"],["get","name"]],ink={"text-color":"#e8eeff","text-halo-color":"rgba(9,14,28,.85)","text-halo-width":1.4};
  function by(a,b,c,d){return["interpolate",["linear"],["zoom"],a,b,c,d]}
  // A quiet dark globe: land drawn in dots from afar, a clean map with borders up close
  earth=new M.Map({container:"earth",center:[me()[1],me()[0]],zoom:wide?2.1:1.7,minZoom:.8,maxZoom:7,attributionControl:false,renderWorldCopies:false,fadeDuration:120,pixelRatio:Math.min(window.devicePixelRatio||1,1.6),dragRotate:false,pitchWithRotate:false,touchPitch:false,maxPitch:0,keyboard:false,
    style:{version:8,projection:{type:"globe"},glyphs:"https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",sky:{"atmosphere-blend":by(2,.75,5.5,0)},light:{anchor:"viewport",position:[1.5,210,30]},
      sources:{land:{type:"geojson",data:"media/map/land.json",tolerance:.3},edge:{type:"geojson",data:"media/map/borders.json",tolerance:.3},grid:{type:"geojson",data:{type:"FeatureCollection",features:[]}},omt:{type:"vector",url:"https://tiles.openfreemap.org/planet"},st:{type:"geojson",data:dots()},me:{type:"geojson",data:spotme()}},
      layers:[{id:"sea",type:"background",paint:{"background-color":"#0b101c"}},
        {id:"land",type:"fill",source:"land",paint:{"fill-color":"#25345c","fill-opacity":by(1.6,.38,3.2,1)}},
        {id:"bor",type:"line",source:"edge",minzoom:2.2,paint:{"line-color":"#5b78b8","line-width":1,"line-opacity":by(2.2,0,3.4,.75)}},
        {id:"grid",type:"circle",source:"grid",maxzoom:3.4,paint:{"circle-color":"#7f9fe8","circle-radius":by(1,1.05,3.2,3.2),"circle-opacity":by(2.3,.95,3.3,0)}},
        {id:"glow",type:"circle",source:"st",paint:{"circle-color":"#ffb84d","circle-blur":1,"circle-opacity":.42,"circle-radius":by(1,["+",3,["*",.3,["get","n"]]],6,["+",14,["get","n"]])}},
        {id:"dot",type:"circle",source:"st",paint:{"circle-color":"#ffe0a8","circle-radius":by(1,["+",1.1,["*",.09,["get","n"]]],6,["+",5,["*",.3,["get","n"]]])}},
        {id:"meh",type:"circle",source:"me",paint:{"circle-color":"#2f8cff","circle-opacity":.28,"circle-radius":by(1,13,6,26)}},{id:"me",type:"circle",source:"me",paint:{"circle-color":"#2f8cff","circle-radius":by(1,5,6,9),"circle-stroke-color":"#fff","circle-stroke-width":by(1,2,6,3)}},
        {id:"town",type:"symbol",source:"omt","source-layer":"place",minzoom:3.6,filter:["all",["==",["get","class"],"city"],["<=",["get","rank"],7]],layout:{"text-field":name,"text-font":["Noto Sans Regular"],"text-size":13,"text-offset":[0,.9],"text-anchor":"top"},paint:ink},
        {id:"names",type:"symbol",source:"omt","source-layer":"place",filter:["all",["==",["get","class"],"country"],["<=",["get","rank"],["step",["zoom"],1,2.4,2,3.2,6]]],layout:{"text-field":name,"text-font":["Noto Sans Regular"],"text-size":by(1,12.5,5,17),"text-max-width":7,"text-letter-spacing":.03,"text-padding":by(1,14,4,2)},paint:ink}]}});
  getJSON("media/map/dots.json",20000).then(function(d){var f=[];for(var i=0;i<d.length;i+=2)f.push({type:"Feature",properties:{},geometry:{type:"Point",coordinates:[d[i],d[i+1]]}});function put(){earth.getSource("grid").setData({type:"FeatureCollection",features:f})}earth.getSource("grid")?put():earth.once("load",put)}).catch(function(){});
  earth.touchZoomRotate.disableRotation();
  earth.on("dragstart",function(){touched=true});earth.on("zoom",function(){$("globe").classList.toggle("near",earth.getZoom()>2.8)});
  earth.on("error",function(){}); // missing names leave a plain globe, the lights still work
  earth.once("load",function(){lights();$("globe").classList.add("ready")});
  function near_(pt,r){var c=earth.queryRenderedFeatures([[pt.x-r,pt.y-r],[pt.x+r,pt.y+r]],{layers:["dot"]}),b=null,bd=1e9;c.forEach(function(f){var q=places[f.properties.i];if(!q)return;var z=earth.project([q.lon,q.lat]),d=Math.hypot(z.x-pt.x,z.y-pt.y)-f.properties.n;if(d<bd){bd=d;b=q}});return b}
  // Turning by hand: when it comes to rest, play what is inside the ring. The globe itself is never moved.
  earth.on("dragstart",function(){held=true;$("globe").classList.add("move")});
  earth.on("moveend",function(){if(!held||earth.isMoving())return;held=false;$("globe").classList.remove("move");var b=$("earth"),p=near_({x:b.clientWidth/2,y:b.clientHeight/2},34);if(p&&p!==spot)choose(p,true)});
  earth.on("click",function(e){held=false;var p=near_(e.point,30);if(!p)return;earth.easeTo({center:[p.lon,p.lat],zoom:Math.max(earth.getZoom(),2.6),duration:calm?0:900});choose(p,true)});
  // On a slow computer make the picture lighter instead of letting it stutter
  var n=0,t0=0,done=false;earth.on("drag",function(){if(done)return;var t=performance.now();if(!t0||t-t0>4000){t0=t;n=0}n++;if(t-t0>1500){done=true;if(n/(t-t0)*1000<20){earth.setPixelRatio(1);earth.setLayoutProperty("glow","visibility","none");earth.setLayoutProperty("bor","visibility","none")}}});
  if(window.ResizeObserver)new ResizeObserver(function(){if($("earth").clientWidth)earth.resize()}).observe($("earth"));
}
$("zin").onclick=function(){if(earth)earth.zoomIn({duration:calm?0:350})};$("zout").onclick=function(){if(earth)earth.zoomOut({duration:calm?0:350})};

/* Relax: long films from YouTube, filmed with real cameras. [id, name, video, seconds to skip] */
var SC=[["fire","Fireplace","1XVpodib2gA",40],["window","Rain on the window","awsqcemdFyM",40],["sea","Sea waves","vPhg6sc1Mk4",20],["lake","Mountain lake","qRTVg8HHzUo",60],["rain","Rain in the forest","wJCVTsZGJKA",60],["stove","Brick fireplace","UgHKb_7884o",30],["night","Night river","xPYSG1985ZE",60],["stars","Stars over the sea","wYeNUKcQ3U8",60],["snow","Snowfall","nxm0e6jBDsM",40],["fall","Waterfall in Iceland","Wm88MM5xOIg",30],["river","Evening by the river","hmRFofKZsbI",60],["reef","Coral reef","bB5X-so0Blk",60]];
SC.forEach(function(s){var a=el("a","scene"),m=el("img");a.href="#relax/"+s[0];m.alt="";m.loading="lazy";m.src="media/scene/"+s[0]+".webp";a.appendChild(m);a.appendChild(el("span","",s[1]));a.appendChild(el("i","g"));$("scenes").appendChild(a)});
var yt=null,ytWait=0,ytShow=0,showClock=mem.get("sclock",false),idle=0,lock=null,canBack=false,eat=0;
function stageUI(){$("sclock").setAttribute("aria-pressed",showClock);$("bigclock").hidden=!showClock;knobs()}
function wake(e){var s=$("stage");if(e&&e.type==="pointerdown")eat=s.classList.contains("idle")?Date.now():0;s.classList.remove("idle");clearTimeout(idle);idle=setTimeout(function(){if(s.classList.contains("on"))s.classList.add("idle")},5000)}
var pk=0;function peek(){clearTimeout(pk);pk=setTimeout(function(){if(scene&&!$("stage").classList.contains("sad"))$("stage").classList.add("peek")},4000)}
function sad(){clearTimeout(ytWait);$("stage").classList.add("sad");$("stage").classList.remove("idle")}
function api(go){if(window.YT&&YT.Player)return go();window.onYouTubeIframeAPIReady=function(){if(scene)go()};if(api.on)return;api.on=true;var t=document.createElement("script");t.src="https://www.youtube.com/iframe_api";t.onerror=function(){api.on=false;t.remove();if(scene)sad()};document.head.appendChild(t)}
function openScene(s){var on=!!scene||playing();clearTimeout(ytShow);scene=s;hush();state="nature";$("stage").className="";$("stage").hidden=false;cover(true);document.body.style.overflow="hidden";
  $("sname").textContent=s[1];$("still").style.backgroundImage="url(media/scene/"+s[0]+".webp)";$("syt").href="https://m.youtube.com/watch?v="+s[2];glyph($("splay").firstChild,"pause");
  if(!on||!endAt)arm();stageUI();paint();wake();clearTimeout(ytWait);ytWait=setTimeout(sad,25000);
  if(yt&&yt.loadVideoById){yt.loadVideoById({videoId:s[2],startSeconds:s[3]});loud();peek()}
  else api(function(){if(yt||!scene)return;var d=el("div");$("film").appendChild(d);yt=new YT.Player(d,{width:"100%",height:"100%",videoId:scene[2],playerVars:{autoplay:1,controls:0,disablekb:1,fs:0,playsinline:1,rel:0,iv_load_policy:3,start:scene[3]},events:{
    onReady:function(e){if(!scene)return;if(e.target.getVideoData&&e.target.getVideoData().video_id!==scene[2])e.target.loadVideoById({videoId:scene[2],startSeconds:scene[3]});loud();e.target.playVideo();peek()},
    onError:function(){if(scene)sad()},
    onStateChange:function(e){if(!scene){e.target.stopVideo();return}var st=$("stage");if(e.data===1){clearTimeout(ytWait);clearTimeout(pk);st.classList.remove("sad","peek");clearTimeout(ytShow);ytShow=setTimeout(function(){if(scene){st.classList.add("on");wake()}},3600);loud();glyph($("splay").firstChild,"pause");$("splay").setAttribute("aria-label","Pause")}else if(e.data===2){clearTimeout(ytShow);st.classList.remove("on","peek");glyph($("splay").firstChild,"play");$("splay").setAttribute("aria-label","Play")}else if(e.data===0)e.target.seekTo(scene[3],true)}}})});
  // An advert may come first. Let taps reach it until the film itself runs.
  if(navigator.wakeLock&&!lock)navigator.wakeLock.request("screen").then(function(l){lock=l;l.onrelease=function(){lock=null}}).catch(function(){})}
function closeScene(){if(!scene)return;scene=null;clearTimeout(pk);clearTimeout(ytShow);clearTimeout(idle);clearTimeout(ytWait);if(yt){try{yt.destroy()}catch(e){}yt=null}$("film").textContent="";if(state==="nature")state="off";endAt=0;$("stage").hidden=true;cover(false);document.body.style.overflow="";if(lock){lock.release();lock=null}paint()}
function leave(){if(canBack){canBack=false;history.back()}else location.replace("#relax")}
function hop(d){var i=SC.indexOf(scene);location.replace("#relax/"+SC[(i+d+SC.length)%SC.length][0])}
$("leave").onclick=leave;$("snext").onclick=function(){hop(1)};$("sprev").onclick=function(){hop(-1)};
$("splay").onclick=function(){if(!yt||!yt.getPlayerState)return;yt.getPlayerState()===1?yt.pauseVideo():yt.playVideo()};
$("sclock").onclick=function(){showClock=!showClock;mem.set("sclock",showClock);stageUI()};
["pointerdown","pointermove","keydown"].forEach(function(t){$("stage").addEventListener(t,wake,true)});
// The first tap on a bare film only brings the buttons back
$("stage").addEventListener("click",function(e){if(eat&&Date.now()-eat<1500){eat=0;e.stopPropagation();e.preventDefault()}},true);

/* Films: official sites that open in this car's browser. [heading, [[name, what it has, address, icon, two colours], ...]] */
var FILMS=/*FILMS*/[["",[["KINOM","Films, series and TV. Sign in once with your account.","https://kinom.uz/","kinom","#1f7bff","#0a2a7a"]]],["Free films",[["Plex","Hollywood films, in English","https://watch.plex.tv/on-demand","plex","#d9930f","#5a3200"],["Mediabay","Uzbek films, also new ones","https://mediabay.tv/movies","mediabay","#16a98f","#0b4f63"],["Mosfilm","Soviet classics, many in 4K","https://www.mosfilm.ru/cinema/","mosfilm","#d9483b","#5c1220"],["Smotrim","Pick films marked «Бесплатно»","https://smotrim.ru/movie","smotrim","#9a3fe0","#3a1680"],["Gorky Studio","Russian films, old and new","https://rutube.ru/channel/48160110/","gorky","#f08a24","#8a2f0c"],["Filmzie","Independent films, in English","https://filmzie.com/home","filmzie","#3c74e8","#16296e"]]],["Cartoons",[["Smotrim","Prostokvashino, Leopold, Fixiki","https://smotrim.ru/animation","smotrim","#e0489a","#701a5c"],["Soyuzmultfilm","Cheburashka and classics","https://rutube.ru/u/soyuzmultfilm/","soyuz","#2f9be8","#124a94"],["Three Bogatyrs","Full cartoon films","https://rutube.ru/u/bogatyri/","bogatyri","#c8452f","#641a12"],["Kidoodle","Masha, Angry Birds, in English","https://kidoodle.tv/watch","kidoodle","#3bb54a","#12602f"]]],["Anime",[["RuAnime","With Russian voices","https://rutube.ru/channel/27141608/","ruanime","#8b4be6","#35177e"],["Plex Anime","GTO, Fighting Spirit, in English","https://watch.plex.tv/on-demand/category/anime","plex","#cf7a12","#552a00"],["Yu-Gi-Oh!","Full episodes, in English","https://www.yugioh.com/episodes","yugioh","#3f6df0","#172a80"]]]]/*END*/;
FILMS.forEach(function(g,n){var box=el("div",n?"fcards"+(g[1].length%4?" three":""):"fcards hero");if(g[0])$("fsites").appendChild(el("h2","fh2",g[0]));g[1].forEach(function(f){var a=el("a","fcard"),m=el("img"),t=el("span","ft");a.href=f[2];a.style.background="linear-gradient(150deg,"+f[4]+","+f[5]+")";m.alt="";m.src="media/films/"+f[3]+".webp";a.appendChild(m);t.appendChild(el("b","",f[0]));t.appendChild(el("small","",f[1]));a.appendChild(t);a.appendChild(el("em","",n?"Free":"Watch"));box.appendChild(a)});$("fsites").appendChild(box)});

// Frames per second over a short time; used to switch to the lighter look on a slow computer
function pace(ms,cb){var n=0,t0=0;function f(t){if(document.hidden)return;if(!t0)t0=t;n++;if(t-t0<ms)requestAnimationFrame(f);else cb((n-1)/(t-t0)*1000)}requestAnimationFrame(f)}
var paced=false;if(mem.get("slow",false))document.documentElement.classList.add("slow");
addEventListener("scroll",function(){if(paced)return;paced=true;pace(1200,function(x){if(x<24){document.documentElement.classList.add("slow");mem.set("slow",true)}})},{passive:true});

/* The night sky, full screen: a 4K photograph in layers. Sky and stars move, the mountains stand still, so there is no cut. */
var nightOn=false,nIdle=0,nLock=null,nClock=mem.get("nclock",true),nReady=false;
function nUI(){$("ntime").setAttribute("aria-pressed",nClock);$("night").classList.toggle("plain",!nClock)}
var nEat=0;function nWake(e){var n=$("night");if(e&&e.type==="pointerdown")nEat=n.classList.contains("idle")?Date.now():0;n.classList.remove("idle");clearTimeout(nIdle);nIdle=setTimeout(function(){n.classList.add("idle")},4000)}
function openNight(){if(nightOn)return;nightOn=true;$("night").hidden=false;cover(true);document.body.style.overflow="hidden";nUI();nWake();
  if(look==="night"&&!nReady){var left=5;["sky","hills","stars1","stars2","stars3"].forEach(function(f){var i=new Image();i.onload=function(){if(!--left){nReady=true;$("night").classList.add("go");setTimeout(function(){if(nightOn)pace(3000,function(x){if(x<20&&nightOn)$("night").classList.add("lite")})},3000)}};i.src="media/night/"+f+".webp"})}
  var d=document.documentElement;if(d.requestFullscreen&&!document.fullscreenElement){var q=d.requestFullscreen();if(q&&q.catch)q.catch(function(){})}
  if(navigator.wakeLock)navigator.wakeLock.request("screen").then(function(l){if(nightOn)nLock=l;else l.release()}).catch(function(){})}
function closeNight(){if(!nightOn)return;nightOn=false;clearTimeout(nIdle);$("night").hidden=true;cover(false);document.body.style.overflow="";if(nLock){nLock.release();nLock=null}
  if(document.fullscreenElement&&document.exitFullscreen){var q=document.exitFullscreen();if(q&&q.catch)q.catch(function(){})}}
function leaveNight(){if(canBack){canBack=false;history.back()}else location.replace("#home")}
$("nleave").onclick=leaveNight;$("ntime").onclick=function(){nClock=!nClock;mem.set("nclock",nClock);nUI()};
["pointerdown","pointermove","keydown"].forEach(function(t){$("night").addEventListener(t,nWake,true)});
// The first tap on the bare picture only brings the buttons back
$("night").addEventListener("click",function(e){if(nEat&&Date.now()-nEat<1500){nEat=0;e.stopPropagation();e.preventDefault()}},true);

/* Games: well-known games on official sites, all played with one finger. [name, how, address, cover] */
[["Subway Surfers","Swipe to run","https://poki.com/en/g/subway-surfers","subway"],["Temple Run 2","Swipe to run","https://poki.com/en/g/temple-run-2","temple"],["Crossy Road","Tap and swipe","https://poki.com/en/g/crossy-road","crossy"],["Cut the Rope","Swipe the rope","https://www.crazygames.com/game/cut-the-rope","rope"],["Fruit Ninja","Swipe the fruit","https://poki.com/en/g/fruit-ninja","fruit"],["8 Ball Billiards","Drag and let go","https://www.crazygames.com/game/8-ball-billiards-classic","pool"],["Chess.com","Against the computer","https://www.chess.com/play/computer","chesscom"],["Ludo King","Tap the dice","https://www.crazygames.com/game/ludo-king","ludo"],["Penalty Shooters 2","Tap to shoot","https://poki.com/en/g/penalty-shooters-2","penalty"],["Solitaire","Drag the cards","https://www.solitr.com","solitaire"],["2048","Swipe","https://play2048.co","2048"],["Sudoku","Tap the numbers","https://sudoku.com","sudoku"]].forEach(function(g){var a=el("a","cover"),m=el("img");a.href=g[2];m.alt="";m.loading="lazy";m.src="media/games/"+g[3]+".webp";a.appendChild(m);a.appendChild(el("b","",g[0]));a.appendChild(el("span","",g[1]));$("covers").appendChild(a)});

/* Pages. The address decides what is shown, so Back always works. */
var V=["home","radio","relax","films","games","weather"],TITLE={home:"Car screen",radio:"Radio",relax:"Relax",films:"Films",games:"Games",weather:"Weather"};
// The new page comes in from the side the menu's lens moved to
var was=-1;function turn(h){var i=V.indexOf(h),e=$("v-"+h),d=i>was?1:-1,row=innerWidth<900;if(was>=0&&!calm){e.classList.remove("in");void e.offsetWidth;e.style.setProperty(row?"--dx":"--dy",d*(row?innerWidth*.5:innerHeight*.28)+"px");e.style.setProperty(row?"--dy":"--dx","0px");e.classList.add("in")}was=i;if(window.Dock)Dock.sync()}
function route(){var h=location.hash.slice(1)||"home",m=/^relax\/(\w+)$/.exec(h),s=m&&SC.filter(function(x){return x[0]===m[1]})[0];
  var nt=h==="night";if(m)h="relax";if(V.indexOf(h)<0)h="home";document.body.className=document.body.className.replace(/\bon-\w+/g,"").trim()+" on-"+h;
  if(page!==h){page=h;V.forEach(function(v){$("v-"+v).hidden=v!==h});all("#dock a",function(a){if(a.getAttribute("href")==="#"+h)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current")});scrollTo(0,0);document.title=TITLE[h];turn(h);pick(false);if(h==="radio"){loadWorld();draw()}if(!wx&&!busy&&(h==="weather"||h==="home"))weather()}
  if(s){if(scene!==s)openScene(s)}else closeScene();if(nt)openNight();else closeNight();
  if(h==="radio"&&earth)earth.resize();seat()}
all(".page",function(p){p.addEventListener("animationend",function(e){if(e.target===p)p.classList.remove("in")})});
addEventListener("hashchange",function(e){if(!/#relax\/\w+$/.test(e.oldURL||""))canBack=true;route()});
addEventListener("keydown",function(e){if(e.key!=="Escape")return;if(scene)leave();else if(nightOn)leaveNight();else if(!$("cpick").hidden)pick(false)});
jumps();label();route();paint();if(auto)locate();
})();
