(function(){
window.extraSettings=function(){
 var d=document.querySelector('#sh .sheet>div');
 if(!d)return;
 var on=!!(CFG.sync&&CFG.sync.on),m=CFG.lock&&CFG.lock.mode;
 var dn=window.dueCount?dueCount():0;
 function row(ico,t,s,fn){
  return '<button class="setrow" onclick="'+fn+'"><span class="ico">'+ico+'</span><div class="mid"><b>'+t+'</b><small>'+s+'</small></div><span class="chev">‹</span></button>';
 }
 var h=row('🔔','المستحقات',dn?(dn+' عميل مستحق أو متأخر'):'لا مستحقات الآن','closeSh();go(6)')
  +row('📊','ملخص الديون','جدول الديون: SP و $ والمجموع','closeSh();go(7)')
  +row('🔄','المزامنة',on?'مفعّلة':'غير مفعّلة','syncSheet()')
  +row('🔒','الحماية',m=='pin'?'رمز PIN':(m=='pass'?'كلمة مرور':'بدون'),'lockSheet()');
 var w=document.createElement('div');
 w.innerHTML=h;
 d.insertBefore(w,d.children[1]);
};
var s=document.createElement('script');
s.src='pages.js';
s.onload=function(){
 var e=document.createElement('script');
 e.src='edit.js';
 document.body.appendChild(e);
};
document.body.appendChild(s);
})();
