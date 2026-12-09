(function(){
var DL=[];
function g(i){return document.getElementById(i)}

/* الشريط السفلي: 4 تبويبات + «المزيد» */
var nav=document.querySelector('.nav');
['t4','t5'].forEach(function(id){var e=g(id);if(e)e.style.display='none'});
var mb=document.createElement('button');
mb.id='tm';mb.onclick=function(){openMore()};
mb.innerHTML='<i>⋯</i>المزيد';
nav.appendChild(mb);

/* أقدم جزء من الدين لم يُسدّد بعد (التسديدات تُخصم من الأقدم أولاً) */
function oldestUnpaid(k){
 var best=null;
 ['SP','USD'].forEach(function(c){
  var ds=[],pool=0;
  S.debts.forEach(function(d){
   if(key(d.name)!=k||d.cur!=c)return;
   if(d.type=='debt')ds.push({t:d.date,a:d.amt});else pool+=d.amt;
  });
  S.maint.forEach(function(m){if(key(m.name)==k&&m.cur==c&&!m.paid)ds.push({t:m.date,a:m.cost})});
  ds.sort(function(x,y){return x.t-y.t});
  for(var i=0;i<ds.length;i++){
   if(pool>=ds[i].a){pool-=ds[i].a;continue}
   if(ds[i].a-pool>0){if(best===null||ds[i].t<best)best=ds[i].t;break}
  }
 });
 return best;
}
function dueList(){
 var out=[],nm=names(),now=Date.now();
 Object.keys(nm).forEach(function(k){
  var t=tot(k);
  if(!(t.SP>0||t.USD>0))return;
  var di=dueInfo(k),old=oldestUnpaid(k),age=old?Math.floor((now-old)/864e5):0,rs=[],sc=age;
  if(di&&di.late){
   var dd=Math.round((keyDate(todayKey())-keyDate(di.d))/864e5);
   rs.push('⏰ متأخر عن الاستحقاق '+dd+' يوم');sc+=dd;
  }else if(di&&di.today)rs.push('🔔 يستحق اليوم');
  if(age>=60)rs.push('📆 تجاوز دينه شهرين ('+age+' يوماً)');
  if(!rs.length)return;
  out.push({k:k,name:nm[k],t:t,rs:rs,sc:sc});
 });
 out.sort(function(a,b){return b.sc-a.sc});
 return out;
}
window.openDueC=function(i){
 var x=DL[i];if(!x)return;
 tab=0;cust=x.k;armed=null;render();window.scrollTo(0,0);
};
window.rate2Save=function(){
 var r=parseFloat(g('f_rate2').value);
 S.rate=(r>0)?r:0;
 save();render();toast('تم حفظ سعر الصرف');
};

/* صفحة المستحقات */
function renderDue(){
 DL=dueList();
 var s={SP:0,USD:0};
 DL.forEach(function(x){s.SP+=Math.max(0,x.t.SP);s.USD+=Math.max(0,x.t.USD)});
 hero('المستحقات',[['عدد العملاء',num(DL.length)],['إجمالي المبالغ',esc(fmt(s))]],convTxt(s.SP,s.USD));
 var h='<div class="mut" style="margin:0 4px 12px">عملاء حل موعد استحقاقهم أو تأخروا عنه، أو مضى على أقدم جزء غير مسدّد من دينهم أكثر من شهرين.</div>';
 if(!DL.length)h+='<div class="empty"><div style="font-size:48px">✅</div>لا توجد ديون مستحقة أو متأخرة</div>';
 DL.forEach(function(x,i){
  h+='<div class="it" onclick="openDueC('+i+')">'+av(x.name)+'<div class="mid"><b>'+esc(x.name)+'</b>'+x.rs.map(function(r){return '<small style="display:block;color:var(--red)">'+r+'</small>'}).join('')+'</div><div class="amt red">'+esc(fmt(x.t))+'</div></div>';
 });
 g('app').innerHTML=h;
}

/* صفحة ملخص الديون */
function renderSum(){
 var nm=names(),rows=[],tS=0,tU=0,rate=S.rate>0?S.rate:0;
 Object.keys(nm).forEach(function(k){
  if(q&&key(nm[k]).indexOf(key(q))<0)return;
  var t=tot(k);
  if(!t.SP&&!t.USD)return;
  rows.push({n:nm[k],sp:t.SP,us:t.USD,all:Math.round((t.SP+t.USD*rate)*100)/100});
  tS+=t.SP;tU+=t.USD;
 });
 rows.sort(function(a,b){return rate?b.all-a.all:b.sp-a.sp});
 var tAll=Math.round((tS+tU*rate)*100)/100;
 hero('ملخص الديون',[['عدد العملاء',num(rows.length)],['المجموع بالليرة (SP)',rate?num(tAll):'—']],rate?'سعر الصرف: 1 $ = '+num(rate)+' SP':'⚠ أدخل سعر الصرف لحساب المجموع');
 var h='<div class="card"><label>سعر الصرف اليوم (1 دولار = كم ليرة سورية؟)</label><div class="two" style="align-items:center"><input id="f_rate2" type="number" inputmode="decimal" value="'+(rate||'')+'" style="margin-bottom:0"><button class="btn" style="flex:none" onclick="rate2Save()">حفظ</button></div></div>';
 h+='<input class="search" id="qi" placeholder="🔍 ابحث عن اسم" value="'+esc(q)+'" oninput="q=this.value;render()">';
 h+='<div class="card" style="padding:0;overflow:hidden"><div class="xl fit"><table><colgroup><col style="width:34%"><col style="width:22%"><col style="width:16%"><col style="width:28%"></colgroup><thead><tr><th>العميل</th><th>SP</th><th>$</th><th>المجموع (SP)</th></tr></thead><tbody>';
 if(!rows.length)h+='<tr><td class="ro" colspan="4" style="text-align:center;color:var(--mut)">لا توجد ديون</td></tr>';
 rows.forEach(function(r){
  h+='<tr><td class="ro">'+esc(r.n)+'</td><td class="ro" style="text-align:center">'+(r.sp?num(r.sp):'—')+'</td><td class="ro" style="text-align:center">'+(r.us?num(r.us):'—')+'</td><td class="ro" style="text-align:center;font-weight:700">'+(rate?num(r.all):'—')+'</td></tr>';
 });
 h+='</tbody><tfoot><tr><td>المجموع</td><td>'+num(tS)+'</td><td>'+num(tU)+'</td><td>'+(rate?num(tAll):'—')+'</td></tr></tfoot></table></div></div>';
 var had=document.activeElement&&document.activeElement.id=='qi';
 g('app').innerHTML=h;
 if(had){var i2=g('qi');i2.focus();i2.setSelectionRange(i2.value.length,i2.value.length)}
}

/* قائمة «المزيد» */
window.openMore=function(){
 var n=dueList().length;
 function row(ico,t,s,i){
  return '<button class="setrow" onclick="closeSh();go('+i+')"><span class="ico">'+ico+'</span><div class="mid"><b>'+t+'</b><small>'+s+'</small></div><span class="chev">‹</span></button>';
 }
 g('sh').innerHTML='<div class="sheet"><div><div class="row" style="margin-bottom:14px"><h3 style="margin:0">المزيد</h3><button class="btn alt sm" onclick="closeSh()">✕</button></div>'
  +row('🔔','المستحقات',n?(n+' عميل مستحق أو متأخر'):'لا مستحقات الآن',6)
  +row('📊','ملخص الديون','جدول الديون: SP و $ والمجموع',7)
  +row('🛍','مشتريات','الجدول اليومي',4)
  +row('📋','صيانة','جدول الصيانة (للقراءة فقط)',5)
  +'</div></div>';
};

/* تغليف render لإضافة الصفحتين */
var oR=render;
window.render=function(){
 if(tab<6)oR();
 else if(tab==6)renderDue();
 else renderSum();
 for(var i=0;i<4;i++){var e=g('t'+i);if(e)e.className=(tab==i)?'on':''}
 g('tm').className=tab>=4?'on':'';
 var fab=document.querySelector('.fab');
 if(fab)fab.style.display=tab>=5?'none':'';
};
render();
})();
