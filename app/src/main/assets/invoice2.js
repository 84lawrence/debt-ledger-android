(function(){
var INK='#111111',MUT='#555555',LINE='#bdbdbd',pv={pages:[],name:''};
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
/* فاتورة بسيطة: أسود على أبيض، خط كبير، ثلاثة أعمدة فقط */
function invPages(k){
 var d=invData(k),sh=S.shop||{},W=1240,H=1754,M=80,R=W-M,CW=R-M,pages=[],cx,y;
 var rate=S.rate>0?S.rate:0,usd=d.T.USD,hasU=!!(usd.d||usd.p||usd.m);
 var C={date:{r:R,w:190},det:{r:R-190,w:640},amt:{r:R-830,w:R-830-M}};
 var LB={debt:'دين',pay:'تسديد',ret:'إرجاع'};
 function np(first){
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;cx=cv.getContext('2d');
  cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.direction='rtl';cx.textBaseline='top';
  pages.push(cv);
  if(first){
   cx.textAlign='right';cx.fillStyle=INK;cx.font='bold 56px sans-serif';cx.fillText(sh.name||'فاتورة',R,70);
   if(sh.owner){cx.font='32px sans-serif';cx.fillStyle=MUT;cx.fillText('صاحب العمل: '+sh.owner,R,142)}
   cx.textAlign='left';cx.fillStyle=INK;cx.font='bold 52px sans-serif';cx.fillText('فاتورة',M,70);
   cx.fillRect(M,205,CW,3);
   cx.textAlign='right';cx.font='bold 40px sans-serif';cx.fillText('العميل: '+d.name,R,240);
   cx.textAlign='left';cx.font='32px sans-serif';cx.fillStyle=MUT;cx.fillText('التاريخ: '+fd(Date.now()),M,246);
   y=320;
  }else{
   cx.textAlign='right';cx.fillStyle=INK;cx.font='bold 34px sans-serif';cx.fillText(sh.name||'فاتورة',R,60);
   cx.textAlign='left';cx.font='30px sans-serif';cx.fillText(d.name+' — تابع',M,64);
   cx.fillRect(M,115,CW,2);
   y=150;
  }
  cx.fillStyle='#eeeeee';cx.fillRect(M,y,CW,60);
  cx.fillStyle=INK;cx.font='bold 30px sans-serif';cx.textAlign='right';
  cx.fillText('التاريخ',C.date.r-14,y+14);cx.fillText('البيان',C.det.r-14,y+14);cx.fillText('المبلغ',C.amt.r-14,y+14);
  cx.fillStyle=INK;cx.fillRect(M,y+60,CW,2);
  y+=62;
 }
 function lines(r,w){
  var o=[];
  function add(t,b,col){cx.font=(b?'bold ':'')+'30px sans-serif';wrapT(cx,t,w).forEach(function(s){o.push({s:s,b:b,c:col})})}
  if(r.k=='maint'){
   var x=r.x;add('صيانة: '+x.device,1,INK);
   if(x.problem)add('المشكلة: '+x.problem,0,INK);
   if(x.acc)add('الملحقات: '+x.acc,0,MUT);
   add(x.paid?'(مدفوعة)':'(غير مدفوعة)',0,MUT);
  }else{
   add(LB[r.k],1,INK);
   if(r.items&&r.items.length)add('الأصناف: '+r.items.map(function(l){return l.name+' ×'+num(l.qty)}).join('، '),0,INK);
   if(r.n)add(r.n,0,INK);
   if(r.due)add('الاستحقاق: '+shortD(r.due),0,MUT);
  }
  return o;
 }
 np(true);
 d.rows.forEach(function(r){
  var L=lines(r,C.det.w-28),rh=Math.max(80,L.length*42+30);
  if(y+rh>H-120)np(false);
  cx.textAlign='right';cx.fillStyle=INK;cx.font='30px sans-serif';cx.fillText(fd(r.t),C.date.r-14,y+20);
  L.forEach(function(l,j){cx.font=(l.b?'bold ':'')+'30px sans-serif';cx.fillStyle=l.c;cx.fillText(l.s,C.det.r-14,y+20+j*42)});
  cx.font='bold 32px sans-serif';cx.fillStyle=INK;cx.fillText(money(r.a,r.c),C.amt.r-14,y+20);
  cx.fillStyle=LINE;cx.fillRect(M,y+rh-1,CW,2);
  y+=rh;
 });
 var cs=['SP','USD'].filter(function(c){var t=d.T[c];return t.d||t.p||t.m});
 var BW=640,BH=330;
 y+=36;
 cs.forEach(function(c){
  if(y+BH>H-120){np(false);y+=10}
  var t=d.T[c],rem=t.d-t.p+t.m,rows=[['إجمالي الديون',money(t.d,c)],['إجمالي التسديد والإرجاع',money(t.p,c)],['صيانة غير مدفوعة',money(t.m,c)]];
  cx.textAlign='right';cx.fillStyle=INK;cx.font='bold 34px sans-serif';
  cx.fillText(c=='SP'?'الحساب بالليرة السورية (SP)':'الحساب بالدولار ($)',R,y);
  y+=56;
  rows.forEach(function(rw){
   cx.font='31px sans-serif';cx.fillStyle=INK;cx.textAlign='right';cx.fillText(rw[0],R,y);
   cx.textAlign='left';cx.fillText(rw[1],R-BW,y);
   y+=48;
  });
  cx.fillStyle=INK;cx.fillRect(R-BW,y+4,BW,3);
  y+=18;
  cx.font='bold 40px sans-serif';cx.textAlign='right';cx.fillText('المتبقي',R,y);
  cx.textAlign='left';cx.font='bold 44px sans-serif';cx.fillText(money(rem,c),R-BW,y-2);
  y+=86;
 });
 if(rate&&hasU){
  if(y+130>H-120){np(false);y+=10}
  var sp=d.T.SP,remSP=sp.d-sp.p+sp.m,remUSD=usd.d-usd.p+usd.m,all=Math.round((remSP+remUSD*rate)*100)/100;
  cx.fillStyle='#eeeeee';cx.fillRect(R-BW,y,BW,110);
  cx.fillStyle=INK;cx.textAlign='right';cx.font='bold 32px sans-serif';cx.fillText('المجموع بالليرة السورية',R-14,y+14);
  cx.font='26px sans-serif';cx.fillStyle=MUT;cx.fillText('بسعر صرف: 1 $ = '+num(rate)+' SP',R-14,y+62);
  cx.textAlign='left';cx.fillStyle=INK;cx.font='bold 38px sans-serif';cx.fillText(money(all,'SP'),R-BW+14,y+30);
  y+=130;
 }
 pages.forEach(function(cv,i){
  var x=cv.getContext('2d');x.direction='rtl';x.textBaseline='top';
  x.textAlign='center';x.fillStyle=MUT;x.font='26px sans-serif';
  x.fillText('صفحة '+(i+1)+' / '+pages.length,W/2,H-70);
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
   pv.pages.forEach(function(c){h+='<img src="'+c.toDataURL('image/jpeg',0.8)+'" style="width:100%;border-radius:8px;border:1px solid var(--bd);margin-bottom:10px">'});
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
 var note=(S.shop&&S.shop.name)?'':'<p class="mut" style="margin:0 0 10px">أضف اسم المحل وصاحب العمل من ⚙ ليظهرا في الفاتورة.</p>';
 showPreview('🧾 معاينة الفاتورة',function(){return invPages(k)},'فاتورة-'+(names()[k]||'عميل'),note);
};
})();
