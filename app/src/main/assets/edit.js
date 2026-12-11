(function(){
function g(i){return document.getElementById(i)}
function nameList(){
 var nm=names();
 return '<datalist id="nl2">'+Object.keys(nm).map(function(k){return '<option value="'+esc(nm[k])+'">'}).join('')+'</datalist>';
}
function sheet(h){g('sh').innerHTML='<div class="sheet"><div>'+h+'</div></div>'}
function btns(saveCall){
 return '<p id="err" class="red" style="margin:0 0 10px"></p><div class="two"><button class="btn" onclick="'+saveCall+'">حفظ</button><button class="btn alt" onclick="closeSh()">إلغاء</button></div>';
}

/* ===== شريط «تم الحفظ — تعديل» بعد كل إضافة ===== */
var barT=null;
function hideBar(){var el=g('editbar');if(el)el.style.display='none'}
function showBar(kind,id,name){
 var el=g('editbar');
 if(!el){
  el=document.createElement('div');el.id='editbar';
  el.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(205px + env(safe-area-inset-bottom,0px));background:#111;color:#fff;padding:10px 12px;border-radius:14px;z-index:60;align-items:center;gap:10px;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:600px;margin:auto';
  document.body.appendChild(el);
 }
 el.innerHTML='<span style="flex:1;font-size:14px">✔ تم الحفظ — '+esc(name)+'</span><button style="background:#fff;color:#111;border:0;border-radius:10px;padding:8px 14px;font-family:inherit;font-weight:700" onclick="barEdit(\''+kind+'\',\''+id+'\')">✏ تعديل</button><button style="background:none;color:#bbb;border:0;font-size:16px" onclick="barHide()">✕</button>';
 el.style.display='flex';
 clearTimeout(barT);barT=setTimeout(hideBar,9000);
}
window.barHide=hideBar;
window.barEdit=function(kind,id){hideBar();if(kind=='m')editMaint(id);else editRec(id)};
var oSub=window.submitForm;
window.submitForm=function(){
 var nd=S.debts.length,nm=S.maint.length;
 oSub();
 if(S.debts.length>nd){var r=S.debts[S.debts.length-1];showBar('d',r.id,r.name)}
 else if(S.maint.length>nm){var m=S.maint[S.maint.length-1];showBar('m',m.id,m.name)}
};

/* ===== تعديل اسم العميل (يشمل كل عملياته) ===== */
window.renameCust=function(){
 var nm=names()[cust]||cust;
 sheet('<h3 style="margin-top:0">✏ تعديل اسم العميل</h3><label>الاسم الجديد</label><input id="e_cn" value="'+esc(nm)+'" autocomplete="off">'+
  '<p class="mut">يُغيّر الاسم في كل ديون هذا العميل وعمليات صيانته. إن كان الاسم الجديد موجوداً لعميل آخر فيُدمج الحسابان.</p>'+btns('saveRename()'));
};
window.saveRename=function(){
 var nn=v('e_cn'),err=g('err');
 if(!nn){err.textContent='أدخل اسم العميل';return}
 var old=cust;
 S.debts.forEach(function(d){if(key(d.name)==old)d.name=nn});
 S.maint.forEach(function(m){if(key(m.name)==old)m.name=nn});
 cust=key(nn);
 save();closeSh();render();toast('تم تغيير الاسم');
};

/* ===== تعديل دين أو تسديد أو إرجاع ===== */
window.editRec=function(id){
 var r=saleById(id);if(!r)return;
 form='edit';curSel=r.cur;
 var debt=r.type=='debt'&&!r.ret;
 sheet('<h3 style="margin-top:0">✏ تعديل '+(r.ret?'الإرجاع':(r.type=='debt'?'الدين':'التسديد'))+'</h3>'
  +'<label>اسم العميل</label><input id="e_name" list="nl2" value="'+esc(r.name)+'" autocomplete="off">'+nameList()
  +'<label>المبلغ</label><input id="e_amt" type="number" inputmode="decimal" value="'+r.amt+'">'+curSeg()
  +'<label>ملاحظة</label><input id="e_note" value="'+esc(r.note||'')+'">'
  +(debt?'<label>🔔 الاستحقاق (اختياري)</label><div class="two" style="align-items:center"><input id="e_due" type="date" value="'+(r.due||'')+'" style="margin-bottom:6px"><button class="btn alt sm" style="flex:none" onclick="eClrDue()">مسح</button></div>':'')
  +((r.items&&r.items.length)?'<p class="mut">الأصناف المرتبطة بهذه العملية وكمياتها لا تتغير بالتعديل، المبلغ فقط.</p>':'')
  +btns('saveRecEdit(\''+id+'\')'));
};
window.eClrDue=function(){var e=g('e_due');if(e)e.value=''};
window.saveRecEdit=function(id){
 var r=saleById(id),err=g('err');if(!r)return;
 var name=v('e_name'),amt=parseFloat(v('e_amt'));
 if(!name){err.textContent='أدخل اسم العميل';return}
 if(!(amt>=0)||isNaN(amt)){err.textContent='أدخل المبلغ';return}
 var oldKey=key(r.name),debt=r.type=='debt'&&!r.ret;
 r.name=name;r.amt=amt;r.cur=curSel;r.note=v('e_note');
 if(debt){var du=v('e_due');if(du)r.due=du;else delete r.due}
 if(debt)S.debts.forEach(function(x){if(x.ret&&x.src==id)x.name=name});
 if(cust&&key(name)!=oldKey&&!names()[oldKey])cust=key(name);
 save();closeSh();render();toast('تم حفظ التعديل');
};

/* ===== تعديل عملية صيانة ===== */
window.editMaint=function(id){
 var m=null;S.maint.forEach(function(x){if(x.id==id)m=x});
 if(!m)return;
 form='edit';curSel=m.cur;
 sheet('<h3 style="margin-top:0">✏ تعديل عملية الصيانة</h3>'
  +'<label>اسم العميل</label><input id="e_name" list="nl2" value="'+esc(m.name)+'" autocomplete="off">'+nameList()
  +'<label>نوع الجهاز</label><input id="e_dev" value="'+esc(m.device)+'">'
  +'<label>الملحقات</label><input id="e_acc" value="'+esc(m.acc||'')+'">'
  +'<label>المشكلة</label><textarea id="e_prob" rows="2">'+esc(m.problem||'')+'</textarea>'
  +'<label>التكلفة</label><input id="e_amt" type="number" inputmode="decimal" value="'+m.cost+'">'+curSeg()
  +btns('saveMaintEdit(\''+id+'\')'));
};
window.saveMaintEdit=function(id){
 var m=null;S.maint.forEach(function(x){if(x.id==id)m=x});
 var err=g('err');if(!m)return;
 var name=v('e_name'),dev=v('e_dev'),cost=parseFloat(v('e_amt'));
 if(!name){err.textContent='أدخل اسم العميل';return}
 if(!dev){err.textContent='أدخل نوع الجهاز';return}
 if(!(cost>=0)||isNaN(cost)){err.textContent='أدخل التكلفة';return}
 var oldKey=key(m.name);
 m.name=name;m.device=dev;m.acc=v('e_acc');m.problem=v('e_prob');m.cost=cost;m.cur=curSel;
 if(cust&&key(name)!=oldKey&&!names()[oldKey])cust=key(name);
 save();closeSh();render();toast('تم حفظ التعديل');
};

/* ===== أزرار التعديل في صفحة تفاصيل العميل ===== */
function addEditUI(){
 var app=g('app');
 if(!g('renbtn')){
  var b=document.createElement('button');
  b.id='renbtn';b.className='btn alt full';b.style.marginBottom='12px';
  b.textContent='✏ تعديل اسم العميل';
  b.onclick=function(){renameCust()};
  app.insertBefore(b,app.firstChild);
 }
 var all=app.querySelectorAll('button.lnk');
 for(var i=0;i<all.length;i++){
  var btn=all[i],oc=btn.getAttribute('onclick')||'';
  var m=/^del\('([^']+)','([dm])'\)/.exec(oc);
  if(!m||btn.parentNode.querySelector('.edl'))continue;
  var e=document.createElement('button');
  e.className='lnk edl';e.textContent='✏ تعديل';
  e.setAttribute('onclick',(m[2]=='d'?'editRec':'editMaint')+"('"+m[1]+"')");
  btn.parentNode.insertBefore(e,btn);
 }
}
var oR=window.render;
window.render=function(){
 oR();
 if(tab==0&&cust)addEditUI();
};
render();
})();
