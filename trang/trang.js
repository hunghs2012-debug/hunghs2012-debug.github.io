/* Từ điểm mực đến tấm biển. Phần riêng của trang; bộ máy cuộn nằm ở scrollcraft.js và không sửa. */
(function(){
'use strict';
var doc=document, de=doc.documentElement, $=function(s,r){return (r||doc).querySelector(s)}, $$=function(s,r){return Array.prototype.slice.call((r||doc).querySelectorAll(s))};
var giam=matchMedia('(prefers-reduced-motion: reduce)').matches;
var clamp=function(v,a,b){return v<a?a:v>b?b:v}, c01=function(v){return clamp(v,0,1)};
var muot=function(a,b,v){var t=c01((v-a)/(b-a));return t*t*(3-2*t)};
if(window.ScrollCraft) ScrollCraft.mount(doc.body);
var P=function(el){return parseFloat(el.style.getPropertyValue('--sc-p'))||0};
var W=innerWidth,H=innerHeight;

/* ---------- thang kiểm màu ---------- */
var thanh=$('.thanh'), oMau={c:$('.o-c'),m:$('.o-m'),y:$('.o-y'),k:$('.o-k')}, nhom={};
function doNhom(){
  nhom={};
  $$('[data-nhom]').forEach(function(s){
    var r=s.getBoundingClientRect(),t=r.top+scrollY,b=t+r.height,n=s.getAttribute('data-nhom');
    if(!nhom[n]) nhom[n]={t:t,b:b}; else{nhom[n].t=Math.min(nhom[n].t,t);nhom[n].b=Math.max(nhom[n].b,b)}
  });
}
var lienHe=$('#lien-he'), hero=$('#top');
function ve_thanh(y){
  for(var n in nhom) oMau[n].style.setProperty('--d',c01((y+H*.55-nhom[n].t)/Math.max(nhom[n].b-nhom[n].t-H*.45,1)).toFixed(3));
  var rong=W>=860, sauHero=y>H*(rong?0.0:0.72), cuoi=!rong && lienHe.getBoundingClientRect().top<H*.5;
  thanh.classList.toggle('hien',(sauHero||rong)&&!cuoi);
}

/* ---------- 1. canh màu ---------- */
var nguoi=$('.canh__nguoi'), phieu=$('.canh__o'), muc=$('.canh__muc'), vao=giam?0:1, batDau=0;
function doPhieu(){ if(W<860) muc.style.setProperty('--phieu',phieu.offsetHeight+'px'); else muc.style.removeProperty('--phieu'); }
function tach(t){ return Math.pow(t,1.25)*4.4 }
var tachCu=-1;
function ve_canh(){
  var v=giam?0:(vao+tach(c01((P(hero)-.04)/.96)));
  if(Math.abs(v-tachCu)>.002){ nguoi.style.setProperty('--tach',v.toFixed(3)); tachCu=v }
}
function moMan(ts){
  if(giam||vao<=0) return;
  if(!batDau) batDau=ts;
  var t=c01((ts-batDau-260)/1500); vao=Math.pow(1-t,3.2); if(t>=1) vao=0;
}

/* ---------- 4. soi lúp: tram CMYK ---------- */
var lup=(function(){
  var sec=$('#diem-muc'), cv=$('.lup__kinh'), gl=null, prog, U={}, san=false, dangTai=false, cur=-1, dich=0, hong=false;
  var IW=1400, IH=1050, F=[637,463], BIEN=[632,548], PITCH=4.15, Z0=1, S1=1, TX=0, TY=0, DPR=1;
  var VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var FS='#extension GL_OES_standard_derivatives : enable\nprecision highp float;'+
  'uniform vec2 uRes,uRel,uPimg,uImg,uF;uniform float uS,uPitch,uMix,uFlat,uLan,uCay,uDot;uniform vec4 uInk;uniform vec3 uGiay;uniform sampler2D uA,uM;'+
  'float tram(vec2 q,float g,vec2 ph,float cov){float s=sin(g),c=cos(g);vec2 u=mat2(c,-s,s,c)*q+ph;'+
  'vec2 f=u-floor(u+.5);float d=length(f);float w=length(vec2(dFdx(u.x),dFdy(u.x)))*.75+1e-4;'+
  'float r=cov<.785?sqrt(cov*.3183):mix(.5,.74,(cov-.785)/.215);return cov<.004?0.:1.-smoothstep(r-w,r+w,d);}'+
  'vec3 canh(vec2 p){vec2 uv=p/uImg;vec3 c=texture2D(uA,clamp(uv,vec2(.002,.004),vec2(.998))).rgb;'+
  'vec2 pv=vec2(.45*uImg.x,uImg.y*1.02);vec2 pt=pv+(p-pv)/uCay;vec2 ut=pt/uImg;'+
  'if(ut.y>.66){float m=texture2D(uM,clamp(ut,vec2(.002),vec2(.998))).r;c=mix(c,texture2D(uA,clamp(ut,vec2(.002),vec2(.998))).rgb,m);}return c;}'+
  'void main(){vec2 d=(vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)-.5*uRes)/uS;vec2 rel=uRel+d;vec2 p=uPimg+d;'+
  'vec3 c=canh(p);float k=1.-max(c.r,max(c.g,c.b));float K=k*k*.9+k*.06;vec3 cmy=clamp((1.-c-K)/(1.-K),0.,1.);'+
  'vec2 q=rel/uPitch;float lan=1.-smoothstep(uLan,uLan+.9,length(q));'+
  'float cC=mix(.30,cmy.r,uFlat)*uInk.x*lan,cM=mix(uDot,cmy.g,uFlat)*uInk.y*max(lan,step(length(q),.52)),cY=mix(.34,cmy.b,uFlat)*uInk.z*lan,cK=mix(.10,K,uFlat)*uInk.w*lan;'+
  'vec3 o=uGiay;'+
  'o*=mix(vec3(1.),vec3(1.,.93,.0),tram(q,0.,vec2(.38,.22),cY));'+
  'o*=mix(vec3(1.),vec3(.0,.64,.90),tram(q,.2617994,vec2(.30,-.34),cC));'+
  'o*=mix(vec3(1.),vec3(.90,.0,.49),tram(q,1.3089969,vec2(0.),cM));'+
  'o*=mix(vec3(1.),vec3(.09,.09,.11),tram(q,.7853982,vec2(-.22,.40),cK));'+
  'gl_FragColor=vec4(mix(o,c,uMix),1.);}';
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
  function tx(u,img){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);
    [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(function(w){gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE)});
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)}
  function anh(s){return new Promise(function(ok,no){var i=new Image();i.decoding='async';i.onload=function(){ok(i)};i.onerror=no;i.src=s})}
  function tai(){
    if(dangTai||hong) return; dangTai=true;
    Promise.all([anh('anh/trang/bien.webp'),anh('anh/trang/bien-cay.webp')]).then(function(a){
      gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'high-performance'});
      if(!gl||!gl.getExtension('OES_standard_derivatives')) throw new Error('khong co webgl');
      prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);
      if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw new Error('link');
      gl.useProgram(prog);
      var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
      var l=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,2,gl.FLOAT,false,0,0);
      ['uRes','uRel','uPimg','uImg','uF','uS','uPitch','uMix','uFlat','uLan','uCay','uDot','uInk','uGiay','uA','uM'].forEach(function(n){U[n]=gl.getUniformLocation(prog,n)});
      tx(0,a[0]);tx(1,a[1]);gl.uniform1i(U.uA,0);gl.uniform1i(U.uM,1);
      cv.addEventListener('webglcontextlost',function(e){e.preventDefault();hong=true;san=false;sec.classList.remove('co-gl')});
      san=true;sec.classList.add('co-gl');do_();cur=-1;
    }).catch(function(e){hong=true;sec.classList.remove('co-gl');cv.style.display='none';if(window.console)console.info('lup:',e&&e.message)});
  }
  function do_(){
    var w=cv.clientWidth||W,h=cv.clientHeight||H; DPR=Math.min(devicePixelRatio||1,w<860?2:1.5);
    if(san){cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);gl.viewport(0,0,cv.width,cv.height)}
    var doc_=w/h<1;
    S1=doc_?Math.max(w*.87/470,h*.60/IH):Math.max(w/IW,h/IH)*1.12;
    var cx=(doc_?.5:.64)*w, cy=(doc_?.62:.54)*h;
    var x0=cx-BIEN[0]*S1, y0=cy-BIEN[1]*S1;
    if(y0+IH*S1<h) y0=h-IH*S1;
    if(!doc_){x0=clamp(x0,w-IW*S1,0);y0=Math.min(y0,0)}
    TX=x0;TY=y0;
    Z0=(w<860?.80*w:.40*Math.min(w,1100))/(PITCH*S1);
    cur=-1;
  }
  function ve(p){
    var w=cv.width,h=cv.height;
    var e=giam?1:c01((p-.11)/(.80-.11)); e=e*e*(3-2*e)*.35+e*.65;
    var z=Math.exp(Math.log(Z0)*(1-e)), s=S1*z;
    var ox=(TX+F[0]*S1)-cv.clientWidth/2, oy=(TY+F[1]*S1)-cv.clientHeight/2, o=muot(.1,1,e);
    var rx=-ox*o/s, ry=-oy*o/s;
    gl.uniform2f(U.uRes,w,h);gl.uniform1f(U.uS,s*DPR);gl.uniform2f(U.uRel,rx,ry);gl.uniform2f(U.uPimg,F[0]+rx,F[1]+ry);
    gl.uniform2f(U.uImg,IW,IH);gl.uniform1f(U.uPitch,PITCH);
    gl.uniform1f(U.uDot,giam?.42:.006+.40*muot(0,.1,p));
    gl.uniform1f(U.uFlat,giam?1:muot(.2,.42,p));
    gl.uniform1f(U.uLan,giam?9999:-.62+Math.pow(Math.max(0,(p-.105)/.5),1.6)*280);
    gl.uniform4f(U.uInk,giam?1:muot(.15,.24,p),1,giam?1:muot(.21,.30,p),giam?1:muot(.28,.38,p));
    gl.uniform1f(U.uMix,giam?.9:.80*muot(.72,.84,p));
    gl.uniform1f(U.uCay,giam?1.02:1.02+.075*muot(.55,1,p));
    gl.uniform3f(U.uGiay,.961,.969,.973);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {
    do_:do_,
    nhip:function(y){
      var r=sec.getBoundingClientRect();
      if(r.top<H*2.2&&r.bottom>-H) tai();
      if(!san) return;
      if(r.top>H||r.bottom<0) return;
      dich=P(sec); if(cur<0) cur=dich; 
      var d=dich-cur, moi=Math.abs(d)<.0004?dich:cur+d*(giam?1:.24);
      if(moi===cur&&this.ve) return;
      cur=moi; ve(cur); this.ve=true;
      $('.lup__san').setAttribute('data-sc-verify-state',cur.toFixed(2));
    },
    buoc:function(){this.ve=false}
  };
})();

