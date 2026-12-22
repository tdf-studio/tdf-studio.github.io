import './i18n.mjs';

(function(){
var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Preserve the three-part studio slogan in every supported language. */
const headline = document.getElementById('headline');
function renderHeadline() {
  const sentences = headline.textContent.match(/[^.!?]+[.!?]?/g) ?? [headline.textContent];
  headline.replaceChildren(...sentences.map(sentence => {
    const line = document.createElement('span');
    line.className = 'headline-line';
    line.textContent = sentence.trim();
    return line;
  }));
}
if (headline) { renderHeadline(); document.addEventListener('tdf-language', renderHeadline); }


/* mobile menu */
var bg=document.getElementById('burger'),navEl=document.getElementById('nav');
bg.addEventListener('click',function(){var o=navEl.classList.toggle('open');bg.setAttribute('aria-expanded',o);});
document.addEventListener('keydown',function(event){
  if(event.key==='Escape' && navEl.classList.contains('open')){
    navEl.classList.remove('open'); bg.setAttribute('aria-expanded','false'); bg.focus();
  }
});
document.querySelectorAll('#navlist a').forEach(function(a){a.addEventListener('click',function(){navEl.classList.remove('open');bg.setAttribute('aria-expanded','false');});});

/* nav background on scroll */
var nav=document.getElementById('nav');
function onScroll(){nav.classList.toggle('solid',window.scrollY>40);}
window.addEventListener('scroll',onScroll,{passive:true});onScroll();

/* The subtle constellation responds to the pointer within the hero. */
var mouse={x:-9999,y:-9999};
window.addEventListener('pointermove',function(e){mouse.x=e.clientX;mouse.y=e.clientY;},{passive:true});

/* starfield with constellation lines */
var cv=document.getElementById('sky'),ctx=cv.getContext('2d'),W,H,DPR=Math.min(window.devicePixelRatio||1,2),pts=[];
function resize(){W=cv.width=innerWidth*DPR;H=cv.height=innerHeight*DPR;cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';
  var n=Math.round(Math.min(130,innerWidth*innerHeight/11000));pts=[];
  for(var i=0;i<n;i++)pts.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.18*DPR,vy:(Math.random()-.5)*.18*DPR,r:(Math.random()*1.4+.3)*DPR,t:Math.random()*6.28,c:Math.random()<.12?1:0});}
resize();window.addEventListener('resize',resize);
var LINK=130*DPR;
function frame(){
  if(document.hidden || window.scrollY>innerHeight){if(!reduce)requestAnimationFrame(frame);return;}
  ctx.clearRect(0,0,W,H);
  var mx=mouse.x*DPR,my=mouse.y*DPR;
  for(var i=0;i<pts.length;i++){var p=pts[i];
    if(!reduce){p.x+=p.vx;p.y+=p.vy;p.t+=.02;}
    if(p.x<0)p.x=W;if(p.x>W)p.x=0;if(p.y<0)p.y=H;if(p.y>H)p.y=0;
    var dxm=p.x-mx,dym=p.y-my,dm=Math.sqrt(dxm*dxm+dym*dym);
    if(dm<160*DPR&&!reduce){p.x+=dxm/dm*0.6;p.y+=dym/dm*0.6;}
    for(var j=i+1;j<pts.length;j++){var q=pts[j],dx=p.x-q.x,dy=p.y-q.y,d=dx*dx+dy*dy;
      if(d<LINK*LINK){var a=(1-Math.sqrt(d)/LINK)*.22;ctx.strokeStyle='rgba(46,224,200,'+a+')';ctx.lineWidth=DPR*.7;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke();}}
    var tw=.55+.45*Math.sin(p.t);
    ctx.fillStyle=p.c?'rgba(255,200,87,'+tw+')':'rgba(230,240,255,'+(tw*.85)+')';
    ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.283);ctx.fill();
  }
  if(!reduce)requestAnimationFrame(frame);
}
frame();

