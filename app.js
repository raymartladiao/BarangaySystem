var PORTAL=window.PORTAL==="admin"?"admin":"resident";
window.addEventListener("error",function(e){var d=document.createElement("div");d.className="toast";d.textContent="Error: "+e.message;document.body.appendChild(d)});
(function(){
if(typeof supabase==="undefined"){document.getElementById("view").innerHTML='<div class="panel authbox"><h1>Cannot connect</h1><p class="sub">The online service did not load. Check your internet connection and refresh the page.</p></div>';return}
var KEY="brgy-v1";
var S={settings:{name:"Barangay System",place:"Iloilo City",captain:"Hon. Juan Dela Cruz"},residents:[],blotters:[],issued:0,users:[]};
try{var raw=localStorage.getItem(KEY);if(0){}}catch(e){}
if(S.settings&&S.settings.name==="Barangay San Isidro")S.settings.name="Barangay System";
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
var tabs=[["dash","Dashboard"],["res","Residents"],["cert","Certificates"],["blot","Blotter"],["me","Account"]];var ic={dash:"🏠",res:"👥",cert:"📄",blot:"📋"};
var cur="dash",q="",certQ="",editId="",certId="",certType="Barangay Clearance",purpose="",issuedAt=null;
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function uid(){return crypto.randomUUID?crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,function(c){var r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)})}
function age(b){if(!b)return"";var d=new Date(b),n=new Date(),a=n.getFullYear()-d.getFullYear();if(n<new Date(n.getFullYear(),d.getMonth(),d.getDate()))a--;return a}
function toast(m){var t=$("toast");t.textContent=m;t.classList.remove("hidden");clearTimeout(toast.t);toast.t=setTimeout(function(){t.classList.add("hidden")},2200)}
function go(t){cur=t;render()}
function nav(){$("nav").innerHTML=(ME.role==="admin"?at:rt).map(function(k){return tabs.find(function(t){return t[0]===k})}).map(function(t){return '<button data-t="'+t[0]+'"'+(t[0]===cur?' aria-current="page"':'')+'><i>'+ic[t[0]]+'</i><span>'+t[1]+'</span></button>'}).join("")+'<button data-t="out"><i>'+ic.out+'</i><span>Log out</span></button>';
$("nav").querySelectorAll("button").forEach(function(b){b.onclick=function(){if(b.dataset.t==="out")logout();else go(b.dataset.t)}})}
function dash(){
var r=S.residents,sen=r.filter(function(x){return age(x.birth)>=60}).length,pwd=r.filter(function(x){return x.pwd}).length,hh=new Set(r.map(function(x){return(x.address||"").trim().toLowerCase()}).filter(Boolean)).size,open=S.blotters.filter(function(b){return b.status!=="Settled"}).length;
var st=[[r.length,"Residents"],[hh,"Households"],[sen,"Senior citizens"],[pwd,"PWD"],[open,"Open blotter cases"],[S.issued,"Certificates issued"]];
return '<h1>'+esc(S.settings.name)+'</h1><p class="sub">'+esc(S.settings.place)+'</p><div class="stats">'+st.map(function(s){return '<div class="stat"><b>'+s[0]+'</b><span>'+s[1]+'</span></div>'}).join("")+'</div>'+
'<div class="panel"><h2>Quick actions</h2><p class="row"><button class="btn" id="qa1">New certificate request</button><button class="btn ghost" id="qa2">Add resident</button><button class="btn ghost" id="qa3">Log incident</button></p></div><div class="panel"><h2>Barangay details</h2><div class="grid"><label>Barangay name<input id="sn" value="'+esc(S.settings.name)+'"></label><label>City or municipality<input id="sp" value="'+esc(S.settings.place)+'"></label><label>Punong Barangay<input id="sc" value="'+esc(S.settings.captain)+'"></label></div><p><button class="btn" id="ss">Save details</button></p></div>'+
(r.length?'':'<div class="panel"><h2>Get started</h2><p class="sub">Add your first resident, then issue a certificate. Records are saved online.</p><button class="btn" id="sample">Load sample data</button> <button class="btn ghost" id="goRes">Add a resident</button></div>')+
pwPanel()+'<div class="panel noprint"><h2>Backup</h2><p class="sub">Copy your data to keep a backup, or paste a backup to restore it.</p><textarea id="bk" placeholder="Backup text appears here"></textarea><p class="row"><button class="btn ghost" id="bexp">Show backup</button><button class="btn ghost" id="bimp">Restore from text</button></p></div>'}
function dashBind(){
$("ss").onclick=function(){S.settings={name:$("sn").value||"Barangay",place:$("sp").value,captain:$("sc").value};save();render();toast("Details saved")};
if($("sample"))$("sample").onclick=function(){S.residents=[{id:uid(),name:"Maria Santos",birth:"1958-03-12",sex:"Female",status:"Widowed",address:"Purok 1, Rizal St.",pwd:false,solo:false},{id:uid(),name:"Pedro Reyes",birth:"1991-07-25",sex:"Male",status:"Married",address:"Purok 2, Mabini St.",pwd:true,solo:false},{id:uid(),name:"Ana Lopez",birth:"1996-11-02",sex:"Female",status:"Single",address:"Purok 2, Mabini St.",pwd:false,solo:true}];S.blotters=[{id:uid(),date:"2026-12-01",parties:"Reyes vs. Lopez",details:"Noise complaint after 10 PM.",status:"Open"}];save();render();toast("Sample data loaded")};
if($("goRes"))$("goRes").onclick=function(){go("res")};
$("qa1").onclick=function(){go("cert")};$("qa2").onclick=function(){go("res")};$("qa3").onclick=function(){go("blot")};pwBind();
$("bexp").onclick=function(){$("bk").value=JSON.stringify(S);$("bk").select()};
$("bimp").onclick=function(){try{var d=JSON.parse($("bk").value);if(!d.residents)throw 0;d.residents.forEach(function(o){o.id=uid()});(d.blotters||[]).forEach(function(o){o.id=uid()});S=Object.assign(S,d);save();render();toast("Backup restored")}catch(e){toast("That text is not a valid backup")}}}
function res(){
var list=S.residents.filter(function(x){return(x.name+" "+x.address).toLowerCase().indexOf(q.toLowerCase())>-1});
return '<h1>Residents</h1><p class="sub">Add and search resident records.</p>'+
'<div class="panel"><h2>Add resident</h2><div class="grid"><label>Full name<input id="rn" autocomplete="off"></label><label>Birthdate<input id="rb" type="date"></label><label>Sex<select id="rx"><option>Female</option><option>Male</option></select></label><label>Civil status<select id="rs"><option>Single</option><option>Married</option><option>Widowed</option><option>Separated</option></select></label><label>Address<input id="ra" placeholder="Purok, street"></label></div>'+
'<p class="row"><label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" id="rp" style="width:auto;min-height:0"> PWD</label><label style="flex-direction:row;align-items:center;gap:8px;color:var(--ink)"><input type="checkbox" id="rso" style="width:auto;min-height:0"> Solo parent</label><button class="btn" id="radd">Save resident</button></p></div>'+
'<div class="panel"><div class="row" style="justify-content:space-between"><h2>Records ('+list.length+')</h2><label style="min-width:200px;flex:1;max-width:320px">Search<input id="rq" value="'+esc(q)+'" placeholder="Name or address"></label></div>'+
(list.length?'<div class="tablewrap"><table><thead><tr><th>Name</th><th>Age</th><th>Address</th><th>Tags</th><th></th></tr></thead><tbody>'+list.map(function(x){return '<tr><td>'+esc(x.name)+'<br><small style="color:var(--mute)">'+esc(x.sex)+', '+esc(x.status)+'</small></td><td>'+age(x.birth)+'</td><td>'+esc(x.address)+'</td><td>'+(age(x.birth)>=60?'<span class="tag">Senior</span>':'')+(x.pwd?'<span class="tag">PWD</span>':'')+(x.solo?'<span class="tag">Solo parent</span>':'')+'</td><td><button class="btn ghost small" data-c="'+x.id+'">Certificate</button> <button class="btn ghost small" data-e="'+x.id+'">Edit</button> <button class="btn ghost small del" data-d="'+x.id+'">Delete</button></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">No residents found. Add one above.</div>')+'</div>'}
function resBind(){fillEdit();document.querySelectorAll("[data-e]").forEach(function(b){b.onclick=function(){editId=b.dataset.e;render();window.scrollTo(0,0)}});
$("radd").onclick=function(){var n=$("rn").value.trim();if(!n){toast("Enter the resident’s full name");$("rn").focus();return}
var rec={name:n,birth:$("rb").value,sex:$("rx").value,status:$("rs").value,address:$("ra").value.trim(),pwd:$("rp").checked,solo:$("rso").checked};if(editId){Object.assign(S.residents.find(function(x){return x.id===editId}),rec);editId="";toast("Changes saved")}else{rec.id=uid();S.residents.unshift(rec);toast("Resident saved")}save();render()};
$("rq").oninput=function(){q=this.value;var p=this.selectionStart;render();var e=$("rq");e.focus();e.setSelectionRange(p,p)};
document.querySelectorAll("[data-d]").forEach(function(b){b.onclick=function(){if(b.dataset.sure){var did=b.dataset.d;S.residents=S.residents.filter(function(x){return x.id!==did});S.users=S.users.filter(function(u){return u.residentId!==did});save();render();toast("Resident deleted")}else{b.dataset.sure=1;b.textContent="Tap again to delete"}}});
document.querySelectorAll("[data-c]").forEach(function(b){b.onclick=function(){certId=b.dataset.c;issuedAt=null;go("cert")}})}
function cert(){if(ME.role!=="admin")certId=ME.residentId;
var r=S.residents.find(function(x){return x.id===certId}),types=["Barangay Clearance","Certificate of Residency","Certificate of Indigency"];
var opts=S.residents.map(function(x){return '<option value="'+esc(x.name)+'">'}).join("");var cn=r?r.name:certQ;
var h='<h1>Certificates</h1><p class="sub noprint">Type a resident’s name and the certificate appears automatically.</p><div class="panel noprint"><div class="grid"><label class="'+(ME.role==="admin"?'':'hidden')+'">Resident name<input id="cr" list="rl" autocomplete="off" placeholder="Type or pick a name" value="'+esc(cn)+'"><datalist id="rl">'+opts+'</datalist></label><label>Certificate type<select id="ct">'+types.map(function(t){return '<option'+(t===certType?' selected':'')+'>'+t+'</option>'}).join("")+'</select></label><label>Purpose<input id="cp" value="'+esc(purpose)+'" placeholder="e.g. employment"></label></div><p><button class="btn" id="ci">Log as issued</button></p></div>';
if(r){var d=new Date(issuedAt||Date.now()),ds=d.toLocaleDateString("en-PH",{year:"numeric",month:"long",day:"numeric"});
var body=certType==="Certificate of Indigency"?'is a bonafide resident of this barangay and belongs to an indigent family.':certType==="Certificate of Residency"?'is a bonafide resident of this barangay.':'is a resident of this barangay, of good moral character, and has no derogatory record on file.';
h+='<div class="panel"><div class="cert"><div class="hd">Republic of the Philippines<br>'+esc(S.settings.place)+'<br><b>'+esc(S.settings.name)+'</b><br>Office of the Punong Barangay</div><h3>'+certType.toUpperCase()+'</h3><p>TO WHOM IT MAY CONCERN:</p><p>This is to certify that <b>'+esc(r.name.toUpperCase())+'</b>, '+age(r.birth)+' years old, '+esc(r.status.toLowerCase())+', residing at '+esc(r.address||"this barangay")+', '+body+'</p><p>This certification is issued upon request for <b id="pv">'+esc(purpose||"whatever lawful purpose it may serve")+'</b>.</p><p>Issued on '+ds+' at '+esc(S.settings.name)+', '+esc(S.settings.place)+'.</p><div class="sig"><b>'+esc(S.settings.captain)+'</b><br>Punong Barangay</div></div><p class="noprint"><button class="btn" id="dlpdf">Download PDF</button></p></div>'}
else if(!S.residents.length)h+='<div class="empty">Add a resident first.</div>';
return h}
function dlPdf(){var r=S.residents.find(function(x){return x.id===certId});if(!r){toast("Select a resident first");return}
if(!window.jspdf){toast("PDF tool did not load. Check your internet and refresh");return}
var ds=new Date(issuedAt||Date.now()).toLocaleDateString("en-PH",{year:"numeric",month:"long",day:"numeric"});
var body=certType==="Certificate of Indigency"?"is a bonafide resident of this barangay and belongs to an indigent family.":certType==="Certificate of Residency"?"is a bonafide resident of this barangay.":"is a resident of this barangay, of good moral character, and has no derogatory record on file.";
var doc=new window.jspdf.jsPDF({unit:"mm",format:"a4"}),W=210,M=25,y=28;
function para(t){var L=doc.splitTextToSize(t,W-2*M);doc.text(L,M,y,{lineHeightFactor:1.6});y+=L.length*7.5+6}
doc.setFont("times","normal");doc.setFontSize(11);
doc.text("Republic of the Philippines",W/2,y,{align:"center"});y+=6;
doc.text(S.settings.place||"",W/2,y,{align:"center"});y+=7;
doc.setFont("times","bold");doc.setFontSize(15);doc.text(S.settings.name||"Barangay",W/2,y,{align:"center"});y+=6;
doc.setFont("times","normal");doc.setFontSize(11);doc.text("Office of the Punong Barangay",W/2,y,{align:"center"});y+=5;
doc.setLineWidth(.6);doc.line(M,y,W-M,y);y+=20;
doc.setFont("times","bold");doc.setFontSize(20);doc.text(certType.toUpperCase(),W/2,y,{align:"center"});y+=18;
doc.setFont("times","normal");doc.setFontSize(12);doc.text("TO WHOM IT MAY CONCERN:",M,y);y+=12;
para("This is to certify that "+r.name.toUpperCase()+", "+(r.birth?age(r.birth)+" years old, ":"")+(r.status||"").toLowerCase()+", residing at "+(r.address||"this barangay")+", "+body);
para("This certification is issued upon request for "+(purpose||"whatever lawful purpose it may serve")+".");
para("Issued on "+ds+" at "+(S.settings.name||"")+", "+(S.settings.place||"")+".");
y+=34;doc.line(W-M-70,y,W-M,y);y+=6;doc.setFont("times","bold");doc.text(S.settings.captain||"",W-M-35,y,{align:"center"});y+=6;doc.setFont("times","normal");doc.text("Punong Barangay",W-M-35,y,{align:"center"});
doc.save((certType+" "+r.name).replace(/[^A-Za-z0-9]+/g,"-")+".pdf");toast("PDF downloaded")}
function certBind(){if($("dlpdf"))$("dlpdf").onclick=dlPdf;
$("cr").oninput=function(){certQ=this.value;var v=this.value.trim().toLowerCase(),m=S.residents.find(function(x){return x.name.toLowerCase()===v}),id=m?m.id:"";if(id!==certId){certId=id;issuedAt=null;render();var e=$("cr");e.focus();e.setSelectionRange(e.value.length,e.value.length);if(m)toast("Certificate ready for "+m.name)}};
$("ct").onchange=function(){certType=this.value;issuedAt=null;render()};
$("cp").oninput=function(){purpose=this.value;var e=$("pv");if(e)e.textContent=purpose||"whatever lawful purpose it may serve"};
$("ci").onclick=function(){if(!certId){toast("Select a resident first");return}issuedAt=Date.now();S.issued++;save();render();toast("Logged as issued")}}
function blot(){
return '<h1>Blotter</h1><p class="sub">Log incidents and track each case.</p><div class="panel"><h2>New entry</h2><div class="grid"><label>Date<input id="bd" type="date" value="'+new Date().toISOString().slice(0,10)+'"></label><label>Parties involved<input id="bp" placeholder="Complainant vs. respondent"></label></div><label style="margin-top:12px">What happened<textarea id="bt"></textarea></label><p><button class="btn" id="badd">Save entry</button></p></div>'+
'<div class="panel"><h2>Cases ('+S.blotters.length+')</h2>'+(S.blotters.length?'<div class="tablewrap"><table><thead><tr><th>Date</th><th>Parties</th><th>Details</th><th>Status</th><th></th></tr></thead><tbody>'+S.blotters.map(function(b){return '<tr><td>'+esc(b.date)+'</td><td>'+esc(b.parties)+'</td><td>'+esc(b.details)+'</td><td><select data-s="'+b.id+'" aria-label="Case status">'+["Open","For mediation","Settled"].map(function(s){return '<option'+(s===b.status?' selected':'')+'>'+s+'</option>'}).join("")+'</select></td><td><button class="btn ghost small del" data-bd="'+b.id+'">Delete</button></td></tr>'}).join("")+'</tbody></table></div>':'<div class="empty">No cases logged yet.</div>')+'</div>'}
function blotBind(){
$("badd").onclick=function(){var p=$("bp").value.trim();if(!p){toast("Enter the parties involved");return}S.blotters.unshift({id:uid(),date:$("bd").value,parties:p,details:$("bt").value.trim(),status:"Open"});save();render();toast("Entry saved")};
document.querySelectorAll("[data-s]").forEach(function(s){s.onchange=function(){S.blotters.find(function(b){return b.id===s.dataset.s}).status=s.value;save();render()}});
document.querySelectorAll("[data-bd]").forEach(function(b){b.onclick=function(){if(b.dataset.sure){S.blotters=S.blotters.filter(function(x){return x.id!==b.dataset.bd});save();render()}else{b.dataset.sure=1;b.textContent="Tap again to delete"}}})}
var V={me:[meV,meBind],dash:[dash,dashBind],res:[res,resBind],cert:[cert,certBind],blot:[blot,blotBind]};
var at=["dash","res","cert","blot","me"],rt=["me","cert"],ME=null,mode="in",ready=false,setupDone=true,registering=false,dbErr="",unsubs=[];
ic.me="🙋";ic.out="🚪";
/* ===== Supabase settings: paste your own Project URL and anon (publishable) key ===== */
var SUPA_URL="https://rlzkedehucnhsufcmsfj.supabase.co",SUPA_KEY="sb_publishable_RCBZ7YkGQBZPEYWKQrhMWQ_Tm84ju2O";
var SB=supabase.createClient(SUPA_URL,SUPA_KEY),cache={residents:{},blotters:{},settings:"",issued:0},chan=null;
var COLS={residents:["id","name","birth","sex","status","address","pwd","solo"],blotters:["id","date","parties","details","status"]};
function norm(c,x){var o={};COLS[c].forEach(function(k){var v=x[k];o[k]=(v===null||v===undefined)?(k==="pwd"||k==="solo"?false:""):v});return o}
function js(o){return JSON.stringify(Object.keys(o).sort().map(function(k){return[k,o[k]]}))}
function msg(e){var m=((e&&e.message)||"").toLowerCase();if(/invalid login|invalid credentials/.test(m))return"Wrong email or password";if(/already registered|already been registered/.test(m))return"That email is already registered";if(/password should be|at least 6/.test(m))return"Use at least 6 characters";if(/failed to fetch|network/.test(m))return"No internet connection";if(/rate limit|too many/.test(m))return"Too many tries. Wait a moment and try again";if(/not confirmed/.test(m))return"Please confirm your email first (check your inbox)";if(/row-level security|permission denied/.test(m))return"Not allowed. Run the SQL setup in Supabase";return(e&&e.message)||"Something went wrong"}
function save(){if(!ME)return;var jobs=[];
["residents","blotters"].forEach(function(c){var seen={},up=[];S[c].forEach(function(o){seen[o.id]=1;var j=js(o);if(cache[c][o.id]!==j){var d=Object.assign({},o);if(c==="residents")d.birth=d.birth||null;else d.date=d.date||null;up.push(d);cache[c][o.id]=j}});var del=Object.keys(cache[c]).filter(function(id){return!seen[id]});del.forEach(function(id){delete cache[c][id]});if(up.length)jobs.push(SB.from(c).upsert(up));if(del.length)jobs.push(SB.from(c).delete().in("id",del))});
if(ME.role==="admin"){var sj=js(S.settings);if(cache.settings!==sj){jobs.push(SB.from("settings").upsert({id:1,name:S.settings.name,place:S.settings.place,captain:S.settings.captain}));cache.settings=sj}}
var ci=cache.issued,rows=[];for(var i=ci;i<S.issued&&i<ci+50;i++)rows.push({by_resident:ME.residentId||null});if(rows.length)jobs.push(SB.from("certs").insert(rows));cache.issued=S.issued;
jobs.forEach(function(p){p.then(function(r){if(r.error)toast("Could not save: "+msg(r.error))})})}
function rr(){if(!ME||!ready)return;var a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.id!=="rq")return;render()}
function refresh(){if(!ME)return Promise.resolve();
var ps=[SB.from("settings").select("*").eq("id",1).maybeSingle().then(function(r){if(r.data){S.settings={name:r.data.name,place:r.data.place,captain:r.data.captain};cache.settings=js(S.settings)}})];
if(ME.role==="admin"){["residents","blotters"].forEach(function(c){ps.push(SB.from(c).select("*").then(function(r){if(r.error){toast(msg(r.error));return}var a=r.data.map(function(x){return norm(c,x)});cache[c]={};a.forEach(function(o){cache[c][o.id]=js(o)});a.sort(c==="residents"?function(x,y){return(x.name||"").localeCompare(y.name||"")}:function(x,y){return(y.date||"").localeCompare(x.date||"")});S[c]=a}))});
ps.push(SB.from("certs").select("id",{count:"exact",head:true}).then(function(r){S.issued=r.count||0;cache.issued=S.issued}))
}else ps.push(SB.from("residents").select("*").eq("id",ME.residentId).then(function(r){var a=(r.data||[]).map(function(x){return norm("residents",x)});S.residents=a;cache.residents={};a.forEach(function(o){cache.residents[o.id]=js(o)})}));
return Promise.all(ps).then(rr)}
var subT=0;function subscribe(){if(chan)SB.removeChannel(chan);chan=SB.channel("barangay").on("postgres_changes",{event:"*",schema:"public"},function(){clearTimeout(subT);subT=setTimeout(refresh,250)}).subscribe()}
function loadUser(user){return SB.from("profiles").select("*").eq("id",user.id).maybeSingle().then(function(r){var x=r.data;if(!x){toast("This account has no profile. Contact the barangay office.");return SB.auth.signOut()}
if((PORTAL==="admin")!==(x.role==="admin")){toast(x.role==="admin"?"Admins log in on the admin page (admin.html)":"This page is for barangay staff. Residents use the main page");return SB.auth.signOut()}
ME={id:user.id,email:user.email,role:x.role,residentId:x.resident_id||""};cache={residents:{},blotters:{},settings:"",issued:0};S.residents=[];S.blotters=[];S.issued=0;cur=ME.role==="admin"?"dash":"me";
return refresh().then(function(){ready=true;render();subscribe()})}).catch(function(e){ready=true;toast(msg(e));render()})}
function logout(){mode="in";SB.auth.signOut()}
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-eye]");if(!b)return;var i=$(b.dataset.eye);if(!i)return;var t=i.type==="password";i.type=t?"text":"password";b.textContent=t?"🙈":"👁";b.setAttribute("aria-label",t?"Hide password":"Show password")});
function fillEdit(){if(!editId)return;var e=S.residents.find(function(x){return x.id===editId});if(!e){editId="";return}$("rn").value=e.name;$("rb").value=e.birth||"";$("rx").value=e.sex;$("rs").value=e.status;$("ra").value=e.address||"";$("rp").checked=!!e.pwd;$("rso").checked=!!e.solo;$("radd").textContent="Save changes"}
function pwPanel(){return '<div class="panel"><h2>Change password</h2><div class="grid"><label>New password<span class="pw"><input id="np" type="password" autocomplete="new-password"><button type="button" class="eye" data-eye="np" aria-label="Show password">👁</button></span></label></div><p><button class="btn ghost" id="npb">Update password</button></p></div>'}
function pwBind(){$("npb").onclick=function(){var p=$("np").value;if(p.length<6){toast("Use at least 6 characters");return}SB.auth.updateUser({password:p}).then(function(r){if(r.error)toast(msg(r.error));else{$("np").value="";toast("Password updated")}})}}
function meV(){var adm=ME.role==="admin",r=adm?null:S.residents.find(function(x){return x.id===ME.residentId});
var row=function(k,v){return '<div class="kv"><span>'+k+'</span><b>'+(v||"Not provided")+'</b></div>'};
var h='<h1>My account</h1><p class="sub">Your details</p><div class="panel"><div class="avatar">'+esc(((r&&r.name)||ME.email).charAt(0).toUpperCase())+'</div><h2>'+esc(r?r.name:"Administrator")+'</h2>'+row("Email",esc(ME.email))+row("Role",adm?"Administrator":"Resident");
if(r){var tg=[];if(age(r.birth)>=60)tg.push("Senior citizen");if(r.pwd)tg.push("PWD");if(r.solo)tg.push("Solo parent");
h+=row("Birthdate",r.birth?esc(new Date(r.birth+"T12:00:00").toLocaleDateString("en-PH",{year:"numeric",month:"long",day:"numeric"})):"")+row("Age",r.birth?age(r.birth)+" years old":"")+row("Sex",esc(r.sex))+row("Civil status",esc(r.status))+row("Address",esc(r.address))+row("Tags",esc(tg.join(", ")))+'<p class="sub" style="margin:12px 0 0">To correct your details, ask the barangay office.</p>'}
else if(adm)h+=row("Barangay",esc(S.settings.name))+row("Residents on record",String(S.residents.length))+row("Blotter cases",String(S.blotters.length));
else h+='<p>No record found. Please contact the barangay office.</p>';
h+='</div>';if(r)h+='<div class="panel"><p><button class="btn" id="mc">Get my certificate</button></p></div>';
return h+pwPanel()}
function meBind(){if($("mc"))$("mc").onclick=function(){go("cert")};pwBind()}
function loginView(){var adm=PORTAL==="admin",setup=!setupDone&&adm,reg=mode==="reg"&&!setup&&!adm;document.querySelector(".app").className="app out";document.querySelector("aside").classList.add("hidden");
$("view").innerHTML='<div class="panel authbox"><h1>'+esc(S.settings.name)+'</h1><p class="sub">'+(setup?"Create the first account with the email you will log in with":reg?"Create your resident account":adm?"Administrator login":"Resident login")+'</p>'+(dbErr?'<p class="sub" style="color:var(--danger)">Database not ready ('+esc(dbErr)+'). Run the SQL setup in Supabase, then refresh this page.</p>':'')+'<div class="grid1">'+(reg?'<label>Full name<input id="an" autocomplete="name"></label><label>Birthdate<input id="ab" type="date"></label>':'')+'<label>Email<input id="au" type="email" autocomplete="email" autocapitalize="none"></label><label>Password<span class="pw"><input id="ap" type="password" autocomplete="'+(reg||setup?"new-password":"current-password")+'"><button type="button" class="eye" data-eye="ap" aria-label="Show password">👁</button></span></label></div><p><button class="btn" id="ago" style="width:100%">'+(setup?"Create account":reg?"Create account":"Log in")+'</button></p><p class="sub'+(setup?' hidden':'')+'"><button class="btn ghost small'+(adm?' hidden':'')+'" id="asw">'+(reg?"I already have an account":"I’m a resident: create account")+'</button> <button class="btn ghost small'+(reg?' hidden':'')+'" id="afp">Forgot password?</button></p><p class="sub"><a href="'+(adm?'./':'admin.html')+'">'+(adm?"Go to the resident portal":"Barangay staff login")+'</a></p></div>';
$("asw").onclick=function(){mode=reg?"in":"reg";loginView()};
$("afp").onclick=function(){var m=$("au").value.trim();if(!m){toast("Type your email first");return}SB.auth.resetPasswordForEmail(m,{redirectTo:location.origin+location.pathname}).then(function(r){toast(r.error?msg(r.error):"Password reset email sent")})};
$("ap").onkeydown=function(e){if(e.key==="Enter")$("ago").click()};
$("ago").onclick=function(){var em=$("au").value.trim().toLowerCase(),p=$("ap").value;if(!em||!p){toast("Enter your email and password");return}
if(!setup&&!reg){SB.auth.signInWithPassword({email:em,password:p}).then(function(r){if(r.error)toast(msg(r.error))});return}
if(p.length<6){toast("Use at least 6 characters");return}
var n=reg?$("an").value.trim():"",bd=reg?$("ab").value:"";if(reg&&!n){toast("Enter your full name");return}
registering=true;SB.auth.signUp({email:em,password:p,options:{data:{portal:setup?"admin":"resident",name:n,birth:bd}}}).then(function(r){registering=false;if(r.error){toast(msg(r.error));return}if(!r.data.session){toast("Account created. Check your email to confirm, then log in.");mode="in";loginView();return}setupDone=true;return loadUser(r.data.user)})}}
function render(){if(!ready){document.querySelector(".app").className="app out";document.querySelector("aside").classList.add("hidden");$("view").innerHTML='<div class="panel authbox"><p class="sub">Loading…</p></div>';return}
if(!ME){loginView();return}document.querySelector(".app").className="app";document.querySelector("aside").classList.remove("hidden");var al=ME.role==="admin"?at:rt;if(al.indexOf(cur)<0)cur=al[0];nav();var lg=document.querySelector(".logo");lg.innerHTML=esc(S.settings.name)+"<small>"+(PORTAL==="admin"?"Admin system":"Resident portal")+"<br>"+esc(ME.email)+"</small>";$("view").innerHTML=V[cur][0]();V[cur][1]()}
SB.rpc("admin_exists").then(function(r){if(r.error)dbErr=r.error.code||"error";else setupDone=!!r.data}).then(function(){SB.auth.onAuthStateChange(function(ev,sess){if(registering||ev==="TOKEN_REFRESHED"||ev==="USER_UPDATED")return;if(!sess){if(chan){SB.removeChannel(chan);chan=null}ME=null;S.residents=[];S.blotters=[];S.issued=0;certId="";certQ="";ready=true;render();return}if(ME&&ME.id===sess.user.id)return;setTimeout(function(){loadUser(sess.user)},0)})});

function fromHash(){var h=location.hash.slice(1);if(V[h])cur=h}
window.addEventListener("hashchange",function(){fromHash();render()});
fromHash();render();
})();