/* ---------- 5. bày tờ: chiều sâu từng vật, kéo ngang bằng tay ---------- */
var ban=(function(){
  var sec=$('#du-an'), rail=$('.rail'), to=$$('.to-in'), san=$('.ban__san'), vat=$$('[data-sau]').map(function(v){return{el:v,s:parseFloat(v.getAttribute('data-sau')),to:v.closest('.to-in')}}), lon=$$('.to-in__lon'), cu=-1;
  function nhip(){
    var r=sec.getBoundingClientRect(); if(r.top>H||r.bottom<0) return;
    var p=P(sec); if(p===cu) return; cu=p;
    if(giam) return;
    var lech=new Map();
    to.forEach(function(t){var b=t.getBoundingClientRect();lech.set(t,b.left+b.width/2-W/2)});
    vat.forEach(function(v){v.el.style.setProperty('--x',clamp(lech.get(v.to)*v.s,-190,190).toFixed(1)+'px')});
    lon.forEach(function(l){l.style.setProperty('--x',clamp(lech.get(l.parentNode)*.22,-260,260).toFixed(1)+'px')});
  }
  function toi(i){
    var t=to[i]; if(!t) return;
    if(giam){ scrollTo({top:sec.getBoundingClientRect().top+scrollY,behavior:'auto'}); san.scrollLeft=t.offsetLeft+t.offsetWidth/2-W/2; return }
    var over=rail.scrollWidth-W, x=t.offsetLeft+t.offsetWidth/2-W/2, tr=sec.offsetHeight-H, top=sec.getBoundingClientRect().top+scrollY;
    scrollTo({top:top+c01(x/Math.max(over,1))*tr,behavior:'auto'});
  }
  /* vuốt ngang trên bàn thì tờ đi theo tay */
  var id=null,x0=0,y0=0,khoa=false,tl=1,v=0,xt=0,tt=0,raf=0;
  san.addEventListener('pointerdown',function(e){if(giam||e.pointerType==='mouse')return;id=e.pointerId;x0=xt=e.clientX;y0=e.clientY;tt=e.timeStamp;khoa=false;v=0;cancelAnimationFrame(raf);
    tl=(sec.offsetHeight-H)/Math.max(rail.scrollWidth-W,1)});
  san.addEventListener('pointermove',function(e){if(e.pointerId!==id)return;
    if(!khoa){if(Math.abs(e.clientX-x0)<9)return;if(Math.abs(e.clientX-x0)<Math.abs(e.clientY-y0)){id=null;return}khoa=true}
    var dx=e.clientX-xt,dt=Math.max(e.timeStamp-tt,1);scrollBy(0,-dx*tl);v=.7*v+.3*(dx/dt);xt=e.clientX;tt=e.timeStamp});
  function tha(e){if(e.pointerId!==id)return;id=null;if(!khoa)return;
    var t=performance.now();(function troi(n){var dt=Math.min(n-t,40);t=n;v*=Math.pow(.994,dt);if(Math.abs(v)<.02)return;scrollBy(0,-v*dt*tl);raf=requestAnimationFrame(troi)})(t)}
  san.addEventListener('pointerup',tha);san.addEventListener('pointercancel',tha);
  san.addEventListener('click',function(e){if(khoa){e.preventDefault();e.stopPropagation();khoa=false}},true);
  /* bàn phím đi tới đâu thì tờ đó ra giữa */
  rail.addEventListener('focusin',function(e){
    if(!e.target.matches(':focus-visible')) return;
    var t=e.target.closest('.to-in'), b=e.target.getBoundingClientRect();
    if(t&&(b.left<0||b.right>W)) toi(to.indexOf(t));
  });
  return {nhip:nhip,toi:toi,buoc:function(){cu=-1}};
})();

