
var BOOT=(function(){var q=new URLSearchParams(location.search),k=q.get("k"),n=q.get("n");return k&&n?{name:n,pin:"tk:"+k}:null})();
var EMPS=[],ME=null,ST=null,PICK=null,BUSY=false,VIEW=null;
var MN=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
function mlabel(k){var p=k.split("-");return MN[+p[1]-1]+" "+p[0]}
function $(id){return document.getElementById(id)}
function pad(n){return (n<10?"0":"")+n}
function mnT(n){n=Math.round(+n||0);var w=function(m){return m===1?"دقيقة":m===2?"دقيقتين":(m>=3&&m<=10)?m+" دقايق":m+" دقيقة"};if(n<60)return w(n);var h=Math.floor(n/60),m=n%60,H=h===1?"ساعة":h===2?"ساعتين":h<=10?h+" ساعات":h+" ساعة";return H+(m===30?" ونص":m===15?" وربع":m?" و"+w(m):"")}
function mnS(n){n=Math.round(+n||0);if(n<60)return n+" د";var m=n%60;return Math.floor(n/60)+" س"+(m?" "+m+" د":"")}
function egpG(x){return Math.round(x||0).toLocaleString("en-US")+" ج"}
function hrs(h){if(!h)return "0:00";var s=h<0?"-":"";h=Math.abs(h);var m=Math.round(h*60);return s+Math.floor(m/60)+":"+pad(m%60)}
function clock12(t){if(!t)return "—";var p=t.split(":"),h=+p[0];return (h%12||12)+":"+p[1]+" "+(h<12?"ص":"م")}
function show(t,ok){var m=$("msg");m.textContent=t;m.className="msg "+(ok?"ok":"err");m.hidden=false;clearTimeout(show.t);show.t=setTimeout(function(){m.hidden=true},5000)}
function save(){try{localStorage.setItem("sh_me",JSON.stringify(ME))}catch(e){}tok()}
// بدل ما الرقم السري نفسه يفضل متخزن في الموبايل، بنخزن كود اللينك الشخصي (tk:) اللي السيرفر بيقبله زيه
function tok(){if(!ME||!ME.pin||String(ME.pin).indexOf("tk:")===0)return;var n=ME.name,p=ME.pin;
  google.script.run.withSuccessHandler(function(u){var k=/[?&]k=([^&#]+)/.exec(u||"");if(k&&ME&&ME.name===n&&ME.pin===p){ME.pin="tk:"+decodeURIComponent(k[1]);try{localStorage.setItem("sh_me",JSON.stringify(ME))}catch(e){}}}).withFailureHandler(function(){}).getMyLink(n,p)}
function load(){try{return JSON.parse(localStorage.getItem("sh_me")||"null")}catch(e){return null}}
var BGCALL={adminShiftReq:1,adminDecide:1,adminLeave:1,adminShortage:1,adminAdvance:1,requestExcuse:1,requestShortage:1,requestLeave:1,requestAdvance:1,supPay:1,supSetSales:1,supShortageDone:1,supAddPenalty:1,adminAdd:1,adminAddLeave:1,adminSetFri:1},BGQ=[],BGRUN=false;
function bgCall(fn,args,ok,fail){var key=fn+JSON.stringify(args);if(BGQ.some(function(j){return j.key===key}))return;BGQ.push({key:key,fn:fn,args:args,ok:ok,fail:fail});drop(fn,args);show("بيتحفظ... كمّل شغلك عادي",true);render();bgNext()}
// الطلب اللي اتدّاس عليه بيختفي من «محتاج ردك» على طول، والحفظ بيكمل في الخلفية. لو الحفظ فشل بنرجّع الصفحة من السيرفر
var DROPL={adminLeave:"leaves",adminShortage:"nqReqs",adminAdvance:"advReqs",adminShiftReq:"shReqs"},DROPK={excuse:"excuses",early:"early",undoOut:"early",setOut:"forgot",ot:"ot"};
function drop(fn,a){var A=ST&&ST.admin,k=fn==="adminDecide"?DROPK[a[5]]:DROPL[fn];if(!A||!k||!A[k])return;var rows=[].concat(a[2]);A[k]=A[k].filter(function(x){return rows.indexOf(x.row)<0})}
function bgRefresh(){if(ME)google.script.run.withSuccessHandler(function(st){setST(st);render()}).withFailureHandler(function(){}).getStatus(ME.name,ME.pin)}
function bgNext(){if(BGRUN||!BGQ.length)return;BGRUN=true;var j=BGQ[0];function done(){BGQ.shift();BGRUN=false;bgNext()}
  var r=google.script.run.withSuccessHandler(function(x){MORESEQ++;try{j.ok(x);render()}finally{done()}}).withFailureHandler(function(e){try{if(!(j.fail&&j.fail(e)))show(((e&&e.message)||"حصلت مشكلة، جرّب تاني").replace(/^LOCKED:/,""),false);render()}finally{done();if(DROPL[j.fn]||j.fn==="adminDecide")bgRefresh()}});
  r[j.fn].apply(r,j.args)}
var OPSEQ=0;
function call(fn,args,ok,fail){OPSEQ++;if(BGCALL[fn])return bgCall(fn,args,ok,fail);
  BUSY=true;render();
  var r=google.script.run.withSuccessHandler(function(x){BUSY=false;ok(x);render()}).withFailureHandler(function(e){BUSY=false;if(fail&&fail(e)){render();return}show(((e&&e.message)||"حصلت مشكلة، جرّب تاني").replace(/^LOCKED:/,""),false);if(!ST)startLogin();render()});
  r[fn].apply(r,args);
}
function chip(t,c){var s=document.createElement("span");s.className="chip "+(c||"");s.textContent=t;return s}

function render(){
  $("goBtn").disabled=BUSY;
  if(!ST){VIEW=null;SSIG=null;SOPEN={};PAYOPEN={};STAB="pay";$("supCard").hidden=true;["sToday","sPend","sEmps","sSales","sNq"].forEach(function(i){$(i).innerHTML=""});["adCard","main","monthCard","tgCard","bCard","moneyCard","rkCard","slipBox","lyCard","lyTip"].forEach(function(i){$(i).hidden=true});["money","tg","bList","days","kpis","pens","adToday","adEx","adEarly","rk","stList"].forEach(function(i){$(i).innerHTML=""});return}
  $("login").hidden=true;if(ST.sup){["main","monthCard","tgCard","bCard","moneyCard","rkCard","adCard"].forEach(function(i){$(i).hidden=true});renderSup();return}$("supCard").hidden=true;$("main").hidden=false;$("monthCard").hidden=false;
  var t=ST.today||{};
  $("hello").textContent="أهلاً يا "+ST.name;
  var d=ST.date.split("-");$("today").textContent=d[2]+"/"+d[1]+"/"+d[0];
  // الشيفت
  var seg=$("seg");seg.innerHTML="";seg.style.gridTemplateColumns="repeat("+ST.shifts.length+",1fr)";
  if(!PICK||!ST.shifts.some(function(s){return s.code===PICK})){var L0=nearShift();PICK=L0.length?L0[0].c:ST.shifts[0].code}
  var cur=t.in?t.shift:PICK;
  ST.shifts.forEach(function(s){var b=document.createElement("button");b.type="button";b.textContent="شيفت "+s.name;b.setAttribute("aria-pressed",String(s.code===cur));b.disabled=!!t.in||BUSY;b.onclick=function(){PICK=s.code;render()};seg.appendChild(b)});
  seg.hidden=ST.shifts.length<2;
  var shO=!!((t.in&&!t.out)||ST.openYesterday),shI=!t.in&&!ST.openYesterday,off=shI&&ST.shifts.every(offHrs);
  if(off)shI=false;
  $("bIn").hidden=!shI;$("bOut").hidden=!shO;$("bIn").disabled=BUSY;$("bOut").disabled=BUSY;
  $("pbtns").style.gridTemplateColumns="1fr";$("pbtns").hidden=!shI&&!shO;$("bDone").hidden=shI||shO;
  $("bDone").textContent=off?"مفيش شيفت دلوقتي. شيفتك الجاي بيبدأ الساعة "+nextSt():"✓ خلصت يومك، تسلم إيدك";$("inAny").hidden=!off;$("inAny").disabled=BUSY;
  $("locBox").hidden=!ST.geo;$("locBtn").disabled=BUSY;locShow();
  $("sIn").textContent=clock12(t.in);$("sOut").textContent=clock12(t.out);
  var c=$("chips");c.innerHTML="";
  if(t.in){
    if(t.excuse==="موافق"&&t.late>15&&!(t.ded>0))c.appendChild(chip("بإذن — بدون خصم","ok"));
    else if(t.ded>0)c.appendChild(chip("خصم "+hrs(t.ded)+" ساعة",t.ded>=3?"bad":"warn"));
    else c.appendChild(chip("في المعاد","ok"));
    if(t.late)c.appendChild(chip("متأخر "+mnT(t.late),""));
    if(t.ot2)c.appendChild(chip("أوفر تايم × 2: "+hrs(t.ot2),"ot"));
    else if(t.otRaw>0)c.appendChild(t.otDec==="مرفوض"?chip("الأوفر تايم ("+hrs(t.otRaw)+" ساعة) اترفض","bad"):chip("أوفر "+hrs(t.otRaw)+" ساعة، مستني موافقة صاحب المحل","warn"));
    if(t.early>0)c.appendChild(t.earlyDec==="يتخصم"?chip("مشيت بدري "+mnT(t.early)+"، واتخصموا","bad"):t.earlyDec==="مايتخصمش"?chip("مشيت بدري "+mnT(t.early)+"، ومن غير خصم","ok"):chip("مشيت بدري "+mnT(t.early)+"، مستني قرار المدير","warn"));
  } else c.appendChild(chip("لسه مامضتش حضور النهارده",""));
  $("exBox").hidden=!!t.note||!EXO;$("exLink").hidden=!!t.note;$("exLink").textContent=EXO?"إلغاء":"إذن";$("exState").hidden=!t.note;$("exBtn").disabled=BUSY;
  if(t.note)$("exState").textContent="طلب الإذن: «"+t.note+"» — "+(t.excuse==="موافق"?"اتوافق عليه ✓":t.excuse==="خصم الدقايق"?"هيتخصم دقايق التأخير بس":t.excuse==="مرفوض"?"اترفض":"مستني الموافقة");
  (function(A){$("adCard").hidden=!A;if(!A)return;
    var el=function(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
    var tdy=$("adToday");tdy.innerHTML="";
    A.today.forEach(function(p){var r=el("div","mrow"),a=el("span","",p.name),b=el("b");
      if(p.in){b.textContent=clock12(p.in)+(p.out?" ← "+clock12(p.out):"");b.className=p.late>15?"neg":"pos";if(!p.out)a.appendChild(el("small","",p.late>15?" متأخر "+mnS(p.late):" شغال"))}
      else if(p.yday){b.textContent="لسه في شيفت امبارح";b.className="pos"}
      else if(p.off){b.textContent="إجازته"}
      else{b.textContent="لسه ماجاش";b.className="neg"}
      if(p.in){var g=el("small","",(p.dIn!==""?"حضور على بعد "+p.dIn+" م":"حضور بدون موقع")+(p.out?" · "+(p.dOut!==""?"انصراف على بعد "+p.dOut+" م":"انصراف بدون موقع"):""));g.style.display="block";a.appendChild(g)}
      r.appendChild(a);r.appendChild(b);tdy.appendChild(r);
      if(A.isOwner&&p.row&&(p.in||p.yday)){var u=el("button","link","إلغاء حضور "+p.name);u.type="button";u.disabled=BUSY;u.style.cssText="display:block;font-size:.8rem;margin:2px 0 8px";u.onclick=function(){if(!confirm("هتلغي حضور "+p.name+" يوم "+p.rdate.slice(8)+"/"+p.rdate.slice(5,7)+(p.out?" وانصرافه كمان":"")+"؟ اليوم ده هيتحسب كأنه مامضاش."))return;call("adminDecide",[ME.name,ME.pin,p.row,p.rdate,p.name,"undoIn",true],function(st){setST(st);show("اتلغى حضور "+p.name+" ✓",true)})};tdy.appendChild(u)}});
    var gc={g:0,w:0,r:0,o:0};A.today.forEach(function(p){if(p.in||p.yday){gc.g++;if(p.in&&p.late>15)gc.w++}else if(p.off)gc.o++;else gc.r++});
    var GL=$("adGlance");GL.innerHTML="";[["g",gc.g,"حضروا"],["w",gc.w,"اتأخروا"],["r",gc.r,"لسه ماجوش"],["",gc.o,"إجازة"]].forEach(function(x){var d=el("div","gl "+x[0]);d.appendChild(el("b","",String(x[1])));d.appendChild(el("span","",x[2]));GL.appendChild(d)});
    var req=function(box,list,kind,empty){box.innerHTML="";if(!list.length){box.appendChild(el("p","sub",empty));return}
      list.forEach(function(x){var d=el("div","req"),t=el("div");t.appendChild(el("b","",x.name));t.appendChild(el("small","sub"," · "+x.date.slice(8)+"/"+x.date.slice(5,7)));d.appendChild(t);
        d.appendChild(el("div","",kind==="excuse"?"«"+x.note+"»"+(x.late>15?" · متأخر "+mnT(x.late):""):"مشي بدري "+mnT(x.min)+(x.out?" · انصرف "+clock12(x.out):"")+(x.dOut?" على بعد "+x.dOut+" م":"")));
        if(x.mine){d.appendChild(el("small","sub","ده طلبك، "+A.ownerName+" هو اللي يقرر"))}
        else{var ac=el("div","acts");if(kind==="excuse")ac.style.gridTemplateColumns="1fr";
          (kind==="excuse"?[[true,"موافق، من غير خصم","btn"],["min",x.late>0?"يتخصم "+mnT(x.late)+" بس":"يتخصم دقايق التأخير بس","btn ghost"],[false,"مرفوض، خصم كامل","btn ghost"]]:[[true,"يتخصم","btn"],[false,"مايتخصمش","btn ghost"]]).forEach(function(o){var b=el("button",o[2],o[1]);b.type="button";b.disabled=BUSY;
            b.onclick=function(){call("adminDecide",[ME.name,ME.pin,x.row,x.date,x.name,kind,o[0]],function(st){setST(st);show(x.name+": "+o[1]+" ✓",true)})};ac.appendChild(b)});
          d.appendChild(ac);
          if(kind==="early"){var u=el("button","btn ghost","إلغاء الانصراف (اتداس بالغلط)");u.type="button";u.disabled=BUSY;u.onclick=function(){if(!confirm("هتلغي انصراف "+x.name+" يوم "+x.date.slice(8)+"/"+x.date.slice(5,7)+" عشان يقدر يمضي انصراف تاني. متأكد؟"))return;call("adminDecide",[ME.name,ME.pin,x.row,x.date,x.name,"undoOut",true],function(st){setST(st);show("اتلغى انصراف "+x.name+" ✓",true)})};d.appendChild(u)}}
        box.appendChild(d)})};
    req($("adEx"),A.excuses,"excuse","مفيش طلبات.");
    req($("adEarly"),A.early,"early","مفيش.");
    Array.prototype.forEach.call(document.querySelectorAll("#adKind button"),function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-k")===AK))});
    $("adAmtL").textContent=AK==="pen"?"عدد ساعات الخصم":AK==="pay"?"المبلغ اللي رجّعه (جنيه)":"المبلغ (جنيه)";
    $("adNote").placeholder=AK==="pen"?"السبب (لازم)":"ملاحظة (اختياري)";
    var se=$("adEmp"),keep=se.value,EL=AK==="pen"?A.emps:(A.empsAll||A.emps),sg=EL.join("|");if(se.getAttribute("data-s")!==sg){se.innerHTML="";EL.forEach(function(n){var o=el("option","",n);o.value=n;se.appendChild(o)});se.setAttribute("data-s",sg);if(keep&&EL.indexOf(keep)>=0)se.value=keep}
    var SS=$("stSec");SS.hidden=!A.staff;
    if(A.staff){var sl=$("stList");sl.innerHTML="";
      A.staff.forEach(function(s){var r=el("div","mrow"),a=el("span","",s.name);a.appendChild(el("small",""," "+(s.stopped?"موقوف":s.shifts+" · "+(s.off?"إجازة "+s.off:"يوم الإجازة مش متحدد")+(s.salary?" · "+s.salary+" ج":""))));if(s.stopped)a.style.opacity=".6";
        r.appendChild(a);var bx=el("span");bx.style.cssText="display:flex;gap:14px;flex:none";r.appendChild(bx);
        var ed=el("button","link","تعديل");ed.type="button";ed.disabled=BUSY;ed.onclick=function(){openEdit(s)};bx.appendChild(ed);
        if(s.name!==A.ownerName){var b=el("button","link",s.stopped?"رجّعه":"إيقاف");b.type="button";b.disabled=BUSY;b.onclick=function(){if(!s.stopped&&!confirm("هتوقف "+s.name+"؟ مش هيقدر يدخل الأبلكيشن ومش هيتسجل عليه غياب، وحسابه القديم هيفضل زي ما هو في الشيت."))return;call("adminSetEmp",[ME.name,ME.pin,s.name,!s.stopped],function(st){setST(st);show((s.stopped?"رجع ":"اتوقف ")+s.name+" ✓",true);reloadEmps()})};bx.appendChild(b)}
        sl.appendChild(r)});
      if(!NS&&A.shiftOpts.length)NS=[A.shiftOpts[0].code];
      var ns=$("nShifts");ns.innerHTML="";A.shiftOpts.forEach(function(o){var b=el("button","chip",o.name);b.type="button";b.setAttribute("aria-pressed",String((NS||[]).indexOf(o.code)>=0));b.onclick=function(){var i=NS.indexOf(o.code);if(i>=0)NS.splice(i,1);else NS.push(o.code);render()};ns.appendChild(b)});
      var no=$("nOff");if(no.options.length!==A.days.length+1){no.innerHTML="";var o0=el("option","","— اختار —");o0.value="";no.appendChild(o0);A.days.forEach(function(d){var o=el("option","",d);o.value=d;no.appendChild(o)})}
      $("nAdd").disabled=BUSY;$("nAdd").textContent=EDIT?"احفظ تعديل "+EDIT:"ضيف الموظف";$("nName").disabled=!!EDIT;$("nPin").placeholder=EDIT?"رقم سري جديد، وسيبه فاضي لو مش هتغيره":"من 4 لـ 8 أرقام، وهو يغيره بعدين";$("stOpen").textContent=EDIT?"إلغاء التعديل":"+ ضيف موظف جديد"}
    if(A.shiftList){var FS=$("friSel");FS.innerHTML="";var o0=mk("option","","زي باقي الأيام");o0.value="";FS.appendChild(o0);A.shiftList.forEach(function(s){var o=mk("option","",s.name+" ("+clock12(s.start)+" ← "+clock12(s.end)+")");o.value=s.code;FS.appendChild(o)});FS.value=A.friShift||"";FS.disabled=BUSY}
    if(A.shiftList){var HL=$("shList");HL.innerHTML="";A.shiftList.forEach(function(s){var r=el("div","mrow"),a=el("span","",s.name);a.appendChild(el("small",""," "+clock12(s.start)+" ← "+clock12(s.end)));r.appendChild(a);var b=el("button","link","تعديل");b.type="button";b.disabled=BUSY;b.onclick=function(){SHED=s.code;$("shName").value=s.name;$("shStart").value=s.start;$("shEnd").value=s.end;$("shForm").hidden=false;render();$("shForm").scrollIntoView({behavior:"smooth",block:"center"})};r.appendChild(b);HL.appendChild(r)});
      $("shOpen").textContent=SHED?"إلغاء التعديل":"+ شيفت جديد";$("shSave").textContent=SHED?"احفظ المواعيد الجديدة":"ضيف الشيفت";$("shSave").disabled=BUSY}
    if(A.sups){var SL=$("supList");SL.innerHTML="";if(!A.sups.length)SL.appendChild(el("p","sub","مفيش مشرفين لسه."));A.sups.forEach(function(n){var r=el("div","mrow");r.appendChild(el("span","",n));var b=el("button","link","حذف");b.type="button";b.disabled=BUSY;b.onclick=function(){if(!confirm("هتحذف المشرف "+n+"؟"))return;call("adminDelSup",[ME.name,ME.pin,n],function(st){setST(st);show("اتحذف "+n+" ✓",true);reloadEmps()})};r.appendChild(b);SL.appendChild(r)})}
    var sp=A.shop;$("shopState").textContent=sp?"موقع المحل متسجل ✓ "+(sp.addr?"«"+sp.addr+"» · ":"")+"الإمضاء مسموح لحد "+sp.radius+" متر من المحل.":"موقع المحل لسه متسجلش، فالإمضاء شغال من أي مكان. اضغط الزرار وإنت جوه المحل.";
    if(document.activeElement!==$("shopR"))$("shopR").value=String(sp?sp.radius:100);$("shopR").disabled=BUSY||!sp;
    $("shopBtn").disabled=BUSY;$("shopBtn").textContent=sp?"حدّث موقع المحل من مكاني دلوقتي":"سجّل موقع المحل من مكاني دلوقتي";var smp=$("shopMap");smp.hidden=!sp;if(sp)smp.href="https://www.google.com/maps?q="+sp.lat+","+sp.lng;$("shopLinkBtn").disabled=BUSY;
    var GF=$("geoFails");GF.innerHTML="";(A.geoFails||[]).slice(0,5).forEach(function(f,i){if(!i)GF.appendChild(el("h3","ah","آخر محاولات إمضاء اترفضت بسبب الموقع"));var r=el("div","mrow"),a=el("span","",(f.who||"؟")+" · "+dm(f.at.slice(0,10))+" "+clock12(f.at.slice(11)));a.appendChild(el("small",""," بعيد "+f.d+" م · دقة موبايله ± "+f.acc+" م"));r.appendChild(a);var l=el("a","link","مكانه على الخريطة");l.href="https://www.google.com/maps?q="+f.lat+","+f.lng;l.target="_blank";l.rel="noopener";r.appendChild(l);GF.appendChild(r)});
    $("adAdd").disabled=BUSY;
  })(ST.admin);
  var cur=ST.date.slice(0,7);if(VIEW&&VIEW.key===cur)VIEW=null;var V=VIEW||ST;
  var sel=$("mSel");sel.innerHTML="";(ST.months||[cur]).forEach(function(k){var o=document.createElement("option");o.value=k;o.textContent=mlabel(k)+(k===cur?" (الحالي)":"");sel.appendChild(o)});sel.value=VIEW?VIEW.key:cur;sel.disabled=BUSY;
  var m=V.month||{present:"…",absent:"…",paid:2,ded:0,ot2:0,net:0,days:[],pens:[],wait:1},k=$("kpis");k.innerHTML="";
  [["أيام الحضور",m.present],["الغياب",m.absent+" من "+m.paid+" مدفوع"],["الخصم",hrs(m.ded)],["أوفر × 2",hrs(m.ot2)],["الصافي",hrs(m.net)]].forEach(function(x){var e=document.createElement("div");e.className="kpi";e.innerHTML="<span></span><b></b>";e.firstChild.textContent=x[0];e.lastChild.textContent=x[1];k.appendChild(e)});
  (function(tg){var c=$("bCard"),L=$("bList");L.innerHTML="";c.hidden=!(tg&&tg.target>0);if(!(tg&&tg.target>0))return;
    var n0=function(x){return Math.round(x).toLocaleString("en-US")+" ج"};
    var tl=function(label,val,cls,sub){var r=document.createElement("div");r.className="mrow";var a=document.createElement("span");a.textContent=label;if(sub){var s=document.createElement("small");s.textContent=" "+sub;a.appendChild(s)}var b=document.createElement("b");b.textContent=val;if(cls)b.className=cls;r.appendChild(a);r.appendChild(b);L.appendChild(r)};
    var pc=Math.round(tg.pct*100);$("bBar").style.width=Math.min(100,pc)+"%";var bp=$("bPct");bp.innerHTML="<b></b><span></span>";bp.firstChild.textContent=pc+"%";bp.lastChild.textContent=Math.round(tg.sales).toLocaleString("en-US")+" من "+n0(tg.target)+(tg.sup?" (حسب حساب المشرف)":"");
    if(tg.remaining>0)tl("الباقي",n0(tg.remaining),"neg");else tl("الفرع عدّى التارجت بـ",n0(-tg.remaining),"pos");
    tl("التارجت اليومي الثابت",n0(tg.flatDaily),"","التارجت ÷ 30");
    if(tg.daysLeft>0&&tg.remaining>0){var t2=document.createElement("div");t2.className="mrow total";t2.innerHTML="<span></span><b></b>";t2.firstChild.textContent="المطلوب يومياً من الفرع (باقي "+tg.daysLeft+" يوم)";t2.lastChild.textContent=n0(tg.needDaily);L.appendChild(t2)}
  })(V.branchTarget);
  (function(R){var c=$("rkCard"),L=$("rk");L.innerHTML="";c.hidden=!(R&&!VIEW);if(c.hidden)return;
    R.forEach(function(x,i){var r=document.createElement("div");r.style.cssText="display:grid;gap:4px";
      var h=document.createElement("div");h.className="mrow";h.style.border="0";h.style.padding="0";
      var a=document.createElement("span");a.textContent=(i===0?"🥇 ":i===1?"🥈 ":i===2?"🥉 ":(i+1)+". ")+x.name+(x.me?" (إنت)":"");if(x.me)a.style.fontWeight="800";
      var b=document.createElement("b");b.textContent=Math.round(x.pct*100)+"%";if(x.pct>=1)b.className="pos";
      h.appendChild(a);h.appendChild(b);r.appendChild(h);
      var p=document.createElement("div");p.className="pbar";p.style.height="8px";var f=document.createElement("i");f.style.width=Math.min(100,Math.round(x.pct*100))+"%";if(!x.me)f.style.opacity=".5";p.appendChild(f);r.appendChild(p);L.appendChild(r)});
  })(ST.rank);
  var tg=V.target,tc=$("tgCard"),tb2=$("tg");tb2.innerHTML="";tc.hidden=!(tg&&tg.target>0);
  if(tg&&tg.target>0){
    var n0=function(x){return Math.round(x).toLocaleString("en-US")+" ج"};
    var tl=function(label,val,cls,sub){var r=document.createElement("div");r.className="mrow";var a=document.createElement("span");a.textContent=label;if(sub){var s=document.createElement("small");s.textContent=" "+sub;a.appendChild(s)}var b=document.createElement("b");b.textContent=val;if(cls)b.className=cls;r.appendChild(a);r.appendChild(b);tb2.appendChild(r)};
    var pc=Math.round(tg.pct*100);$("tgBar").style.width=Math.min(100,pc)+"%";
    $("tgPct").textContent="حققت "+pc+"% من تارجت الشهر"+(tg.sup?" (حسب حساب المشرف)":"");
    tl("تارجت الشهر",n0(tg.target));
    tl("مبيعاتك لحد دلوقتي",n0(tg.sales),"pos");
    if(tg.remaining>0)tl("الباقي",n0(tg.remaining),"neg");else tl("عديت التارجت بـ",n0(-tg.remaining),"pos");
    tl("التارجت اليومي الثابت",n0(tg.flatDaily),"","التارجت ÷ 30");
    if(tg.daysLeft>0&&tg.remaining>0){var t2=document.createElement("div");t2.className="mrow total";t2.innerHTML="<span></span><b></b>";t2.firstChild.textContent="المطلوب يومياً (باقي "+tg.daysLeft+" يوم)";t2.lastChild.textContent=n0(tg.needDaily);tb2.appendChild(t2)}
  }
  var mo=V.money,mc=$("moneyCard"),mb=$("money");mb.innerHTML="";mc.hidden=!mo;
  if(mo){
    var egp=function(x){return Math.round(x).toLocaleString("en-US")+" ج"};
    var line=function(label,val,cls,sub){var r=document.createElement("div");r.className="mrow";var a=document.createElement("span");a.textContent=label;if(sub){var s=document.createElement("small");s.textContent=" "+sub;a.appendChild(s)}var b=document.createElement("b");b.textContent=val;if(cls)b.className=cls;r.appendChild(a);r.appendChild(b);mb.appendChild(r)};
    if(mo.salary){line("المرتب",egp(mo.salary));line("الخصومات","− "+egp(mo.dedVal),"neg",hrs(m.ded)+" ساعة");line("الأوفر تايم","+ "+egp(mo.otVal),"pos",hrs(m.ot2)+" ساعة")}
    line("عمولة مبيعاتك "+mo.pct+"%","+ "+egp(mo.comm),"pos","مبيعاتك "+egp(mo.sales)+(mo.supOwn?" حسب حساب المشرف":""));
    if(mo.branchPct)line("عمولة الفرع "+mo.branchPct+"%","+ "+egp(mo.branchComm),"pos","مبيعات الفرع "+egp(mo.branchSales)+(mo.supBranch?" حسب حساب المشرف":""));
    if(mo.adv)line("السلف","− "+egp(mo.adv),"neg");
    if(mo.salary){var t=document.createElement("div");t.className="mrow total";t.innerHTML="<span>صافي المرتب المتوقع</span><b></b>";t.lastChild.textContent=egp(mo.net);mb.appendChild(t)}
    $("moneyNote").textContent=VIEW?(mo.archived?"دي أرقام الأرشيف الثابتة لشهر "+mlabel(VIEW.key)+".":"أرقام شهر "+mlabel(VIEW.key)+" محسوبة من السجل."):(mo.salary?"الحساب لحد النهارده، وبيتغير مع الإمضاءات والمبيعات لحد آخر الشهر.":"المرتب لسه متسجلش، فظاهر العمولة بس.");
  }
  var pz=$("pens");pz.innerHTML="";(m.pens||[]).forEach(function(p){var x=document.createElement("div");x.textContent="خصم "+hrs(p.hours)+" ساعة يوم "+p.date.slice(8)+"/"+p.date.slice(5,7)+": "+p.reason;pz.appendChild(x)});
  var tb=$("days");tb.innerHTML="";
  if(!m.days.length){var tr=document.createElement("tr");var td=document.createElement("td");td.colSpan=5;td.textContent=m.wait?"بيحمّل...":"مفيش إمضاءات الشهر ده لسه.";td.style.color="var(--muted)";tr.appendChild(td);tb.appendChild(tr)}
  m.days.forEach(function(r){var tr=document.createElement("tr");[r.date.slice(8)+"/"+r.date.slice(5,7),clock12(r.in),clock12(r.out),r.ded?hrs(r.ded):"—",r.ot2?hrs(r.ot2):"—"].forEach(function(v){var td=document.createElement("td");td.textContent=v;tr.appendChild(td)});tb.appendChild(tr)});
}

// الدخول: الموظف بيدوس على اسمه (والأبلكيشن فاكر آخر واحد دخل) وبعدين الرقم السري
var READY=false,LASTN=null,STALE=false,SNAP=null;
// صفحة الموظف بتيجي على مرحلتين: الأساسي (الإمضاء) بسرعة، والباقي (الشهر والفلوس والتارجت والإدارة) في الخلفية من غير ما يقفل الزراير
var MORESEQ=0,MORE_KEYS=["month","money","months","target","rank","branchTarget","admin","nq","ly","sx","sxPend"];
function setST(st){MORESEQ++;
  if(st&&st.core&&!st.sup){if(ST&&!ST.sup&&ST.name===st.name)MORE_KEYS.forEach(function(k){if(!(k in st)&&(k in ST))st[k]=ST[k]});ST=st;loadMore()}
  else ST=st;
  BGQ.forEach(function(j){drop(j.fn,j.args)})}
function loadMore(){if(!ME||!ST||ST.sup)return;var q=MORESEQ,nm=ST.name;
  google.script.run.withSuccessHandler(function(full){if(q!==MORESEQ||!ST||ST.name!==nm||!full)return;ST=full;render()}).withFailureHandler(function(){}).getMore(ME.name,ME.pin)}try{LASTN=localStorage.getItem("sh_last")}catch(e){}
function saveLast(n){LASTN=n;try{localStorage.setItem("sh_last",n)}catch(e){}}
function greet(){return new Date().getHours()<12?"صباح الخير":"مساء الخير"}
function pickWho(n){$("who").value=n||"";$("whoPick").hidden=!!n;$("whoMe").hidden=!n;$("pinErr").hidden=true;
  if(n){avPaint($("whoAv"),n);$("whoName").textContent=n;$("lgHi").textContent=greet()+" يا "+n}else $("lgHi").textContent=greet()}
function fillTiles(){var emp=EMPS.filter(function(e){return !e.sup}),sup=EMPS.filter(function(e){return e.sup});$("supH").hidden=!sup.length;
  [[$("whoTiles"),emp],[$("supTiles"),sup]].forEach(function(x){x[0].innerHTML="";x[1].forEach(function(e){var b=mk("button","tile");b.type="button";var v0=mk("span","av");avPaint(v0,e.name);b.appendChild(v0);b.appendChild(mk("span","",e.name));b.onclick=function(){pickWho(e.name);setTimeout(function(){$("pin").focus()},50)};x[0].appendChild(b)})})}
function startLogin(){
  ST=null;$("login").hidden=false;render();fillTiles();
  var has=function(n){return n&&EMPS.some(function(e){return e.name===n})};
  pickWho(has(ME&&ME.name)?ME.name:has(LASTN)?LASTN:"");
}
$("notMe").onclick=function(){pickWho("");$("pin").value=""};
$("pinEye").onclick=function(){var p=$("pin");p.type=p.type==="password"?"text":"password"};
$("pin").onkeydown=function(ev){if(ev.key==="Enter")$("goBtn").onclick()};
$("goBtn").onclick=function(){
  var name=$("who").value,pin=$("pin").value.trim(),E=$("pinErr");
  if(!name){E.textContent="دوس على اسمك الأول";E.hidden=false;return}
  if(!pin){E.textContent="اكتب الرقم السري";E.hidden=false;$("pin").focus();return}
  E.hidden=true;
  call("getStatus",[name,pin],function(st){ME={name:name,pin:pin};save();saveLast(name);setST(st);$("pin").value=""},
    function(e){E.textContent=((e&&e.message)||"حصلت مشكلة، جرّب تاني").replace(/^LOCKED:/,"");E.hidden=false;var w=$("pinw");w.classList.remove("shake");void w.offsetWidth;w.classList.add("shake");$("pin").value="";return true});
};
$("logout").onclick=function(){ME=null;STALE=false;try{localStorage.removeItem("sh_me");localStorage.removeItem("sh_st")}catch(e){};startLogin()};
function nowM(){var n=new Date();return n.getHours()*60+n.getMinutes()}
function offHrs(s){if(s.st==null||s.en==null)return false;var m=nowM(),since=(m-s.st+1440)%1440,len=((s.en-s.st+1440)%1440)||1440,until=(s.st-m+1440)%1440;return !(since<len||until<=120)}
function nextSt(){var m=nowM(),b=null;ST.shifts.forEach(function(s){if(s.st==null)return;var u=(s.st-m+1440)%1440;if(!b||u<b.u)b={u:u,st:s.st}});return b?clock12(pad(Math.floor(b.st/60))+":"+pad(b.st%60)):""}
function doIn(sure){withLoc(function(l){call("punch",[ME.name,ME.pin,"in",PICK,l,sure],function(st){setST(st);show("تم تسجيل الحضور ✓ الساعة "+clock12(st.today.in),true)},function(e){var mm=/OFF_HOURS:(.*)/.exec((e&&e.message)||"");if(!mm)return false;if(confirm(mm[1]+" متأكد إنك عاوز تمضي حضور دلوقتي؟"))doIn(true);else show("متسجلش حضور",true);return true})})}
$("bIn").onclick=function(){doIn(false)};$("inAny").onclick=function(){doIn(false)};
$("bOut").onclick=function(){withLoc(function(l){var go=function(sure){call("punch",[ME.name,ME.pin,"out",PICK,l,sure],function(st){setST(st);show("تم تسجيل الانصراف ✓",true)},function(e){var m=/EARLY_OUT:([0-9]+)/.exec((e&&e.message)||"");if(!m)return false;if(confirm("لسه فاضل "+hrs(+m[1]/60)+" ساعة على نهاية شيفتك. متأكد إنك ماشي دلوقتي؟ هيتسجل إنك مشيت بدري."))go(true);else show("متسجلش انصراف",true);return true})};go(false)})};
$("mSel").onchange=function(){var k=this.value;if(k===ST.date.slice(0,7)){VIEW=null;render();return}call("getMonth",[ME.name,ME.pin,k],function(x){VIEW=x})};
$("exBtn").onclick=function(){var n=$("exNote").value.trim();if(!n){show("اكتب سبب الإذن",false);return}call("requestExcuse",[ME.name,ME.pin,n],function(st){setST(st);$("exNote").value="";show("اتبعت طلب الإذن ✓",true)})};
var LOCR=null,EXO=false,TAB="home";
function mk(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function geoD(a,b,c,d){var r=Math.PI/180,x=Math.sin((c-a)*r/2),y=Math.sin((d-b)*r/2);var h=x*x+Math.cos(a*r)*Math.cos(c*r)*y*y;return Math.round(12742000*Math.asin(Math.sqrt(h)))}
function gmap(a,b){return "https://www.google.com/maps/search/?api=1&query="+a+","+b}
function locShow(){var T=$("locTxt"),H=$("locHelp"),M=$("locMap");if(!ST||!ST.geo)return;var sp=ST.shopPt,bad=false;M.hidden=true;M.innerHTML="";
  if(!LOCR){T.textContent="أول ما تفتح الأبلكيشن وإنت في المحل، حضورك بيتسجل لوحده";T.className="";H.hidden=true;return}
  if(LOCR.err){T.textContent=LOCR.err===1?"⛔ موبايلك مش سامح للأبلكيشن ياخد موقعك":"⛔ مش قادر أجيب موقعك، شغّل الموقع (GPS)";T.className="neg";bad=true}
  else{var acc=Math.round(LOCR.acc||0),d=sp?geoD(sp.lat,sp.lng,LOCR.lat,LOCR.lng):0;
    if(acc>150){T.textContent="⚠️ موقع موبايلك تقريبي (± "+acc+" م) ومش هتعرف تمضي كده";T.className="neg";bad=true}
    else if(!sp||d<=sp.radius+Math.min(acc,50)){T.textContent="✅ إنت في المحل"+(sp?" (على بعد "+d+" م)":"")+"، تقدر تمضي";T.className="pos"}
    else{T.textContent="❌ إنت بعيد عن المحل حوالي "+d+" م (دقة موبايلك ± "+acc+" م)";T.className="neg";bad=true}
    var a1=mk("a","","شوف إنت فين على جوجل ماب");a1.href=gmap(LOCR.lat,LOCR.lng);a1.target="_blank";a1.rel="noopener";M.appendChild(a1);
    if(sp){M.appendChild(mk("span",""," · "));var a2=mk("a","","مكان المحل");a2.href=gmap(sp.lat,sp.lng);a2.target="_blank";a2.rel="noopener";M.appendChild(a2)}
    M.hidden=false}
  H.hidden=!bad;if(!bad)return;H.innerHTML="";
  var ios=/iPhone|iPad|iPod/.test(navigator.userAgent);
  H.appendChild(mk("b","","ظبط الموقع كده ("+(ios?"آيفون":"أندرويد")+"):"));
  var st=ios?["الإعدادات (Settings) ← الخصوصية والأمن (Privacy & Security) ← خدمات الموقع (Location Services) ← شغّلها","في نفس الصفحة: مواقع Safari (Safari Websites) أو Chrome ← «أثناء استخدام التطبيق» (While Using the App) وفعّل «الموقع الدقيق» (Precise Location)","الإعدادات ← التطبيقات (Apps) ← Safari ← الموقع (Location) ← «اسأل» أو «سماح» (Ask / Allow)","اقفل المتصفح خالص وافتح الأبلكيشن تاني"]
    :["الإعدادات (Settings) ← التطبيقات (Apps) ← Chrome ← الأذونات (Permissions) ← الموقع (Location)","اختار «السماح أثناء استخدام التطبيق» (Allow only while using the app)","فعّل «استخدام الموقع الدقيق» (Use precise location) — دي أهم خطوة","الإعدادات ← الموقع (Location) ← خليه شغال، ومن «خدمات الموقع» فعّل «دقة الموقع من Google» (Google Location Accuracy)","اقفل Chrome خالص وافتح الأبلكيشن تاني"];
  var ol=mk("ol");st.forEach(function(s){ol.appendChild(mk("li","",s))});H.appendChild(ol);
  H.appendChild(mk("small","sub","وبعدين دوس «اتأكد من موقعي» تاني."))}
$("locBtn").onclick=function(){getLoc(function(){render();var T=$("locTxt");if(T)show(T.textContent,T.className==="pos")})};
$("exLink").onclick=function(){EXO=!EXO;if(EXO){$("lvForm").hidden=true;$("arForm").hidden=true;$("nqForm").hidden=true}render();if(EXO)$("exNote").focus()};
function navUpd(){var W=document.querySelector(".wrap"),N=$("nav");
  if(!ST||ST.sup||ST.soc){W.removeAttribute("data-tab");N.hidden=true;$("subnav").hidden=true;if(!ST)ADMTAB="admin";if(!ST){TAB="home";EXO=false;LOCR=null;SB=null;SBOPEN={};$("stfList").innerHTML="";$("stfCard").hidden=true;["lnkBox","sLnkBox"].forEach(function(i){$(i).hidden=true;$(i).innerHTML=""})}return}
  var own=!!(ST.admin&&ST.admin.isOwner);$("stfCard").hidden=!own;
  var has={soc:!!ST.sx,staff:own,home:true,tgt:!$("chCard").hidden||!$("chSet").hidden||!$("tgCard").hidden||!$("lyCard").hidden||!$("rkCard").hidden||!$("bCard").hidden,month:true,money:!$("moneyCard").hidden,daily:!!ST.admin,set:!!ST.admin,admin:!$("adCard").hidden};
  if(!has[TAB])TAB="home";N.hidden=false;W.setAttribute("data-tab",TAB);
  var AD=TAB==="admin"||TAB==="daily"||TAB==="staff"||TAB==="set",SN=$("subnav");SN.hidden=!(AD&&ST.admin);if(AD)ADMTAB=TAB;
  Array.prototype.forEach.call(SN.querySelectorAll("button"),function(b){var k=b.getAttribute("data-s");b.hidden=!has[k];b.setAttribute("aria-pressed",String(k===TAB))});
  Array.prototype.forEach.call(N.querySelectorAll("button"),function(b){var k=b.getAttribute("data-t");b.hidden=!has[k];b.setAttribute("aria-pressed",String(k===TAB||(k==="admin"&&AD)))})}
var ADMTAB="admin";
function goTab(t){TAB=t;navUpd();window.scrollTo(0,0);if(TAB==="soc")sxAfter();if(TAB==="staff"&&!SB&&!BUSY)stfLoad("");if(TAB==="daily"&&!BUSY&&(!DY||DY.month!==dyMonth(DYD||ST.date)))dyLoad()}
Array.prototype.forEach.call(document.querySelectorAll("#nav button"),function(b){b.onclick=function(){var t=b.getAttribute("data-t");goTab(t==="admin"?ADMTAB:t)}});
Array.prototype.forEach.call(document.querySelectorAll("#subnav button"),function(b){b.onclick=function(){goTab(b.getAttribute("data-s"))}});
var SB=null,SBOPEN={};
function stfLoad(k){call("ownerBoard",[ME.name,ME.pin,k||""],function(b){SB=b})}
function stfRender(){var L=$("stfList"),ms=$("stfMonth");$("stfCsv").disabled=BUSY||!SB;ms.disabled=BUSY||!SB;
  if(!ST||ST.sup||!ST.admin||!ST.admin.isOwner){L.innerHTML="";return}
  if(!SB){L.innerHTML="";L.appendChild(mk("p","sub",BUSY?"بيحمّل...":"دوس «تحديث» عشان تحمّل التفاصيل."));return}
  ms.innerHTML="";SB.months.forEach(function(k){var o=mk("option","",mlabel(k)+(k===SB.cur?" (الحالي)":""));o.value=k;ms.appendChild(o)});ms.value=SB.month;
  empCards(SB,L,SBOPEN)}
$("stfRef").onclick=function(){stfLoad(SB?SB.month:"")};
$("stfMonth").onchange=function(){SBOPEN={};stfLoad(this.value)};
$("stfCsv").onclick=function(){if(SB)supCsv(SB.details,true,SB)};
function admTidy(){var A=ST&&!ST.sup&&ST.admin,nb=$("navBadge");if(!A){nb.hidden=true;$("subBadge").hidden=true;return}
  var t=0;[["gEx",A.excuses.length],["gLv",(A.leaves||[]).length],["gAr",(A.advReqs||[]).length],["gNq",(A.nqReqs||[]).length,!A.isOwner],["gEarly",A.early.length],["gFg",(A.forgot||[]).length],["gSr",(A.shReqs||[]).length],["gOt",(A.ot||[]).length]].forEach(function(x){$(x[0]).hidden=!x[1];if(!x[2])t+=x[1]});
  $("adNone").hidden=t>0;$("adNeedH").textContent=t?"محتاج ردك ("+t+")":"محتاج ردك";nb.hidden=!t;nb.textContent=t;var sb=$("subBadge");sb.hidden=!t;sb.textContent=t}
function myLink(box){call("getMyLink",[ME.name,ME.pin],function(u){box.innerHTML="";box.hidden=false;box.appendChild(mk("div","","ده لينكك الشخصي. افتحه، وبعدين ضيفه للشاشة الرئيسية وادخل منه كل مرة، هتلاقي نفسك داخل على طول."));var a=mk("a","btn","افتح لينكي الشخصي");a.href=u;a.target="_top";a.style.cssText="display:block;text-decoration:none;text-align:center";box.appendChild(a);box.appendChild(mk("small","sub","اللينك ده بتاعك لوحدك، ماتبعتوش لحد. ولو غيّرت رقمك السري لازم تعمل لينك جديد."))})}
$("lnkBtn").onclick=function(){myLink($("lnkBox"))};$("sLnkBtn").onclick=function(){myLink($("sLnkBox"))};
var _render=render;render=function(){_render();$("boot").hidden=!!ST||!$("login").hidden||(READY&&!BUSY);$("stale").hidden=!(STALE&&ST);
  if(ST&&!ST.sup&&ME&&!STALE&&SNAP!==ST){SNAP=ST;try{localStorage.setItem("sh_st",JSON.stringify({who:ME.name,st:ST}))}catch(e){}}lvRender();arRender();nqRender();chRender();lyRender();advRender();dyRender();admTidy();stfRender();navUpd();if(ST&&!ST.sup&&ME&&!STALE&&AUTOK!==ST.name+ST.date){AUTOK=ST.name+ST.date;setTimeout(autoIn,300)}};
var AUTOK=null;
// الصور: لو للموظف صورة بتظهر مكان أول حرف من اسمه
var PHOTOS={};
function phOf(n){var e=EMPS.filter(function(x){return x.name===n})[0];return PHOTOS[n]||(e&&e.ph)||""}
function avPaint(el,n){if(!el||!n)return;var p=phOf(n);el.textContent=p?"":n.charAt(0);el.style.backgroundImage=p?"url("+p+")":"";el.classList.toggle("ph",!!p)}
function phPick(inp){inp.onchange=function(){var f=inp.files&&inp.files[0];inp.value="";if(!f||!ME)return;var rd=new FileReader();
  rd.onload=function(){var im=new Image();im.onload=function(){var Z=160,c=document.createElement("canvas");c.width=Z;c.height=Z;var s=Math.min(im.width,im.height),g=c.getContext("2d");g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,Z,Z);
    var q=.82,d=c.toDataURL("image/jpeg",q);while(d.length>40000&&q>.3){q-=.15;d=c.toDataURL("image/jpeg",q)}
    call("setPhoto",[ME.name,ME.pin,d],function(p){PHOTOS[ME.name]=p;EMPS.forEach(function(e){if(e.name===ME.name)e.ph=p});try{localStorage.setItem("sh_emps",JSON.stringify(EMPS))}catch(x){}show("اتحفظت صورتك ✓",true)})};
    im.onerror=function(){show("مش قادر أفتح الصورة دي، جرّب صورة تانية",false)};im.src=rd.result};rd.readAsDataURL(f)}}
phPick($("phIn"));phPick($("sPhIn"));
$("meAv").onclick=function(){var a=$("accMe");a.open=true;a.scrollIntoView({behavior:"smooth",block:"start"})};
(function(){var P=$("pinPad");P.onclick=function(ev){var b=ev.target.closest("button");if(!b)return;var k=b.getAttribute("data-k"),i=$("pin");$("pinErr").hidden=true;if(k==="del")i.value=i.value.slice(0,-1);else if(k==="ok"){if(!BUSY)$("goBtn").onclick()}else if(i.value.length<8)i.value+=k}})();
function ringH(p){var c=2*Math.PI*34,q=Math.max(0,Math.min(100,p));return '<div class="ring"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34" fill="none" stroke="var(--surface2)" stroke-width="9"/><circle cx="40" cy="40" r="34" fill="none" stroke="var(--y)" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+c+'" stroke-dashoffset="'+(c*(1-q/100))+'"/></svg><b>'+p+'%</b></div>'}
function mCal(){var C=$("mCal");C.innerHTML="";if(!ST||ST.sup)return;var V=VIEW||ST,M=V.month;if(!M||!M.days)return;
  var key=VIEW?VIEW.key:ST.date.slice(0,7),p=key.split("-"),y=+p[0],mo=+p[1],n=new Date(y,mo,0).getDate(),first=new Date(y,mo-1,1).getDay(),by={},h="";
  M.days.forEach(function(r){by[r.date]=r});
  ["ح","ن","ث","ر","خ","ج","س"].forEach(function(w){h+='<span class="wd">'+w+'</span>'});
  for(var i=0;i<first;i++)h+="<span></span>";
  for(var d=1;d<=n;d++){var ds=key+"-"+pad(d),r=by[ds],c=r&&r.in?(r.ded>0?"l":"p"):"";if(ds===ST.date)c+=" now";h+='<span class="d '+c+'">'+d+'</span>'}
  C.innerHTML=h}
var _r4=render;render=function(){_r4();var A=!!(ST&&!ST.sup&&ST.admin);$("advCard").hidden=!A;$("setCard").hidden=!A;mCal();
  var V=ST&&!ST.sup?(VIEW||ST):null,tg=V&&V.target;$("tgRing").innerHTML=tg&&tg.target>0?ringH(Math.round(tg.pct*100)):""};
var _r3=render;render=function(){_r3();if(ST&&!ST.sup){$("hello").textContent=ST.name;$("hiSub").textContent=greet()+" · فرع المنصورة";avPaint($("meAv"),ST.name)}if(ME){avPaint($("phAv"),ME.name);avPaint($("sPhAv"),ME.name)}};
function nearShift(){var n=new Date(),m=n.getHours()*60+n.getMinutes(),L=[];(ST.shifts||[]).forEach(function(s){if(s.st==null)return;var d=Math.abs(m-s.st);d=Math.min(d,1440-d);L.push({c:s.code,d:d})});L.sort(function(a,b){return a.d-b.d});return L}
// حضور تلقائي: أول ما الموظف يفتح الأبلكيشن وهو في المحل
function autoIn(){if(!ST||ST.sup||!ST.geo||ST.openYesterday||(ST.today&&ST.today.in)||!navigator.geolocation)return;
  var code=ST.shifts.length===1?ST.shifts[0].code:null;
  if(!code){var L=nearShift();if(L.length&&L[0].d<=60&&(L.length<2||L[1].d-L[0].d>=60))code=L[0].c}
  if(code){var cs=ST.shifts.filter(function(s){return s.code===code})[0],m0=nowM();if(!cs||cs.st==null||!((m0-cs.st+1440)%1440<=240||(cs.st-m0+1440)%1440<=90))code=null}
  navigator.geolocation.getCurrentPosition(function(p){
    LOCR={lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy};
    if(!ST||ST.sup||(ST.today&&ST.today.in)){render();return}
    var sp=ST.shopPt,acc=Math.round(LOCR.acc||0),d=sp?geoD(sp.lat,sp.lng,LOCR.lat,LOCR.lng):0;
    var here=acc<=150&&(!sp||d<=sp.radius+Math.min(acc,50));
    if(!here||!code||BUSY){render();if(here&&!code)show("إنت في المحل ✓ اختار شيفتك ودوس حضور",true);return}
    PICK=code;call("punch",[ME.name,ME.pin,"in",code,LOCR],function(st){setST(st);show("✓ اتسجل حضورك أوتوماتيك الساعة "+clock12(st.today.in),true)},function(e){return ((e&&e.message)||"").indexOf("OFF_HOURS")>=0})},
   function(e){LOCR={err:e.code};render()},{enableHighAccuracy:true,timeout:20000,maximumAge:0})}
$("friSel").onchange=function(){var c=this.value;call("adminSetFri",[ME.name,ME.pin,c],function(st){setST(st);show(c?"✓ يوم الجمعة الكل هيمضي على الشيفت ده":"✓ الجمعة بقت زي باقي الأيام",true)})};
var LVK="full";
function lvRender(){if(!ST||ST.sup){$("lvList").innerHTML="";$("adLv").innerHTML="";$("adFg").innerHTML="";$("lvForm").hidden=true;return}
  Array.prototype.forEach.call(document.querySelectorAll("#lvKind button"),function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-k")===LVK));b.disabled=BUSY});
  $("lvSend").disabled=BUSY;$("lvOpen").textContent=$("lvForm").hidden?"إجازة":"إلغاء";
  var dd=$("lvDate");if(!dd.min){var t0=new Date(),t=new Date(Date.now()+86400000),fd=function(x){return x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate())};dd.min=fd(t0);if(!dd.value)dd.value=fd(t)}
  var L=$("lvList");L.innerHTML="";(ST.leaves||[]).forEach(function(x){var r=mk("div","mrow"),a=mk("span","",x.type);a.appendChild(mk("small",""," · "+x.date.slice(8)+"/"+x.date.slice(5,7)));r.appendChild(a);var c=x.status==="موافق"?"ok":x.status==="مرفوض"?"bad":"warn";r.appendChild(chip(x.status==="مستني"?"مستني الموافقة":x.status+(x.by?" ("+x.by+")":""),c));L.appendChild(r)});
  var A=ST.admin,B=$("adLv");B.innerHTML="";if(!A){$("adFg").innerHTML="";return}admX(A);var lv=A.leaves||[];
  if(!lv.length){B.appendChild(mk("p","sub","مفيش طلبات."));return}
  lv.forEach(function(x){var d=mk("div","req"),t=mk("div");t.appendChild(mk("b","",x.name));t.appendChild(mk("small","sub"," · "+x.date.slice(8)+"/"+x.date.slice(5,7)));d.appendChild(t);d.appendChild(mk("div","",x.type+" · «"+x.reason+"»"));
    if(x.mine){d.appendChild(mk("small","sub","ده طلبك، "+A.ownerName+" هو اللي يقرر"))}
    else{var ac=mk("div","acts");[[true,"موافق","btn"],[false,"مرفوض","btn ghost"]].forEach(function(o){var b=mk("button",o[2],o[1]);b.type="button";b.disabled=BUSY;b.onclick=function(){call("adminLeave",[ME.name,ME.pin,x.row,o[0]],function(st){setST(st);show(x.name+": "+o[1]+" ✓",true)})};ac.appendChild(b)});d.appendChild(ac)}
    B.appendChild(d)})}
$("lvOpen").onclick=function(){$("lvForm").hidden=!$("lvForm").hidden;if(!$("lvForm").hidden){$("arForm").hidden=true;$("nqForm").hidden=true}render()};
// تحدي الأسبوع: صاحب المحل بيحدد المدة ولحد 3 مراكز (تارجت وجايزة لكل مركز) ومين يدخل، والبياع بيقبل الدعوة
// المراكز جاية من السيرفر مترتبة من الأصغر للأكبر، فالمركز الأول هو آخر واحد
var CHW=[],CHK=null,CHN=["الأول","التاني","التالت"],CHM=["🥇","🥈","🥉"];
function chAdd(s,k){var d=new Date(s+"T12:00:00");d.setDate(d.getDate()+k);var p=function(x){return(x<10?"0":"")+x};return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())}
function chRender(){var C=ST&&!ST.sup?ST.chal:null,c=$("chCard"),S=$("chSet"),T=$("chTip"),SL=ST&&!ST.sup?ST.chSellers:null,n0=egpG;
  T.hidden=true;c.hidden=!C||!!VIEW;S.hidden=!SL||!!VIEW;
  if(C){var me=C.me,live=C.state!=="done",K=C.tiers.length,top=C.tiers[K-1],rk=function(l){return K-1-l},tn=function(l){return CHM[rk(l)]+" المركز "+CHN[rk(l)]},pc=function(x){return Math.round(x/C.target*100)},mine=me&&me.accepted;
    $("chPrize").textContent=(K>1?"جوايز لحد ":"جايزة ")+n0(top.p);
    $("chDates").textContent="من "+dm(C.start)+" لحد "+dm(C.end)+" · "+(C.state==="soon"?"لسه مابدأش":C.state==="on"?(C.daysLeft===1?"النهارده آخر يوم":"باقي "+C.daysLeft+" أيام"):"خلص");
    var TL=$("chTiers");TL.innerHTML="";
    for(var l=K-1;l>=0;l--){var x=C.tiers[l],got=mine&&me.lvl>=l,r=mk("div","mrow"),a=mk("span","",tn(l));a.appendChild(mk("small",""," بيع "+n0(x.t)));r.appendChild(a);r.appendChild(mk("b",got?"pos":"",(got?"✓ ":"")+n0(x.p)));TL.appendChild(r)}
    var I=$("chInv");I.innerHTML="";I.hidden=!(me&&!me.accepted&&live);
    if(!I.hidden){I.appendChild(mk("b","","عندك دعوة للتحدي"));I.appendChild(mk("span","",K>1?"كل ما تبيع أكتر جايزتك تكبر، لحد "+n0(top.p)+" من المحل. اقبل عشان تدخل.":"بيع "+n0(top.t)+" وخد "+n0(top.p)+" من المحل. اقبل عشان تدخل."));
      var ac=mk("div","two");[[true,"أقبل التحدي","btn"],[false,"مش داخل","btn ghost"]].forEach(function(o){var b=mk("button",o[2],o[1]);b.type="button";b.disabled=BUSY;b.onclick=function(){if(!o[0]&&!confirm("متأكد إنك مش عاوز تدخل التحدي؟"))return;call("chAnswer",[ME.name,ME.pin,o[0]],function(st){setST(st);show(o[0]?"✓ دخلت التحدي، يلا بينا":"✓ اتسجل إنك مش داخل",true)})};ac.appendChild(b)});I.appendChild(ac)}
    var Mi=$("chMine");Mi.innerHTML="";
    if(mine){var p=pc(me.sales),h=mk("div","sub center");h.appendChild(mk("b","",p+"%"));h.appendChild(mk("span",""," · بعت "+n0(me.sales)+" من "+n0(C.target)));
      var bar=mk("div","pbar"),f=mk("i");f.style.width=Math.min(100,p)+"%";bar.appendChild(f);Mi.appendChild(bar);Mi.appendChild(h);
      var row=function(lb,v,cls,sub,tot){var r=mk("div","mrow"+(tot?" total":"")),a=mk("span","",lb);if(sub)a.appendChild(mk("small",""," "+sub));r.appendChild(a);r.appendChild(mk("b",cls||"",v));Mi.appendChild(r)};
      var N=me.next;
      if(!live){if(me.lvl>=0)row("مبروك، كسبت "+tn(me.lvl),n0(C.tiers[me.lvl].p),"","",true);else row("التحدي خلص، ماوصلتش لأي مركز",n0(me.sales))}
      else{if(me.lvl>=0)row("وصلت لـ"+tn(me.lvl),n0(C.tiers[me.lvl].p),"pos","جايزتك لحد دلوقتي");
        if(!N)row("وصلت للمركز الأول! جايزتك",n0(top.p),"","",true);
        else{var nm="للمركز "+CHN[rk(N.lvl)];row("الباقي "+nm,n0(N.remaining),"neg");row("التارجت اليومي الثابت "+nm,n0(N.flatDaily),"",n0(N.t)+" ÷ "+C.days);
          if(C.state==="on"){row("المطلوب منك كل يوم "+nm,n0(N.needDaily),"","باقي "+C.daysLeft+(C.daysLeft===1?" يوم":" أيام"),true);
            row("النهارده عملت",n0(me.todaySales),"pos",N.todayLeft>0?"فاضلك "+n0(N.todayLeft)+" تقفل يومك":"قفلت يومك ✓")}
          else row("المطلوب منك كل يوم "+nm,n0(N.needDaily),"","",true)}}}
    var B=$("chBoard");B.innerHTML="";
    C.board.forEach(function(x,i){var r=mk("div");r.style.cssText="display:grid;gap:4px";var h=mk("div","mrow");h.style.border="0";h.style.padding="0";
      var a=mk("span","",(x.lvl>=0?CHM[rk(x.lvl)]+" ":(i+1)+". ")+x.name+(x.me?" (إنت)":""));if(x.me)a.style.fontWeight="800";if(!x.ok)a.appendChild(mk("small",""," لسه ماقبلش"));
      var b=mk("b",x.lvl>=0?"pos":"",n0(x.sales));b.appendChild(mk("small",""," "+pc(x.sales)+"%"));h.appendChild(a);h.appendChild(b);r.appendChild(h);
      var bar=mk("div","pbar");bar.style.height="8px";var f=mk("i");f.style.width=Math.min(100,pc(x.sales))+"%";if(!x.me)f.style.opacity=".5";bar.appendChild(f);r.appendChild(bar);B.appendChild(r)});
    var W=C.board.filter(function(x){return x.lvl>=0}).map(function(x){return x.name+" "+n0(x.prize)});
    $("chNote").textContent=(W.length?(live?"الجوايز لحد دلوقتي: ":"الجوايز: ")+W.join("، ")+". ":"")+(C.no&&C.no.length?"مش داخلين: "+C.no.join("، ")+". ":"")+"الأرقام من اليومية، وبتتحدث لما اليومية تتكتب.";
    var tip=function(e,parts){T.hidden=false;T.innerHTML="";T.appendChild(mk("span","e",e));var s=mk("span");parts.forEach(function(q){s.appendChild(q[1]?mk("b","",q[0]):document.createTextNode(q[0]))});T.appendChild(s);T.onclick=function(){goTab("tgt")}};
    if(me&&live&&!me.accepted)tip("🎯",[["عندك دعوة لتحدي، جوايز لحد "],[n0(top.p),1],[". دوس هنا"]]);
    else if(mine&&live&&!me.next)tip("🏆",[["وصلت للمركز الأول في التحدي! جايزتك "],[n0(top.p),1]]);
    else if(mine&&live)tip("🏁",[["التحدي: فاضلك "],[n0(me.next.remaining),1],[" للمركز "+CHN[rk(me.next.lvl)]+(C.state==="on"?(me.next.todayLeft>0?" · النهارده محتاج "+n0(me.next.todayLeft):" · قفلت يومك ✓"):"")]]);
    else if(mine&&me.lvl>=0)tip("🏆",[["مبروك، كسبت "+tn(me.lvl)+" في التحدي: "],[n0(C.tiers[me.lvl].p),1]])}
  if(!S.hidden){var ed=C&&C.state!=="done",key=JSON.stringify([ed?[C.start,C.end,C.tiers,C.who]:null,SL]);
    if(key!==CHK){CHK=key;for(var k=1;k<=3;k++){var tr=ed?C.tiers[C.tiers.length-k]:null;$("chT"+k).value=tr?tr.t:"";$("chP"+k).value=tr?tr.p:""}
      if(ed){$("chS").value=C.start;$("chE").value=C.end;CHW=C.who.slice()}else{$("chS").value=ST.date;$("chE").value=chAdd(ST.date,6);CHW=SL.slice()}}
    $("chSetT").textContent=ed?"عدّل التحدي":"تحدي جديد";$("chGo").textContent=ed?"احفظ التعديل":"ابعت التحدي";$("chGo").disabled=BUSY;$("chEnd").hidden=!C;$("chEnd").disabled=BUSY;$("chEnd").textContent=ed?"إلغاء التحدي":"شيل التحدي اللي خلص";
    var W2=$("chWho");W2.innerHTML="";SL.forEach(function(n){var b=mk("button","chip",n);b.type="button";b.setAttribute("aria-pressed",String(CHW.indexOf(n)>=0));b.onclick=function(){var i=CHW.indexOf(n);if(i>=0)CHW.splice(i,1);else CHW.push(n);render()};W2.appendChild(b)})}
}
$("chGo").onclick=function(){var s=$("chS").value,e=$("chE").value,tiers=[];
  if(!s||!e)return show("اختار أول يوم وآخر يوم",false);if(e<s)return show("آخر يوم لازم يبقى بعد أول يوم",false);
  for(var k=1;k<=3;k++){var t=$("chT"+k).value.trim(),p=$("chP"+k).value.trim();if(!t&&!p)continue;if(!(Number(t)>0))return show("اكتب تارجت المركز "+CHN[k-1],false);tiers.push({t:Number(t),p:Number(p||0)})}
  if(!tiers.length)return show("اكتب تارجت المركز الأول",false);
  var o=tiers.slice().sort(function(a,b){return b.t-a.t});for(var i=0;i<tiers.length;i++)if(o[i].t!==tiers[i].t)return show("تارجت الأول لازم يبقى أكبر من التاني، والتاني أكبر من التالت",false);
  for(i=1;i<o.length;i++)if(o[i].p>o[i-1].p)return show("جايزة المركز الأعلى لازم تبقى أكبر",false);
  if(!CHW.length)return show("اختار واحد على الأقل يدخل التحدي",false);
  var w=CHW.slice();call("adminSetChal",[ME.name,ME.pin,s,e,tiers,w],function(st){CHK=null;setST(st);show("✓ اتبعت التحدي لـ "+w.join("، "),true)})};
$("chEnd").onclick=function(){if(!confirm("هتشيل التحدي ومحدش هيشوفه تاني؟"))return;call("adminEndChal",[ME.name,ME.pin],function(st){CHK=null;setST(st);show("✓ التحدي اتشال",true)})};
function lyRender(){var c=$("lyCard"),T=$("lyTip"),L=ST&&!ST.sup?ST.ly:null;
  if(!L){c.hidden=true;T.hidden=true;return}
  var n0=function(x){return Math.round(x||0).toLocaleString("en-US")+" ج"},pc=function(a,b){return b>0?Math.round((a/b-1)*100):null},lm=mlabel(L.lyMonth),mm=MN[+L.month.slice(5)-1];
  var TT=L.todayTop;T.hidden=!(TT||(L.hasLY&&L.mine));T.innerHTML="";
  if(!T.hidden){var s=mk("span"),tx=function(x){s.appendChild(document.createTextNode(x))};T.appendChild(mk("span","e",TT?"🔥":L.todayLY>0?"🎯":"💪"));
    // اليوم ده السنة اللي فاتت: مين كان الأعلى في المحل وعمل كام، وعاوزينه يتكسر
    if(TT){if(TT.me){tx("النهارده من سنة إنت كنت الأعلى في المحل بـ ");s.appendChild(mk("b","",n0(TT.amt)));tx(". اكسر رقمك!")}
      else{tx("النهارده من سنة الأعلى في المحل كان "+TT.name+" بـ ");s.appendChild(mk("b","",n0(TT.amt)));tx(". عاوزينك تكسره!")}
      if(L.hasLY&&L.mine&&!TT.me){s.appendChild(document.createElement("br"));s.appendChild(mk("small","",L.todayLY>0?"وإنت كنت عامل "+n0(L.todayLY):"وإنت ماكنتش بعت حاجة اليوم ده"))}}
    else if(L.todayLY>0){tx("النهارده من سنة عملت ");s.appendChild(mk("b","",n0(L.todayLY)));tx("، يلا اكسرها!")}else tx("النهارده من سنة مابعتش حاجة، أي رقم النهارده مكسب ليك.");
    T.appendChild(s);T.onclick=function(){goTab("tgt")}}
  var M=L.mine&&L.mtd,R=!!(L.todayTop||L.lyRecord||L.curLeader||L.champs);c.hidden=VIEW||!(M||R);if(c.hidden)return;
  var H=$("lyHero"),RW=$("lyRows"),G=$("lyMsg");H.innerHTML="";RW.innerHTML="";G.textContent="";G.className="sub";
  H.hidden=!(M&&L.hasLY);
  if(!H.hidden){var p=pc(L.mtd.me,L.mtd.ly),b=mk("div","big"+(p!=null&&p<0?" dn":""),p==null?n0(L.mtd.me):(p>=0?"+":"−")+Math.abs(p)+"%");H.appendChild(mk("small","","من 1 لـ "+L.mtd.upTo+" "+mm+": إنت قصاد نفسك السنة اللي فاتت"));H.appendChild(b);
    H.appendChild(mk("small","",p==null?"السنة اللي فاتت ماكانش ليك بيع في الأيام دي":p>=0?"إنت سابق رقمك السنة اللي فاتت 🔥":"إنت لسه ورا رقمك السنة اللي فاتت"))}
  if(M&&L.hasLY){var row=function(t,x){var r=mk("div","lyrow"),p=pc(x.me,x.ly);r.appendChild(mk("span","",t));r.appendChild(mk("b","",n0(x.me)));r.appendChild(mk("s","","من سنة "+(x.ly?n0(x.ly):"—")));
      if(p!=null)r.appendChild(mk("em",p>=0?"pos":"neg",p>=0?"أحسن بـ "+p+"%":"أقل بـ "+(-p)+"%"));RW.appendChild(r)};
    row("آخر يوم في اليومية ("+dm(L.last.date)+")",L.last);row("آخر 7 أيام",L.week);row("الشهر لحد دلوقتي",L.mtd);
    var msg=[],w=pc(L.week.me,L.week.ly);
    if(L.lyTotal>0){if(L.mtd.me>=L.lyTotal)msg.push("🎉 كسرت رقم "+lm+" كله ("+n0(L.lyTotal)+")! أي حاجة زيادة دلوقتي رقم جديد ليك.");
      else msg.push("رقم "+lm+" كله كان "+n0(L.lyTotal)+"."+(L.daysLeft>0?" عشان تكسره محتاج حوالي "+n0(L.need)+" في اليوم في الـ "+L.daysLeft+" يوم الباقيين.":""))}
    if(w!=null&&w<=-10)msg.push("آخر 7 أيام مش أحسن فترة ليك، أقل بـ "+(-w)+"% من نفس الأيام السنة اللي فاتت. عادي تحصل، المهم الأيام الجاية"+(L.todayLY>0?": النهارده من سنة عملت "+n0(L.todayLY)+"، حاول تعدّيها 💪":" 💪"));
    else if(w!=null&&w>=10)msg.push("آخر 7 أيام أحسن من السنة اللي فاتت بـ "+w+"%، كمّل على كده 🔥");
    if(msg.length){G.className="lymsg";G.textContent=msg.join(String.fromCharCode(10));G.style.whiteSpace="pre-line"}}
  else if(L.mine)G.textContent="مفيش أرقام ليك من السنة اللي فاتت، فقارن نفسك بالأرقام اللي تحت 👇";
  var CB=$("lyChBox");CB.hidden=!R;if(!R)return;
  var nm=function(x){return x.me?"إنت ("+x.name+")":x.name};
  var TD=$("lyToday");TD.hidden=!L.todayTop;TD.innerHTML="";
  if(L.todayTop){TD.appendChild(document.createTextNode("🔥 تحدي النهارده: من سنة النهارده أعلى رقم في المحل كان "));TD.appendChild(mk("b","",n0(L.todayTop.amt)));TD.appendChild(document.createTextNode(" ("+nm(L.todayTop)+"). "+(L.todayTop.me?"عدّي رقمك!":"مين هيكسره؟")))}
  var RC=$("lyRec");RC.innerHTML="";$("lyMH").textContent="📅 الأرقام اللي عاوزينكم تكسروها";$("lyMH").hidden=!(L.lyWinner||L.lyRecord||L.curLeader);
  var rr=function(t,sub,v,tag){var r=mk("div","mrow"),a=mk("span","",t);if(sub){a.appendChild(document.createElement("br"));a.appendChild(mk("small","",sub))}r.appendChild(a);var w=mk("span");w.style.cssText="display:grid;gap:4px;justify-items:end";w.appendChild(mk("b","",v));if(tag)w.appendChild(tag);r.appendChild(w);RC.appendChild(r)};
  if(L.lyWinner)rr("الأول على "+lm,nm(L.lyWinner),n0(L.lyWinner.amt));
  if(L.lyRecord)rr("أعلى يوم في "+lm+" (الرقم القياسي)",nm(L.lyRecord)+" · "+dm(L.lyRecord.date),n0(L.lyRecord.amt));
  if(L.curLeader)rr("الأول في "+mm+" ده لحد دلوقتي",nm(L.curLeader),n0(L.curLeader.amt));
  if(L.curRecord){var br=L.lyRecord&&L.curRecord.amt>L.lyRecord.amt;rr("أعلى يوم في "+mm+" ده لحد دلوقتي",nm(L.curRecord)+" · "+dm(L.curRecord.date)+(L.lyRecord&&!br?" · فاضل "+n0(L.lyRecord.amt-L.curRecord.amt)+" ويتكسر الرقم القياسي":""),n0(L.curRecord.amt),br?chip("🎉 اتكسر","ok"):null)}
  var C=L.champs,BD=$("lyBoard"),MS=$("lyMonths");BD.innerHTML="";MS.innerHTML="";$("lyCH").hidden=!C;$("lyChNote").textContent="";
  if(C){$("lyCH").textContent="👑 أجدع واحد في "+C.year;
    C.board.forEach(function(x,i){var r=mk("div","mrow"),a=mk("span","",(i===0?"🏆 ":"")+nm(x));if(x.me)a.style.fontWeight="800";r.appendChild(a);r.appendChild(mk("span","crown","👑 طلع الأول "+x.wins+(x.wins===1?" شهر":x.wins<=10?" شهور":" شهر")));BD.appendChild(r)});
    C.months.forEach(function(x){MS.appendChild(chip(MN[+x.m.slice(5)-1]+": "+x.name,x.me?"ok":""))});
    var miss=[];for(var i=1;i<+L.month.slice(5);i++){var k=C.year+"-"+(i<10?"0":"")+i;if(!C.months.some(function(x){return x.m===k}))miss.push(MN[i-1])}
    $("lyChNote").textContent="الأول على الشهر هو صاحب أعلى مبيعات في الشهر كله، والشهور اللي خلصت بس."+(miss.length?" مفيش أرقام لشهر "+miss.join(" و")+".":"")}}
function nqLine(x){return x.item+(x.qty?" · الكمية: "+x.qty:"")}
function nqRender(){var F=$("nqForm"),L=$("nqList"),B=$("adNq"),S=$("adNqSent"),O=$("nqOpen");L.innerHTML="";B.innerHTML="";S.innerHTML="";
  if(!ST||ST.sup){F.hidden=true;O.hidden=true;$("accNq").hidden=true;return}
  O.hidden=false;O.textContent=F.hidden?"نواقص":"إلغاء";$("nqSend").disabled=BUSY;
  var own=ST.admin&&ST.admin.isOwner;$("nqHint").textContent=own?"هتروح للمشرفين على طول.":"هتوصل لـ عبدالسلام ومحمود، ولما عبدالسلام يوافق تروح للمشرفين.";
  (ST.nq||[]).forEach(function(x){var r=mk("div","mrow"),a=mk("span","",nqLine(x));a.appendChild(mk("small",""," · "+dm(x.date)));r.appendChild(a);
    r.appendChild(x.status==="مستني"?chip("مستني الموافقة","warn"):x.status==="مرفوض"?chip("مرفوض"+(x.by?" ("+x.by+")":""),"bad"):x.done?chip("اتجاب ✓","ok"):chip("اتبعت للمشرفين","ok"));L.appendChild(r)});
  var A=ST.admin;if(!A){$("accNq").hidden=true;return}
  var P=A.nqReqs||[];
  if(A.isOwner&&P.length>1){var all=mk("button","btn","وافق على الكل وابعته للمشرفين ("+P.length+")");all.type="button";all.disabled=BUSY;all.onclick=function(){call("adminShortage",[ME.name,ME.pin,P.map(function(x){return x.row}),true],function(st){setST(st);show("اتبعت "+P.length+" نواقص للمشرفين ✓",true)})};B.appendChild(all)}
  P.forEach(function(x){var d=mk("div","req"),t=mk("div");t.appendChild(mk("b","",x.name));t.appendChild(mk("small","sub"," · "+dm(x.date)+(x.at?" "+clock12(x.at.slice(11)):"")));d.appendChild(t);
    d.appendChild(mk("div","","ناقص: "+nqLine(x)+(x.note?" · «"+x.note+"»":"")));
    if(!A.isOwner){d.appendChild(mk("small","sub","مستني موافقة "+A.ownerName+" عشان يروح للمشرفين"))}
    else{var ac=mk("div","acts");[[true,"وافق وابعته","btn"],[false,"ارفض","btn ghost"]].forEach(function(o){var b=mk("button",o[2],o[1]);b.type="button";b.disabled=BUSY;b.onclick=function(){call("adminShortage",[ME.name,ME.pin,x.row,o[0]],function(st){setST(st);show(o[0]?"«"+x.item+"» اتبعت للمشرفين ✓":"اترفض «"+x.item+"»",true)})};ac.appendChild(b)});d.appendChild(ac)}
    B.appendChild(d)});
  var Q=A.nqSent||[],open=Q.filter(function(x){return !x.done}).length;$("accNq").hidden=!Q.length;$("accNqH").textContent="النواقص اللي عند المشرفين"+(open?" ("+open+" لسه)":"");
  Q.forEach(function(x){var r=mk("div","mrow"),a=mk("span","",nqLine(x));a.appendChild(mk("small",""," · "+x.name+" · "+dm(x.date)));r.appendChild(a);r.appendChild(x.done?chip("اتجاب"+(x.doneBy?" ("+x.doneBy+")":""),"ok"):chip("لسه","warn"));S.appendChild(r)})}
$("nqOpen").onclick=function(){$("nqForm").hidden=!$("nqForm").hidden;if(!$("nqForm").hidden){$("lvForm").hidden=true;$("arForm").hidden=true;$("nqItem").focus()}render()};
$("nqSend").onclick=function(){var it=$("nqItem").value.trim(),q=$("nqQty").value.trim(),n=$("nqNote").value.trim();if(!it){show("اكتب اسم الصنف الناقص",false);return}
  call("requestShortage",[ME.name,ME.pin,it,q,n],function(st){setST(st);["nqItem","nqQty","nqNote"].forEach(function(i){$(i).value=""});$("nqForm").hidden=true;show(st.admin&&st.admin.isOwner?"«"+it+"» اتبعت للمشرفين ✓":"اتبعت «"+it+"» ✓ هيظهرلك هنا لما يتوافق عليه",true)})};
Array.prototype.forEach.call(document.querySelectorAll("#lvKind button"),function(b){b.onclick=function(){LVK=b.getAttribute("data-k");render()}});
$("lvSend").onclick=function(){var dt=$("lvDate").value,w=$("lvWhy").value.trim();if(!dt){show("اختار اليوم",false);return}if(!w){show("اكتب السبب",false);return}
  call("requestLeave",[ME.name,ME.pin,dt,LVK,w],function(st){setST(st);$("lvWhy").value="";$("lvForm").hidden=true;show("اتبعت طلب الإجازة ✓ الرد هيظهرلك هنا",true)})};
var ARAMT={};
function arRender(){var F=$("arForm"),L=$("arList"),B=$("adAr"),O=$("arOpen");L.innerHTML="";B.innerHTML="";
  if(!ST||ST.sup){F.hidden=true;return}
  var R=ST.adv;O.hidden=!R;$("rqBtns").style.gridTemplateColumns=R?"":"1fr";if(!R)F.hidden=true;
  if(R){var wait=R.list.some(function(x){return x.status==="مستني"});
    O.textContent=F.hidden?"سلفة":"إلغاء";$("arSend").disabled=BUSY||wait||R.cap<=0;
    $("arHint").textContent=wait?"عندك طلب سلفة لسه مستني الرد.":!R.half?"مرتبك مش متسجل، كلم المدير.":R.cap<=0?"وصلت للحد الأقصى للسلف الشهر ده (نص المرتب).":"تقدر تطلب لحد "+egpG(R.cap)+" (نص مرتبك"+(R.taken>0?" ناقص "+egpG(R.taken)+" سلف أخدتها الشهر ده":"")+"). السلفة بتتخصم من مرتب الشهر.";
    R.list.forEach(function(x){var r=mk("div","mrow"),a=mk("span","","سلفة "+egpG(x.status==="موافق"&&x.okAmount?x.okAmount:x.amount));a.appendChild(mk("small",""," · "+x.date.slice(8)+"/"+x.date.slice(5,7)));r.appendChild(a);var c=x.status==="موافق"?"ok":x.status==="مرفوض"?"bad":"warn";r.appendChild(chip(x.status==="مستني"?"مستني الموافقة":x.status+(x.by?" ("+x.by+")":""),c));L.appendChild(r)})}
  var A=ST.admin;if(!A)return;
  (A.advReqs||[]).forEach(function(x){var d=mk("div","req"),t=mk("div");t.appendChild(mk("b","",x.name));t.appendChild(mk("small","sub"," · "+x.date.slice(8)+"/"+x.date.slice(5,7)));d.appendChild(t);
    d.appendChild(mk("div","","عايز سلفة "+egpG(x.amount)+(x.reason?" · «"+x.reason+"»":"")));
    d.appendChild(mk("small","sub",x.taken>0?"أخد سلف الشهر ده: "+egpG(x.taken):"ماخدش سلف الشهر ده"));
    if(x.mine){d.appendChild(mk("small","sub","ده طلبك، "+A.ownerName+" هو اللي يقرر"))}
    else{var lb=mk("label","","المبلغ اللي هتوافق عليه (جنيه)"),i=mk("input");i.type="number";i.setAttribute("inputmode","numeric");i.min=1;i.max=x.amount;i.step=1;i.value=ARAMT[x.row]!=null?ARAMT[x.row]:x.amount;i.oninput=function(){ARAMT[x.row]=i.value};lb.appendChild(i);d.appendChild(lb);
      var ac=mk("div","acts");[[true,"موافق","btn"],[false,"مرفوض","btn ghost"]].forEach(function(o){var b=mk("button",o[2],o[1]);b.type="button";b.disabled=BUSY;b.onclick=function(){var a=Math.round(+i.value);
        if(o[0]){if(!(a>0)){show("اكتب المبلغ",false);return}if(a>x.amount){show("المبلغ أكبر من اللي طلبه ("+egpG(x.amount)+")",false);return}}
        call("adminAdvance",[ME.name,ME.pin,x.row,x.name,o[0],a],function(st){setST(st);delete ARAMT[x.row];show(o[0]?"اتسجلت سلفة "+egpG(a)+" على "+x.name+" ✓":"اترفض طلب سلفة "+x.name,true)})};ac.appendChild(b)});d.appendChild(ac)}
    B.appendChild(d)})}
$("arOpen").onclick=function(){$("arForm").hidden=!$("arForm").hidden;if(!$("arForm").hidden){$("lvForm").hidden=true;$("nqForm").hidden=true}render()};
$("arSend").onclick=function(){var a=Math.round(+$("arAmt").value),w=$("arWhy").value.trim(),R=ST.adv;if(!(a>0)){show("اكتب المبلغ",false);return}if(R&&a>R.cap){show("أقصى مبلغ تقدر تطلبه "+egpG(R.cap),false);return}
  call("requestAdvance",[ME.name,ME.pin,a,w],function(st){setST(st);$("arAmt").value="";$("arWhy").value="";$("arForm").hidden=true;show("اتبعت طلب السلفة ✓ الرد هيظهرلك هنا",true)})};
// ملخص السلف في صفحة المديرين: كل موظف واخد كام في الشهر (أو في كل الشهور)
var ADVM=null,ADVOPEN={},ADVL=null;
function advRender(){var S=ST&&!ST.sup&&ST.admin&&ST.admin.advSum,L=$("advList");
  if(!S){L.innerHTML="";ADVM=null;ADVOPEN={};ADVL=null;return}
  var ALL="all",mset={};mset[S.cur]=1;S.rows.forEach(function(r){mset[r.date.slice(0,7)]=1});
  var months=Object.keys(mset).sort().reverse();if(!ADVM||(ADVM!==ALL&&!mset[ADVM]))ADVM=S.cur;
  var ms=$("advMonth"),sig=months.join("|");
  if(ms.getAttribute("data-s")!==sig){ms.innerHTML="";months.forEach(function(k){var o=mk("option","",mlabel(k)+(k===S.cur?" (الحالي)":""));o.value=k;ms.appendChild(o)});var o=mk("option","","كل الشهور");o.value=ALL;ms.appendChild(o);ms.setAttribute("data-s",sig)}
  ms.value=ADVM;ms.disabled=BUSY;
  var all=ADVM===ALL,isCur=ADVM===S.cur,by={};
  if(isCur||all)S.emps.forEach(function(n){by[n]={name:n,taken:0,paid:0,n:0,items:[]}});
  S.rows.forEach(function(r){if(!all&&r.date.slice(0,7)!==ADVM)return;var x=by[r.name]=by[r.name]||{name:r.name,taken:0,paid:0,n:0,items:[]};if(r.amt>0){x.taken+=r.amt;x.n++}else x.paid-=r.amt;x.items.push(r)});
  var list=Object.keys(by).map(function(k){var x=by[k];x.net=x.taken-x.paid;return x}).sort(function(a,b){return b.net-a.net||b.taken-a.taken||(a.name<b.name?-1:1)});
  var T={taken:0,paid:0,n:0,who:0},max=0;list.forEach(function(x){T.taken+=x.taken;T.paid+=x.paid;T.n+=x.n;if(x.net>0)T.who++;if(x.net>max)max=x.net});
  var cnt=function(n){return n===1?"سلفة واحدة":n===2?"سلفتين":n<=10?n+" سلف":n+" سلفة"};
  $("advLbl").textContent="إجمالي السلف";
  $("advTot").textContent=egpG(T.taken-T.paid);
  $("advSub").textContent=T.n?cnt(T.n)+(all?" في آخر سنتين":isCur?" الشهر ده":" في "+mlabel(ADVM))+(isCur?" · بتتخصم من مرتبات آخر الشهر":""):"مفيش سلف متسجلة في الفترة دي";
  $("advTaken").textContent=egpG(T.taken);$("advPaid").textContent=egpG(T.paid);$("advWho").textContent=String(T.who);
  ADVL={label:all?"كل الشهور":mlabel(ADVM),key:ADVM,list:list,T:T};
  L.innerHTML="";
  list.forEach(function(x){var open=!!ADVOPEN[x.name]&&x.items.length>0,r=mk("div","adv"+(x.net>0||x.n?"":" zero"));
    var h=mk("button","advh");h.type="button";h.setAttribute("aria-expanded",String(open));h.disabled=!x.items.length;h.style.opacity="1";h.style.cursor=x.items.length?"pointer":"default";
    var v1=mk("span","av");avPaint(v1,x.name);h.appendChild(v1);
    var mid=mk("span","advm");mid.appendChild(mk("b","",x.name));
    mid.appendChild(mk("small","",x.n?cnt(x.n)+" بـ "+egpG(x.taken)+(x.paid?" · رجّع "+egpG(x.paid):""):x.paid?"رجّع "+egpG(x.paid):"ماخدش سلف"));
    var bar=mk("span","advbar"),bi=mk("i");bi.style.width=(max?Math.round(Math.max(0,x.net)/max*100):0)+"%";bar.appendChild(bi);mid.appendChild(bar);h.appendChild(mid);
    h.appendChild(mk("b","advamt",(x.net<0?"+ ":"")+egpG(Math.abs(x.net))));
    h.onclick=function(){ADVOPEN[x.name]=!open;render()};r.appendChild(h);
    var cap=isCur&&S.caps&&S.caps[x.name];
    if(cap){var p=Math.round(Math.max(0,x.net)/cap*100),c=mk("div","advcap");c.appendChild(mk("span","","من حد السلف ("+egpG(cap)+" نص المرتب) · فاضل "+egpG(Math.max(0,cap-x.net))));c.appendChild(mk("b",p>=80?"hi":"",p+"%"));r.appendChild(c)}
    if(open){var it=mk("div","advitems");x.items.forEach(function(i){var q=mk("div","mrow"),a=mk("span","",all?dm(i.date)+"/"+i.date.slice(0,4):wd(i.date)+" "+dm(i.date));if(i.note)a.appendChild(mk("small",""," · "+i.note));q.appendChild(a);q.appendChild(mk("b",i.amt<0?"pos":"neg",i.amt<0?"رد "+egpG(-i.amt):egpG(i.amt)));it.appendChild(q)});r.appendChild(it)}
    L.appendChild(r)});
  $("advCsv").disabled=BUSY||!T.n&&!T.paid}
$("advMonth").onchange=function(){ADVM=this.value;ADVOPEN={};render()};
$("advCsv").onclick=function(){if(!ADVL)return;var R=[["ملخص السلف · Sport Home",ADVL.label],[],["الموظف","عدد السلف","السلف (جنيه)","اللي رجّعه (جنيه)","الصافي (جنيه)"]];
  ADVL.list.forEach(function(x){R.push([x.name,x.n,r0(x.taken),r0(x.paid),r0(x.net)])});
  R.push(["الإجمالي",ADVL.T.n,r0(ADVL.T.taken),r0(ADVL.T.paid),r0(ADVL.T.taken-ADVL.T.paid)]);R.push([]);R.push(["التفاصيل"]);R.push(["التاريخ","الموظف","المبلغ (جنيه)","ملاحظة"]);
  ADVL.list.forEach(function(x){x.items.forEach(function(i){R.push([i.date,x.name,r0(i.amt),i.note])})});
  saveFile(String.fromCharCode(65279)+R.map(function(r){return r.map(csvCell).join(",")}).join(NL),"ملخص السلف "+ADVL.key+".csv","text/csv")};
// اليومية: مبيعات كل بياع يوم بيوم في شيت التارجت (للمديرين بس)
var DY=null,DYD=null,DYSIG=null,DYDIRTY=false;
function dyMonth(d){return d.slice(0,7)}
function dyShift(d,n){var p=d.split("-"),x=new Date(+p[0],+p[1]-1,+p[2]+n);return x.getFullYear()+"-"+pad(x.getMonth()+1)+"-"+pad(x.getDate())}
function dyLoad(m){call("getDaily",[ME.name,ME.pin,m||dyMonth(DYD||ST.date)],function(x){DY=x;DYSIG=null;DYDIRTY=false})}
function dyGo(d){if(!d||d===DYD)return;if(DYDIRTY&&!confirm("فيه أرقام لليوم ده ماتسجلتش. تسيبها وتروح ليوم تاني؟"))return;DYD=d;DYDIRTY=false;DYSIG=null;if(!DY||DY.month!==dyMonth(d)){DY=null;dyLoad(dyMonth(d))}else render()}
function dyVals(){return Array.prototype.map.call(document.querySelectorAll("#dyForm input"),function(i){return i.value.trim()})}
function dyTot(){var t=0;dyVals().forEach(function(v){t+=+v||0});$("dyTot").textContent=egpG(t)}
function dyK(n){n=Math.round(n||0);return n>=1000?(Math.round(n/100)/10)+"k":String(n)}
function dyRender(){var C=$("dyCard"),A=ST&&!ST.sup&&ST.admin;C.hidden=!A;if(!A){DY=null;DYD=null;DYSIG=null;DYDIRTY=false;return}
  if(!DYD)DYD=ST.date;
  var p=DYD.split("-");$("dyDay").textContent=wd(DYD)+" "+(+p[2])+" "+MN[+p[1]-1]+(DYD===ST.date?" · النهارده":"");
  var di=$("dyDate");if(di.value!==DYD)di.value=DYD;
  ["dyPrev","dyNext","dyDate","dyRef"].forEach(function(i){$(i).disabled=BUSY});
  var miss=$("dyMiss"),body=$("dyBody"),F=$("dyForm"),cal=$("dyCal"),M=$("dyMonth");
  var none=function(t){miss.hidden=false;miss.textContent=t;body.hidden=true;cal.innerHTML="";M.innerHTML="";$("dyMH").textContent="الشهر";DYSIG=null};
  if(!DY){none(BUSY?"بيحمّل...":"دوس «تحديث» عشان تحمّل اليومية.");return}
  if(DY.missing){none("مفيش تاب «"+DY.tabName+"» فيه جدول daily في شيت التارجت لشهر "+mlabel(DY.month)+". اعمل نسخة من تاب الشهر اللي فات وسمّيها «"+DY.tabName+"» وظبط التواريخ، وبعدين دوس تحديث.");return}
  var day=DY.days.filter(function(x){return x.date===DYD})[0];
  miss.hidden=!!day;if(!day)miss.textContent="اليوم ده مش موجود في جدول daily في تاب «"+DY.tabName+"».";body.hidden=!day;
  if(day){var sig=DYD+"|"+JSON.stringify(day.vals)+"|"+DY.sellers.length,orig=day.vals.map(function(v){return v==null?"":String(v)});
    if(sig!==DYSIG){DYSIG=sig;DYDIRTY=false;F.innerHTML="";
      DY.sellers.forEach(function(s,i){var w=mk("label","dyf"),h=mk("span","",s.label);if(s.label!==s.key)h.appendChild(mk("small","",s.key));w.appendChild(h);
        var inp=mk("input");inp.type="number";inp.setAttribute("inputmode","decimal");inp.min="0";inp.step="any";inp.placeholder="0";inp.value=orig[i];
        inp.oninput=function(){w.className="dyf"+(inp.value.trim()!==orig[i]?" ch":"");DYDIRTY=dyVals().join("|")!==orig.join("|");$("dyDirty").hidden=!DYDIRTY;dyTot()};
        w.appendChild(inp);F.appendChild(w)})}
    $("dyDirty").hidden=!DYDIRTY;dyTot();$("dySave").disabled=BUSY;
    Array.prototype.forEach.call(F.querySelectorAll("input"),function(i){i.disabled=BUSY})}
  // تقويم الشهر: الأخضر متسجل، والأحمر يوم فات ولسه فاضي
  cal.innerHTML="";["سبت","حد","اتنين","تلات","أربع","خميس","جمعة"].forEach(function(w){cal.appendChild(mk("div","wd",w))});
  var f0=DY.days[0];if(f0){var q=f0.date.split("-"),off=(new Date(+q[0],+q[1]-1,+q[2]).getDay()+1)%7;for(var k=0;k<off;k++)cal.appendChild(mk("span"))}
  var MT=DY.sellers.map(function(){return 0}),tot=0,late=0;
  DY.days.forEach(function(x){var s=0,has=false;x.vals.forEach(function(v,i){if(v!=null){has=true;s+=v;MT[i]+=v}});tot+=s;
    var fut=x.date>ST.date;if(!has&&x.date<ST.date)late++;
    var b=mk("button",(has?"f":fut?"fu":x.date<ST.date?"m":"")+(x.date===DYD?" s":"")+(x.date===ST.date?" t":""));b.type="button";b.disabled=BUSY;
    b.appendChild(mk("b","",String(+x.date.slice(8))));b.appendChild(mk("small","",has?dyK(s):fut?"":"—"));b.onclick=function(){dyGo(x.date)};cal.appendChild(b)});
  $("dyMH").textContent="شهر "+mlabel(DY.month)+" · "+egpG(tot);
  M.innerHTML="";
  if(late)M.appendChild(mk("p","sub neg",late===1?"فيه يوم فات لسه يوميته ماتسجلتش.":late+" أيام فاتوا لسه يومياتهم ماتسجلتش."));
  var mx=Math.max.apply(null,MT.concat([1]));
  DY.sellers.map(function(s,i){return {s:s,v:MT[i]}}).sort(function(a,b){return b.v-a.v}).forEach(function(x){var r=mk("div","dysel"),h=mk("div","mrow");h.appendChild(mk("span","",x.s.label));h.appendChild(mk("b","",egpG(x.v)));r.appendChild(h);
    var pb=mk("div","pbar");pb.style.height="7px";var fi=mk("i");fi.style.width=Math.round(x.v/mx*100)+"%";pb.appendChild(fi);r.appendChild(pb);M.appendChild(r)})}
$("dyPrev").onclick=function(){dyGo(dyShift(DYD,-1))};
$("dyNext").onclick=function(){dyGo(dyShift(DYD,1))};
$("dyDate").onchange=function(){if(this.value)dyGo(this.value)};
$("dyRef").onclick=function(){if(DYDIRTY&&!confirm("فيه أرقام ماتسجلتش هتضيع. تحدّث برضه؟"))return;dyLoad(dyMonth(DYD||ST.date))};
$("dySave").onclick=function(){var v=dyVals(),bad=v.filter(function(x){return x!==""&&!(+x>=0)});if(bad.length){show("فيه رقم غلط: "+bad[0],false);return}
  var d=DYD,t=0;v.forEach(function(x){t+=+x||0});
  call("saveDaily",[ME.name,ME.pin,d,v],function(x){DY=x;DYSIG=null;DYDIRTY=false;MORESEQ++;loadMore();show("اتسجلت يومية "+dm(d)+" ✓ الإجمالي "+egpG(t),true)})};
var ALVK="full";
function admX(A){
  $("accLv").hidden=!A.isOwner;
  $("alvSend").disabled=BUSY;
  Array.prototype.forEach.call(document.querySelectorAll("#alvKind button"),function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-k")===ALVK));b.disabled=BUSY});
  var se=$("alvEmp");if(se.options.length!==A.emps.length){se.innerHTML="";A.emps.forEach(function(n){var o=mk("option","",n);o.value=n;se.appendChild(o)})}
  var ad=$("alvDate");if(!ad.value){var t=new Date();ad.value=t.getFullYear()+"-"+pad(t.getMonth()+1)+"-"+pad(t.getDate())}
  var F=$("adFg");F.innerHTML="";var fg=A.forgot||[];
  if(!fg.length){F.appendChild(mk("p","sub","مفيش."));return}
  fg.forEach(function(x){var d=mk("div","req"),t=mk("div");t.appendChild(mk("b","",x.name));t.appendChild(mk("small","sub"," · "+x.date.slice(8)+"/"+x.date.slice(5,7)+" · حضر "+clock12(x.in)));d.appendChild(t);
    if(x.mine){d.appendChild(mk("small","sub","ده يومك، "+A.ownerName+" هو اللي يسجله"));F.appendChild(d);return}
    var r=mk("div","row"),i=mk("input");i.type="time";i.value=x.end||"";i.setAttribute("aria-label","ساعة الانصراف");r.appendChild(i);
    var b=mk("button","btn ghost","سجّل الانصراف");b.type="button";b.disabled=BUSY;b.onclick=function(){if(!i.value){show("اكتب ساعة الانصراف",false);return}call("adminDecide",[ME.name,ME.pin,x.row,x.date,x.name,"setOut",i.value],function(st){setST(st);show("اتسجل انصراف "+x.name+" ✓",true)})};r.appendChild(b);d.appendChild(r);F.appendChild(d)})}
Array.prototype.forEach.call(document.querySelectorAll("#alvKind button"),function(b){b.onclick=function(){ALVK=b.getAttribute("data-k");render()}});
$("alvSend").onclick=function(){var e=$("alvEmp").value,dt=$("alvDate").value,w=$("alvWhy").value.trim();if(!e||!dt){show("اختار الموظف واليوم",false);return}
  call("adminAddLeave",[ME.name,ME.pin,e,dt,ALVK,w],function(st){setST(st);$("alvWhy").value="";$("accLv").open=false;show("اتسجلت إجازة "+e+" ✓",true)})};
function getLoc(ok){
  if(!navigator.geolocation){show("الموبايل ده مش بيدعم تحديد الموقع",false);return}
  BUSY=true;render();show("بجيب موقعك...",true);
  navigator.geolocation.getCurrentPosition(function(p){BUSY=false;LOCR={lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy};ok({lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy})},
    function(e){BUSY=false;LOCR={err:e.code};render();show(e.code===1?"لازم تسمح للأبلكيشن ياخد موقعك: من إعدادات المتصفح ← الموقع ← سماح":"مش قادر أجيب موقعك. شغّل الـ GPS وجرّب تاني",false)},
    {enableHighAccuracy:true,timeout:20000,maximumAge:0});
}
function withLoc(f){if(ST&&ST.geo)getLoc(f);else f(null)}
$("pinLink").onclick=function(){$("pinBox").hidden=!$("pinBox").hidden};
$("pinBtn").onclick=function(){var a=$("pin1").value.trim(),b=$("pin2").value.trim();
  if(!/^[0-9]{4,8}$/.test(a)){show("الرقم السري لازم يكون من 4 لـ 8 أرقام",false);return}
  if(a!==b){show("الرقمين مش زي بعض",false);return}
  call("changePin",[ME.name,ME.pin,a],function(st){ME.pin=a;save();setST(st);$("pin1").value="";$("pin2").value="";$("pinBox").hidden=true;show("اتغير رقمك السري ✓",true)})};
var NS=null,SHED=null;
$("shopLinkBtn").onclick=function(){var l=$("shopLink").value.trim();if(!l){show("الصق لينك موقع المحل الأول",false);return}
  call("adminSetShopLink",[ME.name,ME.pin,l,$("shopR").value],function(st){setST(st);$("shopLink").value="";show("اتسجل موقع المحل ✓ اتأكد منه من «شوف الموقع المتسجل على الخريطة»",true)})};
$("shOpen").onclick=function(){if(SHED||!$("shForm").hidden){SHED=null;$("shForm").hidden=true;["shName","shStart","shEnd"].forEach(function(i){$(i).value=""});render();return}$("shForm").hidden=false;render()};
$("shSave").onclick=function(){var d={name:$("shName").value.trim(),start:$("shStart").value,end:$("shEnd").value};
  if(!d.name){show("اكتب اسم الشيفت",false);return}
  if(!d.start||!d.end){show("اختار ميعاد البداية والنهاية",false);return}
  if(SHED&&!confirm("المواعيد الجديدة هتسري من أول إمضاء جاي على كل اللي عندهم الشيفت ده. متأكد؟"))return;
  var ed=SHED;call("adminSaveShift",[ME.name,ME.pin,ed||"",d],function(st){setST(st);SHED=null;$("shForm").hidden=true;["shName","shStart","shEnd"].forEach(function(i){$(i).value=""});show(ed?"اتغيرت مواعيد الشيفت ✓":"اتضاف الشيفت ✓ اديه للموظفين من «تعديل» في قايمة الموظفين",true)})};
function reloadEmps(){google.script.run.withSuccessHandler(function(l){EMPS=l}).getEmployees()}
var EDIT=null;
function openEdit(s){EDIT=s.name;$("nName").value=s.name;$("nPin").value="";NS=s.codes.slice();$("nHours").value=s.hours;$("nSal").value=s.salaryNum||"";$("nOff").value=s.off||"";$("nTgt").value=s.target||"";$("nMail").value=s.email||"";$("stForm").hidden=false;render();$("stForm").scrollIntoView({behavior:"smooth",block:"start"})}
function clearEmpForm(){EDIT=null;["nName","nPin","nSal","nTgt","nMail"].forEach(function(i){$(i).value=""});$("nHours").value=12;$("nOff").value="";NS=null}
$("stOpen").onclick=function(){if(EDIT){clearEmpForm();$("stForm").hidden=true;render();return}$("stForm").hidden=!$("stForm").hidden};
$("nAdd").onclick=function(){var d={name:$("nName").value.trim(),pin:$("nPin").value.trim(),shifts:NS||[],hours:$("nHours").value,salary:$("nSal").value,off:$("nOff").value,target:$("nTgt").value.trim(),email:$("nMail").value.trim()};
  if(!d.name){show("اكتب اسم الموظف",false);return}
  if((!EDIT||d.pin)&&!/^[0-9]{4,8}$/.test(d.pin)){show("الرقم السري لازم يكون من 4 لـ 8 أرقام",false);return}
  if(!d.shifts.length){show("اختار شيفت واحد على الأقل",false);return}
  if(!d.off){show("اختار يوم الإجازة (أو «مفيش»)",false);return}
  if(EDIT){var who=EDIT;call("adminEditEmp",[ME.name,ME.pin,who,d],function(st){if(who===ME.name&&d.pin){ME.pin=d.pin;save()}setST(st);clearEmpForm();$("stForm").hidden=true;show("اتعدلت بيانات "+who+" ✓",true)});return}
  call("adminAddEmp",[ME.name,ME.pin,d],function(st){setST(st);clearEmpForm();$("stForm").hidden=true;show("اتضاف "+d.name+" ✓ ابعتله اللينك والرقم السري",true);reloadEmps()})};
function slipDraw(cb){var V=VIEW||ST,mo=V.money,m=V.month;if(!mo){show("مفيش حساب للشهر ده",false);return}
  var key=VIEW?VIEW.key:ST.date.slice(0,7);
  var egp=function(x){return Math.round(x).toLocaleString("en-US")+" ج"};
  var rows=[["أيام الحضور",String(m.present)],["أيام الغياب",String(m.absent)],["ساعات الخصم",hrs(m.ded)],["أوفر تايم × 2",hrs(m.ot2)],null];
  if(mo.salary){rows.push(["المرتب",egp(mo.salary)],["الخصومات","- "+egp(mo.dedVal)],["الأوفر تايم","+ "+egp(mo.otVal)])}
  rows.push(["عمولة المبيعات "+mo.pct+"%","+ "+egp(mo.comm)]);
  if(mo.branchPct)rows.push(["عمولة الفرع "+mo.branchPct+"%","+ "+egp(mo.branchComm)]);
  if(mo.adv)rows.push(["السلف","- "+egp(mo.adv)]);
  var F1="'IBM Plex Sans Arabic',Tahoma,sans-serif",F2="'Readex Pro',Tahoma,sans-serif";
  var go=function(){
    var W=1080,P=70,LH=80,H=330+rows.length*LH+(mo.salary?160:20)+100;
    var c=document.createElement("canvas");c.width=W;c.height=H;var x=c.getContext("2d");
    x.fillStyle="#ffffff";x.fillRect(0,0,W,H);x.fillStyle="#111111";x.fillRect(0,0,W,190);x.fillStyle="#FFDE17";x.fillRect(0,190,W,8);
    try{x.save();x.translate(P,48);x.scale(4.6,4.6);LOGO.forEach(function(p){x.fillStyle=p[0]?"#FFDE17":"#ffffff";x.fill(new Path2D(p[2]),p[1]?"evenodd":"nonzero")});x.restore()}catch(e){}
    x.direction="rtl";
    var t=function(s,px,y,al,col,font){x.textAlign=al;x.fillStyle=col;x.font=font;x.fillText(s,px,y)};
    t("قسيمة مرتب",W-P,110,"right","#ffffff","700 54px "+F2);
    t("فرع المنصورة",W-P,158,"right","#FFDE17","500 30px "+F1);
    t(ST.name,W-P,268,"right","#16221D","700 46px "+F1);
    t(mlabel(key),P,268,"left","#5A6B63","500 34px "+F1);
    var y=320;
    rows.forEach(function(r){
      if(!r){x.fillStyle="#111111";x.fillRect(P,y,W-2*P,4);y+=24;return}
      t(r[0],W-P,y+48,"right","#16221D","500 36px "+F1);
      t(r[1],P,y+48,"left",r[1].charAt(0)==="-"?"#B42318":"#16221D","700 36px "+F1);
      x.fillStyle="#E3EAE6";x.fillRect(P,y+LH-6,W-2*P,2);y+=LH});
    if(mo.salary){x.fillStyle="#FFDE17";x.fillRect(P,y+16,W-2*P,120);
      t("صافي المرتب",W-P-30,y+94,"right","#111111","700 42px "+F2);t(egp(mo.net),P+30,y+94,"left","#111111","700 42px "+F2);y+=150}
    var note=VIEW?(mo.archived?"من أرشيف الشهر":"محسوبة من السجل"):"الأرقام لحد "+ST.date.split("-").reverse().join("/")+" وممكن تتغير لحد آخر الشهر";
    t(note,W-P,y+60,"right","#5A6B63","400 28px "+F1);
    cb(c.toDataURL("image/png"),ST.name+" "+key)};
  try{Promise.all([document.fonts.load("700 36px "+F1),document.fonts.load("500 36px "+F1),document.fonts.load("700 42px "+F2)]).then(go,go)}catch(e){go()}}
var SLIP=null;
$("slipBtn").onclick=function(){slipDraw(function(u,n){SLIP={u:u,n:n};$("slipImg").src=u;$("slipBox").hidden=false})};
$("slipClose").onclick=function(){$("slipBox").hidden=true};
$("slipSave").onclick=function(){if(!SLIP)return;var fn="قسيمة "+SLIP.n+".png";
  try{var bin=atob(SLIP.u.split(",")[1]),arr=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
    var f=new File([arr],fn,{type:"image/png"});
    if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:"قسيمة المرتب"}).catch(function(){});return}}catch(e){}
  var a=document.createElement("a");a.href=SLIP.u;a.download=fn;document.body.appendChild(a);a.click();a.remove()};
var SSIG=null,STAB="pay",SOPEN={},PAYOPEN={};
var WD=["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],NL=String.fromCharCode(10);
function wd(s){var p=String(s).split("-");if(p.length<3)return "";return WD[new Date(+p[0],+p[1]-1,+p[2]).getDay()]}
function dm(s){return String(s).slice(8)+"/"+String(s).slice(5,7)}
function r0(x){return Math.round(x||0)}
function r2(x){return Math.round((x||0)*100)/100}
function csvCell(v){v=v==null?"":String(v);return (v.indexOf(",")>=0||v.indexOf('"')>=0||v.indexOf(NL)>=0)?'"'+v.split('"').join('""')+'"':v}
function saveFile(txt,fn,type){
  try{var f=new File([txt],fn,{type:type});if(/Android|iPhone|iPad/i.test(navigator.userAgent)&&navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],title:fn}).catch(function(){});return}}catch(e){}
  var u=URL.createObjectURL(new Blob([txt],{type:type})),a=document.createElement("a");a.href=u;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},5000)}
function supCsv(list,all,B0){var B=B0||ST.board,sumBy={},R=[];(B.sum||[]).forEach(function(x){sumBy[x.name]=x});
  R.push(["تقرير Sport Home",mlabel(B.month)]);R.push([]);
  if(all){R.push(["ملخص الشهر"]);
    R.push(["الموظف","أيام الحضور","أيام الغياب","تواريخ الغياب","ساعات الخصم","أوفر×2 (ساعة)","المرتب","قيمة الخصم","قيمة الأوفر","المبيعات","العمولة","عمولة الفرع","السلف","صافي المرتب"]);
    list.forEach(function(x){var s=sumBy[x.name]||{};R.push([x.name,x.days.filter(function(d){return d.in}).length,x.abs.length,x.abs.map(function(a){return a.date}).join(" / "),r2(s.dedH),r2(s.ot2),r0(s.salary),r0(s.dedVal),r0(s.otVal),r0(s.sales),r0(s.comm),r0(s.branchComm),r0(s.adv),r0(s.net)])});R.push([])}
  list.forEach(function(x){var s=sumBy[x.name];
    R.push(["الموظف",x.name]);
    if(s){R.push(["المرتب","قيمة الخصم","الأوفر","المبيعات","العمولة","عمولة الفرع","السلف","صافي المرتب"]);R.push([r0(s.salary),r0(s.dedVal),r0(s.otVal),r0(s.sales),r0(s.comm),r0(s.branchComm),r0(s.adv),r0(s.net)])}
    R.push(["أيام الغياب"]);R.push(["التاريخ","اليوم","النوع","ملاحظة"]);
    x.abs.forEach(function(a){R.push([a.date,wd(a.date),a.paid?"مدفوع":"بخصم يوم",a.note])});if(!x.abs.length)R.push(["مفيش"]);
    R.push(["أيام الحضور"]);R.push(["التاريخ","اليوم","الشيفت","الحضور","الانصراف","تأخير (دقيقة)","خصم (ساعة)","أوفر×2 (ساعة)","مشي بدري (دقيقة)","إذن"]);
    x.days.forEach(function(d){R.push([d.date,wd(d.date),d.shift,d.in,d.out,d.late||"",d.ded?r2(d.ded):"",d.ot2?r2(d.ot2):"",d.early||"",d.note?d.note+" ("+(d.excuse||"مستني")+")":""])});
    if(x.pens.length){R.push(["خصومات إضافية"]);R.push(["التاريخ","الساعات","السبب"]);x.pens.forEach(function(p){R.push([p.date,p.hours,p.reason])})}
    if(x.advs.length){R.push(["السلف"]);R.push(["التاريخ","المبلغ","ملاحظة"]);x.advs.forEach(function(p){R.push([p.date,p.amount,p.note])})}
    R.push([])});
  saveFile(String.fromCharCode(65279)+R.map(function(r){return r.map(csvCell).join(",")}).join(NL),(all?"كل الموظفين":list[0].name)+" "+B.month+".csv","text/csv")}
function empCards(B,E,OP){
  var el=function(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  var egp=function(x){return Math.round(x||0).toLocaleString("en-US")+" ج"};
  var sumBy={};(B.sum||[]).forEach(function(x){sumBy[x.name]=x});
  E.innerHTML="";
  B.details.forEach(function(x){var s=sumBy[x.name],card=el("div","req"),open=!!OP[x.name];
    var head=el("div");head.style.cssText="display:grid;gap:4px;cursor:pointer";head.setAttribute("role","button");head.tabIndex=0;
    var top=el("div","mrow");top.style.border="0";top.style.padding="0";top.appendChild(el("b","",(open?"▾ ":"◂ ")+x.name+(x.stopped?" (موقوف)":"")));top.appendChild(el("b","pos",s&&s.salary?egp(s.net):""));head.appendChild(top);
    var pres=x.days.filter(function(d){return d.in}).length;
    head.appendChild(el("small","sub","حضور "+pres+" يوم"+(s?" · خصم "+hrs(s.dedH)+" س · أوفر×2 "+hrs(s.ot2)+" س":"")));
    head.appendChild(el("small",x.abs.length?"neg":"sub",x.abs.length?"غاب "+x.abs.length+" يوم: "+x.abs.map(function(a){return wd(a.date)+" "+dm(a.date)}).join("، "):"مغابش ولا يوم"));
    head.onclick=function(){OP[x.name]=!open;render()};
    card.appendChild(head);
    if(open){
      var sec=function(t){card.appendChild(el("h3","ah",t))};
      var mr=function(a,b,cls,sub){var r=el("div","mrow"),s1=el("span","",a);if(sub){var sm=el("small",""," "+sub);s1.appendChild(sm)}r.appendChild(s1);r.appendChild(el("b",cls||"",b));card.appendChild(r)};
      sec("أيام الغياب");
      if(!x.abs.length)card.appendChild(el("p","sub","مفيش."));
      x.abs.forEach(function(a){mr(wd(a.date)+" "+dm(a.date),a.paid?"مدفوع":"بخصم يوم",a.paid?"pos":"neg",a.note)});
      sec("أيام الحضور");
      if(!x.days.length)card.appendChild(el("p","sub","مفيش إمضاءات."));
      else{var tw=el("div");tw.style.overflowX="auto";var tb=el("table"),th=el("thead"),trh=el("tr");
        ["اليوم","حضور","انصراف","تأخير","خصم","أوفر×2"].forEach(function(h){trh.appendChild(el("th","",h))});th.appendChild(trh);tb.appendChild(th);var bd=el("tbody");
        x.days.forEach(function(d){var tr=el("tr");[wd(d.date)+" "+dm(d.date),clock12(d.in),clock12(d.out),d.late>15?mnS(d.late):"—",d.ded?hrs(d.ded):"—",d.ot2?hrs(d.ot2):"—"].forEach(function(v){tr.appendChild(el("td","",v))});
          if(d.early>0){var tr2=el("tr"),td=el("td","",null);td.colSpan=6;td.className="sub";td.textContent="مشي بدري "+mnT(d.early);tr2.appendChild(td);bd.appendChild(tr);bd.appendChild(tr2);return}
          bd.appendChild(tr)});tb.appendChild(bd);tw.appendChild(tb);card.appendChild(tw)}
      if(x.pens.length){sec("خصومات إضافية");x.pens.forEach(function(p){mr(dm(p.date)+" · "+p.reason,hrs(p.hours)+" س","neg")})}
      if(x.advs.length){sec("السلف");x.advs.forEach(function(p){if(p.amount<0)mr(dm(p.date)+(p.note?" · "+p.note:""),"+ "+egp(-p.amount),"pos");else mr(dm(p.date)+(p.note?" · "+p.note:""),egp(p.amount),"neg")})}
      if(s){sec("الحساب");
        if(s.salary){mr("المرتب",egp(s.salary));mr("قيمة الخصم","− "+egp(s.dedVal),"neg");mr("الأوفر تايم","+ "+egp(s.otVal),"pos")}
        mr("المبيعات",egp(s.sales));mr("العمولة","+ "+egp(s.comm),"pos");if(s.branchComm)mr("عمولة الفرع","+ "+egp(s.branchComm),"pos");if(s.adv)mr("السلف","− "+egp(s.adv),"neg");
        if(s.salary){var tt=el("div","mrow total");tt.appendChild(el("span","","صافي المرتب"));tt.appendChild(el("b","",egp(s.net)));card.appendChild(tt)}}
      var dl=el("button","btn ghost ib i-down","تحميل تفاصيل "+x.name+" (Excel)");dl.type="button";dl.onclick=function(){supCsv([x],false,B)};card.appendChild(dl)}
    E.appendChild(card)});
}
function payCards(B){var el=function(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  var egp=function(x){return Math.round(x||0).toLocaleString("en-US")+" ج"};
  var P=B.paid||{},L=(B.sum||[]).filter(function(x){return x.salary||x.net}),S=$("sPaySum"),E=$("sPay");S.innerHTML="";E.innerHTML="";
  if(!L.length){E.appendChild(el("p","sub","مفيش تقرير مرتبات للشهر ده لسه."));return}
  var tot=0,done=0;L.forEach(function(x){tot+=x.net||0;if(P[x.name])done++});
  var hd=el("div","payHd"),a=el("div"),b2=el("div");a.appendChild(el("small","","قبض "+mlabel(B.month)));a.appendChild(el("b","",egp(tot)));
  b2.appendChild(el("small","","اتقبض"));b2.appendChild(el("b","",done+" من "+L.length));hd.appendChild(a);hd.appendChild(b2);S.appendChild(hd);
  L.forEach(function(x){var pd=P[x.name],open=!!PAYOPEN[x.name],c=el("div","req payC"+(pd?" isPaid":""));
    var h=el("button","payRow");h.type="button";h.setAttribute("aria-expanded",String(open));var av=el("span","av");avPaint(av,x.name);h.appendChild(av);
    var nm=el("span","payNm");nm.appendChild(el("b","",x.name));nm.appendChild(el("small","sub",pd?"قبض "+String(pd.at).slice(5)+" · سجّلها "+pd.by:"دوس تشوف ورقة القبض"));h.appendChild(nm);
    var nt=el("span","payNet");nt.appendChild(el("b","",egp(x.net)));nt.appendChild(chip(pd?"اتقبض ✓":"لسه",pd?"ok":"warn"));h.appendChild(nt);
    h.onclick=function(){PAYOPEN[x.name]=!open;render()};c.appendChild(h);
    if(open){var mr=function(t,v,cls,sub){var r=el("div","mrow"),s1=el("span","",t);if(sub)s1.appendChild(el("small",""," "+sub));r.appendChild(s1);r.appendChild(el("b",cls||"",v));c.appendChild(r)};
      c.appendChild(el("small","sub","حضر "+x.present+" يوم · غياب "+x.absent+(x.dedH?" · خصم "+hrs(x.dedH)+" س":"")+(x.ot2?" · أوفر×2 "+hrs(x.ot2)+" س":"")));
      if(x.salary)mr("المرتب",egp(x.salary));
      if(x.comm)mr("عمولة المبيعات","+ "+egp(x.comm),"pos","على "+egp(x.sales));
      if(x.branchComm)mr("عمولة الفرع","+ "+egp(x.branchComm),"pos");
      if(x.otVal)mr("الأوفر تايم","+ "+egp(x.otVal),"pos");
      if(x.dedVal)mr("الخصم","− "+egp(x.dedVal),"neg");
      if(x.adv)mr("السلف","− "+egp(x.adv),"neg");
      var tt=el("div","mrow total");tt.appendChild(el("span","","يقبض"));tt.appendChild(el("b","",egp(x.net)));c.appendChild(tt);
      var row=el("div","pbtns"),dy=el("button","btn ghost","شوف الأيام"),pb=el("button",pd?"btn ghost":"btn",pd?"رجّعها (اتداست غلط)":"اتقبض ✓");
      dy.type="button";dy.onclick=function(){STAB="emp";SOPEN[x.name]=true;render()};
      pb.type="button";pb.disabled=BUSY;pb.onclick=function(){if(!pd&&!confirm(x.name+" قبض "+egp(x.net)+"؟"))return;
        call("supPay",[ME.name,ME.pin,B.month,x.name,!!pd],function(st){setST(st);show(pd?"رجع "+x.name+" لـ «لسه»":x.name+" قبض ✓",true)})};
      row.appendChild(dy);row.appendChild(pb);c.appendChild(row)}
    E.appendChild(c)});
}
function renderSup(){var B=ST.board;$("supCard").hidden=false;
  var el=function(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
  var egp=function(x){return Math.round(x||0).toLocaleString("en-US")+" ج"};
  $("supHello").textContent="أهلاً يا "+ST.name;
  var ms=$("sMonth");ms.innerHTML="";B.months.forEach(function(k){var o=el("option","",mlabel(k)+(k===B.cur?" (الحالي)":"")+(k===B.prev?" (القبض)":""));o.value=k;ms.appendChild(o)});ms.value=B.month;ms.disabled=BUSY;
  Array.prototype.forEach.call(document.querySelectorAll("#sTabs button"),function(b){var t=b.getAttribute("data-t");b.setAttribute("aria-pressed",String(t===STAB));$("sT_"+t).hidden=t!==STAB});
  empCards(B,$("sEmps"),SOPEN);payCards(B);
  var T=$("sToday");T.innerHTML="";
  B.today.forEach(function(p){var r=el("div","mrow"),a=el("span","",p.name),b=el("b");
    if(p.in){b.textContent=clock12(p.in)+(p.out?" ← "+clock12(p.out):"");b.className=p.late>15?"neg":"pos";
      var g=el("small","",(p.late>15?"متأخر "+p.late+" د · ":"")+(p.dIn!==""?"حضور على بعد "+p.dIn+" م":"حضور بدون موقع")+(p.out?" · "+(p.dOut!==""?"انصراف على بعد "+p.dOut+" م":"انصراف بدون موقع"):""));g.style.display="block";a.appendChild(g)}
    else if(p.yday){b.textContent="لسه في شيفت امبارح";b.className="pos"}else if(p.off){b.textContent="إجازته"}else{b.textContent="لسه ماجاش";b.className="neg"}
    r.appendChild(a);r.appendChild(b);T.appendChild(r)});
  $("sShop").textContent=B.shop?"الإمضاء مسموح لحد "+B.shop.radius+" متر من المحل.":"موقع المحل لسه متسجلش.";
  var P=$("sPend");P.innerHTML="";
  B.excuses.forEach(function(x){P.appendChild(el("div","sub",x.name+" · "+dm(x.date)+" · طلب إذن: «"+x.note+"»"))});
  B.early.forEach(function(x){P.appendChild(el("div","sub",x.name+" · "+dm(x.date)+" · مشي بدري "+mnT(x.min)))});
  if(!B.excuses.length&&!B.early.length)P.appendChild(el("p","sub","مفيش."));
  $("sSalesNote").textContent=B.sales?(B.month!==B.cur?"مبيعات "+mlabel(B.month)+": بتتعدل لحد ما الموظف يقبض، والقبض بيتحسب على الرقم الجديد. ":"")+"اكتب الرقم اللي إنت حاسبه (المتسدد + الباقي) واحفظ، والعمولة هتتحسب عليه بدل رقم شيت التارجت. لو مسحت الرقم وحفظت يرجع لرقم الشيت.":"أرقام المبيعات بتتعدل في الشهر الحالي والشهر اللي فات بس.";
  if(!B.sales){$("sSales").innerHTML="";SSIG=null}
  else{var sig=JSON.stringify(B.sales);if(sig!==SSIG){SSIG=sig;var L=$("sSales");L.innerHTML="";
    B.sales.forEach(function(x){var d=el("div","req"),h=el("div","mrow");h.style.border="0";h.style.padding="0";h.appendChild(el("b","",x.label));h.appendChild(el("small","","شيت التارجت: "+egp(x.sheet)));d.appendChild(h);
      var row=el("div","row"),inp=el("input");inp.type="number";inp.setAttribute("inputmode","decimal");inp.min="0";inp.placeholder="رقمك (فاضي = رقم الشيت)";if(x.ov!=null)inp.value=x.ov;
      var b=el("button","btn ghost","احفظ");b.type="button";b.onclick=function(){var v=inp.value.trim();call("supSetSales",[ME.name,ME.pin,x.key,v,B.month],function(st){setST(st);show(v===""?"رجع "+x.label+" لرقم الشيت ✓":"اتحفظ رقم "+x.label+" ✓",true)})};
      if(x.locked){inp.disabled=true;b.disabled=true}row.appendChild(inp);row.appendChild(b);d.appendChild(row);if(x.locked)d.appendChild(el("small","neg","اتقبض خلاص. رجّع «اتقبض» الأول لو عاوز تعدّل"));
      d.appendChild(el("small","sub",x.ov!=null?"المعتمد دلوقتي: رقمك "+egp(x.ov):"المعتمد دلوقتي: رقم الشيت"));
      L.appendChild(d)})}}
  var NQ=B.nq||[],nqOpen=NQ.filter(function(x){return !x.done}).length,QL=$("sNq");$("sNqTab").textContent="نواقص"+(nqOpen?" "+nqOpen:"");QL.innerHTML="";
  if(!NQ.length)QL.appendChild(el("p","sub","مفيش نواقص دلوقتي ✓"));
  NQ.forEach(function(x){var d=el("div","req"),h=el("div","mrow");h.style.border="0";h.style.padding="0";h.appendChild(el("b","",nqLine(x)));if(x.done)h.appendChild(chip("اتجاب ✓","ok"));d.appendChild(h);
    if(x.note)d.appendChild(el("div","","«"+x.note+"»"));
    d.appendChild(el("small","sub","طلبه "+x.name+" · "+dm(x.date)+(x.by?" · وافق "+x.by:"")+(x.done&&x.doneBy?" · علّمه "+x.doneBy:"")));
    var b=el("button",x.done?"link":"btn",x.done?"رجّعه (اتداس غلط)":"اتجاب ✓");b.type="button";b.disabled=BUSY;if(x.done)b.style.justifySelf="start";
    b.onclick=function(){call("supShortageDone",[ME.name,ME.pin,x.row,!x.done],function(st){setST(st);show(x.done?"رجع «"+x.item+"» للنواقص":"«"+x.item+"» اتجاب ✓",true)})};d.appendChild(b);QL.appendChild(d)});
  var pe=$("sPenEmp");if(pe.options.length!==B.penEmps.length){pe.innerHTML="";B.penEmps.forEach(function(n){var o=el("option","",n);o.value=n;pe.appendChild(o)})}
  $("sPenBtn").disabled=BUSY;$("sAllCsv").disabled=BUSY;
}
Array.prototype.forEach.call(document.querySelectorAll("#sTabs button"),function(b){b.onclick=function(){STAB=b.getAttribute("data-t");render()}});
$("sMonth").onchange=function(){var k=this.value;call("supMonth",[ME.name,ME.pin,k],function(st){setST(st);SOPEN={}})};
$("sAllCsv").onclick=function(){supCsv(ST.board.details,true)};
$("supOut").onclick=function(){$("logout").onclick()};
$("supRef").onclick=function(){call("supMonth",[ME.name,ME.pin,ST.board.month],function(st){setST(st);show("اتحدثت ✓",true)})};
$("sPenBtn").onclick=function(){var e=$("sPenEmp").value,h=$("sPenH").value,r=$("sPenR").value.trim();
  if(!(+h>0)){show("اكتب عدد الساعات",false);return}if(!r){show("اكتب سبب الخصم",false);return}
  call("supAddPenalty",[ME.name,ME.pin,e,h,r],function(st){setST(st);$("sPenH").value="";$("sPenR").value="";show("اتسجل خصم "+h+" ساعة على "+e+" ✓",true)})};
$("sPinLink").onclick=function(){$("sPinBox").hidden=!$("sPinBox").hidden};
$("sPinBtn").onclick=function(){var a=$("sPin1").value.trim(),b=$("sPin2").value.trim();
  if(!/^[0-9]{4,8}$/.test(a)){show("الرقم السري لازم يكون من 4 لـ 8 أرقام",false);return}
  if(a!==b){show("الرقمين مش زي بعض",false);return}
  call("supChangePin",[ME.name,ME.pin,a],function(st){ME.pin=a;save();setST(st);$("sPin1").value="";$("sPin2").value="";$("sPinBox").hidden=true;show("اتغير رقمك السري ✓",true)})};
$("supAdd").onclick=function(){var n=$("supN").value.trim(),p=$("supP").value.trim();if(!n){show("اكتب اسم المشرف",false);return}
  if(!/^[0-9]{4,8}$/.test(p)){show("الرقم السري لازم يكون من 4 لـ 8 أرقام",false);return}
  call("adminAddSup",[ME.name,ME.pin,n,p],function(st){setST(st);$("supN").value="";$("supP").value="";show("اتضاف المشرف "+n+" ✓ ابعتله اللينك والرقم السري",true);reloadEmps()})};
var AK="pen";
$("shopBtn").onclick=function(){getLoc(function(l){call("adminSetShop",[ME.name,ME.pin,l,$("shopR").value],function(st){setST(st);show("اتسجل موقع المحل ✓ (دقة الـ GPS ± "+Math.round(l.acc)+" م)",true)})})};
$("shopR").onchange=function(){call("adminSetShop",[ME.name,ME.pin,null,this.value],function(st){setST(st);show("المسافة المسموحة بقت "+st.admin.shop.radius+" متر ✓",true)})};
Array.prototype.forEach.call(document.querySelectorAll("#adKind button"),function(b){b.onclick=function(){AK=b.getAttribute("data-k");render()}});
$("adRef").onclick=function(){call("getMore",[ME.name,ME.pin],function(st){setST(st);show("اتحدثت ✓",true)})};
$("adAdd").onclick=function(){var emp=$("adEmp").value,a=$("adAmt").value,n=$("adNote").value.trim(),k=AK;
  if(!emp){show("اختار الموظف",false);return}
  if(!(+a>0)){show(k==="pen"?"اكتب عدد الساعات":"اكتب المبلغ",false);return}
  if(k==="pen"&&!n){show("اكتب سبب الخصم",false);return}
  call("adminAdd",[ME.name,ME.pin,k,emp,a,n],function(st){setST(st);$("adAmt").value="";$("adNote").value="";show((k==="pen"?"اتسجل خصم "+a+" ساعة على ":k==="pay"?"اتسجل رد سلفة "+a+" ج من ":"اتسجلت سلفة "+a+" ج على ")+emp+" ✓",true)})};
function tick(){var d=new Date();$("clock").innerHTML=(d.getHours()%12||12)+":"+pad(d.getMinutes())+"<small>"+(d.getHours()<12?"ص":"م")+"</small>"}
tick();setInterval(tick,1000);

// لوجو بيت الرياضة الحديث: [0 أبيض/1 أصفر، 1 evenodd، المسار]
var LOGO=[[0,0,"M15.79 3.03L8.23 3.03C5.18 3.03 2.71 3.83 2.71 6.88C2.71 9.21 4.16 10.32 6.21 10.72L6.31 10.72C6.4 10.72 6.48 10.67 6.52 10.59L9.56 4.82C9.56 4.82 9.64 4.74 9.69 4.74L12.42 4.74C12.53 4.74 12.6 4.86 12.55 4.96L9.63 10.5C9.58 10.6 9.65 10.72 9.76 10.72C10.5 10.72 12.69 10.69 13.2 10.72C13.83 10.75 14.43 10.86 15 11.02C15.94 11.28 16.8 11.7 17.57 12.23C17.67 12.3 17.65 12.45 17.54 12.49L9.52 15.6C9.4 15.65 9.28 15.53 9.33 15.41L9.98 13.68C10.02 13.58 9.94 13.48 9.84 13.48L8.22 13.48C5.25 13.48 2.64 12.6 1.2 10.72C0.43 9.72 -0.01 8.45 -0.01 6.87C-0.01 5.29 0.43 4.02 1.2 3.02C2.66 1.15 5.26 0.27 8.23 0.27L20.41 0.27L15.97 9.53C15.95 9.58 15.89 9.61 15.84 9.61L13.11 9.61C13 9.61 12.93 9.5 12.98 9.4L15.93 3.23C15.98 3.13 15.91 3.02 15.8 3.02ZM7.06 15.25L6.31 16.82C6.31 16.82 6.27 16.88 6.23 16.9L2.96 18.31C2.84 18.36 2.72 18.22 2.77 18.09L4.06 15.11C4.08 15.05 4.14 15.02 4.19 15.02L6.91 15.02C7.02 15.02 7.09 15.15 7.04 15.26Z"],[1,0,"M30.19 9.56C30.85 9.56 31.4 9.6 31.85 9.69C32.3 9.78 32.67 9.91 32.94 10.07C33.22 10.24 33.42 10.44 33.53 10.69C33.65 10.94 33.71 11.22 33.71 11.53C33.71 11.88 33.65 12.22 33.54 12.56C33.43 12.9 33.25 13.21 33.03 13.48C32.8 13.75 32.53 13.97 32.2 14.13C31.87 14.29 31.49 14.38 31.07 14.38L24.93 14.38L26.2 12.77L30.42 12.77C30.74 12.77 30.98 12.69 31.13 12.52C31.28 12.35 31.37 12.16 31.4 11.94C31.44 11.67 31.34 11.48 31.08 11.36C30.82 11.24 30.44 11.18 29.93 11.18L28.74 11.18C27.79 11.18 27.1 11.01 26.67 10.67C26.24 10.33 26.02 9.84 26.02 9.21C26.02 8.88 26.08 8.54 26.19 8.2C26.3 7.86 26.46 7.55 26.68 7.27C26.89 6.99 27.16 6.76 27.47 6.58C27.79 6.4 28.15 6.31 28.56 6.31L34.34 6.31L33.07 7.92L29.57 7.92C29.41 7.92 29.26 7.94 29.12 7.99C28.98 8.04 28.86 8.1 28.75 8.18C28.64 8.26 28.56 8.35 28.49 8.46C28.42 8.56 28.38 8.67 28.36 8.78C28.32 9.06 28.42 9.26 28.68 9.38C28.94 9.5 29.32 9.56 29.83 9.56L30.2 9.56Z"],[1,0,"M37.22 10.43L39.78 10.43C39.98 10.43 40.16 10.39 40.32 10.32C40.47 10.25 40.61 10.15 40.72 10.03C40.83 9.91 40.92 9.77 40.98 9.62C41.04 9.47 41.09 9.31 41.11 9.14C41.13 9.01 41.13 8.88 41.13 8.74C41.13 8.6 41.1 8.47 41.04 8.35C40.98 8.23 40.9 8.13 40.78 8.05C40.67 7.97 40.51 7.93 40.31 7.93L37.6 7.93C37.6 7.93 37.22 10.43 37.22 10.43M35.56 6.31L40.92 6.31C41.87 6.31 42.56 6.55 42.99 7.04C43.41 7.53 43.55 8.21 43.42 9.08C43.34 9.54 43.19 9.95 42.97 10.32C42.75 10.68 42.47 10.99 42.13 11.25C41.79 11.5 41.41 11.7 40.97 11.83C40.54 11.96 40.07 12.03 39.56 12.03L36.96 12.03L36.6 14.37L34.3 14.37L35.55 6.31Z"],[1,0,"M46.11 11.52C46.05 11.9 46.11 12.2 46.3 12.42C46.48 12.65 46.76 12.76 47.14 12.76L49.24 12.76C49.62 12.76 49.93 12.65 50.2 12.42C50.46 12.19 50.63 11.89 50.69 11.52L51.05 9.17C51.11 8.79 51.05 8.49 50.86 8.27C50.67 8.04 50.39 7.93 50.02 7.93L47.92 7.93C47.54 7.93 47.23 8.04 46.97 8.27C46.71 8.5 46.55 8.8 46.49 9.17L46.13 11.52ZM44.29 8.39C44.34 8.08 44.44 7.79 44.59 7.54C44.74 7.29 44.93 7.07 45.16 6.89C45.39 6.71 45.65 6.57 45.95 6.47C46.25 6.37 46.57 6.32 46.91 6.32L51.48 6.32C51.83 6.32 52.14 6.37 52.4 6.47C52.66 6.57 52.88 6.71 53.06 6.89C53.23 7.07 53.36 7.29 53.43 7.54C53.5 7.79 53.51 8.08 53.46 8.39L52.85 12.31C52.8 12.62 52.7 12.9 52.55 13.16C52.4 13.42 52.21 13.64 51.98 13.82C51.75 14 51.49 14.14 51.19 14.24C50.89 14.34 50.57 14.39 50.22 14.39L45.65 14.39C45.31 14.39 45 14.34 44.74 14.24C44.47 14.14 44.25 14 44.08 13.82C43.9 13.64 43.78 13.42 43.71 13.16C43.64 12.9 43.63 12.62 43.68 12.31C43.68 12.31 44.29 8.39 44.29 8.39"],[1,0,"M60.06 11.75L62.02 14.38L59.35 14.38L57.42 11.75L60.07 11.75ZM56.48 9.85L58.86 9.85C59.24 9.85 59.53 9.75 59.72 9.55C59.91 9.35 60.02 9.12 60.06 8.86C60.08 8.76 60.08 8.66 60.07 8.55C60.07 8.44 60.03 8.34 59.97 8.25C59.91 8.16 59.83 8.08 59.73 8.02C59.62 7.96 59.48 7.93 59.29 7.93L56.77 7.93ZM54.73 6.31L59.95 6.31C60.77 6.31 61.38 6.48 61.8 6.83C62.21 7.18 62.42 7.67 62.42 8.3C62.42 8.78 62.33 9.22 62.14 9.61C61.95 10 61.69 10.33 61.36 10.61C61.03 10.89 60.64 11.1 60.18 11.24C59.73 11.39 59.24 11.46 58.71 11.46L56.23 11.46L55.78 14.37L53.48 14.37Z"],[1,0,"M62.97 6.31L71.28 6.31L70.01 7.92L68.02 7.92L67.02 14.37L64.72 14.37L65.72 7.92L64.24 7.92C64.24 7.92 62.97 6.31 62.97 6.31"],[0,0,"M73.98 10.26L74.24 8.58L75.77 8.58L75.58 9.81L73.97 10.26ZM73.71 11.97L75.46 10.61L74.94 13.95L73.41 13.95L73.72 11.97ZM69.9 8.58L71.43 8.58L70.99 11.41L76.24 9.79L73.76 11.66L70.81 12.57L70.6 13.96L69.07 13.96L69.91 8.58Z"],[0,0,"M77.51 12.05C77.47 12.3 77.51 12.5 77.63 12.65C77.75 12.8 77.94 12.88 78.19 12.88L79.59 12.88C79.84 12.88 80.05 12.8 80.23 12.65C80.41 12.5 80.51 12.3 80.55 12.05L80.79 10.48C80.83 10.23 80.79 10.03 80.66 9.88C80.53 9.73 80.35 9.65 80.1 9.65L78.7 9.65C78.45 9.65 78.24 9.73 78.06 9.88C77.89 10.03 77.78 10.23 77.74 10.48L77.5 12.05ZM76.3 9.96C76.33 9.75 76.4 9.56 76.5 9.39C76.6 9.22 76.73 9.08 76.88 8.96C77.03 8.84 77.21 8.75 77.41 8.68C77.61 8.61 77.82 8.58 78.05 8.58L81.09 8.58C81.32 8.58 81.53 8.61 81.7 8.68C81.88 8.75 82.02 8.84 82.14 8.96C82.26 9.08 82.34 9.22 82.39 9.39C82.44 9.56 82.45 9.75 82.41 9.96L82 12.57C81.97 12.77 81.9 12.96 81.8 13.13C81.7 13.3 81.57 13.45 81.42 13.57C81.27 13.69 81.09 13.78 80.9 13.85C80.7 13.92 80.49 13.95 80.26 13.95L77.22 13.95C76.99 13.95 76.79 13.92 76.61 13.85C76.43 13.78 76.28 13.69 76.17 13.57C76.05 13.45 75.97 13.3 75.92 13.13C75.87 12.96 75.86 12.77 75.9 12.57L76.31 9.96Z"],[0,0,"M83.26 8.58L84.79 8.58L86.5 11.17L89.01 8.58L90.54 8.58L89.7 13.96L88.17 13.96L88.72 10.4L86.21 12.99L84.5 10.4L83.95 13.96L82.42 13.96C82.42 13.96 83.26 8.58 83.26 8.58"],[0,0,"M91.37 8.58L96.06 8.58L95.9 9.66L92.74 9.66L92.58 10.74L95.48 10.74L93.92 11.82L92.41 11.82L92.25 12.9L95.48 12.9L95.32 13.98L90.55 13.98L91.39 8.6Z"],[0,0,"M46.32 17.19L47.26 18.58L46.41 18.58L45.78 17.65L46.31 17.18ZM46.5 16.02L47.41 16.02L45.45 17.82L45.35 18.59L44.7 18.59L45.05 16.02L45.7 16.02L45.58 16.86L46.49 16.02Z"],[0,0,"M47.72 16.02L49.71 16.02L49.64 16.53L48.3 16.53L48.23 17.04L49.46 17.04L48.8 17.55L48.16 17.55L48.09 18.06L49.46 18.06L49.39 18.57L47.36 18.57L47.71 16Z"],[0,0,"M50.01 16.02L52 16.02L51.93 16.53L50.59 16.53L50.52 17.04L51.75 17.04L51.09 17.55L50.45 17.55L50.38 18.06L51.75 18.06L51.68 18.57L49.65 18.57L50 16Z"],[0,0,"M52.76 17.33L53.48 17.33C53.54 17.33 53.59 17.32 53.63 17.3C53.67 17.28 53.71 17.25 53.74 17.21C53.77 17.17 53.8 17.13 53.81 17.08C53.83 17.03 53.84 16.98 53.85 16.93L53.85 16.8C53.85 16.75 53.85 16.71 53.82 16.68C53.8 16.64 53.78 16.61 53.75 16.58C53.72 16.56 53.67 16.54 53.62 16.54L52.85 16.54L52.74 17.34ZM52.29 16.02L53.81 16.02C54.08 16.02 54.27 16.1 54.39 16.25C54.51 16.41 54.55 16.62 54.51 16.9C54.49 17.05 54.45 17.18 54.38 17.29C54.31 17.4 54.24 17.5 54.14 17.59C54.04 17.67 53.94 17.73 53.81 17.78C53.69 17.82 53.55 17.84 53.41 17.84L52.68 17.84L52.58 18.59L51.93 18.59L52.28 16.02Z"],[0,0,"M55.86 16.02L57.78 16.02L57.71 16.53L56.44 16.53L56.37 17.04L57.53 17.04L56.87 17.55L56.3 17.55L56.16 18.58L55.51 18.58L55.86 16.01Z"],[0,0,"M57.94 16.72L58.04 16.01L58.69 16.01L58.67 16.18L57.94 16.71ZM57.92 16.88L58.64 16.35L58.33 18.59L57.68 18.59L57.92 16.89Z"],[0,0,"M58.88 16.02L61.23 16.02L60.87 16.53L60.31 16.53L60.03 18.59L59.38 18.59L59.66 16.53L59.24 16.53C59.24 16.53 58.88 16.02 58.88 16.02"],[0,0,"M65.82 1.83C65.98 1.83 66.11 1.63 66.11 1.38C66.11 1.13 65.98 0.92 65.82 0.92C65.66 0.92 65.53 1.12 65.53 1.38C65.53 1.64 65.66 1.83 65.82 1.83M65.5 0.91C65.68 0.91 65.83 0.71 65.83 0.46C65.83 0.21 65.68 0 65.5 0C65.32 0 65.17 0.2 65.17 0.46C65.17 0.72 65.32 0.91 65.5 0.91M65.19 1.83C65.35 1.83 65.47 1.63 65.47 1.38C65.47 1.13 65.34 0.92 65.19 0.92C65.04 0.92 64.9 1.12 64.9 1.38C64.9 1.64 65.03 1.83 65.19 1.83M64.43 3.63L66.1 3.63L66.1 2.34L66.77 2.34L66.77 4.42L63.32 4.42L64.12 2.34L65.12 2.34L65.12 3.14L64.62 3.14L64.44 3.63Z"],[0,0,"M67.92 5.06C67.74 5.06 67.59 5.26 67.59 5.52C67.59 5.78 67.74 5.97 67.92 5.97C68.1 5.97 68.25 5.77 68.25 5.52C68.25 5.27 68.1 5.06 67.92 5.06M67.19 5.06C67.01 5.06 66.86 5.26 66.86 5.52C66.86 5.78 67.01 5.97 67.19 5.97C67.37 5.97 67.52 5.77 67.52 5.52C67.52 5.27 67.37 5.06 67.19 5.06M66.52 4.43L66.52 3.63L67.74 3.63L67.74 2.34L68.41 2.34L68.41 4.42L66.52 4.42Z"],[0,0,"M70.34 3.63L70.34 3.15L69.06 3.15L69.31 2.35L71.01 2.35L71.01 4.43L68.67 4.43L68.67 3.63L70.35 3.63Z"],[0,0,"M71.77 2.34L73.81 2.34L74.61 4.42L70.77 4.42L70.77 3.62L73.5 3.62L73.32 3.14L71.54 3.14L71.79 2.34Z"],[0,0,"M74.12 3.63L74.75 3.63L74.75 1.31L75.42 1.31L75.42 4.43L74.12 4.43C74.12 4.43 74.12 3.63 74.12 3.63"],[0,0,"M76.34 4.42L75.67 4.42L75.67 1.31L76.34 1.31Z"],[0,0,"M77.6 3.63L78.85 3.63L78.85 3.15L77.79 3.15ZM76.95 3.21L77.27 2.35L79.52 2.35L79.52 4.43L76.95 4.43Z"],[0,0,"M82.04 0.87C81.86 0.87 81.71 1.07 81.71 1.33C81.71 1.59 81.86 1.78 82.04 1.78C82.22 1.78 82.37 1.58 82.37 1.33C82.37 1.08 82.22 0.87 82.04 0.87M81.31 3.63L82.54 3.63L82.54 3.14L81.49 3.14ZM80.77 3.33L81.15 2.34L83.21 2.34L83.21 4.42L79.28 4.42L79.28 3.62L80.1 3.62L80.1 2.33L80.77 2.33L80.77 3.32Z"],[0,0,"M84.13 4.42L83.46 4.42L83.46 1.31L84.13 1.31Z"],[0,0,"M85.28 5.06C85.1 5.06 84.95 5.26 84.95 5.52C84.95 5.78 85.1 5.97 85.28 5.97C85.46 5.97 85.61 5.77 85.61 5.52C85.61 5.27 85.46 5.06 85.28 5.06M84.55 5.06C84.37 5.06 84.22 5.26 84.22 5.52C84.22 5.78 84.37 5.97 84.55 5.97C84.73 5.97 84.88 5.77 84.88 5.52C84.88 5.27 84.73 5.06 84.55 5.06M83.88 4.43L83.88 3.63L85.1 3.63L85.1 2.34L85.77 2.34L85.77 4.42L83.88 4.42Z"],[0,0,"M85.9 5.47L86.42 4.43L86.42 2.35L87.09 2.35L87.09 4.43L86.7 5.47Z"],[0,0,"M86.85 3.63L87.48 3.63L87.48 1.31L88.15 1.31L88.15 4.43L86.85 4.43C86.85 4.43 86.85 3.63 86.85 3.63"],[0,0,"M89.07 4.42L88.4 4.42L88.4 1.31L89.07 1.31Z"],[1,0,"M92.24 0.9C92.06 0.9 91.91 1.1 91.91 1.36C91.91 1.62 92.06 1.81 92.24 1.81C92.42 1.81 92.57 1.61 92.57 1.36C92.57 1.11 92.42 0.9 92.24 0.9M91.51 0.9C91.33 0.9 91.18 1.1 91.18 1.36C91.18 1.62 91.33 1.81 91.51 1.81C91.69 1.81 91.84 1.61 91.84 1.36C91.84 1.11 91.69 0.9 91.51 0.9M90.8 3.63L92.47 3.63L92.47 2.34L93.14 2.34L93.14 4.42L89.69 4.42L90.49 2.34L91.49 2.34L91.49 3.14L90.99 3.14L90.81 3.63Z"],[1,0,"M94.29 5.06C94.11 5.06 93.96 5.26 93.96 5.52C93.96 5.78 94.11 5.97 94.29 5.97C94.47 5.97 94.62 5.77 94.62 5.52C94.62 5.27 94.47 5.06 94.29 5.06M93.56 5.06C93.38 5.06 93.23 5.26 93.23 5.52C93.23 5.78 93.38 5.97 93.56 5.97C93.74 5.97 93.89 5.77 93.89 5.52C93.89 5.27 93.74 5.06 93.56 5.06M92.89 4.43L92.89 3.63L94.11 3.63L94.11 2.34L94.78 2.34L94.78 4.42L92.89 4.42Z"],[1,0,"M95.37 5.06C95.19 5.06 95.04 5.26 95.04 5.52C95.04 5.78 95.19 5.97 95.37 5.97C95.55 5.97 95.7 5.77 95.7 5.52C95.7 5.27 95.55 5.06 95.37 5.06M94.54 3.63L95.27 3.63L95.27 2.34L95.94 2.34L95.94 4.42L94.54 4.42L94.54 3.62Z"]];
function logoSvg(el){el.innerHTML=LOGO.map(function(p){return '<path fill="'+(p[0]?"#FFDE17":"currentColor")+'"'+(p[1]?' fill-rule="evenodd"':"")+' d="'+p[2]+'"/>'}).join("")}
logoSvg($("lgTop"));
function markSvg(el){el.innerHTML='<path fill="currentColor" d="'+LOGO[0][2]+'"/>'}
markSvg($("lgMark"));markSvg($("bootMark"));

// فتح أسرع: لو حد داخل قبل كده بنجيب صفحته على طول من غير ما نستنى قايمة الأسامي،
// والأسامي متخزنة على الموبايل فشاشة الدخول بتظهر فوراً وبتتحدث لما توصل
(function(){var SAVED=BOOT||load();if(BOOT)save();
  try{var CE=JSON.parse(localStorage.getItem("sh_emps")||"null");if(CE&&CE.length)EMPS=CE}catch(e){}
  if(SAVED&&SAVED.pin){ME=SAVED;
    // آخر صفحة اتفتحت النهارده بتظهر على طول لحد ما الجديدة توصل
    try{var sn=JSON.parse(localStorage.getItem("sh_st")||"null"),t=new Date(),td=t.getFullYear()+"-"+pad(t.getMonth()+1)+"-"+pad(t.getDate());
      if(sn&&sn.who===ME.name&&sn.st&&sn.st.date===td){ST=sn.st;SNAP=ST;STALE=true}}catch(e){}
    var gs=function(st){setST(st);STALE=false;saveLast(ME.name);tok()},gf=function(e){if(STALE){STALE=false;ST=null;try{localStorage.removeItem("sh_st")}catch(x){}}return false};
    // لو الصفحة القديمة ظاهرة، التحديث بيحصل في الخلفية والزراير شغالة على طول. لو الموظف عمل حاجة قبل ما التحديث يوصل، نتجاهل التحديث القديم
    if(STALE){var s0=OPSEQ;google.script.run.withSuccessHandler(function(st){if(OPSEQ!==s0){STALE=false;render();return}gs(st);render()}).withFailureHandler(function(e){if(OPSEQ!==s0){STALE=false;render();return}gf(e);show(((e&&e.message)||"حصلت مشكلة، جرّب تاني").replace(/^LOCKED:/,""),false);if(!ST)startLogin();render()}).getStatus(ME.name,ME.pin)}
    else call("getStatus",[ME.name,ME.pin],gs,gf)}
  else{ME=SAVED;if(EMPS.length){READY=true;startLogin()}}
  google.script.run.withSuccessHandler(function(list){
    EMPS=list;try{localStorage.setItem("sh_emps",JSON.stringify(list))}catch(e){}
    var was=READY;READY=true;
    if(!ST&&!BUSY&&!was)startLogin();else if(!$("login").hidden&&!$("who").value)fillTiles();
    render();
  }).withFailureHandler(function(){READY=true;show("مش قادر أوصل للشيت، جرّب تاني",false);render()}).getEmployees();
})();

/* ===== خطة السوشيال ===== */
var SX=null,SXL=false,SXT="plan",SXS="cal",SXTT={},SXDAY=null,SXSD=null,SXED=null,SXRET=null,SXOPEN={},SXCMP=null;
var SXWD=["الأحد","الاتنين","التلات","الأربع","الخميس","الجمعة","السبت"];
var SXLBL={caption_formula:"معادلة الكابشن",product_rules:"قواعد الكلام عن المنتج",ad_copy:"نصوص الإعلانات",dm_replies:"ردود الرسايل",comment_rules:"قواعد التعليقات",audience:"الجمهور",headline:"العنوان",text:"النص",case:"الحالة",name:"الاسم",dates:"التواريخ",scope:"على إيه",how:"إزاي",product:"المنتج",price:"السعر",off35:"بعد 35%",buy2get2:"2 و2",buy4get6:"4 عليهم 6",weekly:"الميزانية الأسبوعية",week:"الأسبوع",budget:"الميزانية",messages_local:"رسايل",reach_store:"وصول",governorates:"محافظات",goal:"الهدف",tests:"الإعلانات التجريبية",post_id:"البوست",rules:"القواعد"};
function sxE(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function sxN(x){return Math.round(Number(x)||0).toLocaleString("en-US")}
function sxD(d){return Number(String(d).slice(8,10))}
function sxWdOf(d){return SXWD[new Date(d+"T12:00:00").getDay()]}
function sxNorm(s){return String(s||"").replace(/\s+/g,"")}
function sxMount(p){var b=$("sxBox");if(b&&p&&b.parentNode!==p)p.appendChild(b)}
function sxLoad(m){if(SXL||!ME)return;SXL=true;sxRender();
  google.script.run.withSuccessHandler(function(x){SXL=false;SX=x;render()}).withFailureHandler(function(e){SXL=false;show(((e&&e.message)||"حصلت مشكلة").replace(/^Error: /,"").replace(/^LOCKED:/,""),false);sxRender()}).socGet(ME.name,ME.pin,m||(SX&&SX.month)||"")}
function sxCall(fn,args,msg,after){if(SXL)return;SXL=true;sxRender();var r=google.script.run.withSuccessHandler(function(x){SXL=false;SX=x;if(after)after();if(msg)show(msg,true);render()}).withFailureHandler(function(e){SXL=false;show(((e&&e.message)||"حصلت مشكلة").replace(/^Error: /,"").replace(/^LOCKED:/,""),false);sxRender()});r[fn].apply(r,[ME.name,ME.pin].concat(args))}
function sxAfter(){var c=$("sxCard");if(!c)return;
  if(!ST){SX=null;SXL=false;c.hidden=true;return}
  if(ST.soc){["main","monthCard","tgCard","bCard","moneyCard","rkCard","adCard","supCard","lyCard","stfCard","advCard","setCard"].forEach(function(i){if($(i))$(i).hidden=true});c.hidden=false;sxMount(c);if(!SX&&!SXL)sxLoad();sxRender();return}
  if(ST.sup){c.hidden=true;if(STAB==="soc"){sxMount($("sT_soc"));if(!SX&&!SXL)sxLoad();sxRender()}return}
  c.hidden=!ST.sx;var bd=$("sxBadge");if(bd){bd.hidden=!(ST.sxPend>0);bd.textContent=ST.sxPend||""}
  if(ST.sx&&TAB==="soc"){sxMount(c);if(!SX&&!SXL)sxLoad();sxRender()}}
function sxCan(k){var S=SX,r=S?S.role:"",o=S&&!S.closed;return {edit:(r==="مدير"||r==="سوشيال")&&o,editAds:r==="مدير"&&o,review:r==="مدير"&&o,manage:r==="مدير",soc:r==="سوشيال",money:r!=="سوشيال"}[k]}
function sxMine(t){return SX&&(sxNorm(t.assignee)===sxNorm(SX.me)||(SX.role==="مدير"&&sxNorm(t.assignee)===sxNorm(SX.owner)))}
function sxWho(){var s={};(SX.tasks||[]).forEach(function(t){s[t.assignee]=1});var a=Object.keys(s);a.sort(function(x,y){var mx=sxNorm(x)===sxNorm(SX.owner),my=sxNorm(y)===sxNorm(SX.owner);return mx===my?0:mx?1:-1});return a}
function sxChip(s,c){return '<span class="chip '+(c||"")+'">'+sxE(s)+'</span>'}
function sxSt(s){return sxChip(s||"لم يبدأ",s==="تم"?"ok":s==="اتأجل"?"warn":"")}
function sxCopyB(t){return '<button type="button" class="sx-b" data-sx="copy" data-v="'+sxE(t)+'">نسخ</button>'}

function sxRender(){var B=$("sxBox");if(!B)return;
  if(!SX){B.innerHTML='<p class="sub">'+(SXL?"بيحمّل خطة السوشيال...":"")+'</p>';return}
  var S=SX,h='<div class="sx-head"><div><small class="sub">'+(S.meta?sxE(S.meta.store||""):"")+'</small><h2>خطة السوشيال</h2></div><div class="sx-acts">';
  if(S.months.length)h+='<select id="sxMon" aria-label="الشهر">'+(S.months.indexOf(S.month)<0?'<option value="'+S.month+'">'+mlabel(S.month)+'</option>':'')+S.months.map(function(k){return '<option value="'+k+'"'+(k===S.month?" selected":"")+'>'+mlabel(k)+(k===S.cur?" (الحالي)":k<S.cur?" (أرشيف)":"")+'</option>'}).join("")+'</select>';
  if(ST&&ST.soc)h+='<button type="button" class="sx-b" data-sx="out">خروج</button>';
  h+='</div></div>';
  if(SXL)h+='<p class="sub" style="margin:0">بيحمّل...</p>';
  if(!S.has){h+='<div class="sx-c"><b>مفيش خطة متستوردة لـ '+mlabel(S.month)+'.</b>'+(sxCan("manage")?'<span class="sx-m">استورد ملف الخطة (JSON) وملف المهام (CSV) من تحت.</span>':'<span class="sx-m">أول ما عبد السلام يستورد الخطة هتظهر هنا.</span>')+'</div>'+(sxCan("manage")?sxImportBox():"");B.innerHTML=h;return}
  if(S.closed)h+='<div class="sx-lock">🔒 '+mlabel(S.month)+' اتقفل وبقى في الأرشيف: قراية بس للكل.'+(sxCan("manage")?' «الدروس» بس اللي تتكتب.':'')+'</div>';
  var tabs=[["plan","الخطة الكاملة"]];sxWho().forEach(function(w){tabs.push(["w:"+w,"حاجات "+w])});tabs.push(["arch","الأرشيف"]);
  if(!tabs.some(function(t){return t[0]===SXT}))SXT="plan";
  h+='<div class="sx-tabs" role="group" aria-label="أقسام خطة السوشيال">'+tabs.map(function(t){return '<button type="button" data-sx="tab" data-v="'+sxE(t[0])+'" aria-pressed="'+(SXT===t[0])+'">'+sxE(t[1])+'</button>'}).join("")+'</div>';
  if(SXT==="plan")h+=sxPlan();else if(SXT==="arch")h+=sxArch();else h+=sxTasks(SXT.slice(2));
  B.innerHTML=h}

function sxPlan(){var subs=[["cal","التقويم"],["posts","الريلز والبوستات"],["st","الستوري"],["copy","الكتابة"],["offers","العروض والأسعار"],["ads","الإعلانات"]];
  var h='<div class="sx-tabs sub" role="group" aria-label="أجزاء الخطة">'+subs.map(function(s){return '<button type="button" data-sx="sub" data-v="'+s[0]+'" aria-pressed="'+(SXS===s[0])+'">'+s[1]+'</button>'}).join("")+'</div>';
  if(SXS==="cal")h+=sxCal();if(SXS==="posts")h+=sxPosts();if(SXS==="st")h+=sxStories();
  if(SXS==="copy")h+=sxBlock("copy","الكتابة",sxCan("edit"));if(SXS==="offers")h+=sxOffers();if(SXS==="ads")h+=sxBlock("ads","الإعلانات",sxCan("editAds"));
  if(sxCan("manage")&&SX.log&&SX.log.length)h+='<div class="sx-c"><b>آخر التعديلات</b>'+SX.log.slice(0,6).map(function(l){return '<div class="sx-m"><b style="color:var(--ink)">'+sxE(l.who)+'</b> · '+sxE(l.at)+' · '+sxE(l.what)+(l.from||l.to?'<div>من «'+sxE(String(l.from).slice(0,80))+'» ← «'+sxE(String(l.to).slice(0,80))+'»</div>':'')+'</div>'}).join("")+'<span class="sx-m">كل تعديل متسجل في شيت «سجل_التعديلات».</span></div>';
  if(sxCan("manage"))h+=sxImportBox();
  return h}
function sxCal(){var S=SX,cal=S.calendar||[];if(!cal.length)return '<p class="sub">مفيش تقويم.</p>';
  if(!SXDAY||!cal.some(function(c){return c.date===SXDAY}))SXDAY=cal.some(function(c){return c.date===S.today})?S.today:cal[0].date;
  var h='<div class="sx-c"><div class="sx-row"><b>'+mlabel(S.month)+(S.meta&&S.meta.title?' · '+sxE(S.meta.title.split("·")[0].trim()):'')+'</b>'+sxChip("برتقاني = عرض","warn")+'</div><div class="sx-cal">';
  ["سبت","حد","اتنين","تلات","أربع","خميس","جمعة"].forEach(function(x){h+='<div class="dh">'+x+'</div>'});
  var off=(new Date(cal[0].date+"T12:00:00").getDay()+1)%7;for(var i=0;i<off;i++)h+='<div></div>';
  cal.forEach(function(c){h+='<button type="button" data-sx="day" data-v="'+c.date+'" class="'+(c.offer?"off ":"")+(c.date===S.today?"today ":"")+(c.date===SXDAY?"sel":"")+'" aria-label="'+sxD(c.date)+': '+sxE(c.post_title)+'"><b>'+sxD(c.date)+'</b><span>'+sxE(c.post_title)+'</span></button>'});
  h+='</div></div>';
  var c=cal.filter(function(x){return x.date===SXDAY})[0],p=(S.posts||[]).filter(function(x){return x.date===SXDAY})[0],st=(S.stories||[]).filter(function(x){return x.date===SXDAY}),tk=(S.tasks||[]).filter(function(x){return x.date===SXDAY});
  h+='<div class="sx-c hl"><div class="sx-row"><b>'+sxE(c.day||sxWdOf(c.date))+' '+sxD(c.date)+' '+mlabel(S.month).split(" ")[0]+'</b>'+(c.offer?sxChip(c.offer.replace(/^\s*·\s*/,""),"warn"):"")+'</div><dl class="sx-kv"><dt>بوست اليوم</dt><dd><b>'+sxE(c.post_title)+'</b>'+(p?' '+sxSt(p.status):'')+'</dd>';
  if(p)h+='<dt>النشر</dt><dd>'+sxE(p.publish_time)+(p.tiktok_time?' · تيك توك '+sxE(p.tiktok_time):'')+'</dd>';
  h+='<dt>الستوري</dt><dd>'+st.length+'</dd><dt>المهام</dt><dd>'+sxWho().map(function(w){var a=tk.filter(function(t){return t.assignee===w});return sxE(w)+' '+a.filter(function(t){return t.status==="تم"}).length+'/'+a.length}).join(" · ")+'</dd></dl>';
  h+='<div class="sx-acts">'+(p?'<button type="button" class="sx-b y" data-sx="openpost" data-v="'+p.date+'">افتح البوست</button>':'')+'<button type="button" class="sx-b" data-sx="openst" data-v="'+c.date+'">الستوري</button></div></div>';
  return h}
function sxPosts(){var S=SX,h='';
  (S.posts||[]).forEach(function(p){var open=SXOPEN[p._r]!=null?SXOPEN[p._r]:p.date===(SXDAY||S.today);
    h+='<div class="sx-c'+(p.date===S.today?" hl":"")+'"><button type="button" data-sx="toggle" data-v="'+p._r+'" style="all:unset;cursor:pointer;display:block" aria-expanded="'+open+'"><div class="sx-row"><div><span class="sx-m">'+sxE(sxWdOf(p.date))+' '+sxD(p.date)+' · '+sxE(p.type)+(p.length?' · '+sxE(p.length):'')+'</span><div class="sx-t">'+sxE(p.title)+'</div></div>'+sxSt(p.status)+'</div></button>';
    if(open){
      if(SXED==="p"+p._r)h+=sxForm("post",p._r,[["title","العنوان",p.title],["cast","الممثلين",p.cast],["publish_time","ميعاد النشر",p.publish_time],["tiktok_time","ميعاد تيك توك",p.tiktok_time],["end_card","كارت النهاية",p.end_card,1],["caption","الكابشن",p.caption,1],["ad_use","للإعلانات",p.ad_use]]);
      else{
        h+='<dl class="sx-kv"><dt>النشر</dt><dd>'+sxE(p.publish_time)+(p.tiktok_time?' · تيك توك '+sxE(p.tiktok_time):'')+'</dd>'+(p.series?'<dt>السلسلة</dt><dd>'+sxE(p.series)+'</dd>':'')+(p.cast?'<dt>الممثلين</dt><dd>'+sxE(p.cast)+'</dd>':'')+(p.ad_use?'<dt>للإعلانات</dt><dd>'+sxE(p.ad_use)+'</dd>':'')+(p.link?'<dt>اللينك</dt><dd><a href="'+sxE(p.link)+'" target="_blank" rel="noopener">افتح البوست</a></dd>':'')+'</dl>';
        if(p.shots&&p.shots.length)h+='<div style="display:grid;gap:6px">'+p.shots.map(function(s){return '<div class="sx-shot"><b>'+sxE(s[0])+'</b><span>'+sxE(s[1])+'</span></div>'}).join("")+'</div>';
        if(p.end_card)h+='<div class="sx-pre">'+sxE(p.end_card)+'</div>';
        h+='<div class="sx-row"><b>الكابشن</b><div class="sx-acts">'+sxCopyB(p.caption)+(sxCan("edit")?'<button type="button" class="sx-b" data-sx="edit" data-v="p'+p._r+'">✏️ تعديل</button>':'')+'</div></div><div class="sx-pre">'+sxE(p.caption)+'</div>'}}
    h+='</div>'});
  return h||'<p class="sub">مفيش بوستات.</p>'}
function sxStories(){var S=SX,days=[];(S.stories||[]).forEach(function(s){if(days.indexOf(s.date)<0)days.push(s.date)});
  if(!days.length)return '<p class="sub">مفيش ستوري.</p>';
  if(!SXSD||days.indexOf(SXSD)<0)SXSD=days.indexOf(S.today)>=0?S.today:days[0];
  var i=days.indexOf(SXSD),h='<div class="sx-c"><div class="sx-row"><button type="button" class="sx-b" data-sx="sday" data-v="'+(days[i-1]||"")+'"'+(i>0?"":" disabled")+' aria-label="اليوم اللي قبله">→</button><b>ستوري '+sxE(sxWdOf(SXSD))+' '+sxD(SXSD)+'</b><button type="button" class="sx-b" data-sx="sday" data-v="'+(days[i+1]||"")+'"'+(i<days.length-1?"":" disabled")+' aria-label="اليوم اللي بعده">←</button></div>';
  S.stories.filter(function(s){return s.date===SXSD}).forEach(function(s){
    if(SXED==="s"+s._r){h+='<div class="sx-c">'+sxForm("story",s._r,[["time","الوقت",s.time],["title","العنوان",s.title],["content","المحتوى",s.content,1],["who","مين",s.who]])+'</div>';return}
    h+='<div class="sx-c'+(s.status==="تم"?" done":"")+'" style="background:var(--bg,#0b0b0b)"><div class="sx-row"><span class="sx-t">'+sxE(s.title)+'</span>'+sxChip(s.time,"")+'</div><div style="font-size:.86rem">'+sxE(s.content)+'</div><div class="sx-meta"><span>👤 '+sxE(s.who)+'</span>'+sxSt(s.status)+'</div>'+(sxCan("edit")?'<div class="sx-acts"><button type="button" class="sx-b'+(s.status==="تم"?"":" y")+'" data-sx="stdone" data-v="'+s._r+'" data-x="'+(s.status==="تم"?"لم يبدأ":"تم")+'">'+(s.status==="تم"?"رجّعها":"اتنشرت ✓")+'</button><button type="button" class="sx-b" data-sx="edit" data-v="s'+s._r+'">✏️ تعديل</button></div>':'')+'</div>'});
  return h+'</div>'}
function sxForm(kind,key,fields){return '<div class="sx-f" data-kind="'+kind+'" data-key="'+key+'">'+fields.map(function(f){return '<label>'+f[1]+(f[3]?'<textarea data-f="'+f[0]+'">'+sxE(f[2])+'</textarea>':'<input data-f="'+f[0]+'" value="'+sxE(f[2])+'">')+'</label>'}).join("")+'<div class="sx-acts"><button type="button" class="sx-b y" data-sx="save">احفظ</button><button type="button" class="sx-b" data-sx="cancel">إلغاء</button></div></div>'}
// عرض وتعديل أي جزء (الكتابة / الإعلانات) من غير JSON: كل نص أو رقم ليه خانة
function sxLeaf(v,path,ed){if(Array.isArray(v)){return v.map(function(x,i){return '<div style="display:grid;gap:4px;'+(typeof x==="object"&&x?"background:var(--bg,#0b0b0b);border-radius:10px;padding:8px":"")+'">'+sxLeaf(x,path.concat(i),ed)+'</div>'}).join("")}
  if(v&&typeof v==="object"){return Object.keys(v).map(function(k){var lb=SXLBL[k]||k,x=v[k];if(x&&typeof x==="object")return '<div style="display:grid;gap:6px"><b style="font-size:.86rem">'+sxE(lb)+'</b>'+sxLeaf(x,path.concat(k),ed)+'</div>';return sxLeaf(x,path.concat(k),ed,lb)}).join("")}
  var lb=arguments[3],ps=sxE(JSON.stringify(path)),num=typeof v==="number";
  if(ed)return '<label class="sx-m" style="display:grid;gap:3px">'+(lb?sxE(lb):"")+(String(v).length>60?'<textarea data-p="'+ps+'"'+(num?' data-num="1"':'')+'>'+sxE(v)+'</textarea>':'<input data-p="'+ps+'"'+(num?' data-num="1" type="number"':'')+' value="'+sxE(v)+'">')+'</label>';
  var t=num?sxN(v):String(v==null?"":v);return '<div class="sx-row" style="align-items:flex-start"><div style="font-size:.86rem;min-width:0;overflow-wrap:anywhere">'+(lb?'<span class="sx-m">'+sxE(lb)+': </span>':'')+sxE(t)+'</div>'+(!num&&t.length>20?sxCopyB(t):'')+'</div>'}
function sxBlock(key,title,canEd){var v=SX[key];if(v==null)return '<p class="sub">مفيش '+title+' في الخطة دي.</p>';
  var ed=SXED==="b"+key,h='';
  if(key==="ads"&&!canEd)h+='<div class="sx-lock">🔒 قراية بس. عبد السلام بس اللي بيعدّل الإعلانات.</div>';
  h+='<div class="sx-c"><div class="sx-row"><b>'+title+'</b>'+(canEd&&!ed?'<button type="button" class="sx-b" data-sx="edit" data-v="b'+key+'">✏️ تعديل</button>':'')+'</div>';
  h+=ed?'<div class="sx-f" data-kind="block" data-key="'+key+'">'+sxLeaf(v,[],true)+'<div class="sx-acts"><button type="button" class="sx-b y" data-sx="save">احفظ</button><button type="button" class="sx-b" data-sx="cancel">إلغاء</button></div></div>':sxLeaf(v,[],false);
  return h+'</div>'}
function sxOffers(){var S=SX,h='';
  if(S.offers){h+=sxBlock("offers","العروض",sxCan("edit"))}
  if(S.prices&&S.prices.length){var ed=SXED==="bprices";
    if(ed)h+=sxBlock("prices","الأسعار",true);
    else h+='<div class="sx-c"><div class="sx-row"><b>الأسعار</b>'+(sxCan("edit")?'<button type="button" class="sx-b" data-sx="edit" data-v="bprices">✏️ تعديل</button>':'')+'</div><div class="sx-tw"><table><thead><tr><th>المنتج</th><th>السعر</th><th>35%</th><th>2 و2</th><th>4 عليهم 6</th></tr></thead><tbody>'+S.prices.map(function(p){return '<tr><td>'+sxE(p.product)+'</td><td>'+sxN(p.price)+'</td><td><b>'+sxN(p.off35)+'</b></td><td>'+sxN(p.buy2get2)+'</td><td>'+sxN(p.buy4get6)+'</td></tr>'}).join("")+'</tbody></table></div><span class="sx-m">سعر القطعة بعد العرض، بالجنيه.</span></div>'}
  return h}

function sxStOf(t){return t.status||"لم يبدأ"}
function sxLate(t){return sxStOf(t)==="لم يبدأ"&&!SX.closed&&(t.date<SX.today||(t.date===SX.today&&t.time&&t.time<SX.now))}
function sxTasks(who){var S=SX,mine=(S.tasks||[]).filter(function(t){return t.assignee===who}),tab=SXTT[who]||"today";
  var day=S.closed?null:S.today,today=mine.filter(function(t){return t.date===day}),done=today.filter(function(t){return sxStOf(t)==="تم"}).length;
  var tom=day?new Date(new Date(day+"T12:00:00").getTime()+86400000).toISOString().slice(0,10):null;
  var h='<div class="sx-c"><div class="sx-row"><b>حاجات '+sxE(who)+'</b>'+(day?'<b>خلص '+done+' من '+today.length+' النهارده</b>':'')+'</div>'+(day&&today.length?'<div class="sx-bar"><i style="width:'+Math.round(done/today.length*100)+'%"></i></div>':'');
  if(sxCan("manage")&&!S.closed)h+='<div class="sx-acts"><button type="button" class="sx-b" data-sx="tnew" data-v="'+sxE(who)+'">+ مهمة جديدة لـ'+sxE(who)+'</button></div>';
  if(SXED==="tnew:"+who)h+=sxTaskForm(null,who);
  h+='</div>';
  if(S.target&&sxNorm(who)!==sxNorm(S.owner)){var tg=S.target,p=tg.target?Math.min(100,Math.round(tg.sales/tg.target*100)):0;
    h+='<div class="sx-c hl"><div class="sx-row"><b>تارجت '+sxE(who)+' · '+mlabel(S.month).split(" ")[0]+'</b>'+sxChip(p+"%","ok")+'</div><div class="sx-row"><b style="font-size:1.25rem">'+sxN(tg.sales)+' ج</b><span class="sx-m">من '+sxN(tg.target)+' ج · باقي '+sxN(Math.max(0,tg.target-tg.sales))+'</span></div><div class="sx-bar"><i style="width:'+p+'%"></i></div><span class="sx-m">من شيت التارجت، وبيتحدث لوحده من اليومية.</span></div>'}
  mine.filter(function(t){return t.review_status==="محتاج تعديل"}).forEach(function(t){h+=sxTask(t,who,"ret")});
  var late=mine.filter(function(t){return day&&t.date<day&&sxLate(t)});
  if(late.length)h+='<b style="color:#FFB35C">متأخر ('+late.length+')</b>'+late.map(function(t){return sxTask(t,who,"late")}).join("");
  var tb=day?[["today","النهارده"],["tom","بكرة"],["week","الأسبوع"],["all","الشهر كله"]]:[["all","الشهر كله"]];if(!day)tab="all";
  h+='<div class="sx-tabs sub" role="group" aria-label="الوقت">'+tb.map(function(x){return '<button type="button" data-sx="tt" data-w="'+sxE(who)+'" data-v="'+x[0]+'" aria-pressed="'+(tab===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>';
  var wk=day?new Date(new Date(day+"T12:00:00").getTime()+6*86400000).toISOString().slice(0,10):"";
  var list=tab==="today"?today:tab==="tom"?mine.filter(function(t){return t.date===tom}):tab==="week"?mine.filter(function(t){return t.date>day&&t.date<=wk}):mine;
  var last="",n=0;list.forEach(function(t){if(t.review_status==="محتاج تعديل"&&tab!=="all")return;if((tab==="week"||tab==="all")&&t.date!==last){last=t.date;h+='<small class="sub">'+sxE(t.day||sxWdOf(t.date))+' '+sxD(t.date)+'</small>'}n++;h+=sxTask(t,who,sxLate(t)?"late":"")});
  if(!n)h+='<p class="sub">مفيش مهام هنا.</p>';
  return h}
function sxTask(t,who,kind){var S=SX,s=sxStOf(t);
  if(SXED==="t"+t.id)return '<div class="sx-c">'+sxTaskForm(t,who)+'</div>';
  var h='<div class="sx-c '+(kind||"")+(s==="تم"&&kind!=="ret"?" done":"")+'"><div class="sx-row"><span class="sx-t">'+sxE(t.task)+'</span>'+sxChip(t.time||"طول اليوم","")+'</div>';
  if(t.details)h+='<div class="sx-m">'+sxE(t.details)+'</div>';
  h+='<div class="sx-meta"><span>'+sxE(t.category)+'</span>'+(t.date!==S.today?'<span>· '+sxD(t.date)+'</span>':'')+sxSt(s)+(s==="تم"&&t.done_at?'<span>· '+sxE(String(t.done_at).slice(5))+'</span>':'')+(t.link?'<a href="'+sxE(t.link)+'" target="_blank" rel="noopener" class="chip ok">اللينك</a>':'');
  if(t.needs_review==="آه"&&s==="تم")h+=sxChip(t.review_status||"مستني مراجعة",t.review_status==="اتوافق"?"ok":t.review_status==="محتاج تعديل"?"bad":"warn");
  h+='</div>';
  if(kind==="ret")h+='<div style="font-size:.86rem"><b style="color:#FF8A80">رجعت من '+sxE(S.owner)+':</b> '+sxE(t.review_note)+'</div>';
  if(kind==="late")h+='<div class="sx-m" style="color:#FFB35C">متأخرة'+(t.date<S.today?' من '+sxD(t.date):' عن ميعادها')+'</div>';
  var me=sxMine(t)&&S.role!=="مشرف"&&!S.closed,a='';
  if(me&&s!=="تم"){if(t.category==="نشر"&&S.role==="سوشيال")a+='<input type="url" id="sxl_'+t.id+'" placeholder="حط لينك البوست بعد النشر" aria-label="لينك البوست">';
    a+='<div class="sx-acts"><button type="button" class="sx-b y" data-sx="done" data-v="'+t.id+'">تم ✓</button>'+(s!=="اتأجل"?'<button type="button" class="sx-b" data-sx="later" data-v="'+t.id+'">اتأجل</button>':'<button type="button" class="sx-b" data-sx="undo" data-v="'+t.id+'">رجّعها</button>')+'</div>'}
  else if(me&&kind==="ret")a+='<div class="sx-acts"><button type="button" class="sx-b y" data-sx="resend" data-v="'+t.id+'">عدّلته، ابعته تاني للمراجعة</button></div>';
  else if(me&&s==="تم"&&t.review_status!=="اتوافق")a+='<div class="sx-acts"><button type="button" class="sx-b" data-sx="undo" data-v="'+t.id+'">رجّعها (اتداست غلط)</button></div>';
  if(sxCan("review")&&!sxMine(t)&&t.needs_review==="آه"&&s==="تم"&&t.review_status==="مستني مراجعة"){
    if(SXRET===t.id)a+='<label class="sx-m" style="display:grid;gap:4px">الملاحظة (لازم تتكتب)<textarea id="sxr_'+t.id+'" style="min-height:60px"></textarea></label><div class="sx-acts"><button type="button" class="sx-b red" data-sx="retok" data-v="'+t.id+'">رجّعه بالملاحظة</button><button type="button" class="sx-b" data-sx="cancel">إلغاء</button></div>';
    else a+='<div class="sx-acts"><button type="button" class="sx-b y" data-sx="ok" data-v="'+t.id+'">موافق ✓</button><button type="button" class="sx-b red" data-sx="ret" data-v="'+t.id+'">رجّعه بملاحظة</button></div>'}
  if(sxCan("manage")&&!S.closed)a+='<div class="sx-acts"><button type="button" class="sx-b" data-sx="tedit" data-v="'+t.id+'">✏️ تعديل المهمة</button></div>';
  return h+a+'</div>'}
function sxTaskForm(t,who){t=t||{};var d=t.date||(SX.closed?SX.month+"-01":SX.today);
  return '<div class="sx-f" data-kind="task" data-key="'+(t.id||"")+'"><label>لمين<input data-f="assignee" value="'+sxE(t.assignee||who)+'"></label><label>اليوم<input type="date" data-f="date" value="'+d+'" min="'+SX.month+'-01" max="'+SX.month+'-31"></label><label>الوقت (فاضي = طول اليوم)<input type="time" data-f="time" value="'+sxE(t.time||"")+'"></label><label>النوع<input data-f="category" value="'+sxE(t.category||"")+'" placeholder="نشر، ستوري، تصوير..."></label><label>المهمة<input data-f="task" value="'+sxE(t.task||"")+'"></label><label>التفاصيل<textarea data-f="details" style="min-height:60px">'+sxE(t.details||"")+'</textarea></label><label>محتاجة مراجعة؟<select data-f="needs_review"><option'+(t.needs_review==="آه"?"":" selected")+'>لا</option><option'+(t.needs_review==="آه"?" selected":"")+'>آه</option></select></label><div class="sx-acts"><button type="button" class="sx-b y" data-sx="save">احفظ</button><button type="button" class="sx-b" data-sx="cancel">إلغاء</button></div></div>'}

function sxArch(){var S=SX,A=S.arch||{},ed=sxCan("manage"),op=!S.closed,h='';
  h+='<div class="sx-c"><div class="sx-row"><b>'+mlabel(S.month)+'</b>'+sxChip(S.closed?"اتقفل":"شغال لحد آخر الشهر",S.closed?"":"warn")+'</div>'+(S.closed?'':'<span class="sx-m">أول الشهر الجاي بيتقفل لوحده ويفضل هنا، ومفيش حاجة بتتمسح.</span>');
  Object.keys(S.sum||{}).forEach(function(w){var x=S.sum[w];h+='<b style="font-size:.88rem">'+sxE(w)+'</b><div class="sx-stat"><div><b>'+x.on+'</b><small>في ميعادها</small></div><div><b>'+x.late+'</b><small>اتأخرت</small></div><div><b>'+x.post+'</b><small>اتأجلت</small></div></div>'});
  h+='</div>';
  var pub=(S.posts||[]).filter(function(p){return p.status==="تم"||p.link||p.date<S.today});
  var res=function(p){try{return JSON.parse(A["res:"+p.date]||"{}")}catch(e){return {}}};
  var rk=pub.map(function(p){return {p:p,r:res(p)}}).filter(function(x){return Number(x.r.views)>0}).sort(function(a,b){return b.r.views-a.r.views});
  h+='<div class="sx-c"><b>البوستات اللي اتنشرت</b><div class="sx-tw"><table><thead><tr><th>اليوم</th><th>البوست</th><th>المشاهدات</th><th>قلبوا بدري %</th></tr></thead><tbody>'+pub.map(function(p){var r=res(p),dis=ed&&op?"":" disabled";return '<tr><td>'+sxD(p.date)+'</td><td>'+(p.link?'<a href="'+sxE(p.link)+'" target="_blank" rel="noopener">'+sxE(p.title)+'</a>':sxE(p.title))+'</td><td><input type="number" min="0" data-ar="res:'+p.date+'" data-k="views" value="'+sxE(r.views||"")+'" aria-label="مشاهدات '+sxE(p.title)+'" style="min-width:80px"'+dis+'></td><td><input type="number" min="0" max="100" data-ar="res:'+p.date+'" data-k="early" value="'+sxE(r.early||"")+'" aria-label="نسبة اللي قلبوا بدري" style="min-width:60px"'+dis+'></td></tr>'}).join("")+'</tbody></table></div>';
  if(rk.length>=2)h+='<div class="sx-m"><b style="color:var(--ink)">أحسن 3:</b> '+rk.slice(0,3).map(function(x){return sxE(x.p.title)+' ('+sxN(x.r.views)+')'}).join("، ")+'</div><div class="sx-m"><b style="color:var(--ink)">أضعف 3:</b> '+rk.slice(-3).reverse().map(function(x){return sxE(x.p.title)+' ('+sxN(x.r.views)+')'}).join("، ")+'</div>';
  else h+='<span class="sx-m">أحسن 3 وأضعف 3 بيظهروا لما المشاهدات تتكتب.</span>';
  h+='</div>';
  if(S.ads&&S.ads.weekly){h+='<div class="sx-c"><b>نتايج الإعلانات</b><div class="sx-tw"><table><thead><tr><th>الأسبوع</th><th>الصرف</th><th>الرسايل</th><th>تكلفة الرسالة</th></tr></thead><tbody>'+S.ads.weekly.map(function(w,i){var v={};try{v=JSON.parse(A["ads:"+i]||"{}")}catch(e){}var dis=ed&&op?"":" disabled";return '<tr><td>'+sxE(w.week)+'</td><td><input type="number" min="0" data-ar="ads:'+i+'" data-k="spend" value="'+sxE(v.spend||"")+'" aria-label="صرف '+sxE(w.week)+'" style="min-width:80px"'+dis+'></td><td><input type="number" min="0" data-ar="ads:'+i+'" data-k="msgs" value="'+sxE(v.msgs||"")+'" aria-label="رسايل '+sxE(w.week)+'" style="min-width:70px"'+dis+'></td><td>'+(v.spend&&v.msgs?(v.spend/v.msgs).toFixed(1)+' ج':'—')+'</td></tr>'}).join("")+'</tbody></table></div></div>'}
  if(sxCan("money"))h+='<div class="sx-c"><label class="sx-m" style="display:grid;gap:4px"><b style="color:var(--ink)">مبيعات الشهر</b><input type="number" min="0" data-ar="sales" value="'+sxE(A.sales||"")+'" placeholder="'+(ed?"رقم مبيعات الشهر بالجنيه":"لسه ماتكتبش")+'"'+(ed&&op?"":" disabled")+'></label></div>';
  h+='<div class="sx-c"><b>الدروس</b>'+(ed?'<textarea id="sxLes" placeholder="مثلاً: الكوميدي جاب 6 أضعاف المنتج">'+sxE(A.lessons||"")+'</textarea><div class="sx-acts"><button type="button" class="sx-b y" data-sx="les">احفظ الدروس</button></div>':'<div class="sx-pre">'+(A.lessons?sxE(A.lessons):'<span class="sx-m">لسه ماتكتبش.</span>')+'</div>')+'</div>';
  if(S.role!=="سوشيال"){h+='<div class="sx-c"><b>قارن شهرين</b>';var others=S.months.filter(function(k){return k!==S.month});
    if(!others.length)h+='<span class="sx-m">المقارنة بتشتغل لما يبقى فيه شهرين في الأرشيف.</span>';
    else{h+='<div class="sx-acts"><select id="sxCmpM" aria-label="الشهر التاني">'+others.map(function(k){return '<option value="'+k+'">'+mlabel(k)+'</option>'}).join("")+'</select><button type="button" class="sx-b" data-sx="cmp">قارن</button></div>';if(SXCMP&&SXCMP.a===S.month)h+=sxCmpView()}
    h+='</div>'}
  if(ed)h+='<div class="sx-c"><b>انسخ كقالب للشهر الجديد</b><span class="sx-m">بيعمل خطة شهر جديد من الشهر ده: نفس البوستات والستوري والمهام على نفس أيام الشهر، والحالات فاضية.</span><div class="sx-acts"><input type="month" id="sxTpl" aria-label="الشهر الجديد" style="width:auto"><button type="button" class="sx-b y" data-sx="tpl">انسخ</button></div></div>';
  return h}
function sxSum(D){var o={on:0,late:0,post:0};Object.keys(D.sum||{}).forEach(function(w){o.on+=D.sum[w].on;o.late+=D.sum[w].late;o.post+=D.sum[w].post});var sp=0,ms=0;(D.ads&&D.ads.weekly||[]).forEach(function(w,i){var v={};try{v=JSON.parse((D.arch||{})["ads:"+i]||"{}")}catch(e){}sp+=Number(v.spend)||0;ms+=Number(v.msgs)||0});o.cpm=ms?(sp/ms).toFixed(1)+" ج":"—";o.sales=(D.arch||{}).sales?sxN(D.arch.sales)+" ج":"—";return o}
function sxCmpView(){var a=sxSum(SX),b=sxSum(SXCMP.d),r=function(l,x,y){return '<tr><td>'+l+'</td><td>'+x+'</td><td>'+y+'</td></tr>'};
  return '<div class="sx-tw"><table><thead><tr><th></th><th>'+mlabel(SX.month)+'</th><th>'+mlabel(SXCMP.d.month)+'</th></tr></thead><tbody>'+r("مهام في ميعادها",a.on,b.on)+r("اتأخرت",a.late,b.late)+r("اتأجلت",a.post,b.post)+r("تكلفة الرسالة",a.cpm,b.cpm)+r("المبيعات",a.sales,b.sales)+'</tbody></table></div>'}
function sxImportBox(){return '<details class="sx-c"><summary style="cursor:pointer;font-weight:600">استيراد خطة شهر جديد</summary><div class="sx-f"><span class="sx-m">ملف الخطة (JSON) وملف المهام (CSV) لنفس الشهر. الشهور القديمة مش بتتمسح. أي «محمد» في الملفات بيتكتب «مجاهد».</span><label>ملف الخطة (JSON)<input type="file" id="sxJ" accept=".json,application/json"></label><label>ملف المهام (CSV)<input type="file" id="sxC" accept=".csv,text/csv"></label><div class="sx-acts"><button type="button" class="sx-b y" data-sx="imp">استورد</button></div></div></details>'}
function sxRead(f){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(String(r.result))};r.onerror=no;r.readAsText(f,"utf-8")})}

$("sxBox").addEventListener("click",function(e){var b=e.target.closest("[data-sx]");if(!b||b.tagName==="SELECT")return;var a=b.getAttribute("data-sx"),v=b.getAttribute("data-v"),M=SX&&SX.month;
  if(a==="tab"){SXT=v;SXED=null;SXRET=null;sxRender();return}
  if(a==="sub"){SXS=v;SXED=null;sxRender();return}
  if(a==="day"){SXDAY=v;sxRender();return}
  if(a==="openpost"){SXS="posts";SXDAY=v;SXOPEN={};sxRender();return}
  if(a==="openst"){SXS="st";SXSD=v;sxRender();return}
  if(a==="sday"){if(v){SXSD=v;sxRender()}return}
  if(a==="toggle"){var p=(SX.posts||[]).filter(function(x){return String(x._r)===v})[0];var cur=SXOPEN[v]!=null?SXOPEN[v]:(p&&p.date===(SXDAY||SX.today));SXOPEN[v]=!cur;sxRender();return}
  if(a==="tt"){SXTT[b.getAttribute("data-w")]=v;sxRender();return}
  if(a==="copy"){var t=v,ok=function(){show("اتنسخ ✓",true)},fb=function(){var x=document.createElement("textarea");x.value=t;document.body.appendChild(x);x.select();try{document.execCommand("copy")}catch(er){}x.remove();ok()};try{navigator.clipboard.writeText(t).then(ok,fb)}catch(er){fb()}return}
  if(a==="edit"){SXED=v;if(v.charAt(0)==="p")SXOPEN[v.slice(1)]=true;sxRender();return}
  if(a==="tedit"){SXED="t"+v;sxRender();return}
  if(a==="tnew"){SXED="tnew:"+v;sxRender();return}
  if(a==="cancel"){SXED=null;SXRET=null;sxRender();return}
  if(a==="out"){$("logout").onclick();return}
  if(a==="save"){var F=b.closest(".sx-f"),kind=F.getAttribute("data-kind"),key=F.getAttribute("data-key"),o={};
    if(kind==="block"){var val=JSON.parse(JSON.stringify(SX[key]));Array.prototype.forEach.call(F.querySelectorAll("[data-p]"),function(i){var p=JSON.parse(i.getAttribute("data-p")),x=val;for(var k=0;k<p.length-1;k++)x=x[p[k]];x[p[p.length-1]]=i.getAttribute("data-num")?(Number(i.value)||0):i.value});
      sxCall("socEdit",[M,"block",key,{value:val}],"اتحفظ ✓",function(){SXED=null});return}
    Array.prototype.forEach.call(F.querySelectorAll("[data-f]"),function(i){o[i.getAttribute("data-f")]=i.value});
    if(kind==="task"){sxCall("socTaskSave",[M,key||"",o],"اتحفظت المهمة ✓",function(){SXED=null});return}
    sxCall("socEdit",[M,kind,key,o],"اتحفظ ✓",function(){SXED=null});return}
  if(a==="stdone"){sxCall("socEdit",[M,"story",v,{status:b.getAttribute("data-x")}],b.getAttribute("data-x")==="تم"?"الستوري اتعلّمت ✓":"رجعت");return}
  if(a==="done"){var li=$("sxl_"+v);if(li&&!/^https?:\/\//i.test(li.value.trim())){li.focus();show("حط لينك البوست الأول",false);return}var t2=(SX.tasks||[]).filter(function(x){return x.id===v})[0];
    sxCall("socTask",[M,v,"done",li?li.value.trim():""],t2&&t2.needs_review==="آه"?"اتبعت لـ"+SX.owner+" يراجعه ✓":"تم ✓");return}
  if(a==="later"){sxCall("socTask",[M,v,"later",""],"اتأجلت");return}
  if(a==="undo"){sxCall("socTask",[M,v,"undo",""],"رجعت");return}
  if(a==="resend"){sxCall("socTask",[M,v,"resend",""],"اتبعتت تاني للمراجعة ✓");return}
  if(a==="ok"){sxCall("socTask",[M,v,"approve",""],"اتوافق ✓");return}
  if(a==="ret"){SXRET=v;sxRender();var r=$("sxr_"+v);if(r)r.focus();return}
  if(a==="retok"){var n=$("sxr_"+v).value.trim();if(!n){$("sxr_"+v).focus();show("اكتب الملاحظة الأول",false);return}sxCall("socTask",[M,v,"return",n],"رجعت بالملاحظة",function(){SXRET=null});return}
  if(a==="les"){sxCall("socArch",[M,"lessons",$("sxLes").value],"الدروس اتحفظت ✓");return}
  if(a==="cmp"){var m2=$("sxCmpM").value;google.script.run.withSuccessHandler(function(d){SXCMP={a:SX.month,d:d};sxRender()}).withFailureHandler(function(er){show((er&&er.message)||"حصلت مشكلة",false)}).socGet(ME.name,ME.pin,m2);return}
  if(a==="tpl"){var to=$("sxTpl").value;if(!/^\d{4}-\d{2}$/.test(to)){show("اختار الشهر الجديد",false);return}sxCall("socCopyTemplate",[M,to],"اتعملت خطة "+mlabel(to)+" ✓");return}
  if(a==="imp"){var fj=$("sxJ").files[0],fc=$("sxC").files[0];if(!fj||!fc){show("اختار الملفين الأول",false);return}
    Promise.all([sxRead(fj),sxRead(fc)]).then(function(x){sxCall("socImport",[x[0],x[1]],"الخطة اتستوردت ✓")},function(){show("مش قادر أقرا الملفات",false)});return}
});
$("sxBox").addEventListener("change",function(e){var t=e.target;
  if(t.id==="sxMon"){SXED=null;SXCMP=null;SX.month=t.value;sxLoad(t.value);return}
  var k=t.getAttribute("data-ar");if(!k||!SX)return;
  if(k==="sales"){sxCall("socArch",[SX.month,"sales",t.value],"اتحفظ ✓");return}
  var cur={};try{cur=JSON.parse((SX.arch||{})[k]||"{}")}catch(er){}cur[t.getAttribute("data-k")]=t.value;sxCall("socArch",[SX.month,k,JSON.stringify(cur)],"اتحفظ ✓")});
var _r5=render;render=function(){if(ST&&ST.soc){$("login").hidden=true;$("goBtn").disabled=BUSY;navUpd();sxAfter();return}_r5();sxAfter()};
// شيفتاتي + طلب تغيير شيفت (الموظف)، وتوزيع الشيفتات + طلبات التغيير + موافقة الأوفر تايم (صاحب المحل)
var PLALL=false,RTDAY=null,RTED={},RTSIG=null;
function hm12(m){if(m==null)return"";m=m%1440;var h=Math.floor(m/60),x=m%60;return (h%12||12)+(x?":"+pad(x):"")+" "+(h<12?"ص":"م")}
function wdS(w){return {"السبت":"السبت","الأحد":"الحد","الاثنين":"الاتنين","الثلاثاء":"التلات","الأربعاء":"الأربع","الخميس":"الخميس","الجمعة":"الجمعة"}[w]||w}
function plDesc(d){if(d.off)return "إجازة";if(d.codes&&d.codes.length>1)return "لسه متحددش";return d.name}
function plRender(){var B=$("plBox");if(!ST||ST.sup||ST.soc||!ST.plan){B.hidden=true;return}B.hidden=false;
  var P=ST.plan,L=$("plList");L.innerHTML="";
  (PLALL?P:P.slice(0,7)).forEach(function(d,i){var r=mk("div","mrow"),a=mk("span","",(d.date===ST.date?"النهارده":wdS(d.wd)));a.appendChild(mk("small",""," "+dm(d.date)));
    var tt=d.date===ST.date&&ST.today&&ST.today.in&&ST.today.shiftName;
    var b=mk("b","",d.leave?"إجازة ("+d.leave+")":tt?ST.today.shiftName:plDesc(d));if(d.off||d.leave)b.style.opacity=".7";if(d.date===ST.date)a.style.fontWeight="700";
    r.appendChild(a);r.appendChild(b);L.appendChild(r)});
  $("plMore").textContent=PLALL?"الأسبوع ده بس":"الأسبوع الجاي كمان";
  var F=$("srForm");$("srOpen").textContent=F.hidden?"اطلب تغيير شيفت":"إلغاء";$("srSend").disabled=BUSY;$("srOpen").disabled=BUSY;
  var sd=$("srDate"),sig=P.map(function(d){return d.date+plDesc(d)}).join("|");
  if(sd.getAttribute("data-sig")!==sig){var cur=sd.value;sd.innerHTML="";P.forEach(function(d){var o=mk("option","",wdS(d.wd)+" "+dm(d.date)+" — دلوقتي: "+plDesc(d));o.value=d.date;sd.appendChild(o)});if(cur)sd.value=cur;sd.setAttribute("data-sig",sig)}
  var sc=$("srCode");if(sc.options.length!==(ST.shiftAll||[]).length){sc.innerHTML="";(ST.shiftAll||[]).forEach(function(s){var o=mk("option","",s.name);o.value=s.code;sc.appendChild(o)})}
  var SL=$("srList");SL.innerHTML="";(ST.shReqs||[]).forEach(function(x){var r=mk("div","mrow"),a=mk("span","",wdS(x.wd)+" "+dm(x.date));a.appendChild(mk("small",""," · "+x.from+" ← "+x.to));r.appendChild(a);
    r.appendChild(chip(x.status==="مستني"?"مستني الموافقة":x.status+(x.by?" ("+x.by+")":""),x.status==="موافق"?"ok":x.status==="مرفوض"?"bad":"warn"));SL.appendChild(r)})}
$("plMore").onclick=function(){PLALL=!PLALL;render()};
$("srOpen").onclick=function(){$("srForm").hidden=!$("srForm").hidden;render()};
$("srSend").onclick=function(){var dt=$("srDate").value,c=$("srCode").value,w=$("srWhy").value.trim();if(!dt||!c){show("اختار اليوم والشيفت",false);return}if(!w){show("اكتب السبب",false);return}
  call("requestShift",[ME.name,ME.pin,dt,c,w],function(st){setST(st);$("srWhy").value="";$("srForm").hidden=true;show("اتبعت طلب تغيير الشيفت ✓ الرد هيظهرلك هنا",true)})};
function acts(D,list){var ac=mk("div","acts");list.forEach(function(o){var b=mk("button",o[1],o[0]);b.type="button";b.disabled=BUSY;b.onclick=o[2];ac.appendChild(b)});D.appendChild(ac)}
function ownRender(){var A=ST&&!ST.sup&&!ST.soc&&ST.admin;$("accRota").hidden=!(A&&A.isOwner&&A.rota);
  var S=$("adSr"),O=$("adOt");S.innerHTML="";O.innerHTML="";if(!A||!A.isOwner)return;
  (A.shReqs||[]).forEach(function(x){var d=mk("div","req"),t=mk("div");t.appendChild(mk("b","",x.name));t.appendChild(mk("small","sub"," · "+wdS(x.wd)+" "+dm(x.date)));d.appendChild(t);
    d.appendChild(mk("div","","عاوز «"+x.to+"» بدل «"+x.from+"»"));if(x.reason)d.appendChild(mk("small","sub","«"+x.reason+"»"));
    acts(d,[["موافق","btn",function(){call("adminShiftReq",[ME.name,ME.pin,x.row,true],function(st){setST(st);show(x.name+": اتغير شيفته يوم "+dm(x.date)+" ✓",true)})}],["مرفوض","btn ghost",function(){call("adminShiftReq",[ME.name,ME.pin,x.row,false],function(st){setST(st);show("اترفض طلب "+x.name,true)})}]]);S.appendChild(d)});
  var T=A.shiftTimes||{};
  (A.ot||[]).forEach(function(x){var d=mk("div","req"),t=mk("div"),s=T[x.shift];t.appendChild(mk("b","",x.name));t.appendChild(mk("small","sub"," · "+dm(x.date)));d.appendChild(t);
    d.appendChild(mk("div","","أوفر "+hrs(x.hrs)+" ساعة (بتتحسب × 2)"));
    d.appendChild(mk("small","sub","حضر "+clock12(x.in)+" ومشي "+clock12(x.out)+(s?" · شيفته "+s.name:"")));
    acts(d,[["وافق على الأوفر","btn",function(){call("adminDecide",[ME.name,ME.pin,x.row,x.date,x.name,"ot",true],function(st){setST(st);show("اتحسب أوفر "+x.name+" ✓",true)})}],["مايتحسبش","btn ghost",function(){call("adminDecide",[ME.name,ME.pin,x.row,x.date,x.name,"ot",false],function(st){setST(st);show("أوفر "+x.name+" مش هيتحسب",true)})}]]);O.appendChild(d)});
  rtRender(A.rota)}
// توزيع الشيفتات بالأسبوع (السبت للجمعة): شيفت واحد للأسبوع كله لكل موظف، ويتغير يوم لوحده من «الأيام»
var RTW=0,RTOPEN={};
function rtCur(d){return d.set?(d.off?"إجازة":d.code):""}
function rtNorm(d){return !d.fri&&!d.usualOff}
function rtOpt(s,d){var o0=mk("option","",d.set?"رجّعه للعادي":d.off?"العادي: إجازة":d.codes&&d.codes.length>1?"مش متحدد":"العادي: "+d.name);o0.value="";s.appendChild(o0);
  (ST.admin.shiftOpts||[]).forEach(function(x){var o=mk("option","",x.name);o.value=x.code;s.appendChild(o)});var oo=mk("option","","إجازة");oo.value="إجازة";s.appendChild(oo)}
function rtRender(R){if(!R)return;
  var sig=JSON.stringify(R);if(sig!==RTSIG){RTSIG=sig;RTED={}}
  var W=$("rtWk");W.innerHTML="";[0,1].forEach(function(w){var ds=R.days.slice(w*7,w*7+7),b=mk("button","",(w?"الأسبوع الجاي":"الأسبوع ده")+" "+dm(ds[0].date)+"–"+dm(ds[6].date));b.type="button";b.disabled=BUSY;b.setAttribute("aria-pressed",String(w===RTW));b.onclick=function(){RTW=w;rtRender(R)};W.appendChild(b)});
  var days=R.days.slice(RTW*7,RTW*7+7),L=$("rtList");L.innerHTML="";var ch=0;
  var ed=function(d){return d.date>=ST.date},key=function(e,d){return e.name+"|"+d.date},val=function(e,d){var k=key(e,d);return RTED.hasOwnProperty(k)?RTED[k]:rtCur(d)};
  R.emps.forEach(function(e){var ws=e.days.filter(function(d){return days.some(function(x){return x.date===d.date})});
    ws.forEach(function(d){if(val(e,d)!==rtCur(d))ch++});
    var box=mk("div");box.style.cssText="padding:10px 0;border-bottom:1px solid var(--line);display:grid;gap:8px";
    var r=mk("div");r.style.cssText="display:flex;justify-content:space-between;align-items:center;gap:8px";var a=mk("b","",e.name);
    var nd=ws.filter(function(d){return ed(d)&&rtNorm(d)}),vs=nd.map(function(d){return val(e,d)}),same=vs.length&&vs.every(function(v){return v===vs[0]});
    var s=mk("select");s.style.cssText="width:auto;max-width:62%;min-height:38px;padding:6px 10px";s.disabled=BUSY||!nd.length;s.setAttribute("aria-label","شيفت "+e.name+" الأسبوع كله");
    var om=mk("option","","مختلف كل يوم");om.value="__m";om.disabled=true;s.appendChild(om);
    var o0=mk("option","","مش متحدد (يختار وهو بيمضي)");o0.value="";s.appendChild(o0);
    (ST.admin.shiftOpts||[]).forEach(function(x){if(x.code===(ST.admin.friShift||"FRI"))return;var o=mk("option","",x.name);o.value=x.code;s.appendChild(o)});
    s.value=same?vs[0]:"__m";if(s.value===""&&same&&vs[0]!=="")s.value="__m";
    s.onchange=function(){var v=s.value;nd.forEach(function(d){RTED[key(e,d)]=v});rtRender(R)};
    r.appendChild(a);r.appendChild(s);box.appendChild(r);
    var lk=mk("button","link",(RTOPEN[e.name]?"اقفل الأيام":"الأيام")+" · "+ws.map(function(d){var v=val(e,d);return ({"السبت":"سبت","الأحد":"حد","الاثنين":"اتنين","الثلاثاء":"تلات","الأربعاء":"أربع","الخميس":"خميس","الجمعة":"جمعة"}[d.wd]||d.wd)+": "+(v==="إجازة"||(!v&&d.off)?"إجازة":v?((ST.admin.shiftOpts||[]).filter(function(x){return x.code===v})[0]||{name:v}).name.split(" ")[0]:d.fri?"جمعة":"—")}).join("، "));
    lk.type="button";lk.style.cssText="justify-self:start;font-size:.78rem;text-align:start";lk.onclick=function(){RTOPEN[e.name]=!RTOPEN[e.name];rtRender(R)};box.appendChild(lk);
    if(RTOPEN[e.name])ws.forEach(function(d){var dr=mk("div","mrow"),dl=mk("span","",wdS(d.wd));dl.appendChild(mk("small",""," "+dm(d.date)+(d.leave?" · عنده إجازة":"")));
      var ds=mk("select");ds.style.cssText="width:auto;max-width:62%;min-height:34px;padding:4px 8px";ds.disabled=BUSY||!ed(d);rtOpt(ds,d);var v=val(e,d);ds.value=v;if(ds.value!==v)ds.value="";
      if(v!==rtCur(d))ds.style.outline="2px solid var(--y)";ds.onchange=function(){RTED[key(e,d)]=ds.value;rtRender(R)};dr.appendChild(dl);dr.appendChild(ds);box.appendChild(dr)});
    L.appendChild(box)});
  $("rtNote").textContent="اختار لكل موظف شيفته للأسبوع كله، ولو يوم مختلف دوس «الأيام» تحت اسمه. الجمعة بتفضل على شيفت الجمعة ويوم إجازته الثابت إجازة إلا لو غيّرتهم من «الأيام». الأيام اللي فاتت مابتتغيرش.";
  $("rtSave").disabled=BUSY||!ch;$("rtSave").textContent=ch?"احفظ ("+ch+" تغيير)":"احفظ الأسبوع";$("rtCopy").disabled=BUSY}
$("rtSave").onclick=function(){var A=ST&&ST.admin;if(!A||!A.rota)return;var list=[];
  A.rota.emps.forEach(function(e){e.days.forEach(function(d){var k=e.name+"|"+d.date;if(RTED.hasOwnProperty(k)&&RTED[k]!==rtCur(d)&&d.date>=ST.date)list.push({date:d.date,name:e.name,code:RTED[k]})})});
  if(!list.length)return;call("adminSetRotaMany",[ME.name,ME.pin,list],function(st){RTED={};setST(st);show("اتحفظت الشيفتات ✓ ("+list.length+" يوم)",true)})};
$("rtCopy").onclick=function(){var A=ST&&ST.admin;if(!A||!A.rota)return;var st0=A.rota.days[RTW*7].date;
  if(!confirm("هنسخ شيفتات الأسبوع اللي قبله على الأسبوع ده (من "+dm(st0)+")، والأيام اللي لسه مجاتش بس. اللي متحطوط في الأسبوع ده هيتغير. أكمل؟"))return;
  call("adminCopyRota",[ME.name,ME.pin,st0],function(st){RTED={};setST(st);show("اتنسخ الأسبوع ✓",true)})};
var _r6=render;render=function(){_r6();plRender();ownRender()};

