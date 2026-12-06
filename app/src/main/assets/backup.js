(function(){
if(window.__bk)return;window.__bk=1;
var tabs=document.querySelector('.tabs'),bkP=null,curInv=null;
var ACC=['شاحن','كرتونة','درج sim','بطاقة sd'];
function $(i){return document.getElementById(i)}
function cl(c){return c=='SP'?'SP':'$'}
function money(a,c){return num(a)+' '+cl(c)+'\u200E'}
function dstr(t){return new Date(t).toLocaleDateString('en-GB')}
function msg(i,t){var e=$(i);if(e)e.textContent=t}
window.closeSh=function(){$('sh').innerHTML=''};
if(!S.shop)S.shop={name:'',owner:''};

/* زر الرجوع في الهاتف */
window.__back=function(){
 if($('sh').innerHTML.trim()){closeSh();return true}
 if(tab==0&&cust){cust=null;armed=null;render();return true}
 if(tab==1){go(0);return true}
 return false;
};

/* أيقونة الإعدادات */
var g=document.createElement('button');g.id='gear';g.textContent='⚙';g.style.cssText='flex:0 0 52px;font-size:20px';g.onclick=showSet;tabs.appendChild(g);

/* زر الفاتورة داخل تفاصيل العميل */
var orig=render;
render=function(){
 orig();
 if(tab==0&&cust){
  var tw=document.querySelector('#app .two');
  if(tw){var bt=document.createElement('button');bt.className='btn alt';bt.style.cssText='width:100%;margin-bottom:12px';bt.textContent='🧾 فاتورة كلية (A4 / واتساب)';bt.onclick=function(){showInv(cust)};tw.parentNode.insertBefore(bt,tw.nextSibling)}
 }
};

/* نافذة الإضافة: مبدّل دين/تسديد + اقتراحات الملحقات */
function accList(){
 var l=ACC.slice();
 S.maint.forEach(function(m){String(m.acc||'').split(/[،,]/).forEach(function(t){t=t.trim();if(t&&l.indexOf(t)<0)l.push(t)})});
 return l;
}
var oF=openForm;
openForm=function(type,name){
 oF(type,name);
 if(form=='debt'||form=='pay'){
  var h3=document.querySelector('#sh .sheet h3');if(!h3)return;
  var wrap=document.createElement('div');wrap.className='two';wrap.style.marginBottom='12px';
  var bd=document.createElement('button'),bp=document.createElement('button');
  function sync(){bd.className='btn'+(form=='debt'?'':' alt');bp.className='btn'+(form=='pay'?'':' alt')}
  bd.textContent='+ دين';bp.textContent='+ تسديد';
  bd.onclick=function(){form='debt';sync()};bp.onclick=function(){form='pay';sync()};
  sync();wrap.appendChild(bd);wrap.appendChild(bp);
  h3.parentNode.replaceChild(wrap,h3);
 }
 if(form=='maint'){
  var inp=$('f_acc');if(!inp)return;
  var box=document.createElement('div');box.style.cssText='display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 10px';
  accList().forEach(function(t){
   var c=document.createElement('button');c.type='button';c.className='chip';
   c.style.cssText='color:var(--tx);font-size:14px;padding:6px 12px';c.textContent='+ '+t;
   c.onclick=function(){
    var cur=inp.value.split(/[،,]/).map(function(s){return s.trim()}).filter(Boolean),i=cur.indexOf(t);
    if(i<0)cur.push(t);else cur.splice(i,1);
    inp.value=cur.join('، ');
   };
   box.appendChild(c);
  });
  inp.parentNode.insertBefore(box,inp.nextSibling);
 }
};

/* بيانات الفاتورة */
function invData(k){
 var nm=names()[k]||k,rows=[],T={SP:{d:0,p:0,m:0},USD:{d:0,p:0,m:0}};
 S.debts.forEach(function(x){if(key(x.name)!=k)return;
  if(x.type=='debt')T[x.cur].d+=x.amt;else T[x.cur].p+=x.amt;
  rows.push({t:x.date,l:x.type=='debt'?'دين':'تسديد',a:x.amt,c:x.cur,n:x.note||'',k:x.type})});
 S.maint.forEach(function(x){if(key(x.name)!=k)return;
  if(!x.paid)T[x.cur].m+=x.cost;
  var n=[];if(x.problem)n.push('المشكلة: '+x.problem);if(x.acc)n.push('الملحقات: '+x.acc);
  rows.push({t:x.date,l:'صيانة: '+x.device+(x.paid?' (مدفوعة)':' (غير مدفوعة)'),a:x.cost,c:x.cur,n:n.join('\n'),k:'maint'})});
 rows.sort(function(a,b){return a.t-b.t});
 return{name:nm,rows:rows,T:T};
}
function totLine(t){return 'ديون '+num(t.d)+'  •  تسديد '+num(t.p)+'  •  صيانة غير مدفوعة '+num(t.m)}

/* نافذة معاينة الفاتورة */
function showInv(k){
 curInv=k;
 var d=invData(k),sh=S.shop||{};
 var h='<h3 style="margin-top:0">🧾 فاتورة كلية</h3>';
 if(sh.name||sh.owner)h+='<p style="margin:0 0 8px"><b>'+esc(sh.name)+'</b>'+(sh.owner?'<br><span class="mut">صاحب العمل: '+esc(sh.owner)+'</span>':'')+'</p>';
 else h+='<p class="mut" style="margin:0 0 8px">أضف اسم المحل وصاحب العمل من ⚙ ليظهرا في الفاتورة.</p>';
 h+='<p><b>العميل: '+esc(d.name)+'</b><br><span class="mut">'+dstr(Date.now())+'</span></p>';
 d.rows.forEach(function(r){
  var pay=r.k=='pay';
  h+='<div class="card" style="padding:10px"><div class="row"><span>'+esc(r.l)+'</span><b class="'+(pay?'grn':'')+'">'+money(r.a,r.c)+'</b></div><div class="mut">'+dstr(r.t)+(r.n?' • '+esc(r.n).replace(/\n/g,' • '):'')+'</div></div>';
 });
 h+='<div class="card"><b>الإجمالي</b>';
 ['SP','USD'].forEach(function(c){
  var t=d.T[c];if(!(t.d||t.p||t.m))return;
  var rem=t.d-t.p+t.m;
  h+='<div style="margin-top:8px"><div class="mut">'+esc(totLine(t))+' ('+cl(c)+')</div><b class="'+(rem>0?'red':'grn')+'" style="font-size:20px">المتبقي: '+money(rem,c)+'</b></div>';
 });
 h+='</div><div class="two"><button class="btn" id="pdfbtn" onclick="invPdf()">📄 إرسال فاتورة A4</button><button class="btn alt" onclick="closeSh()">إغلاق</button></div>';
 $('sh').innerHTML='<div class="sheet"><div>'+h+'</div></div>';
}

/* رسم الفاتورة على صفحات A4 */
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
function invPages(k){
 var d=invData(k),sh=S.shop||{},W=1240,H=1754,M=70,R=W-M,pages=[],cx,y;
 var C=[{r:R,w:170},{r:R-170,w:330},{r:R-500,w:220},{r:R-720,w:R-720-M}];
 function np(first){
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;cx=cv.getContext('2d');
  cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.direction='rtl';cx.textBaseline='top';cx.fillStyle='#111';
  pages.push(cv);y=M;
  cx.textAlign='center';
  if(first){
   if(sh.name){cx.font='bold 58px sans-serif';cx.fillText(sh.name,W/2,y);y+=80}
   if(sh.owner){cx.font='32px sans-serif';cx.fillStyle='#555';cx.fillText('صاحب العمل: '+sh.owner,W/2,y);cx.fillStyle='#111';y+=50}
   y+=8;cx.strokeStyle='#0f6e56';cx.lineWidth=4;cx.beginPath();cx.moveTo(M,y);cx.lineTo(R,y);cx.stroke();y+=28;
   cx.font='bold 44px sans-serif';cx.fillText('فاتورة حساب',W/2,y);y+=70;
   cx.font='bold 36px sans-serif';cx.textAlign='right';cx.fillText('العميل: '+d.name,R,y);
   cx.font='30px sans-serif';cx.textAlign='left';cx.fillStyle='#555';cx.fillText('التاريخ: '+dstr(Date.now()),M,y+4);cx.fillStyle='#111';
   y+=64;
  }else if(sh.name){cx.font='bold 34px sans-serif';cx.fillText(sh.name+' — فاتورة '+d.name,W/2,y);y+=64}
  cx.fillStyle='#eef3f0';cx.fillRect(M,y,R-M,54);cx.fillStyle='#111';cx.font='bold 28px sans-serif';cx.textAlign='right';
  ['التاريخ','البيان','المبلغ','ملاحظات'].forEach(function(t,i){cx.fillText(t,C[i].r-12,y+12)});
  y+=54;
 }
 np(true);
 cx.font='28px sans-serif';
 d.rows.forEach(function(r){
  cx.font='28px sans-serif';
  var L=[[dstr(r.t)],wrapT(cx,r.l,C[1].w-24),[money(r.a,r.c)],wrapT(cx,r.n,C[3].w-24)];
  var n=Math.max(L[0].length,L[1].length,L[2].length,L[3].length),rh=Math.max(60,n*38+22);
  if(y+rh>H-M-80){np(false);cx.font='28px sans-serif'}
  L.forEach(function(ls,i){
   cx.fillStyle=(i==2)?(r.k=='pay'?'#0f6e56':(r.k=='debt'?'#b3261e':'#111')):(i==3?'#444':'#111');
   cx.font=(i==2?'bold ':'')+'28px sans-serif';cx.textAlign='right';
   ls.forEach(function(s,j){cx.fillText(s,C[i].r-12,y+12+j*38)});
  });
  cx.fillStyle='#ddd';cx.fillRect(M,y+rh-1,R-M,2);
  y+=rh;
 });
 var cs=['SP','USD'].filter(function(c){var t=d.T[c];return t.d||t.p||t.m});
 var need=80+cs.length*120;
 if(y+need>H-M-60)np(false);
 y+=30;cx.fillStyle='#111';cx.font='bold 36px sans-serif';cx.textAlign='right';cx.fillText('الإجمالي',R,y);y+=56;
 cs.forEach(function(c){
  var t=d.T[c],rem=t.d-t.p+t.m;
  cx.font='28px sans-serif';cx.fillStyle='#555';cx.fillText(totLine(t)+' ('+cl(c)+')',R,y);y+=40;
  cx.font='bold 40px sans-serif';cx.fillStyle=rem>0?'#b3261e':'#0f6e56';cx.fillText('المتبقي: '+money(rem,c),R,y);y+=80;
 });
 pages.forEach(function(cv,i){
  var x=cv.getContext('2d');x.direction='rtl';x.textAlign='center';x.textBaseline='top';x.fillStyle='#888';x.font='26px sans-serif';
  x.fillText('صفحة '+(i+1)+' / '+pages.length,W/2,H-60);
 });
 return pages;
}
window.invPdf=function(){
 var b=$('pdfbtn');if(b)b.textContent='جارٍ التحضير…';
 setTimeout(function(){
  try{
   var ps=invPages(curInv).map(function(c){return c.toDataURL('image/jpeg',0.92).split(',')[1]});
   var nm='فاتورة-'+(names()[curInv]||'عميل')+'.pdf';
   if(window.AndroidBridge&&AndroidBridge.shareInvoicePdf)AndroidBridge.shareInvoicePdf(nm,ps.join('|'));
   else{var a=document.createElement('a');a.href='data:image/jpeg;base64,'+ps[0];a.download='invoice.jpg';a.click()}
  }catch(e){}
  if(b)b.textContent='📄 إرسال فاتورة A4';
 },50);
};

/* الإعدادات */
function showSet(){
 var sh=S.shop||{};
 $('sh').innerHTML='<div class="sheet"><div>'
 +'<div class="row" style="margin-bottom:14px"><h3 style="margin:0">⚙ الإعدادات</h3><button class="btn alt sm" onclick="closeSh()">✕</button></div>'
 +'<div class="card"><b>بيانات المحل</b><label style="display:block;margin-top:8px">اسم المحل</label><input id="f_shop" value="'+esc(sh.name)+'"><label>اسم صاحب العمل</label><input id="f_owner" value="'+esc(sh.owner)+'"><button class="btn" style="width:100%" onclick="shopSave()">حفظ</button><p class="mut" id="shmsg"></p></div>'
 +'<div class="card"><b>النسخ الاحتياطي</b><p class="mut">'+S.debts.length+' سجل دين • '+S.maint.length+' عملية صيانة</p>'
 +'<button class="btn" style="width:100%;margin-bottom:10px" onclick="bkSave()">حفظ نسخة على الجهاز</button>'
 +'<button class="btn" style="width:100%;margin-bottom:10px" onclick="bkShare()">مشاركة نسخة (بلوتوث / واي فاي / واتساب)</button>'
 +'<button class="btn alt" style="width:100%" onclick="document.getElementById(\'bkf\').click()">استعادة من ملف</button>'
 +'<p class="mut" id="bkmsg"></p></div>'
 +'<input type="file" id="bkf" accept=".json,application/json,*/*" style="display:none" onchange="bkRead(this)">'
 +'</div></div>';
}
window.shopSave=function(){
 S.shop={name:$('f_shop').value.trim(),owner:$('f_owner').value.trim()};
 save();msg('shmsg','تم الحفظ');
};

/* النسخ الاحتياطي */
function bkName(){var d=new Date(),p=function(n){return String(n).padStart(2,'0')};return 'ledger-'+d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'.json'}
function bkData(){return JSON.stringify({app:'debt-ledger',v:1,date:Date.now(),shop:S.shop,debts:S.debts,maint:S.maint})}
function dl(name,data){var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;a.click()}
window.bkShare=function(){
 if(window.AndroidBridge)AndroidBridge.shareFile(bkName(),bkData());else dl(bkName(),bkData());
};
window.bkSave=function(){
 if(window.AndroidBridge&&AndroidBridge.saveFile)AndroidBridge.saveFile(bkName(),bkData());else dl(bkName(),bkData());
};
window.bkRead=function(inp){
 var f=inp.files&&inp.files[0];if(!f)return;
 var r=new FileReader();
 r.onload=function(){
  try{var d=JSON.parse(r.result);if(!Array.isArray(d.debts)||!Array.isArray(d.maint))throw 0;bkP=d;bkAsk()}
  catch(e){msg('bkmsg','الملف ليس بصيغة هذا التطبيق (نسخة من تطبيق آخر تحتاج محوّلاً)')}
 };
 r.readAsText(f);inp.value='';
};
function bkAsk(){
 $('sh').innerHTML='<div class="sheet"><div><h3 style="margin-top:0">استعادة نسخة</h3><p>الملف يحتوي على '+bkP.debts.length+' سجل دين و '+bkP.maint.length+' عملية صيانة.</p><p class="mut">الدمج يضيف المفقود فقط ويبقي بياناتك الحالية. الاستبدال يمحو الحالي ويضع ما في الملف.</p><div class="two"><button class="btn" onclick="bkApply(\'merge\')">دمج</button><button class="btn alt" onclick="bkApply(\'replace\')">استبدال</button></div><div style="height:8px"></div><button class="btn alt" style="width:100%" onclick="closeSh()">إلغاء</button></div></div>';
}
window.bkApply=function(mode){
 if(mode=='replace'){S.debts=bkP.debts;S.maint=bkP.maint;if(bkP.shop)S.shop=bkP.shop}
 else{
  var di={},mi={};S.debts.forEach(function(x){di[x.id]=1});S.maint.forEach(function(x){mi[x.id]=1});
  bkP.debts.forEach(function(x){if(!di[x.id])S.debts.push(x)});
  bkP.maint.forEach(function(x){if(!mi[x.id])S.maint.push(x)});
  if(bkP.shop&&!(S.shop&&S.shop.name))S.shop=bkP.shop;
 }
 save();bkP=null;closeSh();render();
};
})();
