importScripts("../lib/chess.js");
var V={p:100,n:320,b:330,r:500,q:900,k:0},stop,g;
var C=[0,1,2,3,3,2,1,0];
function val(){var s=0,b=g.board(),r,c,p,v;for(r=0;r<8;r++)for(c=0;c<8;c++){p=b[r][c];if(!p)continue;v=V[p.type];var up=p.color==="w"?7-r:r;if(p.type==="p")v+=up*up*1.5+(C[c]===3?up*4:0);else if(p.type==="n"||p.type==="b")v+=(C[c]+C[r])*6+(up?8:0);else if(p.type==="k")v+=(up===0&&(c<3||c>5)?35:0)-up*8;else if(p.type==="q")v+=(C[c]+C[r])*2;s+=p.color===g.turn()?v:-v}return s}
function order(m){return m.sort(function(a,b){return w(b)-w(a)})}
function w(m){return(m.captured?V[m.captured]*10-V[m.piece]/10:0)+(m.promotion?8000:0)}
function quiet(a,b,d){if(Date.now()>stop)throw 0;var s=val();if(s>=b||!d)return s;if(s>a)a=s;var m=order(g.moves({verbose:true}).filter(function(x){return x.captured})),i;for(i=0;i<m.length;i++){g.move(m[i]);var v=-quiet(-b,-a,d-1);g.undo();if(v>=b)return v;if(v>a)a=v}return a}
function find(d,a,b){if(Date.now()>stop)throw 0;var m=g.moves({verbose:true}),i,v;if(!m.length)return g.in_check()?-1e5-d:0;if(!d)return quiet(a,b,3);order(m);for(i=0;i<m.length;i++){g.move(m[i]);v=-find(d-1,-b,-a);g.undo();if(v>=b)return v;if(v>a)a=v}return a}
onmessage=function(e){var t=Date.now(),L=e.data.lv,best,d,i;g=new Chess(e.data.fen);stop=t+[400,1300,3200][L];var m=order(g.moves({verbose:true})),fen=e.data.fen;best=m[0];
  try{for(d=0;d<[1,3,6][L];d++){var a=-1e9,top=-1e9,b=null,list=[],n=L?6:110;for(i=0;i<m.length;i++){g.move(m[i]);var v=-find(d,-1e9,n-a),w2=v+Math.random()*n;g.undo();list.push([v,m[i]]);if(v>a)a=v;if(w2>top){top=w2;b=m[i]}}best=b;m=list.sort(function(x,y){return y[0]-x[0]}).map(function(x){return x[1]});if(a>9e4)break}}catch(x){if(x!==0)throw x}
  setTimeout(function(){postMessage({id:e.data.id,m:{from:best.from,to:best.to,promotion:best.promotion}})},Math.max(0,450-(Date.now()-t)))};
