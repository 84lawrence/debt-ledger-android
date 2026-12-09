(function(){
var busy=false,pend=false,timer=null,es=null,evT=null,pendR=false,lastOk=0,lastErr='';
function g(i){return document.getElementById(i)}
function on(){return !!(CFG.sync&&CFG.sync.on&&CFG.sync.url&&CFG.sync.room)}
function base(){return CFG.sync.url.replace(/\/+$/,'')+'/ledger/'+CFG.sync.room+'.json'}
function arr(x){
 if(!x)return [];
 if(Array.isArray(x))return x.filter(function(v){return v});
 return Object.keys(x).sort(function(a,b){return a-b}).map(function(k){return x[k]}).filter(function(v){return v});
}
function norm(R){
 R=R||{};
 var o={debts:arr(R.debts).map(function(d){if(d.items)d.items=arr(d.items);return d}),maint:arr(R.maint),items:arr(R.items),days:{},shop:R.shop,rate:R.rate||0,tomb:R.tomb||{},metaU:R.metaU||0};
 var d=R.days||{};
 Object.keys(d).forEach(function(k){o.days[k]={rows:arr(d[k]&&d[k].rows)}});
 return o;
}
function sig(st){
 var m=recMap(st),a=[],k;
 for(k in m)a.push(k+'@'+(m[k]._u||0));
 var t=st.tomb||{};
 for(k in t)a.push('t:'+k+'@'+t[k]);
 a.push('m@'+(st.metaU||0));
 a.sort();
 return a.join('|');
}
function docOf(){return{v:1,debts:S.debts,maint:S.maint,items:S.items,days:S.days,shop:S.shop,rate:S.rate,tomb:S.tomb,metaU:S.metaU}}
function softRender(){
 var a=document.activeElement,typing=a&&(a.tagName=='INPUT'||a.tagName=='TEXTAREA')&&a.id!='qi';
 if(typing||g('sh').innerHTML.trim()){pendR=true;return}
 render();
}
setInterval(function(){
 if(!pendR)return;
 var a=document.activeElement,typing=a&&(a.tagName=='INPUT'||a.tagName=='TEXTAREA')&&a.id!='qi';
 if(!typing&&!g('sh').innerHTML.trim()){pendR=false;render()}
},1500);
function merge(R){
 var L=recMap(S),Rm=recMap(R),T={},cut=Date.now()-365*864e5,k;
 [S.tomb||{},R.tomb||{}].forEach(function(t){for(k in t)T[k]=Math.max(T[k]||0,t[k])});
 for(k in T)if(T[k]<cut)delete T[k];
 function pick(kk){
  var l=L[kk],r=Rm[kk],p=!r?l:(!l?r:((l._u||0)>=(r._u||0)?l:r));
  if(!p)return null;
  if(T[kk]&&T[kk]>=(p._u||0))return null;
  return p;
 }
 function list(pre,la,ra){
  var out=[],seen={};
  la.forEach(function(x){var kk=pre+x.id;seen[kk]=1;var p=pick(kk);if(p)out.push(p)});
  ra.forEach(function(x){var kk=pre+x.id;if(seen[kk])return;var p=pick(kk);if(p)out.push(p)});
  return out;
 }
 var nd=list('d:',S.debts,R.debts),nm=list('m:',S.maint,R.maint),ni=list('i:',S.items,R.items),days={},dk={};
 Object.keys(S.days).concat(Object.keys(R.days)).forEach(function(d){dk[d]=1});
 Object.keys(dk).forEach(function(d){
  var rows=list('r:'+d+':',(S.days[d]||{rows:[]}).rows,(R.days[d]||{rows:[]}).rows);
  if(rows.length)days[d]={rows:rows};
 });
 if((R.metaU||0)>(S.metaU||0)){if(R.shop)S.shop=R.shop;S.rate=R.rate||0;S.metaU=R.metaU}
 S.debts=nd;S.maint=nm;S.items=ni;S.days=days;S.tomb=T;
 snapAll();persist();softRender();
}
function put(){
 return fetch(base(),{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify(docOf())}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status)});
}
function stTxt(){
 if(!on())return 'غير مفعّلة';
 if(lastErr)return 'تعذّرت المزامنة: '+lastErr;
 if(lastOk)return 'آخر مزامنة: '+new Date(lastOk).toLocaleTimeString('en-GB');
 return 'جارٍ المزامنة…';
}
function setSt(){var e=g('syncst');if(e)e.textContent=stTxt()}
function cycle(){
 if(!on())return;
 if(busy){pend=true;return}
 busy=true;
 fetch(base()).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}).then(function(R){
  var N=norm(R);
  merge(N);
  if(sig(S)!==sig(N))return put();
 }).then(function(){lastOk=Date.now();lastErr='';setSt()}).catch(function(e){lastErr=String((e&&e.message)||e);setSt()}).then(function(){busy=false;if(pend){pend=false;cycle()}});
}
function stopListen(){if(es){try{es.close()}catch(e){}es=null}}
function onEv(){clearTimeout(evT);evT=setTimeout(cycle,400)}
function listen(){
 stopListen();
 if(!on()||!window.EventSource)return;
 try{es=new EventSource(base());es.addEventListener('put',onEv);es.addEventListener('patch',onEv)}catch(e){}
}
window.__afterSave=function(){if(on()){clearTimeout(timer);timer=setTimeout(cycle,800)}};
setInterval(function(){if(on()&&!document.hidden)cycle()},20000);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&on())cycle()});
window.addEventListener('online',function(){if(on())cycle()});
if(on()){cycle();listen()}
window.syncGen=function(){
 var a='abcdefghijklmnopqrstuvwxyz0123456789',s='';
 for(var i=0;i<20;i++)s+=a.charAt(Math.floor(Math.random()*a.length));
 g('f_sroom').value=s;
};
window.syncNowBtn=function(){if(on()){lastErr='';cycle();setSt()}};
window.syncSave=function(en){
 if(!en){
  CFG.sync=CFG.sync||{url:'',room:''};CFG.sync.on=false;saveCfg();stopListen();setSt();toast('تم إيقاف المزامنة');
  return;
 }
 var u=g('f_surl').value.trim().replace(/\/+$/,''),r=g('f_sroom').value.trim();
 if(!/^https:\/\/[^\s\/]+\.(firebaseio\.com|firebasedatabase\.app)$/.test(u)){toast('أدخل رابطاً صحيحاً يبدأ بـ https');return}
 if(!/^[A-Za-z0-9_-]{8,64}$/.test(r)){toast('رمز المزامنة: 8 إلى 64 حرفاً إنجليزياً أو أرقاماً');return}
 try{localStorage.setItem('ledger_pre_sync',JSON.stringify(S))}catch(e){}
 CFG.sync={url:u,room:r,on:true};saveCfg();lastErr='';
 cycle();listen();setSt();toast('تم تفعيل المزامنة');
};
window.syncSheet=function(){
 var C=CFG.sync||{url:'',room:''};
 var steps=['أنشئ مشروعاً مجانياً في console.firebase.google.com','من Build ← Realtime Database اضغط Create Database (أي موقع) ثم اختر Locked mode','افتح تبويب Rules والصق القواعد التالية ثم Publish','انسخ رابط قاعدة البيانات من أعلى صفحة Data والصقه أعلاه','أدخل نفس الرابط ونفس رمز المزامنة على كل جهاز ثم فعّل المزامنة'];
 var h='<label>رابط قاعدة بيانات Firebase</label><input id="f_surl" dir="ltr" placeholder="https://xxxx-default-rtdb.firebaseio.com" value="'+esc(C.url)+'" autocomplete="off">'
 +'<label>رمز المزامنة (نفسه على كل أجهزتك)</label><input id="f_sroom" dir="ltr" value="'+esc(C.room)+'" autocomplete="off">'
 +'<div class="two"><button class="btn alt" onclick="syncGen()">توليد رمز</button><button class="btn alt" onclick="syncNowBtn()">مزامنة الآن</button></div><div style="height:10px"></div>'
 +'<div class="two"><button class="btn" onclick="syncSave(true)">تفعيل المزامنة</button><button class="btn alt" onclick="syncSave(false)">إيقاف المزامنة</button></div>'
 +'<p class="mut" id="syncst">'+stTxt()+'</p>'
 +'<details class="card"><summary><b>طريقة الإعداد (مرة واحدة)</b></summary><ol style="padding-inline-start:20px;line-height:1.9">'+steps.map(function(s){return '<li>'+s+'</li>'}).join('')+'</ol>'
 +'<pre dir="ltr" style="white-space:pre-wrap;font-size:12px;background:var(--inp);padding:10px;border-radius:10px">{"rules":{"ledger":{"$room":{".read":true,".write":true}}}}</pre>'
 +'<p class="mut">رمز المزامنة هو مفتاح الوصول إلى بياناتك، لا تشاركه مع غيرك.</p></details>';
 g('sh').innerHTML=subSheet('🔄 المزامنة',h);
};
})();
