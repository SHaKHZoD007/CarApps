// The view through the windscreen. The sky follows the real sun, moon and weather.
(function(){
var cv=document.getElementById("sky"),cx=cv.getContext("2d"),still=document.createElement("canvas"),W=0,H=0,D=1,wet=[],stars=[],timer=0,t=0,on=false,drawnAt=0;
var calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
var place={lat:41.31,lon:69.28,code:0},night=0;
function rnd(s){return function(){s=(s*16807)%2147483647;return s/2147483647}}
function sun(date,lat,lon){var r=Math.PI/180,d=date/864e5-10957.5,g=(357.529+.98560028*d)*r,q=280.459+.98564736*d,L=(q+1.915*Math.sin(g)+.02*Math.sin(2*g))*r,e=23.439*r,ra=Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),de=Math.asin(Math.sin(e)*Math.sin(L)),h=((18.697374558+24.06570982441908*d)*15+lon)*r-ra;
  return{alt:Math.asin(Math.sin(lat*r)*Math.sin(de)+Math.cos(lat*r)*Math.cos(de)*Math.cos(h))/r,h:Math.atan2(Math.sin(h),Math.cos(h))/r}}
function hex(c){return[parseInt(c.substr(1,2),16),parseInt(c.substr(3,2),16),parseInt(c.substr(5,2),16)]}
function mix(a,b,k){a=hex(a);b=hex(b);return"#"+a.map(function(v,i){return("0"+Math.round(v+(b[i]-v)*k).toString(16)).slice(-2)}).join("")}
// sun altitude: [sky top, middle, horizon, far range, near range, ground, snow]
var KEY=[[-18,"#0a1638","#152b5e","#2b4a86","#1c3468","#13264f","#0d1a38","#8fa8d8"],[-7,"#16296a","#3b4f9c","#c9809a","#33457f","#1d2f60","#13203f","#a9b3dc"],[0,"#2a4c93","#8f86b8","#ffb27a","#5a5f95","#33416f","#20304f","#ffd9c0"],[9,"#2c6cb4","#73add8","#ffe2b8","#6b86b0","#41608a","#3a5a58","#fff3e2"],[28,"#1f6fc0","#5fb0e2","#cfeaf3","#6f97c0","#456d97","#4b7360","#ffffff"]];
function pal(alt){var i=0;if(alt<=KEY[0][0])return KEY[0].slice(1);if(alt>=KEY[4][0])return KEY[4].slice(1);while(KEY[i+1][0]<alt)i++;var k=(alt-KEY[i][0])/(KEY[i+1][0]-KEY[i][0]);return KEY[i].slice(1).map(function(c,j){return mix(c,KEY[i+1][j+1],k)})}
function range(c,seed,base,amp,step,body,shade,snow){
  var r=rnd(seed),p=[],x=-step,up=true,i;
  while(x<W+step*2){p.push([x,base-(up?amp*(.55+r()*.45):amp*(.12+r()*.22))]);x+=step*(.7+r()*.6);up=!up}
  c.fillStyle=body;c.beginPath();c.moveTo(-10,H);p.forEach(function(q){c.lineTo(q[0],q[1])});c.lineTo(W+10,H);c.fill();
  for(i=1;i<p.length-1;i++)if(p[i][1]<p[i-1][1]){var a=p[i],b=p[i+1],l=p[i-1],h=Math.min(b[1],l[1])-a[1];
    c.fillStyle=shade;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.lineTo(b[0],base+amp*.2);c.lineTo(a[0]-step*.12,base+amp*.2);c.lineTo(a[0]+step*.1,a[1]+h*.7);c.fill();
    if(snow){var k=.52,lx=a[0]+(l[0]-a[0])*k*h/(l[1]-a[1]),rx=a[0]+(b[0]-a[0])*k*h/(b[1]-a[1]),y=a[1]+h*k,w=rx-lx;c.fillStyle=snow;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(rx,y);c.lineTo(lx+w*.8,y-h*.12);c.lineTo(lx+w*.64,y+h*.1);c.lineTo(lx+w*.46,y-h*.1);c.lineTo(lx+w*.26,y+h*.06);c.lineTo(lx,y);c.fill()}}
}
function still_(){
  var now=new Date(),s=sun(now,place.lat,place.lon),fog=place.code===45||place.code===48,white=(place.code>=71&&place.code<=77)||place.code===85||place.code===86,grey=place.code===3?.6:place.code>3?.42:place.code===2?.12:0,p=pal(s.alt),c,g,hz=H*.7,r,i;
  night=Math.max(0,Math.min(1,(-s.alt-2)/9));
  if(grey)p=p.map(function(q){return mix(q,night>.5?"#26334f":"#8594a8",grey)});
  if(white)p[5]=mix(p[5],p[6],.72);
  still.width=cv.width;still.height=cv.height;c=still.getContext("2d");c.setTransform(D,0,0,D,0,0);
  g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,p[0]);g.addColorStop(.58,p[1]);g.addColorStop(1,p[2]);c.fillStyle=g;c.fillRect(0,0,W,H);
  r=rnd(77);stars=[];if(night>0&&!grey)for(i=0;i<130;i++){var st=[r()*W,r()*hz*.8,.5+r()*1.5,.25+r()*.75];c.globalAlpha=night*st[3];c.fillStyle="#fff";c.beginPath();c.arc(st[0],st[1],st[2],0,7);c.fill();if(i%16===0)stars.push(st)}
  c.globalAlpha=1;
  var bx=W*(.56+s.h/90*.34),by=hz-(s.alt/45)*hz*.8;
  if(s.alt>-4&&!grey){g=c.createRadialGradient(bx,by,8,bx,by,H*.55);g.addColorStop(0,"rgba(255,236,190,.85)");g.addColorStop(.12,"rgba(255,220,160,.35)");g.addColorStop(1,"rgba(255,220,160,0)");c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle="#fff3d6";c.beginPath();c.arc(bx,by,H*.045,0,7);c.fill()}
  if(night>.3&&!grey){var ph=((now/864e5-10962.76)%29.530588)/29.530588,mx=W*.6,my=H*.2,R=H*.052;c.save();c.beginPath();c.arc(mx,my,R,0,7);c.clip();c.fillStyle="#f6efd9";c.fillRect(mx-R,my-R,R*2,R*2);c.fillStyle=mix(p[0],p[1],.4);var k=ph<.5?-ph*4*R:(1-ph)*4*R;if(ph<.47||ph>.53){c.beginPath();c.arc(mx+k,my,R*1.03,0,7);c.fill()}c.restore()}
  if(place.code>=2&&!fog){r=rnd(9);for(i=0;i<(place.code===2?4:14);i++){var ux=W*(.36+r()*.64),uy=hz*(.12+r()*.4),us=H*(.05+r()*.05);c.fillStyle=mix(p[1],night>.5?"#40527c":"#ffffff",.45);c.globalAlpha=place.code>=3?.9:.75;c.beginPath();c.arc(ux,uy,us,0,7);c.arc(ux+us*1.1,uy-us*.4,us*1.2,0,7);c.arc(ux+us*2.4,uy,us*.95,0,7);c.rect(ux,uy,us*2.4,us*.95);c.fill()}c.globalAlpha=1}
  range(c,4,hz+H*.02,H*.36,Math.max(90,W*.085),p[3],mix(p[3],p[4],.55),p[6]);
  range(c,21,hz+H*.04,H*.17,Math.max(70,W*.06),p[4],mix(p[4],p[5],.5),null);
  c.fillStyle=p[5];c.fillRect(0,hz,W,H);
  // road
  var vx=W*.56,road=mix(p[5],night>.5?"#2a3350":"#4a5262",.75);c.fillStyle=mix(p[5],p[6],.35);c.beginPath();c.moveTo(vx-3,hz);c.lineTo(vx+3,hz);c.lineTo(vx+W*.36,H);c.lineTo(vx-W*.36,H);c.fill();
  c.fillStyle=road;c.beginPath();c.moveTo(vx-2,hz);c.lineTo(vx+2,hz);c.lineTo(vx+W*.335,H);c.lineTo(vx-W*.335,H);c.fill();
  // poplars
  for(i=9;i>0;i--){var z=Math.pow(i/9,1.7),d=1-z,y=hz+(H-hz)*d*.95,sz=(H*.05+H*.42*d*d);[-1,1].forEach(function(q){var X=vx+q*(W*.012+W*.43*d);c.fillStyle=mix(white?p[4]:p[5],"#0d1a38",.25+d*.2);c.beginPath();c.moveTo(X,y-sz);c.bezierCurveTo(X+sz*.16,y-sz*.6,X+sz*.13,y-sz*.1,X,y);c.bezierCurveTo(X-sz*.13,y-sz*.1,X-sz*.16,y-sz*.6,X,y-sz);c.fill()})}
  if(night>.4){g=c.createRadialGradient(vx,H*1.02,10,vx,H*1.02,W*.3);g.addColorStop(0,"rgba(255,233,180,.36)");g.addColorStop(1,"rgba(255,233,180,0)");c.save();c.beginPath();c.moveTo(vx-2,hz);c.lineTo(vx+2,hz);c.lineTo(vx+W*.335,H);c.lineTo(vx-W*.335,H);c.clip();c.fillStyle=g;c.fillRect(0,hz,W,H);c.restore()}
  if(fog){g=c.createLinearGradient(0,hz-H*.5,0,H);g.addColorStop(0,"rgba(196,206,220,0)");g.addColorStop(.5,night>.5?"rgba(120,134,164,.8)":"rgba(196,206,220,.86)");g.addColorStop(1,night>.5?"rgba(120,134,164,.3)":"rgba(196,206,220,.3)");c.fillStyle=g;c.fillRect(0,0,W,H)}
  drawnAt=Date.now();
}
function frame(){
  var hz=H*.7,vx=W*.56,i,f=place.code,snow=(f>=71&&f<=77)||f===85||f===86,rain=(f>=51&&f<=67)||(f>=80&&f<=82)||f>=95;
  if(Date.now()-drawnAt>6e4)still_();
  cx.setTransform(1,0,0,1,0,0);cx.drawImage(still,0,0);cx.setTransform(D,0,0,D,0,0);
  cx.fillStyle="rgba(255,255,255,.78)";
  for(i=0;i<9;i++){var a=((i+t*.35)%9)/9,b=a+.045,ya=hz+(H-hz)*a*a,yb=hz+(H-hz)*b*b,wa=W*.007*a*a+.4,wb=W*.007*b*b+.4;cx.beginPath();cx.moveTo(vx-wa,ya);cx.lineTo(vx+wa,ya);cx.lineTo(vx+wb,yb);cx.lineTo(vx-wb,yb);cx.fill()}
  if(!calm)stars.forEach(function(s,j){cx.globalAlpha=night*(.4+.6*Math.abs(Math.sin(t*.5+j)));cx.fillStyle="#fff";cx.beginPath();cx.arc(s[0],s[1],s[2]+.7,0,7);cx.fill()});cx.globalAlpha=1;
  if(snow||rain){while(wet.length<(snow?110:140))wet.push([Math.random()*W,Math.random()*H,.5+Math.random()]);cx.fillStyle="#fff";cx.strokeStyle="rgba(200,222,255,.55)";cx.lineWidth=1.5;cx.beginPath();
    wet.forEach(function(q){if(snow){q[1]+=q[2]*2.2;q[0]+=Math.sin(t+q[2]*9)*.7;cx.moveTo(q[0],q[1]);cx.arc(q[0],q[1],q[2]*2.2,0,7)}else{q[1]+=q[2]*20;q[0]-=q[2]*3;cx.moveTo(q[0],q[1]);cx.lineTo(q[0]+3*q[2],q[1]-18*q[2])}if(q[1]>H){q[1]=-10;q[0]=Math.random()*(W+40)}});snow?cx.fill():cx.stroke()}
  t+=.05;
}
function size(){var r=cv.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;D=Math.min(2,window.devicePixelRatio||1,Math.max(1,2000/W));cv.width=W*D;cv.height=H*D;wet=[];still_();frame()}
function run(){clearInterval(timer);timer=0;if(on&&!document.hidden){size();if(!calm)timer=setInterval(frame,50);else timer=setInterval(function(){still_();frame()},6e4)}}
addEventListener("resize",function(){if(on)size()});document.addEventListener("visibilitychange",run);
window.Scene={show:function(v){on=v;run()},weather:function(lat,lon,code){place={lat:lat,lon:lon,code:code};if(on)size()},isNight:function(){return sun(new Date(),place.lat,place.lon).alt<-6}};
})();
