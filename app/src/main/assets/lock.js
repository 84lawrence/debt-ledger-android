(function(){
var shown=false,pin='',hid=0,lkSel='';
var st=document.createElement('style');
st.textContent='#lock{position:fixed;inset:0;z-index:100;background:linear-gradient(160deg,#0f766e,#134e4a);color:#fff;display:none;align-items:center;justify-content:center;font-family:inherit}.lkbox{width:100%;max-width:340px;text-align:center;padding:24px}.lkbox h2{margin:6px 0 4px}.lkbox p{opacity:.85;margin:0 0 18px;min-height:22px}.dots{display:flex;gap:12px;justify-content:center;margin-bottom:22px}.dots i{width:16px;height:16px;border-radius:50%;border:2px solid #fff;display:block}.dots i.on{background:#fff}.pad{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.pad button{height:64px;border-radius:20px;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:26px;font-family:inherit}.pad button:active{background:rgba(255,255,255,.3)}.lkpw{width:100%;padding:14px;border-radius:14px;border:0;font-size:18px;text-align:center;margin-bottom:12px;color:#111;background:#fff}.lkbio{margin-top:18px;background:none;border:1px solid rgba(255,255,255,.5);color:#fff;border-radius:14px;padding:10px 16px;font-family:inherit;font-size:15px}.shake{animation:shk .35s}@keyframes shk{20%,60%{transform:translateX(-8px)}40%,80%{transform:translateX(8px)}}';
document.head.appendChild(st);
var el=document.createElement('div');el.id='lock';document.body.appendChild(el);
function g(i){return document.getElementById(i)}
function h53(str,seed){
 var h1=0xdeadbeef^seed,h2=0x41c6ce57^seed;
 for(var i=0,ch;i<str.length;i++){ch=str.charCodeAt(i);h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)}
 h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
 h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
 return (4294967296*(2097151&h2)+(h1>>>0)).toString(36);
}
window.lkHash=function(s,salt){return h53(String(s)+'|'+salt,7)};
function bio(){try{return !!(window.AndroidBridge&&AndroidBridge.bioAvailable&&AndroidBridge.bioAvailable())}catch(e){return false}}
window.lockShown=function(){return shown};
function lkMsg(t){var e=g('lkmsg');if(e)e.textContent=t}
function updDots(){var d=g('lkdots');if(!d)return;for(var i=0;i<d.children.length;i++)d.children[i].className=i<pin.length?'on':''}
function unlock(){shown=false;pin='';el.style.display='none'}
function draw(){
 var L=CFG.lock,h='<div class="lkbox"><div style="font-size:54px">🔒</div><h2>دفتر الديون</h2><p id="lkmsg">'+(L.mode=='pin'?'أدخل الرمز السري (PIN)':'أدخل كلمة المرور')+'</p>';
 if(L.mode=='pin'){
  h+='<div class="dots" id="lkdots">'+new Array(L.len+1).join('<i></i>')+'</div><div class="pad">';
  for(var n=1;n<=9;n++)h+='<button onclick="lkKey(\''+n+'\')">'+n+'</button>';
  h+='<button onclick="lkBio()" style="font-size:22px">'+((L.bio&&bio())?'👆':'')+'</button><button onclick="lkKey(\'0\')">0</button><button onclick="lkKey(\'x\')">⌫</button></div>';
 }else{
  h+='<input class="lkpw" id="lkpw" type="password" autocomplete="off"><button class="btn full" style="background:#fff;color:#0f766e" onclick="lkSubmit()">فتح</button>';
  if(L.bio&&bio())h+='<br><button class="lkbio" onclick="lkBio()">👆 استخدام البصمة</button>';
 }
 h+='</div>';
 el.innerHTML=h;
}
window.showLock=function(){
 var L=CFG.lock;if(!L||!L.mode)return;
 shown=true;pin='';el.style.display='flex';draw();
 if(L.bio&&bio())setTimeout(window.lkBio,350);
};
function lkCheck(code){
 var L=CFG.lock,now=Date.now();
 if(now<(L.until||0)){lkMsg('محاولات كثيرة، انتظر '+Math.ceil((L.until-now)/1000)+' ثانية');pin='';updDots();return}
 if(lkHash(code,L.salt)===L.h){L.fail=0;saveCfg();unlock();return}
 L.fail=(L.fail||0)+1;
 if(L.fail>=5){L.until=now+30000;L.fail=0}
 saveCfg();
 lkMsg(L.until>now?'محاولات كثيرة، انتظر 30 ثانية':'رمز خاطئ');
 pin='';updDots();
 var b=el.firstChild;if(b){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake')}
 var i=g('lkpw');if(i)i.value='';
}
window.lkKey=function(k){
 var L=CFG.lock;if(!L)return;
 if(k=='x')pin=pin.slice(0,-1);else if(pin.length<L.len)pin+=k;
 updDots();
 if(pin.length==L.len){var c=pin;setTimeout(function(){lkCheck(c)},120)}
};
window.lkSubmit=function(){var i=g('lkpw');if(i)lkCheck(i.value)};
window.lkBio=function(){if(bio()){try{AndroidBridge.bioAuth()}catch(e){}}};
window.__bioResult=function(ok){if(ok&&shown)unlock()};
document.addEventListener('visibilitychange',function(){
 if(document.hidden){hid=Date.now();return}
 if(CFG.lock&&CFG.lock.mode&&!shown&&hid&&Date.now()-hid>20000)showLock();
});
/* نافذة إعداد الحماية */
function newDraw(){
 var b=g('lkNew');if(!b)return;
 var inm=lkSel=='pin'?'inputmode="numeric" maxlength="6"':'';
 b.innerHTML=lkSel?'<label>'+(lkSel=='pin'?'الرمز الجديد (4 إلى 6 أرقام)':'كلمة المرور الجديدة')+'</label><input id="f_lk1" type="password" '+inm+' autocomplete="off"><label>تأكيد الرمز</label><input id="f_lk2" type="password" '+inm+' autocomplete="off">':'';
}
window.lkPick=function(m){
 lkSel=m;var b=g('lkseg').children;
 b[0].className=m==''?'on':'';b[1].className=m=='pin'?'on':'';b[2].className=m=='pass'?'on':'';
 newDraw();
};
window.lockSheet=function(){
 var L=CFG.lock,cur=(L&&L.mode)||'';lkSel=cur;
 var h='<label>نوع الحماية</label><div class="seg" id="lkseg"><button class="'+(cur==''?'on':'')+'" onclick="lkPick(\'\')">بدون</button><button class="'+(cur=='pin'?'on':'')+'" onclick="lkPick(\'pin\')">رمز PIN</button><button class="'+(cur=='pass'?'on':'')+'" onclick="lkPick(\'pass\')">كلمة مرور</button></div>';
 if(cur)h+='<label>الرمز الحالي</label><input id="f_lk0" type="password" autocomplete="off">';
 h+='<div id="lkNew"></div>';
 if(bio())h+='<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="f_bio" style="width:auto;margin:0" '+((L&&L.bio)?'checked':'')+'> فتح التطبيق بالبصمة</label><div style="height:10px"></div>';
 h+='<p class="mut">إن نسيت الرمز فلا يمكن استرجاعه إلا بحذف التطبيق، احتفظ بنسخة احتياطية.</p><button class="btn full" onclick="lockSave()">حفظ</button><p class="red" id="lkm2"></p>';
 g('sh').innerHTML=subSheet('🔒 الحماية',h);
 newDraw();
};
window.lockSave=function(){
 var L=CFG.lock,cur=(L&&L.mode)||'',m2=g('lkm2');
 function err(t){m2.textContent=t}
 if(cur){var c0=g('f_lk0').value;if(lkHash(c0,L.salt)!==L.h){err('الرمز الحالي غير صحيح');return}}
 var bioOn=!!(g('f_bio')&&g('f_bio').checked);
 if(lkSel==''){CFG.lock=null;saveCfg();m2.className='grn';err('تم إيقاف الحماية');return}
 var a=g('f_lk1')?g('f_lk1').value:'',b=g('f_lk2')?g('f_lk2').value:'';
 if(lkSel==cur&&!a){CFG.lock.bio=bioOn;saveCfg();m2.className='grn';err('تم تفعيل الحماية');return}
 if(lkSel=='pin'&&!/^[0-9]{4,6}$/.test(a)){err('أدخل 4 إلى 6 أرقام');return}
 if(lkSel=='pass'&&a.length<4){err('كلمة المرور 4 أحرف على الأقل');return}
 if(a!==b){err('الرمزان غير متطابقين');return}
 var salt=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 CFG.lock={mode:lkSel,salt:salt,h:lkHash(a,salt),len:a.length,bio:bioOn,fail:0,until:0};
 saveCfg();m2.className='grn';err('تم تفعيل الحماية');
};
})();
