(function(){
function g(i){return document.getElementById(i)}
var st=document.createElement('style');
st.textContent='.nav .bdg{top:2px;right:16%}';
document.head.appendChild(st);

/* زر «النقص» في الشريط السفلي بعد المخزون */
var nav=document.querySelector('.nav');
var nb=document.createElement('button');
nb.id='t8';nb.onclick=function(){go(8)};
nb.innerHTML='<i>⚠️</i>النقص';
nav.insertBefore(nb,g('t3'));

function shortList(){
 return S.items.filter(low).sort(function(a,b){
  var da=Number(a.qty)-Number(a.min||0),db=Number(b.qty)-Number(b.min||0);
  if(da!=db)return da-db;
  return a.name.localeCompare(b.name,'ar');
 });
}
function lack(it){return Math.max(0,Number(it.min||0)-Number(it.qty))}

function renderShort(){
 var L=shortList(),out=L.filter(function(it){return Number(it.qty)<=0}).length;
 hero('النقص',[['عناصر ناقصة',num(L.length)],['نفدت كلياً',num(out)]],'');
 var h='';
 if(!L.length){
  h+='<div class="empty"><div style="font-size:48px">✅</div>لا توجد عناصر وصلت للحد الأدنى</div>';
 }else{
  h+='<div class="two" style="margin-bottom:12px"><button class="btn" onclick="shortShare(\'pdf\')">📤 واتساب (PDF)</button><button class="btn alt" onclick="shortShare(\'jpg\')">🖼 واتساب (صورة)</button></div>';
  h+='<div class="card" style="padding:0;overflow:hidden"><div class="xl fit"><table><colgroup><col style="width:40%"><col style="width:20%"><col style="width:20%"><col style="width:20%"></colgroup><thead><tr><th>العنصر</th><th>المتوفر</th><th>الحد الأدنى</th><th>الناقص</th></tr></thead><tbody>';
  L.forEach(function(it){
   var z=Number(it.qty)<=0,k=lack(it);
   h+='<tr><td class="ro">'+esc(it.name)+'</td><td class="ro" style="text-align:center;font-weight:700;color:'+(z?'var(--red)':'inherit')+'">'+num(it.qty)+'</td><td class="ro" style="text-align:center">'+num(it.min||0)+'</td><td class="ro" style="text-align:center">'+(k?num(k):'—')+'</td></tr>';
  });
  h+='</tbody></table></div></div>';
  h+='<p class="mut" style="margin:0 4px">«الناقص» هو الفرق بين الحد الأدنى والكمية المتوفرة. زر المشاركة يفتح قائمة تضم واتساب.</p>';
 }
 g('app').innerHTML=h;
}

/* صفحات A4 للمشاركة */
function shortPages(L){
 var sh=S.shop||{},W=1240,H=1754,M=80,R=W-M,CW=R-M,pages=[],cx,y;
 var INK='#111111',MUT='#555555',LINE='#bdbdbd';
 var C=[{r:R,w:470},{r:R-470,w:190},{r:R-660,w:210},{r:R-870,w:210}];
 function wrap(text,maxW){
  var out=[],line='';
  String(text).split(' ').forEach(function(w){
   var t=line?line+' '+w:w;
   if(cx.measureText(t).width>maxW&&line){out.push(line);line=w}else line=t;
  });
  out.push(line);return out;
 }
 function np(first){
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;cx=cv.getContext('2d');
  cx.fillStyle='#fff';cx.fillRect(0,0,W,H);cx.direction='rtl';cx.textBaseline='top';
  pages.push(cv);
  cx.textAlign='right';cx.fillStyle=INK;cx.font='bold 54px sans-serif';cx.fillText(sh.name||'النقص',R,70);
  if(sh.owner){cx.font='32px sans-serif';cx.fillStyle=MUT;cx.fillText('صاحب العمل: '+sh.owner,R,140)}
  cx.textAlign='left';cx.fillStyle=INK;cx.font='bold 56px sans-serif';cx.fillText('النقص',M,70);
  cx.fillRect(M,205,CW,3);
  if(first){
   cx.textAlign='right';cx.font='bold 36px sans-serif';cx.fillText('عدد العناصر الناقصة: '+L.length,R,238);
   cx.textAlign='left';cx.font='32px sans-serif';cx.fillStyle=MUT;cx.fillText('التاريخ: '+fd(Date.now()),M,244);
   y=310;
  }else y=235;
  cx.fillStyle='#eeeeee';cx.fillRect(M,y,CW,60);
  cx.fillStyle=INK;cx.font='bold 30px sans-serif';
  cx.textAlign='right';cx.fillText('العنصر',C[0].r-14,y+14);
  cx.textAlign='center';
  cx.fillText('المتوفر',C[1].r-C[1].w/2,y+14);cx.fillText('الحد الأدنى',C[2].r-C[2].w/2,y+14);cx.fillText('الناقص',C[3].r-C[3].w/2,y+14);
  cx.fillRect(M,y+60,CW,2);
  y+=62;
 }
 np(true);
 L.forEach(function(it){
  cx.font='31px sans-serif';
  var ls=wrap(it.name,C[0].w-28),rh=Math.max(76,ls.length*44+28),z=Number(it.qty)<=0,k=lack(it);
  if(y+rh>H-120)np(false);
  cx.textAlign='right';cx.fillStyle=INK;cx.font='31px sans-serif';
  ls.forEach(function(s,j){cx.fillText(s,C[0].r-14,y+18+j*44)});
  cx.textAlign='center';
  cx.font='bold 32px sans-serif';cx.fillStyle=z?'#b91c1c':INK;cx.fillText(num(it.qty),C[1].r-C[1].w/2,y+18);
  cx.font='31px sans-serif';cx.fillStyle=INK;cx.fillText(num(it.min||0),C[2].r-C[2].w/2,y+18);
  cx.font='bold 32px sans-serif';cx.fillText(k?num(k):'—',C[3].r-C[3].w/2,y+18);
  cx.fillStyle=LINE;cx.fillRect(M,y+rh-1,CW,2);
  y+=rh;
 });
 pages.forEach(function(cv,i){
  var x=cv.getContext('2d');x.direction='rtl';x.textBaseline='top';
  x.textAlign='center';x.fillStyle=MUT;x.font='26px sans-serif';
  x.fillText('صفحة '+(i+1)+' / '+pages.length,W/2,H-70);
 });
 return pages;
}
window.shortShare=function(kind){
 var L=shortList();
 if(!L.length){toast('لا توجد عناصر ناقصة');return}
 var pages=shortPages(L),name='النقص-'+todayKey();
 var data=pages.map(function(c){return c.toDataURL('image/jpeg',0.92).split(',')[1]}).join('|');
 if(window.AndroidBridge){
  if(kind=='pdf'&&AndroidBridge.shareInvoicePdf)AndroidBridge.shareInvoicePdf(name+'.pdf',data);
  else if(AndroidBridge.shareImages)AndroidBridge.shareImages(name,data);
 }else{
  var a=document.createElement('a');a.href='data:image/jpeg;base64,'+data.split('|')[0];a.download=name+'.jpg';a.click();
 }
};

var oR=window.render;
window.render=function(){
 var b=g('t8');
 if(tab==8){
  renderShort();
  for(var i=0;i<6;i++){var e=g('t'+i);if(e)e.className=''}
  var fab=document.querySelector('.fab');if(fab)fab.style.display='none';
 }else oR();
 if(b){
  b.className=tab==8?'on':'';
  var old=b.querySelector('.bdg');if(old)b.removeChild(old);
  var n=shortList().length;
  if(n){var s=document.createElement('b');s.className='bdg';s.textContent=n;b.appendChild(s)}
 }
};
render();
})();