/* ---------- 7. xòe quạt ---------- */
var quat=(function(){
  var sec=$('#hanh-trinh'), ol=$('.quat__la'), la=$$('li',ol), n=la.length, cu=-9, sanQ=$('.quat__san');
  la.forEach(function(l,i){l.style.setProperty('--i',i)});
  return {nhip:function(){
    var r=sec.getBoundingClientRect(); if(r.top>H||r.bottom<0) return;
    var t=c01((P(sec)-.03)/.94)*(n-1), k=Math.floor(t), f=t-k, pos=k+muot(.18,.82,f);
    if(giam) pos=Math.round(t);
    if(Math.abs(pos-cu)<.0015) return; cu=pos;
    ol.style.setProperty('--pos',pos.toFixed(3));
    for(var i=0;i<n;i++){var xa=Math.abs(i-pos);la[i].style.zIndex=20-Math.round(xa*2);la[i].style.visibility=xa>4.4?'hidden':''}
    sanQ.setAttribute('data-sc-verify-state',pos.toFixed(1));
  }};
})();

/* ---------- 10. xén ---------- */
var xen=(function(){
  var sec=$('#lien-he'), the=$('.the__anh'), sanX=$('.xenf__san'), cu=-1;
  return {nhip:function(){
    var r=sec.getBoundingClientRect(); if(r.top>H*1.2) return;
    var p=P(sec); if(p===cu) return; cu=p;
    /* tấm mực cuối cùng trở về khớp trước khi dao cắt xuống */
    var t=giam?0:Math.pow(1-muot(0,.34,p),1.4)*3.2, c=giam?1:muot(.4,.78,p);
    the.style.setProperty('--tach',t.toFixed(3));
    sanX.style.setProperty('--cat',c.toFixed(3));
    sanX.setAttribute('data-sc-verify-state',c.toFixed(1));
  }};
})();

