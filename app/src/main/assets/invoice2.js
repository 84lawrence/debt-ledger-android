(function(){
var st=document.createElement('style');
st.textContent='.grid2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}.tplc{border:2px solid var(--bd);border-radius:16px;padding:8px;background:var(--card)}.tplc.on{border-color:var(--ac);box-shadow:0 0 0 3px rgba(15,118,110,.18)}.tpb{height:46px;border-radius:10px;margin-bottom:8px}.tpr{display:flex;gap:4px;margin-bottom:8px}.tpr i{flex:1;height:8px;border-radius:4px}.tplc b{font-size:13px}';
document.head.appendChild(st);
var TPLS=[
{id:'green',n:'الأخضر الكلاسيكي',p:'#0f766e',d:'#134e4a',lt:'#ccfbf1',soft:'#f3f7f6',soft2:'#e6f4f1',band:'grad',bt:'#ffffff'},
{id:'blue',n:'الأزرق الاحترافي',p:'#1d4ed8',d:'#1e3a8a',lt:'#dbeafe',soft:'#f1f5fd',soft2:'#e0e9fb',band:'grad',bt:'#ffffff'},
{id:'purple',n:'البنفسجي العصري',p:'#7c3aed',d:'#4c1d95',lt:'#ede9fe',soft:'#f5f3ff',soft2:'#ebe5fd',band:'grad',bt:'#ffffff'},
{id:'dark',n:'الداكن الأنيق',p:'#b45309',d:'#1f2937',lt:'#fde68a',soft:'#faf6ef',soft2:'#f3e9d2',band:'flat',bt:'#ffffff'},
{id:'minimal',n:'البسيط الأبيض',p:'#111827',d:'#111827',lt:'#6b7280',soft:'#f9fafb',soft2:'#f3f4f6',band:'none',bt:'#111827'}
];
var INK='#1f2937',MUT='#6b7280',LINE='#e5e7eb',ZEB='#f6f8f9',TP=TPLS[0],pv={pages:[],name:''};
window.curTpl=function(){
 var id=S.shop&&S.shop.tpl;
 for(var i=0;i<TPLS.length;i++)if(TPLS[i].id==id)return TPLS[i];
 return TPLS[0];
};
function g(i){return document.getElementById(i)}
function cl(c){return c=='SP'?'SP':'$'}
function money(a,c){return num(a)+' '+cl(c)+'\u200E'}
function wrapT(cx,text,maxW){
 var out=[];
 String(text==null?'':text).split('\n').forEach(function(par){
  var line='';
  par.split(' ').forEach(function(w){
   var t=line?line+' '+w:w;
   if(cx.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t;
  });
  out.push(line);
 });
 return out;
}
function rr(cx,x,y,w,h,r,f){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath();cx.fillStyle=f;cx.fill()}
function band(cx,W,h){
 if(TP.band=='none'){cx.fillStyle=TP.p;cx.fillRect(0,h-6,W,6);return}
 if(TP.band=='flat'){cx.fillStyle=TP.d;cx.fillRect(0,0,W,h);cx.fillStyle=TP.p;cx.fillRect(0,h-8,W,8);return}
 var gr=cx.createLinearGradient(0,0,W,h);gr.addColorStop(0,TP.p);gr.addColorStop(1,TP.d);
 cx.fillStyle=gr;cx.fillRect(0,0,W,h);
 cx.fillStyle='rgba(255,255,255,0.07)';cx.beginPath();cx.arc(W-40,20,200,0,7);cx.fill();
 cx.beginPath();cx.arc(140,h,150,0,7);cx.fill();
}
var PL={debt:['دين','#fee2e2','#b91c1c'],pay:['تسديد','#dcfce7','#15803d'],ret:['إرجاع','#ffedd5','#c2410c'],maint:['صيانة','#dbeafe','#1d4ed8']};
function invData(k){
 var nm=names()[k]||k,rows=[],T={SP:{d:0,p:0,m:0},USD:{d:0,p:0,m:0}};
 S.debts.forEach(function(x){if(key(x.name)!=k)return;
  T[x.cur][x.type=='debt'?'d':'p']+=x.amt;
  rows.push({t:x.date,k:x.ret?'ret':x.type,a:x.amt,c:x.cur,n:x.note||'',items:x.items||[],due:x.due})});
 S.maint.forEach(function(x){if(key(x.name)!=k)return;
  if(!x.paid)T[x.cur].m+=x.cost;
  rows.push({t:x.date,k:'maint',a:x.cost,c:x.cur,x:x})});
 rows.sort(function(a,b){return a.t-b.t});
 return{name:nm,rows:rows,T:T};
}
function invPages(k){
 var d=invData(k),sh=S.shop||{},W=1240,H=1754,M=70,R=W-M,pages=[],cx,y;
 var now=new Date(),p2=function(n){return String(n).padStart(2,'0')};
 var invNo='INV-'+now.getFullYear()+p2(now.getMonth()+1)+p2(now.getDate())+'-'+p2(now.getHours())+p2(now.getMinutes());
 var rate=S.rate>0?S.rate:0,usd=d.T.USD,hasU=!!(usd.d||usd.p||usd.m);
 var C={date:{r:R,w:170},type:{r:R-170,w:140},det:{r:R-310,w:560},amt:{r:R-870,w:R-870-M}};
 function np(first){
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;cx=cv.getContext('2d');
  cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.direction='rtl';cx.textBaseline='top';
  pages.push(cv);
  if(first){
   band(cx,W,260);
   cx.textAlign='right';cx.fillStyle=TP.bt;
   cx.font='bold 62px sans-serif';cx.fillText(sh.name||'فاتورة',R,70);
   if(sh.owner){cx.font='32px sans-serif';cx.fillStyle=TP.lt;cx.fillText('صاحب العمل: '+sh.owner,R,158)}
   cx.textAlign='left';cx.fillStyle=TP.bt;cx.font='bold 54px sans-serif';cx.fillText('فاتورة',M,64);
   cx.font='27px sans-serif';cx.fillStyle=TP.lt;cx.fillText(invNo,M,140);
   y=300;
   rr(cx,M,y,R-M,128,20,TP.soft);
   cx.textAlign='right';cx.fillStyle=MUT;cx.font='26px sans-serif';cx.fillText('فاتورة إلى',R-28,y+20);
   cx.fillStyle=INK;cx.font='bold 42px sans-serif';cx.fillText(d.name,R-28,y+62);
   cx.textAlign='left';cx.fillStyle=MUT;cx.font='26px sans-serif';cx.fillText('تاريخ الإصدار',M+28,y+20);
   cx.fillStyle=INK;cx.font='bold 34px sans-serif';cx.fillText(fd(Date.now()),M+28,y+62);
   y+=128+44;
  }else{
   band(cx,W,110);
   cx.textAlign='right';cx.fillStyle=TP.bt;cx.font='bold 40px sans-serif';cx.fillText(sh.name||'فاتورة',R,34);
   cx.textAlign='left';cx.font='28px sans-serif';cx.fillText('تابع — '+d.name,M,40);
   y=150;
  }
  rr(cx,M,y,R-M,64,14,TP.p);
  cx.fillStyle='#fff';cx.font='bold 28px sans-serif';cx.textAlign='right';
  [['التاريخ','date'],['النوع','type'],['التفاصيل','det'],['المبلغ','amt']].forEach(function(c){cx.fillText(c[0],C[c[1]].r-14,y+17)});
  y+=64;
 }
 function lines(r,w){
  var o=[];
  function add(t,b,col){cx.font=(b?'bold ':'')+'27px sans-serif';wrapT(cx,t,w).forEach(function(s){o.push({s:s,b:b,c:col})})}
  if(r.k=='maint'){
   var x=r.x;add(x.device,1,INK);
   if(x.problem)add('المشكلة: '+x.problem,0,MUT);
   if(x.acc)add('الملحقات: '+x.acc,0,MUT);
   add(x.paid?'الحالة: مدفوعة':'الحالة: غير مدفوعة',1,x.paid?'#15803d':'#b91c1c');
  }else{
   var hasIt=r.items&&r.items.length;
   if(hasIt)add('الأصناف: '+r.items.map(function(l){return l.name+' ×'+num(l.qty)}).join('، '),1,INK);
   if(r.n)add(r.n,0,hasIt?MUT:INK);
   else if(!hasIt)add('—',0,INK);
   if(r.due)add('الاستحقاق: '+shortD(r.due),0,MUT);
  }
  return o;
 }
 np(true);
 d.rows.forEach(function(r,idx){
  var L=lines(r,C.det.w-28),rh=Math.max(80,L.length*38+34);
  if(y+rh>H-170)np(false);
  if(idx%2){cx.fillStyle=ZEB;cx.fillRect(M,y,R-M,rh)}
  cx.textAlign='right';cx.fillStyle=INK;cx.font='27px sans-serif';cx.fillText(fd(r.t),C.date.r-14,y+20);
  var p=PL[r.k];cx.font='bold 25px sans-serif';var pw=cx.measureText(p[0]).width+38;
  rr(cx,C.type.r-14-pw,y+14,pw,46,23,p[1]);cx.fillStyle=p[2];cx.textAlign='center';cx.fillText(p[0],C.type.r-14-pw/2,y+24);
  cx.textAlign='right';
  L.forEach(function(l,j){cx.font=(l.b?'bold ':'')+'27px sans-serif';cx.fillStyle=l.c;cx.fillText(l.s,C.det.r-14,y+20+j*38)});
  cx.font='bold 30px sans-serif';cx.fillStyle=(r.k=='pay'||r.k=='ret')?'#15803d':(r.k=='debt'?'#b91c1c':INK);cx.fillText(money(r.a,r.c),C.amt.r-14,y+18);
  cx.fillStyle=LINE;cx.fillRect(M,y+rh-1,R-M,2);
  y+=rh;
 });
 var cs=['SP','USD'].filter(function(c){var t=d.T[c];return t.d||t.p||t.m});
 var bh=4*56+16;
 if(y+50+bh>H-170)np(false);
 y+=50;
 var y0=y,pg0=pages.length-1;
 cs.forEach(function(c){
  if(y+bh>H-170){np(false);y+=10}
  var t=d.T[c],rem=t.d-t.p+t.m,bw=580;
  rr(cx,M,y,bw,bh,20,TP.soft);
  [['إجمالي الديون',money(t.d,c)],['إجمالي التسديد والإرجاع',money(t.p,c)],['صيانة غير مدفوعة',money(t.m,c)]].forEach(function(rw,i){
   cx.font='28px sans-serif';cx.fillStyle=MUT;cx.textAlign='right';cx.fillText(rw[0],M+bw-26,y+18+i*56);
   cx.font='bold 28px sans-serif';cx.fillStyle=INK;cx.textAlign='left';cx.fillText(rw[1],M+26,y+18+i*56);
  });
  rr(cx,M+8,y+8+3*56,bw-16,56,14,TP.p);
  cx.fillStyle='#fff';cx.font='bold 31px sans-serif';cx.textAlign='right';cx.fillText('المتبقي',M+bw-30,y+8+3*56+12);
  cx.textAlign='left';cx.fillText(money(rem,c),M+30,y+8+3*56+12);
  y+=bh+26;
 });
 if(rate&&hasU){
  if(y+110>H-170){np(false);y+=10}
  var sp=d.T.SP,remSP=sp.d-sp.p+sp.m,remUSD=usd.d-usd.p+usd.m,all=Math.round((remSP+remUSD*rate)*100)/100;
  rr(cx,M,y,580,92,18,TP.d);
  cx.fillStyle='#fff';cx.textAlign='right';cx.font='bold 29px sans-serif';cx.fillText('المجموع بالليرة السورية',M+580-26,y+14);
  cx.font='23px sans-serif';cx.fillStyle=TP.band=='none'?'#d1d5db':TP.lt;cx.fillText('بسعر صرف: 1 $ = '+num(rate)+' SP',M+580-26,y+54);
  cx.textAlign='left';cx.fillStyle='#fff';cx.font='bold 36px sans-serif';cx.fillText(money(all,'SP'),M+26,y+26);
  y+=92+26;
 }
 if(cs.length){
  var pg=pages[pg0].getContext('2d');
  pg.direction='rtl';pg.textBaseline='top';pg.textAlign='right';
  pg.fillStyle=INK;pg.font='bold 26px sans-serif';pg.fillText('ملاحظات',R,y0+6);
  pg.fillStyle=MUT;pg.font='25px sans-serif';
  var nl=wrapT(pg,'هذه الفاتورة بيان حساب بجميع العمليات المسجلة حتى تاريخ إصدارها.',480);
  if(rate)nl.push('سعر صرف الدولار: 1 $ = '+num(rate)+' SP');
  nl.forEach(function(s,i){pg.fillText(s,R,y0+46+i*36)});
 }
 pages.forEach(function(cv,i){
  var x=cv.getContext('2d');x.direction='rtl';x.textBaseline='top';
  x.fillStyle=LINE;x.fillRect(M,H-130,R-M,2);
  x.textAlign='center';x.fillStyle=TP.p;x.font='bold 28px sans-serif';x.fillText('شكراً لتعاملكم معنا',W/2,H-108);
  x.fillStyle='#9ca3af';x.font='24px sans-serif';x.fillText('صفحة '+(i+1)+' / '+pages.length,W/2,H-62);
 });
 return pages;
}
function showPreview(title,gen,fname,note){
 pv.name=fname;
 g('sh').innerHTML='<div class="sheet"><div><p class="mut">جارٍ التحضير…</p></div></div>';
 setTimeout(function(){
  var h='<div class="row" style="margin-bottom:10px"><h3 style="margin:0">'+title+'</h3><button class="btn alt sm" onclick="closeSh()">✕</button></div>'+(note||'');
  try{
   pv.pages=gen();
   pv.pages.forEach(function(c){h+='<img src="'+c.toDataURL('image/jpeg',0.8)+'" style="width:100%;border-radius:12px;border:1px solid var(--bd);margin-bottom:10px;box-shadow:var(--sh)">'});
  }catch(e){pv.pages=[];h+='<p class="red">تعذّر إنشاء الفاتورة</p>'}
  h+='<div class="two"><button class="btn" onclick="inv2Pdf()">📄 إرسال PDF</button><button class="btn alt" onclick="inv2Jpg()">🖼 إرسال JPG</button></div><div style="height:8px"></div><button class="btn alt full" onclick="closeSh()">إغلاق</button>';
  g('sh').innerHTML='<div class="sheet"><div>'+h+'</div></div>';
 },30);
}
function pvData(q2){return pv.pages.map(function(c){return c.toDataURL('image/jpeg',q2).split(',')[1]}).join('|')}
function dlFirst(ext){var a=document.createElement('a');a.href='data:image/jpeg;base64,'+pvData(0.92).split('|')[0];a.download=pv.name+ext;a.click()}
window.inv2Pdf=function(){
 if(!pv.pages.length)return;
 if(window.AndroidBridge&&AndroidBridge.shareInvoicePdf)AndroidBridge.shareInvoicePdf(pv.name+'.pdf',pvData(0.92));else dlFirst('.jpg');
};
window.inv2Jpg=function(){
 if(!pv.pages.length)return;
 if(window.AndroidBridge&&AndroidBridge.shareImages)AndroidBridge.shareImages(pv.name,pvData(0.92));else dlFirst('.jpg');
};
window.showInv=function(k){
 TP=curTpl();
 var note=(S.shop&&S.shop.name)?'':'<p class="mut" style="margin:0 0 10px">أضف اسم المحل وصاحب العمل من ⚙ ليظهرا في الفاتورة.</p>';
 showPreview('🧾 معاينة الفاتورة',function(){return invPages(k)},'فاتورة-'+(names()[k]||'عميل'),note);
};
window.tplSheet=function(){
 var cur=curTpl().id;
 var h='<p class="mut" style="margin-top:0">اختر شكل الفاتورة المرسلة للعملاء:</p><div class="grid2">'+TPLS.map(function(t){
  var bg=t.band=='none'?'#fff;border-bottom:5px solid '+t.p:(t.band=='flat'?t.d+';border-bottom:5px solid '+t.p:'linear-gradient(135deg,'+t.p+','+t.d+')');
  return '<div class="tplc'+(t.id==cur?' on':'')+'" onclick="tplPick(\''+t.id+'\')"><div class="tpb" style="background:'+bg+'"></div><div class="tpr"><i style="background:'+t.p+'"></i><i style="background:'+t.soft2+'"></i><i style="background:'+t.soft2+'"></i></div><b>'+t.n+(t.id==cur?' ✓':'')+'</b></div>';
 }).join('')+'</div><button class="btn alt full" onclick="tplPrev()">👁 معاينة بأول عميل</button>';
 g('sh').innerHTML=subSheet('🧾 قالب الفاتورة',h);
};
window.tplPick=function(id){
 S.shop=S.shop||{};
 S.shop.tpl=id;
 save();tplSheet();
};
window.tplPrev=function(){
 var ks=Object.keys(names());
 if(!ks.length){toast('أضف عميلاً أولاً للمعاينة');return}
 showInv(ks[0]);
};
})();