/* BassLab live tab (samo na stranicama koje imaju #tabsvg) */
if(document.getElementById('tabsvg')){
var svg=document.getElementById('tabsvg'),NS='http://www.w3.org/2000/svg';
var strings=['G','D','A','E'],y0=110,gap=52,x0=78,x1=570;
var paths=[];
strings.forEach(function(s,i){
  var y=y0+i*gap,t=document.createElementNS(NS,'text');t.setAttribute('x',50);t.setAttribute('y',y+5);t.setAttribute('fill','#5F8B95');t.setAttribute('font-size','15');t.setAttribute('font-family','monospace');t.textContent=s;svg.appendChild(t);
  var p=document.createElementNS(NS,'path');p.setAttribute('class','string');p.setAttribute('d','M'+x0+' '+y+' L'+x1+' '+y);svg.appendChild(p);paths.push({el:p,y:y,amp:0});
});
for(var b=0;b<=4;b++){var l=document.createElementNS(NS,'line'),x=x0+b*(x1-x0)/4;l.setAttribute('x1',x);l.setAttribute('x2',x);l.setAttribute('y1',y0-14);l.setAttribute('y2',y0+3*gap+14);l.setAttribute('stroke','#3E6670');l.setAttribute('opacity','.5');svg.appendChild(l);}
var seq=[[3,'3'],[3,'5'],[2,'3'],[2,'5'],[1,'2'],[1,'5'],[2,'7'],[3,'5'],[3,'3'],[2,'5'],[1,'7'],[0,'9']];
var notes=seq.map(function(n,i){
  var x=x0+30+i*(x1-x0-50)/(seq.length-1),y=y0+n[0]*gap,g=document.createElementNS(NS,'g');g.setAttribute('class','note');
  var r=document.createElementNS(NS,'rect');r.setAttribute('x',x-13);r.setAttribute('y',y-13);r.setAttribute('width',26);r.setAttribute('height',26);r.setAttribute('rx',6);
  var t=document.createElementNS(NS,'text');t.setAttribute('x',x);t.setAttribute('y',y+5);t.textContent=n[1];
  g.appendChild(r);g.appendChild(t);svg.appendChild(g);return {g:g,x:x,s:n[0],hit:false};
});
var glowL=document.createElementNS(NS,'line');glowL.setAttribute('class','playglow');var ph=document.createElementNS(NS,'line');ph.setAttribute('class','playhead');
[glowL,ph].forEach(function(l){l.setAttribute('y1',y0-30);l.setAttribute('y2',y0+3*gap+30);svg.appendChild(l);});
var start=performance.now(),DUR=6000;
function tab(now){
  var k=((now-start)%DUR)/DUR,x=x0-10+k*(x1-x0+20);
  glowL.setAttribute('x1',x);glowL.setAttribute('x2',x);ph.setAttribute('x1',x);ph.setAttribute('x2',x);
  if(k<0.01)notes.forEach(function(n){n.hit=false;n.g.classList.remove('done','hit');});
  notes.forEach(function(n){
    if(!n.hit&&x>=n.x){n.hit=true;n.g.classList.add('hit');paths[n.s].amp=9;(function(g){setTimeout(function(){g.classList.remove('hit');g.classList.add('done');},260);})(n.g);}
  });
  paths.forEach(function(p){
    if(p.amp>0.2){var d='M'+x0+' '+p.y;for(var xx=x0;xx<=x1;xx+=10){var env=Math.sin(Math.PI*(xx-x0)/(x1-x0));d+=' L'+xx+' '+(p.y+Math.sin(xx*.09+now*.05)*p.amp*env);}p.el.setAttribute('d',d);p.el.setAttribute('class','string vib');p.amp*=0.93;}
    else if(p.amp!==0){p.el.setAttribute('d','M'+x0+' '+p.y+' L'+x1+' '+p.y);p.el.setAttribute('class','string');p.amp=0;}
  });
  if(!reduce)requestAnimationFrame(tab);
}
requestAnimationFrame(tab);
}