/* ---------- 8. lật phim: ảnh ra giữa thì lên màu ---------- */
if('IntersectionObserver' in window){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){e.target.classList.toggle('vao',e.isIntersecting)})},{rootMargin:'0px -12% 0px -12%',threshold:.45});
  $$('.phim__dai figure').forEach(function(f){io.observe(f)});
}else $$('.phim__dai figure').forEach(function(f){f.classList.add('vao')});

$('.phim__dai').addEventListener('focusin',function(e){if(e.target.matches(':focus-visible'))e.target.scrollIntoView({block:'nearest',inline:'center'})});

/* ---------- tốc độ cuộn làm lệch bản mực của đầu đề ---------- */
var lech=$$('.lech'), thay=new Set(), vt=0, yCu=scrollY;
if(!giam&&'IntersectionObserver' in window){
  var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)thay.add(e.target);else{thay.delete(e.target);e.target.style.textShadow=''}})});
  lech.forEach(function(l){io2.observe(l)});
}
function ve_lech(y){
  var d=y-yCu; yCu=y; vt+=(clamp(d*.22,-7,7)-vt)*.2; if(Math.abs(vt)<.05) vt=0;
  thay.forEach(function(l){l.style.textShadow=vt?(vt.toFixed(1)+'px 0 rgba(0,159,227,.8),'+(-vt).toFixed(1)+'px 0 rgba(230,0,126,.75)'):''});
}

