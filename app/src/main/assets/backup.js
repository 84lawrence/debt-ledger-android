(function(){
if(window.__bk)return;window.__bk=1;
var bkP=null,curInv=null,pagesCache=[];
var TEAL='#0f766e',INK='#1f2937',MUT='#6b7280',LINE='#e5e7eb',ZEB='#f6f8f9';
function cl(c){return c=='SP'?'SP':'$'}
function money(a,c){return num(a)+' '+cl(c)+'\u200E'}
function msg(i,t){var e=$(i);if(e)e.textContent=t}

/* ===== الفاتورة ===== */
function invData(k){
 var nm=names()[k]||k,rows=[],T={SP:{d:0,p:0,m:0},USD:{d:0,p:0,m:0}};
 S.debts.forEach(function(x){if(key(x.name)!=k)return;
  T[x.cur][x.type=='debt'?'d':'p']+=x.amt;
  rows.push({t:x.date,k:x.ret?'ret':x.type,a:x.amt,c:x.cur,n:x.note||'',items:x.items||[]})});
 S.maint.forEach(function(x){if(key(x.name)!=k)return;
  if(!x.paid)T[x.cur].m+=x.cost;
  rows.push({t:x.date,k:'maint',a:x.cost,c:x.cur,x:x})});
 rows.sort(function(a,b){return a.t-b.t});
 return{name:nm,rows:rows,T:T};
}
function wrapT(cx,text,maxW){
 var out=[];
 String(text||'').split('\n').forEach(function(par){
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
var PL={debt:['دين','#fee2e2','#b91c1c'],pay:['تسديد','#dcfce7','#15803d'],ret:['إرجاع','#ffedd5','#c2410c'],maint:['صيانة','#dbeafe','#1d4ed8']};
function invPages(k){
 var d=invData(k),sh=S.shop||{},W=1240,H=1754,M=70,R=W-M,pages=[],cx,y;
 var now=new Date(),p2=function(n){return String(n).padStart(2,'0')};
 var invNo='INV-'+now.getFullYear()+p2(now.getMonth()+1)+p2(now.getDate())+'-'+p2(now.getHours())+p2(now.getMinutes());
 var rate=S.rate>0?S.rate:0,usd=d.T.USD,hasU=!!(usd.d||usd.p||usd.m);
 var C={date:{r:R,w:170},type:{r:R-170,w:140},det:{r:R-310,w:560},amt:{r:R-870,w:R-870-M}};
 function band(h){
  var g=cx.createLinearGradient(0,0,W,h);g.addColorStop(0,'#0f766e');g.addColorStop(1,'#134e4a');
  cx.fillStyle=g;cx.fillRect(0,0,W,h);
  cx.fillStyle='rgba(255,255,255,0.07)';cx.beginPath();cx.arc(W-40,20,200,0,7);cx.fill();
  cx.beginPath();cx.arc(140,h,150,0,7);cx.fill();
 }
 function np(first){
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;cx=cv.getContext('2d');
  cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.direction='rtl';cx.textBaseline='top';
  pages.push(cv);
  if(first){
   band(260);
   cx.textAlign='right';cx.fillStyle='#fff';
   cx.font='bold 62px sans-serif';cx.fillText(sh.name||'فاتورة',R,70);
   if(sh.owner){cx.font='32px sans-serif';cx.fillStyle='#ccfbf1';cx.fillText('صاحب العمل: '+sh.owner,R,158)}
   cx.textAlign='left';cx.fillStyle='#fff';cx.font='bold 54px sans-serif';cx.fillText('فاتورة',M,64);
   cx.font='27px sans-serif';cx.fillStyle='#ccfbf1';cx.fillText(invNo,M,140);
   y=300;
   rr(cx,M,y,R-M,128,20,'#f3f7f6');
   cx.textAlign='right';cx.fillStyle=MUT;cx.font='26px sans-serif';cx.fillText('فاتورة إلى',R-28,y+20);
   cx.fillStyle=INK;cx.font='bold 42px sans-serif';cx.fillText(d.name,R-28,y+62);
   cx.textAlign='left';cx.fillStyle=MUT;cx.font='26px sans-serif';cx.fillText('تاريخ الإصدار',M+28,y+20);
   cx.fillStyle=INK;cx.font='bold 34px sans-serif';cx.fillText(fd(Date.now()),M+28,y+62);
   y+=128+44;
  }else{
   band(110);
   cx.textAlign='right';cx.fillStyle='#fff';cx.font='bold 40px sans-serif';cx.fillText(sh.name||'فاتورة',R,34);
   cx.textAlign='left';cx.font='28px sans-serif';cx.fillText('تابع — '+d.name,M,40);
   y=150;
  }
  rr(cx,M,y,R-M,64,14,TEAL);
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
  }
  return o;
 }
 np(true);
 d.rows.forEach(function(r,idx){
  var L=lines(r,C.det.w-28),rh=Math.max(80,L.length*38+34);
  if(y+rh>H-170)np(false);
  if(idx%2)cx.fillStyle=ZEB,cx.fillRect(M,y,R-M,rh);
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
  rr(cx,M,y,bw,bh,20,'#f3f7f6');
  [['إجمالي الديون',money(t.d,c)],['إجمالي التسديد والإرجاع',money(t.p,c)],['صيانة غير مدفوعة',money(t.m,c)]].forEach(function(rw,i){
   cx.font='28px sans-serif';cx.fillStyle=MUT;cx.textAlign='right';cx.fillText(rw[0],M+bw-26,y+18+i*56);
   cx.font='bold 28px sans-serif';cx.fillStyle=INK;cx.textAlign='left';cx.fillText(rw[1],M+26,y+18+i*56);
  });
  rr(cx,M+8,y+8+3*56,bw-16,56,14,TEAL);
  cx.fillStyle='#fff';cx.font='bold 31px sans-serif';cx.textAlign='right';cx.fillText('المتبقي',M+bw-30,y+8+3*56+12);
  cx.textAlign='left';cx.fillText(money(rem,c),M+30,y+8+3*56+12);
  y+=bh+26;
 });
 if(rate&&hasU){
  if(y+110>H-170){np(false);y+=10}
  var sp=d.T.SP,remSP=sp.d-sp.p+sp.m,remUSD=usd.d-usd.p+usd.m,all=Math.round((remSP+remUSD*rate)*100)/100;
  rr(cx,M,y,580,92,18,'#134e4a');
  cx.fillStyle='#fff';cx.textAlign='right';cx.font='bold 29px sans-serif';cx.fillText('المجموع بالليرة السورية',M+580-26,y+14);
  cx.font='23px sans-serif';cx.fillStyle='#99f6e4';cx.fillText('بسعر صرف: 1 $ = '+num(rate)+' SP',M+580-26,y+54);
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
  x.textAlign='center';x.fillStyle=TEAL;x.font='bold 28px sans-serif';x.fillText('شكراً لتعاملكم معنا',W/2,H-108);
  x.fillStyle='#9ca3af';x.font='24px sans-serif';x.fillText('صفحة '+(i+1)+' / '+pages.length,W/2,H-62);
 });
 return pages;
}
function showInv(k){
 curInv=k;
 $('sh').innerHTML='<div class="sheet"><div><p class="mut">جارٍ إنشاء الفاتورة…</p></div></div>';
 setTimeout(function(){
  var h='<div class="row" style="margin-bottom:10px"><h3 style="margin:0">🧾 معاينة الفاتورة</h3><button class="btn alt sm" onclick="closeSh()">✕</button></div>';
  if(!(S.shop&&S.shop.name))h+='<p class="mut" style="margin:0 0 10px">أضف اسم المحل وصاحب العمل من ⚙ ليظهرا في الفاتورة.</p>';
  try{
   pagesCache=invPages(k);
   pagesCache.forEach(function(c){h+='<img src="'+c.toDataURL('image/jpeg',0.8)+'" style="width:100%;border-radius:12px;border:1px solid var(--bd);margin-bottom:10px;box-shadow:var(--sh)">'});
  }catch(e){h+='<p class="red">تعذّر إنشاء الفاتورة</p>'}
  h+='<div class="two"><button class="btn" id="pdfbtn" onclick="invPdf()">📄 إرسال PDF</button><button class="btn alt" onclick="closeSh()">إغلاق</button></div>';
  $('sh').innerHTML='<div class="sheet"><div>'+h+'</div></div>';
 },30);
}
window.showInv=showInv;
window.invPdf=function(){
 var b=$('pdfbtn');if(b)b.textContent='جارٍ التحضير…';
 setTimeout(function(){
  try{
   var ps=pagesCache.map(function(c){return c.toDataURL('image/jpeg',0.92).split(',')[1]});
   var nm='فاتورة-'+(names()[curInv]||'عميل')+'.pdf';
   if(window.AndroidBridge&&AndroidBridge.shareInvoicePdf)AndroidBridge.shareInvoicePdf(nm,ps.join('|'));
   else{var a=document.createElement('a');a.href='data:image/jpeg;base64,'+ps[0];a.download='invoice.jpg';a.click()}
  }catch(e){}
  if(b)b.textContent='📄 إرسال PDF';
 },50);
};

/* ===== الإعدادات ===== */
window.showSet=function(){
 var sh=S.shop||{};
 $('sh').innerHTML='<div class="sheet"><div>'
 +'<div class="row" style="margin-bottom:14px"><h3 style="margin:0">⚙ الإعدادات</h3><button class="btn alt sm" onclick="closeSh()">✕</button></div>'
 +'<div class="card"><b>بيانات المحل</b><label style="display:block;margin-top:8px">اسم المحل</label><input id="f_shop" value="'+esc(sh.name)+'"><label>اسم صاحب العمل</label><input id="f_owner" value="'+esc(sh.owner)+'"><button class="btn full" onclick="shopSave()">حفظ</button><p class="mut" id="shmsg"></p></div>'
 +'<div class="card"><b>سعر الصرف</b><label style="display:block;margin-top:8px">1 دولار = كم ليرة سورية؟ (يُدخل يدوياً)</label><input id="f_rate" type="number" inputmode="decimal" value="'+(S.rate>0?S.rate:'')+'"><button class="btn full" onclick="rateSave()">حفظ السعر</button><p class="mut" id="ratemsg">يظهر في الفواتير مع المجموع بالليرة السورية، وفي أعلى صفحة الديون والصيانة، ويُستخدم لتحويل أسعار العناصر عند اختلاف العملة.</p></div>'
 +'<div class="card"><b>النسخ الاحتياطي</b><p class="mut">'+S.debts.length+' سجل دين • '+S.maint.length+' عملية صيانة • '+S.items.length+' عنصر مخزون</p>'
 +'<button class="btn full" style="margin-bottom:10px" onclick="bkSave()">حفظ نسخة على الجهاز</button>'
 +'<button class="btn full" style="margin-bottom:10px" onclick="bkShare()">مشاركة نسخة (بلوتوث / واي فاي / واتساب)</button>'
 +'<button class="btn alt full" onclick="document.getElementById(\'bkf\').click()">استعادة من ملف (أي امتداد)</button>'
 +'<p class="mut" id="bkmsg"></p></div>'
 +'<input type="file" id="bkf" accept="*/*" style="display:none" onchange="bkRead(this)">'
 +'</div></div>';
};
window.shopSave=function(){
 S.shop={name:$('f_shop').value.trim(),owner:$('f_owner').value.trim()};
 save();msg('shmsg','تم الحفظ');render();
};
window.rateSave=function(){
 var r=parseFloat($('f_rate').value);
 S.rate=(r>0)?r:0;
 save();msg('ratemsg',S.rate?'تم حفظ السعر: 1 $ = '+num(S.rate)+' SP':'تم مسح السعر');render();
};

/* ===== النسخ الاحتياطي ===== */
function bkName(){var d=new Date(),p=function(n){return String(n).padStart(2,'0')};return 'ledger-'+d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'.json'}
function bkData(){return JSON.stringify({app:'debt-ledger',v:2,date:Date.now(),shop:S.shop,rate:S.rate,debts:S.debts,maint:S.maint,items:S.items})}
function dl(name,data){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;a.click()}
window.bkShare=function(){if(window.AndroidBridge)AndroidBridge.shareFile(bkName(),bkData());else dl(bkName(),bkData())};
window.bkSave=function(){if(window.AndroidBridge&&AndroidBridge.saveFile)AndroidBridge.saveFile(bkName(),bkData());else dl(bkName(),bkData())};

/* ===== الاستيراد: يقبل أي امتداد ويتعرّف على المحتوى ===== */
function pick(o,re){for(var k in o){if(re.test(k))return o[k]}return undefined}
function recs(x,out,dep){
 if(Array.isArray(x)){
  if(x.length&&x[0]&&typeof x[0]=='object'&&!Array.isArray(x[0]))out.push(x);
  else if(dep<3)x.forEach(function(y){recs(y,out,dep+1)});
 }else if(x&&typeof x=='object'&&dep<4){for(var k in x)recs(x[k],out,dep+1)}
 return out;
}
function mapRec(o){
 var nm=pick(o,/name|customer|client|person|account|اسم|عميل|زبون|حساب/i);
 var am=pick(o,/amount|value|total|sum|price|balance|debt|مبلغ|قيمة|دين|رصيد/i);
 var n=parseFloat(String(am).replace(/[^\d.\-]/g,''));
 if(!nm||isNaN(n)||!n)return null;
 var cu=String(pick(o,/curr|عملة/i)||''),ty=String(pick(o,/type|kind|status|نوع|حالة|operation|عملية/i)||'');
 var nt=pick(o,/note|desc|detail|comment|memo|ملاحظ|بيان|تفاصيل|وصف/i),dt=pick(o,/date|time|created|تاريخ|وقت/i);
 var pay=n<0||/pay|paid|settle|credit|received|سداد|تسديد|دفع|وارد|قبض/i.test(ty);
 var t=Date.parse(dt);
 if(isNaN(t)){t=Number(dt);if(!(t>1e9))t=Date.now();else if(t<1e12)t*=1000}
 return{id:uid(),name:String(nm).trim(),amt:Math.abs(n),cur:/\$|usd|dollar|دولار/i.test(cu)?'USD':'SP',type:pay?'pay':'debt',note:nt?String(nt):'',date:t};
}
function csvRows(t,d){
 var rows=[],row=[],f='',q=false;
 for(var i=0;i<t.length;i++){
  var c=t[i];
  if(q){if(c=='"'){if(t[i+1]=='"'){f+='"';i++}else q=false}else f+=c}
  else if(c=='"')q=true;
  else if(c==d){row.push(f);f=''}
  else if(c=='\n'||c=='\r'){if(c=='\r'&&t[i+1]=='\n')i++;row.push(f);rows.push(row);row=[];f=''}
  else f+=c;
 }
 row.push(f);rows.push(row);return rows;
}
function parseAny(text){
 text=text.replace(/^\uFEFF/,'').trim();
 if(!text)throw 'empty';
 if(/^SQLite format/.test(text))throw 'sqlite';
 if(/^PK/.test(text))throw 'zip';
 if(text.indexOf('\u0000')>-1)throw 'bin';
 var o=null;try{o=JSON.parse(text)}catch(e){}
 if(o&&typeof o=='object'){
  if(Array.isArray(o.debts)&&Array.isArray(o.maint))return{own:true,debts:o.debts,maint:o.maint,items:Array.isArray(o.items)?o.items:[],rate:o.rate,shop:o.shop};
  var res=[];recs(o,[],0).forEach(function(l){l.forEach(function(r){var m=mapRec(r);if(m)res.push(m)})});
  if(res.length)return{debts:res,maint:[],items:[]};
  throw 'shape';
 }
 var first=text.split(/\r?\n/)[0],best=',',bc=0;
 [',',';','\t','|'].forEach(function(d){var c=first.split(d).length;if(c>bc){bc=c;best=d}});
 var rows=csvRows(text,best),hd=rows[0].map(function(s){return s.trim()}),out=[];
 rows.slice(1).forEach(function(r){var ob={};hd.forEach(function(k,i){ob[k]=r[i]});var m=mapRec(ob);if(m)out.push(m)});
 if(out.length)return{debts:out,maint:[],items:[]};
 throw 'shape';
}
function bkFail(e){
 var m={sqlite:'هذا ملف قاعدة بيانات (SQLite) لا يمكن قراءته مباشرة.',zip:'هذا ملف مضغوط أو Excel لا يمكن قراءته مباشرة.',bin:'هذا ملف ثنائي لا يمكن قراءته مباشرة.',empty:'الملف فارغ.',shape:'لم أجد داخل الملف أسماء عملاء ومبالغ أستطيع فهمها.'}[e]||'تعذّرت قراءة الملف.';
 msg('bkmsg',m+' إن كان من تطبيق آخر فاستخدم خيار التصدير (CSV أو JSON) أو أرسل لي الملف لأبني محوّلاً له.');
}
window.bkRead=function(inp){
 var f=inp.files&&inp.files[0];if(!f)return;
 function done(t,second){
  if(!second&&t.indexOf('\uFFFD')>-1){var r2=new FileReader();r2.onload=function(){done(r2.result,true)};r2.readAsText(f,'windows-1256');return}
  try{bkP=parseAny(t);bkAsk()}catch(e){bkFail(e)}
 }
 var r=new FileReader();r.onload=function(){done(r.result,false)};r.readAsText(f);inp.value='';
};
function bkAsk(){
 var own=bkP.own,h='<h3 style="margin-top:0">استعادة نسخة</h3><p>تم التعرّف على '+bkP.debts.length+' سجل دين'+(own?' و '+bkP.maint.length+' عملية صيانة و '+bkP.items.length+' عنصر مخزون':'')+'.</p>';
 if(!own){
  h+='<p class="mut">ملف من تطبيق آخر، هذه أول السجلات للتأكد من صحة القراءة:</p>';
  bkP.debts.slice(0,4).forEach(function(d){h+='<div class="card" style="padding:10px"><div class="row"><b>'+esc(d.name)+'</b><span class="'+(d.type=='debt'?'red':'grn')+'">'+(d.type=='debt'?'دين ':'تسديد ')+money(d.amt,d.cur)+'</span></div>'+(d.note?'<div class="mut">'+esc(d.note)+'</div>':'')+'</div>'});
  h+='<div class="two"><button class="btn" onclick="bkApply(\'merge\')">إضافة إلى بياناتي</button><button class="btn alt" onclick="closeSh()">إلغاء</button></div>';
 }else{
  h+='<p class="mut">الدمج يضيف المفقود فقط. الاستبدال يمحو الحالي ويضع ما في الملف.</p><div class="two"><button class="btn" onclick="bkApply(\'merge\')">دمج</button><button class="btn alt" onclick="bkApply(\'replace\')">استبدال</button></div><div style="height:8px"></div><button class="btn alt full" onclick="closeSh()">إلغاء</button>';
 }
 $('sh').innerHTML='<div class="sheet"><div>'+h+'</div></div>';
}
window.bkApply=function(mode){
 if(mode=='replace'){
  S.debts=bkP.debts;S.maint=bkP.maint;S.items=bkP.items||[];
  if(bkP.shop)S.shop=bkP.shop;
  S.rate=bkP.rate>0?bkP.rate:0;
 }else{
  var di={},mi={},ii={};
  S.debts.forEach(function(x){di[x.id]=1});S.maint.forEach(function(x){mi[x.id]=1});S.items.forEach(function(x){ii[x.id]=1});
  bkP.debts.forEach(function(x){if(!di[x.id])S.debts.push(x)});
  bkP.maint.forEach(function(x){if(!mi[x.id])S.maint.push(x)});
  (bkP.items||[]).forEach(function(x){if(!ii[x.id])S.items.push(x)});
  if(bkP.shop&&!(S.shop&&S.shop.name))S.shop=bkP.shop;
  if(!(S.rate>0)&&bkP.rate>0)S.rate=bkP.rate;
 }
 save();bkP=null;closeSh();render();
};
})();
