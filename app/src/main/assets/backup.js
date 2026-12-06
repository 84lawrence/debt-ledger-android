(function(){
if(window.__bk)return;window.__bk=1;
var tabs=document.querySelector('.tabs'),bkP=null,invTxt='';
function $(i){return document.getElementById(i)}
function cl(c){return c=='SP'?'SP':'$'}
function msg(t){var e=$('bkmsg');if(e)e.textContent=t}
window.closeSh=function(){$('sh').innerHTML=''};

/* زر الرجوع في الهاتف: يرجع true إذا تم التعامل معه داخل التطبيق */
window.__back=function(){
 if($('sh').innerHTML.trim()){closeSh();return true}
 if(tab==0&&cust){cust=null;armed=null;render();return true}
 if(tab==1){go(0);return true}
 return false;
};

/* أيقونة الإعدادات */
var g=document.createElement('button');g.id='gear';g.textContent='⚙';g.style.cssText='flex:0 0 52px;font-size:20px';g.onclick=showSet;tabs.appendChild(g);

/* زر الفاتورة الكلية داخل تفاصيل العميل */
var orig=render;
render=function(){
 orig();
 if(tab==0&&cust){
  var tw=document.querySelector('#app .two');
  if(tw){var bt=document.createElement('button');bt.className='btn alt';bt.style.cssText='width:100%;margin-bottom:12px';bt.textContent='🧾 فاتورة كلية';bt.onclick=function(){showInv(cust)};tw.parentNode.insertBefore(bt,tw.nextSibling)}
 }
};

/* مبدّل دين / تسديد داخل نافذة الإضافة */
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
};

function invData(k){
 var nm=names()[k]||k,rows=[],T={SP:{d:0,p:0,m:0},USD:{d:0,p:0,m:0}};
 S.debts.forEach(function(x){if(key(x.name)!=k)return;
  if(x.type=='debt')T[x.cur].d+=x.amt;else T[x.cur].p+=x.amt;
  rows.push({t:x.date,l:x.type=='debt'?'دين':'تسديد',a:x.amt,c:x.cur,n:x.note||''})});
 S.maint.forEach(function(x){if(key(x.name)!=k)return;
  if(!x.paid)T[x.cur].m+=x.cost;
  rows.push({t:x.date,l:'صيانة '+x.device+(x.paid?' (مدفوعة)':' (غير مدفوعة)'),a:x.cost,c:x.cur,n:x.problem||''})});
 rows.sort(function(a,b){return a.t-b.t});
 return{name:nm,rows:rows,T:T};
}

function showInv(k){
 var d=invData(k),today=new Date().toLocaleDateString('ar-SY');
 var h='<h3 style="margin-top:0">🧾 فاتورة كلية</h3><p><b>'+esc(d.name)+'</b><br><span class="mut">'+today+'</span></p>';
 var tx='فاتورة: '+d.name+'\nالتاريخ: '+today+'\n\n';
 d.rows.forEach(function(r){
  var pay=r.l=='تسديد',a=(pay?'−':'')+num(r.a)+' '+cl(r.c),dt=new Date(r.t).toLocaleDateString('ar-SY');
  h+='<div class="card" style="padding:10px"><div class="row"><span>'+esc(r.l)+'</span><b class="'+(pay?'grn':'')+'">'+a+'</b></div><div class="mut">'+dt+(r.n?' • '+esc(r.n):'')+'</div></div>';
  tx+=dt+' | '+r.l+' | '+a+(r.n?' | '+r.n:'')+'\n';
 });
 tx+='\n';
 h+='<div class="card"><b>الإجمالي</b>';
 ['SP','USD'].forEach(function(c){
  var t=d.T[c];if(!(t.d||t.p||t.m))return;
  var rem=t.d-t.p+t.m;
  h+='<div style="margin-top:8px"><div class="mut">'+cl(c)+': ديون '+num(t.d)+' − تسديد '+num(t.p)+' + صيانة غير مدفوعة '+num(t.m)+'</div><b class="'+(rem>0?'red':'grn')+'" style="font-size:20px">المتبقي: '+num(rem)+' '+cl(c)+'</b></div>';
  tx+=cl(c)+': ديون '+num(t.d)+' − تسديد '+num(t.p)+' + صيانة '+num(t.m)+'\nالمتبقي: '+num(rem)+' '+cl(c)+'\n';
 });
 h+='</div><div class="two"><button class="btn" onclick="invShare()">مشاركة الفاتورة</button><button class="btn alt" onclick="closeSh()">إغلاق</button></div>';
 invTxt=tx;
 $('sh').innerHTML='<div class="sheet"><div>'+h+'</div></div>';
}
window.invShare=function(){
 if(window.AndroidBridge&&AndroidBridge.shareText)AndroidBridge.shareText(invTxt);
 else if(navigator.share)navigator.share({text:invTxt});
};

function showSet(){
 $('sh').innerHTML='<div class="sheet"><div>'
 +'<div class="row" style="margin-bottom:14px"><h3 style="margin:0">⚙ الإعدادات</h3><button class="btn alt sm" onclick="closeSh()">✕</button></div>'
 +'<div class="card"><b>النسخ الاحتياطي</b><p class="mut">'+S.debts.length+' سجل دين • '+S.maint.length+' عملية صيانة</p>'
 +'<button class="btn" style="width:100%;margin-bottom:10px" onclick="bkSave()">حفظ نسخة على الجهاز</button>'
 +'<button class="btn" style="width:100%;margin-bottom:10px" onclick="bkShare()">مشاركة نسخة (بلوتوث / واي فاي / واتساب)</button>'
 +'<button class="btn alt" style="width:100%" onclick="document.getElementById(\'bkf\').click()">استعادة من ملف</button>'
 +'<p class="mut" id="bkmsg"></p></div>'
 +'<input type="file" id="bkf" accept=".json,application/json,*/*" style="display:none" onchange="bkRead(this)">'
 +'</div></div>';
}

function bkName(){var d=new Date(),p=function(n){return String(n).padStart(2,'0')};return 'ledger-'+d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'.json'}
function bkData(){return JSON.stringify({app:'debt-ledger',v:1,date:Date.now(),debts:S.debts,maint:S.maint})}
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
  catch(e){msg('الملف غير صالح')}
 };
 r.readAsText(f);inp.value='';
};
function bkAsk(){
 $('sh').innerHTML='<div class="sheet"><div><h3 style="margin-top:0">استعادة نسخة</h3><p>الملف يحتوي على '+bkP.debts.length+' سجل دين و '+bkP.maint.length+' عملية صيانة.</p><p class="mut">الدمج يضيف المفقود فقط ويبقي بياناتك الحالية. الاستبدال يمحو الحالي ويضع ما في الملف.</p><div class="two"><button class="btn" onclick="bkApply(\'merge\')">دمج</button><button class="btn alt" onclick="bkApply(\'replace\')">استبدال</button></div><div style="height:8px"></div><button class="btn alt" style="width:100%" onclick="closeSh()">إلغاء</button></div></div>';
}
window.bkApply=function(mode){
 if(mode=='replace'){S.debts=bkP.debts;S.maint=bkP.maint}
 else{
  var di={},mi={};S.debts.forEach(function(x){di[x.id]=1});S.maint.forEach(function(x){mi[x.id]=1});
  bkP.debts.forEach(function(x){if(!di[x.id])S.debts.push(x)});
  bkP.maint.forEach(function(x){if(!mi[x.id])S.maint.push(x)});
 }
 save();bkP=null;closeSh();render();
};
})();
