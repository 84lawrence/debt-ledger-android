(function(){
var alU='d';
function g(i){return document.getElementById(i)}
window.allowSheet=function(){
 var d=allowDays(),isM=(d%30==0&&d>=30),val=isM?d/30:d;
 alU=isM?'m':'d';
 var h='<p class="mut" style="margin-top:0">يظهر العميل في صفحة المستحقات إذا مضى على أقدم جزء غير مسدّد من دينه أكثر من هذه المدة.</p>'
  +'<label>المدة</label><div class="two" style="align-items:flex-start"><input id="f_al" type="number" inputmode="numeric" min="1" value="'+val+'"><div class="seg" id="alseg"><button class="'+(isM?'':'on')+'" onclick="alUnit(\'d\')">يوم</button><button class="'+(isM?'on':'')+'" onclick="alUnit(\'m\')">شهر</button></div></div>'
  +'<button class="btn full" onclick="allowSave()">حفظ</button><p class="mut" id="almsg">المدة الحالية: '+allowTxt(d)+'</p>';
 g('sh').innerHTML=subSheet('⏳ مدة الدين المسموحة',h);
};
window.alUnit=function(u){
 alU=u;
 var b=g('alseg').children;
 b[0].className=u=='d'?'on':'';b[1].className=u=='m'?'on':'';
};
window.allowSave=function(){
 var n=parseInt(g('f_al').value,10),m=g('almsg');
 if(!(n>=1)){m.textContent='أدخل مدة صحيحة (1 أو أكثر)';m.className='red';return}
 var days=alU=='m'?n*30:n;
 S.shop=S.shop||{};
 S.shop.allowDays=days;
 save();render();
 m.className='grn';m.textContent='تم الحفظ: المدة المسموحة '+allowTxt(days);
};
window.extraSettings=function(){
 var d=document.querySelector('#sh .sheet>div');
 if(!d)return;
 var on=!!(CFG.sync&&CFG.sync.on),m=CFG.lock&&CFG.lock.mode;
 var dn=window.dueCount?dueCount():0;
 function row(ico,t,s,fn){
  return '<button class="setrow" onclick="'+fn+'"><span class="ico">'+ico+'</span><div class="mid"><b>'+t+'</b><small>'+s+'</small></div><span class="chev">‹</span></button>';
 }
 var h=row('🔔','المستحقات',dn?(dn+' عميل مستحق أو متأخر'):'لا مستحقات الآن','closeSh();go(6)')
  +row('⏳','مدة الدين المسموحة',window.allowDays?allowTxt(allowDays()):'','allowSheet()')
  +row('📊','ملخص الديون','جدول الديون: SP و $ والمجموع','closeSh();go(7)')
  +row('🔄','المزامنة',on?'مفعّلة':'غير مفعّلة','syncSheet()')
  +row('🔒','الحماية',m=='pin'?'رمز PIN':(m=='pass'?'كلمة مرور':'بدون'),'lockSheet()');
 var w=document.createElement('div');
 w.innerHTML=h;
 d.insertBefore(w,d.children[1]);
};
function load(name,next){
 var s=document.createElement('script');
 s.src=name;
 if(next)s.onload=next;
 document.body.appendChild(s);
}
load('pages.js',function(){load('edit.js',function(){load('short.js')})});
})();
