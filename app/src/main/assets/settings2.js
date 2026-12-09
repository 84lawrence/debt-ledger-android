(function(){
window.extraSettings=function(){
 var d=document.querySelector('#sh .sheet>div');
 if(!d)return;
 var on=!!(CFG.sync&&CFG.sync.on),m=CFG.lock&&CFG.lock.mode;
 function row(ico,t,s,fn){
  return '<button class="setrow" onclick="'+fn+'"><span class="ico">'+ico+'</span><div class="mid"><b>'+t+'</b><small>'+s+'</small></div><span class="chev">‹</span></button>';
 }
 var tn=(window.curTpl?curTpl().n:'');
 var h=row('🧾','قالب الفاتورة',tn,'tplSheet()')
  +row('🔄','المزامنة',on?'مفعّلة':'غير مفعّلة','syncSheet()')
  +row('🔒','الحماية',m=='pin'?'رمز PIN':(m=='pass'?'كلمة مرور':'بدون'),'lockSheet()');
 var w=document.createElement('div');
 w.innerHTML=h;
 d.insertBefore(w,d.children[1]);
};
var s=document.createElement('script');
s.src='pages.js';
document.body.appendChild(s);
})();