/* Lab family animations */
(function(){
var NS='http://www.w3.org/2000/svg';
function el(t,a,p){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e;}
function onScreen(svg,fn){var vis=false;new IntersectionObserver(function(es){vis=es[0].isIntersecting;},{threshold:0}).observe(svg);
  function loop(now){if(vis||!fn.once){fn(now);fn.once=true;}if(!reduce)requestAnimationFrame(loop);}requestAnimationFrame(loop);}

/* DrumLab: scrolling notation */
var ds=document.getElementById('drumsvg');
if(ds){
  var lanes=[{n:'CRASH',y:95,c:'cym'},{n:'HI-HAT',y:160,c:'cym'},{n:'SNARE',y:225,c:'drum'},{n:'KICK',y:290,c:'drum'}],HX=200,STEP=34,STEPS=32;
  var lbls=[],lines=[];
  lanes.forEach(function(l){lines.push(el('line',{'class':'dlane',x1:40,x2:600,y1:l.y,y2:l.y},ds));lbls.push(el('text',{'class':'dlbl',x:HX+12,y:l.y-12},ds));lbls[lbls.length-1].textContent=l.n;});
  el('line',{'class':'hitglow',x1:HX,x2:HX,y1:60,y2:325},ds);el('line',{'class':'hitline',x1:HX,x2:HX,y1:60,y2:325},ds);
  var pat=[];for(var i=0;i<STEPS;i++){
    if(i%2===0&&i!==0&&i!==16)pat.push([1,i]);
    if(i%8===4)pat.push([2,i]);
    if(i===0||i===16)pat.push([0,i]);
    if(i===0||i===7||i===8||i===10||i===16||i===23||i===24||i===27)pat.push([3,i]);
    if(i===30)pat.push([2,i]);if(i===31)pat.push([2,i]);
  }
  var syms=pat.map(function(p){var L=lanes[p[0]],g=el('g',{'class':'dsym'},ds);
    if(L.c==='cym'){el('path',{d:'M-8 -8 L8 8 M8 -8 L-8 8',stroke:'#FFD3CC','stroke-width':2.6,'stroke-linecap':'round'},g);if(p[0]===0)el('path',{d:'M-6 -16 L0 -22 L6 -16',stroke:'#FF8A7D','stroke-width':2.2,fill:'none','stroke-linecap':'round'},g);}
    else el('ellipse',{cx:0,cy:0,rx:10,ry:7.5,fill:'#FF6B5B',transform:'rotate(-20)',style:'filter:drop-shadow(0 0 6px rgba(255,107,91,.8))'},g);
    return {g:g,lane:p[0],step:p[1],lx:9999};});
  var t0=performance.now(),SPD=0.17,LOOP=STEPS*STEP;
  onScreen(ds,function(now){var off=((now-t0)*SPD)%LOOP;
    syms.forEach(function(s){var x=HX+((s.step*STEP-off)%LOOP+LOOP)%LOOP;if(x>LOOP){x-=LOOP;}
      var y=lanes[s.lane].y;s.g.setAttribute('transform','translate('+x+' '+y+')');s.g.style.opacity=x<HX-2?Math.max(0,.35+(x-40)/400):1;
      if(s.lx>HX&&x<=HX){s.g.classList.add('hit');(function(g,ln){lines[ln].classList.add('vib');lbls[ln].classList.add('on');setTimeout(function(){g.classList.remove('hit');lines[ln].classList.remove('vib');lbls[ln].classList.remove('on');},170);})(s.g,s.lane);}
      s.lx=x;});
  });
}

/* PianoLab: falling notes */
var ps=document.getElementById('pianosvg');
if(ps){
  var defs=el('defs',{},ps),g1=el('linearGradient',{id:'pnGrad',x1:0,y1:0,x2:0,y2:1},defs);el('stop',{offset:0,'stop-color':'#B9D0FF'},g1);el('stop',{offset:1,'stop-color':'#5C8BFF'},g1);
  var g2=el('linearGradient',{id:'pnGrad2',x1:0,y1:0,x2:0,y2:1},defs);el('stop',{offset:0,'stop-color':'#8FA8FF'},g2);el('stop',{offset:1,'stop-color':'#3E5FD8'},g2);
  var KY=290,W=600/14,isB=[0,1,0,1,0,0,1,0,1,0,1,0],wIdx=[0,0,1,1,2,3,3,4,4,5,5,6];
  function kx(s){var o=Math.floor(s/12),n=s%12,w=(o*7+wIdx[n]);return isB[n]?{x:(w+1)*W-W*0.31,w:W*0.62,b:1}:{x:w*W+2,w:W-4,b:0};}
  for(var y=0;y<8;y++)el('line',{x1:0,x2:600,y1:y*40,y2:y*40,stroke:'#1A2547','stroke-width':1},ps);
  var notesG=el('g',{},ps),keys={};
  for(var s2=0;s2<24;s2++){if(!isB[s2%12]){var k=kx(s2);keys[s2]=el('rect',{'class':'pk-w',x:k.x-2,y:KY,width:W,height:92,rx:4},ps);}}
  for(var s3=0;s3<24;s3++){if(isB[s3%12]){var k3=kx(s3);keys[s3]=el('rect',{'class':'pk-b',x:k3.x,y:KY,width:k3.w,height:56,rx:3},ps);}}
  el('rect',{x:0,y:KY-3,width:600,height:4,fill:'#7CA8FF',style:'filter:drop-shadow(0 0 8px rgba(124,168,255,.9))'},ps);
  var mel=[[0,0,1],[4,1,1],[7,2,1],[12,3,1],[11,4,.5],[12,4.5,.5],[14,5,1],[16,6,2],[9,8,1],[12,9,1],[16,10,1],[21,11,1],[19,12,1],[17,13,.5],[18,13.5,.5],[16,14,1],[14,15,1],[0,8,4],[7,8,4],[5,12,4],[10,6,1]];
  var BEAT=480,PX=90,L=16;
  var pn=mel.map(function(m){var k=kx(m[0]);return {s:m[0],st:m[1],len:m[2],r:el('rect',{'class':'pn'+(k.b?' blk':''),x:k.x+(k.b?1:3),width:k.w-(k.b?2:6),rx:6},notesG)};});
  var t1=performance.now();
  onScreen(ps,function(now){var b=((now-t1)/BEAT)%L,act={};
    pn.forEach(function(n){var d=n.st-b;if(d<-n.len)d+=L;var bottom=KY-d*PX,h=n.len*PX-6,top=bottom-h;
      if(bottom>KY){var cut=bottom-KY;h-=cut;bottom=KY;}
      if(h<=0||top>KY){n.r.style.display='none';}else{n.r.style.display='';n.r.setAttribute('y',bottom-h);n.r.setAttribute('height',h);}
      if(d<=0&&d>-n.len)act[n.s]=1;});
    for(var s in keys){var on=!!act[s];var c=keys[s].getAttribute('class').split(' ')[0];keys[s].setAttribute('class',c+(on?' on':''));}
  });
}

/* TamburicaLab: tab with tremolo */
var ts=document.getElementById('tambsvg');
if(ts){
  var ty0=120,tgap=46,tx0=60,tx1=570,tp=[];
  for(var i2=0;i2<4;i2++){var yy=ty0+i2*tgap;tp.push({el:el('path',{'class':'tstr',d:'M'+tx0+' '+yy+' L'+tx1+' '+yy},ts),y:yy,amp:0});}
  el('circle',{cx:300,cy:190,r:150,fill:'none',stroke:'#FFB347','stroke-opacity':.06,'stroke-width':40},ts);
  var tseq=[[0,'0'],[0,'2'],[1,'3'],[0,'5'],[0,'3'],[1,'5'],[2,'2'],[1,'3'],[0,'7'],[0,'5'],[1,'3'],[2,'5']];
  var tn=tseq.map(function(n,i){var x=tx0+34+i*(tx1-tx0-60)/(tseq.length-1),y=ty0+n[0]*tgap,g=el('g',{'class':'tnote'},ts);
    el('circle',{cx:x,cy:y,r:14},g);var t=el('text',{x:x,y:y+5},g);t.textContent=n[1];
    el('path',{'class':'trem',d:'M'+(x-7)+' '+(y-30)+' l14 -5 M'+(x-7)+' '+(y-24)+' l14 -5 M'+(x-7)+' '+(y-18)+' l14 -5'},g);
    return {g:g,x:x,s:n[0],hit:false};});
  var tgl=el('line',{'class':'tglow',y1:ty0-40,y2:ty0+3*tgap+30},ts),tph=el('line',{'class':'tph',y1:ty0-40,y2:ty0+3*tgap+30},ts);
  var t2=performance.now(),TD=6500;
  onScreen(ts,function(now){var k=((now-t2)%TD)/TD,x=tx0-10+k*(tx1-tx0+20);
    tgl.setAttribute('x1',x);tgl.setAttribute('x2',x);tph.setAttribute('x1',x);tph.setAttribute('x2',x);
    if(k<0.01)tn.forEach(function(n){n.hit=false;n.g.classList.remove('done','hit');});
    tn.forEach(function(n){if(!n.hit&&x>=n.x){n.hit=true;n.g.classList.add('hit');tp[n.s].amp=6;(function(g){setTimeout(function(){g.classList.remove('hit');g.classList.add('done');},300);})(n.g);}});
    tp.forEach(function(p){if(p.amp>0.2){var d='M'+tx0+' '+p.y;for(var xx=tx0;xx<=tx1;xx+=8){var env=Math.sin(Math.PI*(xx-tx0)/(tx1-tx0));d+=' L'+xx+' '+(p.y+Math.sin(xx*.16+now*.09)*p.amp*env);}p.el.setAttribute('d',d);p.el.setAttribute('class','tstr vib');p.amp*=0.95;}
      else if(p.amp!==0){p.el.setAttribute('d','M'+tx0+' '+p.y+' L'+tx1+' '+p.y);p.el.setAttribute('class','tstr');p.amp=0;}});
  });
}

/* GuitarLab: chord shapes */
var gs=document.getElementById('guitarsvg');
if(gs){
  var gx0=90,fw=100,gy0=70,sg=32;
  for(var f=0;f<=5;f++)el('line',{'class':f?'gfret':'gnut',x1:gx0+f*fw,x2:gx0+f*fw,y1:gy0-6,y2:gy0+5*sg+6},gs);
  for(var st=0;st<6;st++)el('line',{'class':'gstr',x1:gx0,x2:gx0+5*fw+20,y1:gy0+st*sg,y2:gy0+st*sg,'stroke-width':1+st*0.35},gs);
  [3,5].forEach(function(f){el('circle',{cx:gx0+(f-.5)*fw,cy:gy0+2.5*sg,r:6,fill:'#4A3F78'},gs);});
  var name=el('text',{'class':'gname',x:505,y:282},gs);
  var chords=[['C',[[2,1],[4,2],[5,3]]],['G',[[6,3],[5,2],[1,3]]],['Am',[[4,2],[3,2],[2,1]]],['F',[[6,1],[5,3],[4,3],[3,2],[2,1],[1,1]]]];
  var dots=[];for(var dd=0;dd<6;dd++)dots.push(el('circle',{'class':'gdot off',r:11,cx:0,cy:0},gs));
  var ci=-1;
  function show(){ci=(ci+1)%chords.length;var c=chords[ci];name.textContent=c[0];
    dots.forEach(function(d,i){var p=c[1][i];if(!p){d.setAttribute('class','gdot off');return;}d.setAttribute('class','gdot off');
      d.setAttribute('cx',gx0+(p[1]-.5)*fw);d.setAttribute('cy',gy0+(p[0]-1)*sg);(function(d){setTimeout(function(){d.setAttribute('class','gdot');},80+i*90);})(d);});}
  show();if(!reduce)setInterval(show,1900);
}
})();

