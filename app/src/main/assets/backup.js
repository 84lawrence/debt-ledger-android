(function(){
if(window.__bk)return;window.__bk=1;
var tabs=document.querySelector('.tabs'),fab=document.querySelector('.fab'),bkP=null;
var b=document.createElement('button');b.id='t2';b.textContent='نسخ احتياطي';b.onclick=function(){go(2)};tabs.appendChild(b);
var orig=render;
render=function(){
 var t2=document.getElementById('t2');
 if(tab!=2){t2.className='';fab.style.display='';orig();return}
 document.getElementById('t0').className='';document.getElementById('t1').className='';t2.className='on';fab.style.display='none';
 document.getElementById('app').innerHTML='<div class="card"><b>النسخة الحالية</b><p class="mut">'+S.debts.length+' سجل دين • '+S.maint.length+' عملية صيانة</p></div>'
 +'<button class="btn" style="width:100%;margin-bottom:10px" onclick="bkShare()">مشاركة نسخة (بلوتوث / واي فاي / واتساب)</button>'
 +'<button class="btn alt" style="width:100%" onclick="document.getElementById(\'bkf\').click()">استعادة من ملف</button>'
 +'<p class="mut" id="bkmsg"></p>'
 +'<input type="file" id="bkf" accept=".json,application/json,*/*" style="display:none" onchange="bkRead(this)">';
};
function msg(t){var e=document.getElementById('bkmsg');if(e)e.textContent=t}
window.bkShare=function(){
 var d=new Date(),p=function(n){return String(n).padStart(2,'0')};
 var name='ledger-'+d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'.json';
 var data=JSON.stringify({app:'debt-ledger',v:1,date:Date.now(),debts:S.debts,maint:S.maint});
 if(window.AndroidBridge){AndroidBridge.shareFile(name,data)}
 else{var a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;a.click()}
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
 document.getElementById('sh').innerHTML='<div class="sheet"><div><h3 style="margin-top:0">استعادة نسخة</h3><p>الملف يحتوي على '+bkP.debts.length+' سجل دين و '+bkP.maint.length+' عملية صيانة.</p><p class="mut">الدمج يضيف المفقود فقط ويبقي بياناتك الحالية. الاستبدال يمحو الحالي ويضع ما في الملف.</p><div class="two"><button class="btn" onclick="bkApply(\'merge\')">دمج</button><button class="btn alt" onclick="bkApply(\'replace\')">استبدال</button></div><div style="height:8px"></div><button class="btn alt" style="width:100%" onclick="document.getElementById(\'sh\').innerHTML=\'\'">إلغاء</button></div></div>';
}
window.bkApply=function(mode){
 if(mode=='replace'){S.debts=bkP.debts;S.maint=bkP.maint}
 else{
  var di={},mi={};S.debts.forEach(function(x){di[x.id]=1});S.maint.forEach(function(x){mi[x.id]=1});
  bkP.debts.forEach(function(x){if(!di[x.id])S.debts.push(x)});
  bkP.maint.forEach(function(x){if(!mi[x.id])S.maint.push(x)});
 }
 save();bkP=null;document.getElementById('sh').innerHTML='';render();msg('تمت الاستعادة');
};
})();