/* ---------- nhịp chung ---------- */
var cuY=-1;
function nhip(ts){
  var y=scrollY;
  moMan(ts);
  if(y!==cuY||vao>0){ ve_thanh(y); }
  ve_canh(); lup.nhip(y); ban.nhip(); quat.nhip(); xen.nhip();
  if(!giam) ve_lech(y);
  cuY=y; requestAnimationFrame(nhip);
}
function doLai(){W=innerWidth;H=innerHeight;doPhieu();doNhom();lup.do_();lup.buoc();ban.buoc();cuY=-1}
var wCu=innerWidth;
addEventListener('resize',function(){ if(innerWidth===wCu&&Math.abs(innerHeight-H)<130&&W<860){return} wCu=innerWidth; doLai() });
addEventListener('load',doLai);
if(doc.fonts&&doc.fonts.ready) doc.fonts.ready.then(doLai);
doLai(); requestAnimationFrame(nhip);

/* ---------- hộp thoại, nút Quay lại của điện thoại đóng hộp ---------- */
var chong=[];
function mo(d){ if(d.open) return; d.showModal(); de.classList.add('khoa'); chong.push(d); try{history.scrollRestoration='manual';history.pushState({hop:chong.length},'')}catch(e){} }
function dongTren(tuLichSu){ var d=chong.pop(); if(!d) return; d.close(); if(!chong.length) de.classList.remove('khoa'); if(!tuLichSu){boQua++;try{history.back()}catch(e){boQua--}} }
var boQua=0, sauDong=null;
addEventListener('popstate',function(){
  if(boQua>0) boQua--; else if(chong.length) dongTren(true);
  if(!chong.length) try{history.scrollRestoration='auto'}catch(e){}
  if(sauDong){var f=sauDong;sauDong=null;f()}
});
$$('dialog').forEach(function(d){
  d.addEventListener('cancel',function(e){e.preventDefault();dongTren()});
  d.addEventListener('click',function(e){if(e.target===d&&d.id==='ban-do')dongTren()});
});
doc.addEventListener('click',function(e){var b=e.target.closest('[data-dong]');if(b)dongTren()});

