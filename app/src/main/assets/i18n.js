(function(){
var AR=/[\u0600-\u06FF]/;
var AR1=/[\u0600-\u06FF]/;
var P=[
['دفتر الديون والصيانة','Debts & Repairs Ledger'],['دفتر الديون','Debts Ledger'],
['الديون','Debts'],['الصيانة','Repairs'],['المخزون','Stock'],['البيع','Sales'],['اليومية','Daily'],['الجدول','Table'],['جدول الصيانة','Repairs table'],
['إجمالي المستحق','Total due'],['المستحق','Due'],['صيانة غير مدفوعة','Unpaid repairs'],['إجمالاً','in total'],['عدد العناصر','Items'],['وصلت للحد الأدنى','At minimum'],['اليوم','Day'],['الأسطر المعبّأة','Filled rows'],['عدد السجلات','Records'],['إجمالي التكاليف','Total costs'],
['ابحث عن عميل','Search customer'],['ابحث عن عنصر من المخزون','Search a stock item'],['ابحث عن عنصر','Search item'],['ابحث عن اسم','Search by name'],
['لا يوجد عملاء بعد','No customers yet'],['اضغط + لإضافة أول دين','Tap + to add the first debt'],['اضغط + لإضافة أول عملية','Tap + to add the first job'],['اضغط + لإضافة أول عنصر','Tap + to add the first item'],
['عملية صيانة','Repair job'],['عملية','transactions'],['مسدّد','Settled'],['عميل مستحق أو متأخر في السداد','customers due or overdue'],
['متأخر منذ','Overdue by'],['يستحق اليوم','Due today'],['يستحق','Due'],['متأخر','Overdue'],['الاستحقاق','Due date'],['استحقاق','due'],['يوم','days'],
['+ دين','+ Debt'],['+ تسديد','+ Payment'],['طباعة فاتورة','Print invoice'],['إرجاع عناصر','Return items'],['إرجاع','Return'],['دين','Debt'],['تسديد','Payment'],['أُرجع','returned'],
['تأكيد الحذف وتعديل المخزون','Confirm delete and restore stock'],['تأكيد الحذف','Confirm delete'],['حذف العنصر','Delete item'],['تأكيد حذف العنصر','Confirm delete item'],['حذف','Delete'],
['لا توجد عمليات صيانة','No repair jobs'],['إجمالي ديونه','His total debts'],['غير مدفوعة','Unpaid'],['مدفوعة','Paid'],['تم الدفع','Mark paid'],
['طباعة كل المواد','Print all items'],['طباعة المنخفضة','Print low items'],['الكل','All'],['المنخفضة','Low'],['لا توجد نتائج','No results'],['لا توجد عناصر بعد','No items yet'],
['الحد الأدنى','Minimum'],['منخفض','Low'],['عناصر وصلت للحد الأدنى','Items at minimum'],['وصل للحد الأدنى','reached the minimum'],['أضف عناصر من نافذة المخزون أولاً','Add items from the Stock tab first'],
['اضغط لاختيار تاريخ آخر','Tap to pick another date'],
['المورد','Supplier'],['القطعة','Part'],['النوع','Type'],['العدد','Qty'],['المرتجع','Returned'],['المجموع','Total'],['إضافة سطر','Add row'],['إرسال اليوم','Send day'],['تقرير أسبوعي','Weekly report'],
['الأحد','Sunday'],['الاثنين','Monday'],['الثلاثاء','Tuesday'],['الأربعاء','Wednesday'],['الخميس','Thursday'],['الجمعة','Friday'],['السبت','Saturday'],
['الاسم','Name'],['نوع الجهاز','Device type'],['المشكلة','Problem'],['التكلفة','Cost'],
['اسم العميل','Customer name'],['الملحقات','Accessories'],['العملة','Currency'],['المبلغ','Amount'],['ملاحظة','Note'],['مثال','Example'],
['شاحن','Charger'],['كرتونة','Box'],['درج sim','SIM tray'],['بطاقة sd','SD card'],
['العناصر المباعة','Items sold'],['اختياري','optional'],['تُخصم من المخزون','deducted from stock'],
['التذكير','Reminder'],['تاريخ استحقاق التحصيل','collection due date'],['مسح','Clear'],
['سيصلك إشعار صباح يوم الاستحقاق (9:00) إن بقي على العميل مبلغ.','You will get a notification on the morning of the due date (9:00) if the customer still owes.'],
['حفظ','Save'],['إلغاء','Cancel'],['رجوع','Back'],
['أدخل اسم العميل','Enter customer name'],['أدخل المبلغ','Enter amount'],['أدخل التكلفة','Enter cost'],['أدخل نوع الجهاز','Enter device type'],
['العنصر','Item'],['لم يعد موجوداً في المخزون','is no longer in stock'],['الكمية المتاحة من','Available quantity of'],['هي','is'],['الكمية المتاحة','Available quantity'],
['إجمالي العناصر','Items total'],['حدّد سعر الصرف من','Set the exchange rate in'],['لتحويل العناصر بعملة مختلفة','to convert items in another currency'],
['لا توجد عناصر في المخزون','No items in stock'],['أضفها من نافذة المخزون','add them from the Stock tab'],['متوفر','In stock'],['نفد','Out'],['إضافة','Add'],
['تُعاد الكمية إلى المخزون وتُخصم قيمتها من دين العميل.','The quantity returns to stock and its value is deducted from the debt.'],['المتاح للإرجاع','Available to return'],['قيمة الإرجاع','Return value'],['تُحسب من أسعار العناصر ويمكن تعديلها','calculated from item prices, editable'],['تأكيد الإرجاع','Confirm return'],['حدّد كمية للإرجاع','Choose a quantity to return'],['أدخل قيمة الإرجاع','Enter the return value'],['تم الإرجاع وأُعيدت الكمية إلى المخزون','Returned and quantity restored to stock'],
['تعديل عنصر','Edit item'],['عنصر جديد','New item'],['اسم العنصر','Item name'],['الكمية','Quantity'],['السعر','Price'],['أدخل اسم العنصر','Enter item name'],['أدخل الكمية','Enter quantity'],['أدخل السعر','Enter price'],['هذا العنصر موجود مسبقاً','This item already exists'],
['تحصيل دين مستحق','Debt collection due'],['المتبقي','Remaining'],
['الإعدادات','Settings'],['بيانات المحل','Shop details'],['اسم المحل','Shop name'],['اسم صاحب العمل','Owner name'],['سعر الصرف','Exchange rate'],['دولار','dollar'],['كم ليرة سورية','how many Syrian pounds'],['يُدخل يدوياً','entered manually'],['حفظ السعر','Save rate'],['تم الحفظ','Saved'],['تم حفظ السعر','Rate saved'],
['النسخ الاحتياطي','Backup'],['سجل دين','debt records'],['عنصر مخزون','stock items'],['يوم في الجدول اليومي','days in the daily sheet'],['حفظ نسخة على الجهاز','Save a copy on this device'],['مشاركة نسخة','Share a copy'],['بلوتوث','Bluetooth'],['واي فاي','Wi-Fi'],['واتساب','WhatsApp'],['استعادة من ملف','Restore from file'],['أي امتداد','any extension'],
['يظهر في الفواتير مع المجموع بالليرة السورية، وفي أعلى صفحة الديون والصيانة، ويُستخدم لتحويل أسعار العناصر عند اختلاف العملة.','Shown on invoices with the total in Syrian pounds and at the top of the Debts and Repairs pages; also used to convert item prices when currencies differ.'],
['جارٍ التحضير…','Preparing…'],['إرسال PDF','Send PDF'],['إرسال JPG','Send JPG'],['إغلاق','Close'],['معاينة الفاتورة','Invoice preview'],['جرد المخزون','Stock inventory'],['المواد المنخفضة','Low-stock items'],['الجدول فارغ لهذا اليوم','The sheet is empty for this day'],['لا توجد بيانات لهذا الأسبوع','No data for this week'],['لا توجد مواد وصلت للحد الأدنى','No items at the minimum'],['لا توجد عناصر في المخزون','No items in stock'],['استعادة نسخة','Restore a backup'],['تم التعرّف على','Recognized'],['دمج','Merge'],['استبدال','Replace'],['إضافة إلى بياناتي','Add to my data'],
['المزامنة','Sync'],['اللغة','Language'],['الحماية','Security'],
['أدخل الرمز السري (PIN)','Enter your PIN'],['أدخل كلمة المرور','Enter your password'],['فتح التطبيق بالبصمة','Unlock with fingerprint'],['فتح','Unlock'],['استخدام البصمة','Use fingerprint'],['رمز خاطئ','Wrong code'],['محاولات كثيرة، انتظر','Too many attempts, wait'],['ثانية','seconds'],
['نوع الحماية','Protection type'],['بدون','None'],['رمز PIN','PIN code'],['كلمة مرور','Password'],['الرمز الحالي غير صحيح','Current code is incorrect'],['الرمز الحالي','Current code'],['الرمز الجديد (4 إلى 6 أرقام)','New code (4 to 6 digits)'],['كلمة المرور الجديدة','New password'],['تأكيد الرمز','Confirm code'],['أدخل 4 إلى 6 أرقام','Enter 4 to 6 digits'],['كلمة المرور 4 أحرف على الأقل','Password must be at least 4 characters'],['الرمزان غير متطابقين','Codes do not match'],['تم تفعيل الحماية','Protection enabled'],['تم إيقاف الحماية','Protection disabled'],
['إن نسيت الرمز فلا يمكن استرجاعه إلا بحذف التطبيق، احتفظ بنسخة احتياطية.','If you forget the code it can only be recovered by deleting the app, so keep a backup.'],
['غير مفعّلة','Off'],['مفعّلة','On'],
['رابط قاعدة بيانات Firebase','Firebase database URL'],['رمز المزامنة (نفسه على كل أجهزتك)','Sync code (same on all your devices)'],['توليد رمز','Generate code'],['مزامنة الآن','Sync now'],['تفعيل المزامنة','Enable sync'],['إيقاف المزامنة','Stop sync'],['آخر مزامنة','Last sync'],['تعذّرت المزامنة','Sync failed'],['جارٍ المزامنة…','Syncing…'],['طريقة الإعداد (مرة واحدة)','Setup (one time)'],
['أدخل رابطاً صحيحاً يبدأ بـ https','Enter a valid URL starting with https'],['رمز المزامنة: 8 إلى 64 حرفاً إنجليزياً أو أرقاماً','Sync code: 8 to 64 letters or digits'],['تم تفعيل المزامنة','Sync enabled'],['تم إيقاف المزامنة','Sync stopped'],
['أنشئ مشروعاً مجانياً في console.firebase.google.com','Create a free project at console.firebase.google.com'],
['من Build ← Realtime Database اضغط Create Database (أي موقع) ثم اختر Locked mode','From Build → Realtime Database press Create Database (any location) then choose Locked mode'],
['افتح تبويب Rules والصق القواعد التالية ثم Publish','Open the Rules tab, paste the rules below, then Publish'],
['انسخ رابط قاعدة البيانات من أعلى صفحة Data والصقه أعلاه','Copy the database URL from the top of the Data page and paste it above'],
['أدخل نفس الرابط ونفس رمز المزامنة على كل جهاز ثم فعّل المزامنة','Enter the same URL and sync code on every device, then enable sync'],
['رمز المزامنة هو مفتاح الوصول إلى بياناتك، لا تشاركه مع غيرك.','The sync code is the key to your data; do not share it with others.']
];
var MAP={},KEYS;
P.forEach(function(p){MAP[p[0]]=p[1]});
KEYS=Object.keys(MAP).sort(function(a,b){return b.length-a.length});
function repl(s,k,v){
 var out='',i=0,n=k.length,j;
 while((j=s.indexOf(k,i))>-1){
  var b=j>0?s.charAt(j-1):'',a=j+n<s.length?s.charAt(j+n):'';
  if((b&&AR1.test(b))||(a&&AR1.test(a))){out+=s.substring(i,j+n);i=j+n;continue}
  out+=s.substring(i,j)+v;i=j+n;
 }
 return out+s.substring(i);
}
window.isEn=function(){return !!(window.CFG&&CFG.lang=='en')};
window.trStr=function(s){
 if(!window.isEn())return s;
 s=String(s);
 if(!AR.test(s))return s;
 for(var i=0;i<KEYS.length;i++){if(s.indexOf(KEYS[i])>-1)s=repl(s,KEYS[i],MAP[KEYS[i]])}
 return s.replace(/\u060C/g,',').replace(/\u061F/g,'?');
};
var SW={'→':'←','←':'→','‹':'›','›':'‹'},obs=null;
function trText(n){
 var v=n.nodeValue;if(n._trv===v)return;
 var t=v.trim(),nv=v;
 if(SW[t])nv=v.replace(t,SW[t]);else if(AR.test(v))nv=trStr(v);
 if(nv!==v)n.nodeValue=nv;
 n._trv=nv;
}
function trAttr(e){
 ['placeholder','title'].forEach(function(a){
  var v=e.getAttribute&&e.getAttribute(a);
  if(v&&AR.test(v)){var t=trStr(v);if(t!==v)e.setAttribute(a,t)}
 });
}
function trTree(root){
 if(!isEn())return;
 if(root.nodeType==3){trText(root);return}
 if(root.nodeType!=1)return;
 trAttr(root);
 var w=document.createTreeWalker(root,5,null,false),n;
 while((n=w.nextNode())){if(n.nodeType==3)trText(n);else trAttr(n)}
}
window.applyLang=function(){
 var en=isEn();
 document.documentElement.lang=en?'en':'ar';
 document.documentElement.dir=en?'ltr':'rtl';
 if(!en)return;
 trTree(document.body);
 if(!obs){
  obs=new MutationObserver(function(ms){
   ms.forEach(function(m){for(var i=0;i<m.addedNodes.length;i++)trTree(m.addedNodes[i])});
  });
  obs.observe(document.body,{childList:true,subtree:true});
 }
};
window.setLang=function(l){CFG.lang=l;saveCfg();location.reload()};
window.langSheet=function(){
 var en=isEn();
 var h='<button class="setrow" onclick="setLang(\'ar\')"><span class="ico">ع</span><div class="mid"><b>العربية</b></div>'+(!en?'<span class="chev">✓</span>':'')+'</button>'
 +'<button class="setrow" onclick="setLang(\'en\')"><span class="ico">En</span><div class="mid"><b>English</b></div>'+(en?'<span class="chev">✓</span>':'')+'</button>';
 document.getElementById('sh').innerHTML=subSheet('🌐 اللغة',h);
};
})();