/* Star Dice video: play only when visible */
var vid=document.querySelector('.sd video');
if(vid){if(reduce){vid.removeAttribute('autoplay');vid.pause();}
  new IntersectionObserver(function(es){es.forEach(function(e){if(reduce)return;if(e.isIntersecting)vid.play().catch(function(){});else vid.pause();});}).observe(vid);}


/* phone trailers: lazy-load and play when visible */
var tvs=document.querySelectorAll('video.tv');
var tio=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;
  if(e.isIntersecting){if(!reduce){if(!v.src){v.src=v.dataset.src;}v.play().catch(function(){});}}else{v.pause();}});},{threshold:.35});
tvs.forEach(function(v){tio.observe(v);});
/* trailer modal */
var modal=document.getElementById('modal');
if(modal){var mv=modal.querySelector('video');
function openT(src){if(modal.open)return;mv.src=src;modal.showModal();mv.muted=false;mv.play().catch(function(){mv.muted=true;return mv.play();}).catch(function(){});}
modal.addEventListener('close',function(){mv.pause();mv.removeAttribute('src');mv.load();});
document.querySelectorAll('[data-trailer]').forEach(function(el){
  el.addEventListener('click',function(e){e.preventDefault();openT(el.dataset.trailer);});
  el.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openT(el.dataset.trailer);}});
});
modal.addEventListener('click',function(e){if(e.target===modal||e.target.classList.contains('x'))modal.close();});

}
/* Star Dice stars and sparks (removed) */
if(false){
var st=document.getElementById('stars');
for(var s=0;s<40;s++){var e=document.createElement('i');e.style.left=Math.random()*100+'%';e.style.top=Math.random()*100+'%';e.style.animationDelay=(Math.random()*3)+'s';if(Math.random()<.3){e.style.width=e.style.height='3px';}st.appendChild(e);}
var sp=document.getElementById('sparks');
for(var k2=0;k2<14;k2++){var q=document.createElement('span');q.className='spark';q.style.left='50%';q.style.top='50%';var ang=Math.random()*6.28,dist=90+Math.random()*120;q.style.setProperty('--dx',Math.cos(ang)*dist+'px');q.style.setProperty('--dy',Math.sin(ang)*dist+'px');q.style.animationDelay=(Math.random()*2.8)+'s';if(Math.random()<.4)q.style.background=q.style.boxShadow='#8FB4FF';sp.appendChild(q);}
}
})();