/* ---------- bản đồ hồ sơ ---------- */
var BD=[
 ['Người','var(--muc-c)',[['Mở đầu','#top'],['Thương hiệu đã đồng hành','#thuong-hieu'],['Con số','#con-so'],['Giới thiệu','#gioi-thieu']]],
 ['Tác phẩm','var(--muc-m)',[['Từ điểm mực đến tấm biển','#diem-muc'],['Dự án tiêu biểu','#du-an'],['Hinode City, Vietracimex','#pj-1',1],['FLC Group','#pj-2',1],['DOJI Land','#pj-3',1],['Diana Unicharm','#pj-4',1],['Ấn phẩm nghỉ dưỡng & khách sạn','#pj-5',1],['Maxcare Hospice','#pj-6',1],['Hệ thống TTTM Vincom','#pj-7',1],['Flamingo Holding','#pj-8',1],['Infinity Group','#pj-9',1]]],
 ['Tay nghề','var(--muc-y)',[['Năng lực, công cụ, AI','#nang-luc'],['Hành trình 2009 – nay','#hanh-trinh'],['Học vấn','.hoc']]],
 ['Kết nối','var(--muc-k)',[['Truyền thông nội bộ, sự kiện, giải thưởng','#ngoai-ban-thiet-ke'],['YouTube MR. kay tivi','#youtube'],['Liên hệ, Gọi, Zalo, Email','#lien-he']]]
];
var bd=$('#ban-do'), ds=$('.bd__ds'), q=$('#bd-q');
var boDau=function(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d')};
BD.forEach(function(g){
  var h=doc.createElement('h3'),i=doc.createElement('i');i.style.setProperty('--o',g[1]);h.appendChild(i);h.appendChild(doc.createTextNode(g[0]));
  var w=doc.createElement('div');w.appendChild(h);
  g[2].forEach(function(m){var a=doc.createElement('a');a.href=m[1].charAt(0)==='#'?m[1]:'#hanh-trinh';a.textContent=m[0];a.setAttribute('data-toi',m[1]);a.setAttribute('data-tim',boDau(g[0]+' '+m[0]));if(m[2])a.className='phu';w.appendChild(a)});
  ds.appendChild(w);
});
$$('[data-mo-ban-do]').forEach(function(b){b.addEventListener('click',function(){mo(bd)})});
q.addEventListener('input',function(){
  var k=boDau(q.value.trim()), co=0;
  $$('div',ds).forEach(function(w){var n=0;$$('a',w).forEach(function(a){var ok=!k||a.getAttribute('data-tim').indexOf(k)>-1;a.hidden=!ok;a.style.display=ok?'':'none';if(ok)n++});w.style.display=n?'':'none';co+=n});
  $('.bd__trong-rong').hidden=co>0;
});
function toi(sel){
  var m=/^#pj-(\d)$/.exec(sel); if(m){ban.toi(+m[1]-1);return}
  var el=$(sel); if(!el) return; 
  if(sel==='#top'){scrollTo(0,0);return}
  var t=el.getBoundingClientRect().top+scrollY; 
  if(sel==='#lien-he') t+=el.offsetHeight-H;
  scrollTo({top:t+1,behavior:'auto'});
}
ds.addEventListener('click',function(e){var a=e.target.closest('a');if(!a)return;e.preventDefault();var s=a.getAttribute('data-toi');sauDong=function(){toi(s)};dongTren();setTimeout(function(){if(sauDong){var f=sauDong;sauDong=null;f()}},350)});
doc.addEventListener('click',function(e){var a=e.target.closest('a[href^="#"]');if(!a||a.closest('.bd'))return;var h=a.getAttribute('href');if(h.length<2)return;e.preventDefault();toi(h);if(a.classList.contains('qua')){var t=$(h);t.setAttribute('tabindex','-1');t.focus({preventScroll:true})}});
function theoHash(){var h=location.hash;if(!h)return;if(h==='#ban-do'){mo(bd);return}if(/^#[\w-]+$/.test(h)&&$(h))toi(h)}
addEventListener('load',function(){if(location.hash)setTimeout(theoHash,60)});

/* ---------- thư viện ảnh ---------- */
var kho=null, choKho=null;
function layKho(){ return choKho||(choKho=fetch('trang/thu-vien.json?v=1').then(function(r){return r.json()}).then(function(j){kho=j;return j})); }
var rieng={
 'chan-dung':[['ca-nhan/hsh-17.jpg','Hoàng Sỹ Hùng']],
 'gioi-thieu':[['ca-nhan/hsh-13.jpg','Hoàng Sỹ Hùng']],
 'kenh':[['ca-nhan/hsh-25.jpg','Ảnh bìa video YouTube “Tự do như cơn gió”'],['ca-nhan/hsh-04.jpg','Hoàng Sỹ Hùng đứng nhìn ra biển'],['ca-nhan/hsh-30.jpg','Hoàng Sỹ Hùng tại Măng Đen']]
};
rieng['su-kien']=$$('.phim__dai button').map(function(b){var f=b.closest('figure');return['ca-nhan/'+b.getAttribute('data-anh')+'.jpg',$('figcaption',f).textContent]});
function danhSach(k){
  if(rieng[k]) return Promise.resolve(rieng[k]);
  return layKho().then(function(j){return j[k].i.map(function(a){return[a[0],a[3]]})});
}
var xem=$('#xem'), xImg=$('img',xem), xCap=$('figcaption',xem), xSo=$('.xem__so'), xF=$('figure',xem), xs=[], xi=0;
function veXem(){
  var a=xs[xi]; xImg.style.transition='none';xImg.style.transform='';xImg.style.opacity='1';
  xImg.src='anh/'+a[0]; xImg.alt=a[1]; xCap.textContent=a[1];
  xSo.textContent=xs.length>1?('Ảnh '+(xi+1)+' trong '+xs.length):'';
  $$('.xem__nut',xem).forEach(function(b){b.style.display=xs.length>1?'':'none'});
  [xi+1,xi-1].forEach(function(n){var b=xs[(n+xs.length)%xs.length];if(b){(new Image()).src='anh/'+b[0]}});
}
function sang(d){ if(xs.length<2) return; xi=(xi+d+xs.length)%xs.length; veXem(); if(!giam&&xImg.animate) xImg.animate([{transform:'translateX('+(d*46)+'px)',opacity:.2},{transform:'none',opacity:1}],{duration:260,easing:'cubic-bezier(.23,1,.32,1)'}); }
function moXem(k,ten){ danhSach(k).then(function(l){xs=l;xi=Math.max(0,l.findIndex(function(a){return ten&&a[0].indexOf(ten+'.')>-1}));veXem();mo(xem)}); }
doc.addEventListener('click',function(e){
  var b=e.target.closest('[data-xem]'); if(b){e.preventDefault();moXem(b.getAttribute('data-xem'),b.getAttribute('data-anh'));return}
  var m=e.target.closest('[data-mo]'); if(m) moLuoi(m.getAttribute('data-mo'));
});
$('.xem__nut--t').addEventListener('click',function(){sang(-1)});$('.xem__nut--p').addEventListener('click',function(){sang(1)});
xem.addEventListener('keydown',function(e){if(e.key==='ArrowRight')sang(1);else if(e.key==='ArrowLeft')sang(-1)});
(function(){var id=null,x0=0,y0=0,dx=0,nhieu=0;
  xF.addEventListener('pointerdown',function(e){nhieu++;if(nhieu>1){id=null;return}id=e.pointerId;x0=e.clientX;y0=e.clientY;dx=0});
  xF.addEventListener('pointermove',function(e){if(e.pointerId!==id)return;if(window.visualViewport&&visualViewport.scale>1.05)return;dx=e.clientX-x0;if(Math.abs(dx)<Math.abs(e.clientY-y0)&&Math.abs(dx)<12)return;xImg.style.transition='none';xImg.style.transform='translateX('+dx+'px)';xImg.style.opacity=String(1-Math.min(Math.abs(dx)/500,.5))});
  function het(e){nhieu=Math.max(0,nhieu-1);if(e.pointerId!==id)return;id=null;if(Math.abs(dx)>56)sang(dx<0?1:-1);else{xImg.style.transition='transform .2s,opacity .2s';xImg.style.transform='';xImg.style.opacity='1'}dx=0}
  xF.addEventListener('pointerup',het);xF.addEventListener('pointercancel',het);xF.addEventListener('dragstart',function(e){e.preventDefault()});
})();
var luoi=$('#luoi'), lo=$('.luoi__o');
function moLuoi(k){
  layKho().then(function(j){
    var g=j[k]; $('#h-luoi').textContent=g.t; $('header p',luoi).textContent=g.i.length+' ảnh. Bấm vào ảnh để xem lớn.';
    lo.textContent='';
    var f=doc.createDocumentFragment();
    g.i.forEach(function(a){
      var b=doc.createElement('button');b.type='button';b.setAttribute('data-xem',k);b.setAttribute('data-anh',a[0].replace(/^.*\//,'').replace(/\.jpg$/,''));
      var im=new Image();im.loading='lazy';im.decoding='async';im.width=a[1];im.height=a[2];im.alt=a[3];im.src='anh/nho/'+a[0].replace(/\.jpg$/,'.webp');
      b.appendChild(im);f.appendChild(b);
    });
    lo.appendChild(f); luoi.scrollTop=0; mo(luoi);
  });
}

/* ---------- sao chép ---------- */
var bao=$('#bao');
doc.addEventListener('click',function(e){
  var b=e.target.closest('[data-chep]'); if(!b) return;
  var t=b.getAttribute('data-chep'), u=$('use',b);
  var xong=function(){u.setAttribute('href','#i-xong');bao.textContent='Đã sao chép '+t;setTimeout(function(){u.setAttribute('href','#i-chep')},1800)};
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(xong,function(){});
  else{var x=doc.createElement('textarea');x.value=t;x.style.position='fixed';x.style.opacity='0';doc.body.appendChild(x);x.select();try{doc.execCommand('copy');xong()}catch(_){}x.remove()}
});
})();
