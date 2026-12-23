const STORAGE_KEY = "campusfind-reports-v1";
const starterReports = [
  {id:"demo-1",type:"Lost",category:"Electronics",name:"Black wireless earbuds",description:"Small black earbuds in a dark charging case. The case has a tiny scratch on the front.",location:"Central Library",date:"2026-12-22",contact:"",emoji:"🎧",recovered:false,createdAt:Date.now()-1000*60*60*30,seed:true},
  {id:"demo-2",type:"Found",category:"Cards & Wallets",name:"Student ID card",description:"A university ID card was found near the main entrance. Name is not shown here for privacy.",location:"Main entrance",date:"2026-12-23",contact:"Please use the report form to coordinate.",emoji:"💳",recovered:false,createdAt:Date.now()-1000*60*60*12,seed:true},
  {id:"demo-3",type:"Lost",category:"Books & Notes",name:"Calculus notebook",description:"Blue spiral notebook with handwritten calculus notes and a name written inside.",location:"Block 2, classroom area",date:"2026-12-20",contact:"",emoji:"📘",recovered:false,createdAt:Date.now()-1000*60*60*65,seed:true},
  {id:"demo-4",type:"Found",category:"Keys",name:"Single silver key",description:"One silver key attached to a small plain metal ring.",location:"Cafeteria seating area",date:"2026-12-21",contact:"",emoji:"🔑",recovered:false,createdAt:Date.now()-1000*60*60*48,seed:true},
  {id:"demo-5",type:"Lost",category:"Accessories",name:"Navy blue water bottle",description:"A reusable navy bottle with a flip-top lid. Might have been left after class.",location:"Computer lab",date:"2026-12-19",contact:"",emoji:"🧴",recovered:false,createdAt:Date.now()-1000*60*60*90,seed:true},
  {id:"demo-6",type:"Found",category:"Accessories",name:"Grey pencil pouch",description:"Grey fabric pencil pouch with a zip. A few pens are inside.",location:"Outside the lecture hall",date:"2026-12-18",contact:"",emoji:"✏️",recovered:false,createdAt:Date.now()-1000*60*60*130,seed:true}
];
const emojiByCategory = {"Electronics":"🎧","Accessories":"🎒","Books & Notes":"📚","Cards & Wallets":"💳","Keys":"🔑","Other":"📦"};
const $ = id => document.getElementById(id);
let reports = loadReports();

function loadReports(){
  try{
    const saved = localStorage.getItem(STORAGE_KEY);
    if(saved) return JSON.parse(saved);
  }catch(error){ console.warn("Could not read saved reports:",error); }
  return starterReports.map(item=>({...item}));
}
function saveReports(){
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify(reports));}
  catch(error){showToast("Your browser could not save this report. Check storage settings.");}
}
function escapeHTML(value){
  return String(value ?? "").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function formatDate(value){
  if(!value) return "Date not provided";
  const date = new Date(value+"T00:00:00");
  if(Number.isNaN(date.getTime())) return "Date not provided";
  return new Intl.DateTimeFormat("en",{day:"numeric",month:"short",year:"numeric"}).format(date);
}
function statusOf(item){return item.recovered ? "Recovered" : item.type;}
function renderStats(){
  $("statTotal").textContent = reports.length;
  $("statLost").textContent = reports.filter(item=>item.type==="Lost"&&!item.recovered).length;
  $("statFound").textContent = reports.filter(item=>item.type==="Found"&&!item.recovered).length;
  $("statRecovered").textContent = reports.filter(item=>item.recovered).length;
}
function render(){
  const query = $("searchInput").value.trim().toLowerCase();
  const type = $("typeFilter").value;
  const category = $("categoryFilter").value;
  const sort = $("sortFilter").value;
  let visible = reports.filter(item=>{
    const searchable = [item.name,item.description,item.location,item.category].join(" ").toLowerCase();
    const matchesQuery = !query || searchable.includes(query);
    const matchesType = type==="all" || (type==="Recovered" ? item.recovered : item.type===type&&!item.recovered);
    const matchesCategory = category==="all" || item.category===category;
    return matchesQuery&&matchesType&&matchesCategory;
  });
  visible.sort((a,b)=>sort==="newest"?b.createdAt-a.createdAt:a.createdAt-b.createdAt);
  $("resultCount").textContent = "Showing "+visible.length+" of "+reports.length+" reports";
  $("itemGrid").innerHTML = visible.map(cardHTML).join("");
  $("emptyState").classList.toggle("hidden",visible.length!==0);
  $("itemGrid").classList.toggle("hidden",visible.length===0);
  renderStats();
}
function cardHTML(item){
  const status = statusOf(item);
  const badgeClass = status.toLowerCase();
  const canManage = !item.seed;
  return `<article class="item-card">
    <div class="card-top"><span class="status ${badgeClass}">${status.toUpperCase()}</span><span class="category">${escapeHTML(item.category)}</span></div>
    <div class="item-emoji" aria-hidden="true">${item.emoji||emojiByCategory[item.category]||"📦"}</div>
    <h3>${escapeHTML(item.name)}</h3>
    <p class="description">${escapeHTML(item.description)}</p>
    <div class="card-meta"><span class="meta-line">⌖ ${escapeHTML(item.location)}</span><span class="meta-line">▦ ${formatDate(item.date)}</span>${item.contact?'<span class="meta-line">✉ '+escapeHTML(item.contact)+'</span>':""}</div>
    <div class="card-footer"><span class="card-date">${item.seed?"DEMO EXAMPLE":"COMMUNITY REPORT"}</span><div class="card-actions">${!item.recovered?'<button class="small-action primary" data-action="recover" data-id="'+escapeHTML(item.id)+'">Mark returned</button>':""}${canManage?'<button class="small-action" data-action="delete" data-id="'+escapeHTML(item.id)+'" aria-label="Delete report">Delete</button>':""}</div></div>
  </article>`;
}
function showToast(message){
  const toast=$("toast");toast.textContent=message;toast.classList.remove("hidden");
  clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.add("hidden"),3000);
}
function openModal(type){
  $("reportModal").classList.remove("hidden");
  $("reportType").value=type||"Lost";
  $("itemDate").value=new Date().toISOString().slice(0,10);
  $("formError").classList.add("hidden");
  document.body.style.overflow="hidden";
  setTimeout(()=>$("itemName").focus(),50);
}
function closeModal(){
  $("reportModal").classList.add("hidden");document.body.style.overflow="";
  $("reportForm").reset();
}
function clearFilters(){
  $("searchInput").value="";$("typeFilter").value="all";$("categoryFilter").value="all";$("sortFilter").value="newest";render();
}
["searchInput","typeFilter","categoryFilter","sortFilter"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",render));
$("clearFilters").addEventListener("click",clearFilters);
$("emptyClear").addEventListener("click",clearFilters);
["navReport","boardReport"].forEach(id=>$(id).addEventListener("click",()=>openModal("Lost")));
$("heroLost").addEventListener("click",()=>openModal("Lost"));
$("heroFound").addEventListener("click",()=>openModal("Found"));
$("closeModal").addEventListener("click",closeModal);
$("cancelModal").addEventListener("click",closeModal);
$("reportModal").addEventListener("click",event=>{if(event.target===$("reportModal"))closeModal();});
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!$("reportModal").classList.contains("hidden"))closeModal();});
$("menuToggle").addEventListener("click",()=>document.querySelector(".nav-links").classList.toggle("open"));
document.querySelectorAll(".nav-links a").forEach(link=>link.addEventListener("click",()=>document.querySelector(".nav-links").classList.remove("open")));

$("reportForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name=$("itemName").value.trim(),description=$("itemDescription").value.trim(),location=$("itemLocation").value.trim();
  const date=$("itemDate").value;
  if(!name||!description||!location||!date){$("formError").textContent="Please complete all required fields."; $("formError").classList.remove("hidden");return;}
  if(date>new Date().toISOString().slice(0,10)){$("formError").textContent="Please choose today or an earlier date."; $("formError").classList.remove("hidden");return;}
  const category=$("reportCategory").value;
  reports.unshift({id:"user-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),type:$("reportType").value,category,name,description,location,date,contact:$("itemContact").value.trim(),emoji:emojiByCategory[category]||"📦",recovered:false,createdAt:Date.now(),seed:false});
  saveReports();render();closeModal();showToast("Your report has been published on this device.");
});
$("itemGrid").addEventListener("click",event=>{
  const button=event.target.closest("button[data-action]");if(!button)return;
  const item=reports.find(report=>report.id===button.dataset.id);if(!item)return;
  if(button.dataset.action==="recover"){
    item.recovered=true;saveReports();render();showToast("Marked as returned. Great news!");
  }else if(button.dataset.action==="delete"&&!item.seed){
    if(confirm("Delete this report from this browser?")){reports=reports.filter(report=>report.id!==item.id);saveReports();render();showToast("Your report has been deleted.");}
  }
});

/* CampusFind ID Recovery — fictional, browser-only classroom demo */
const ID_STORAGE_KEY = "campusfind-demo-id-records-v1";
const starterIdRecords = [
  {code:"CF-7K2P-9M",name:"Amina Ahmed",email:"amina.demo@example.com",phone:"0300-0000001"},
  {code:"CF-4D8Q-2R",name:"Hamza Khan",email:"hamza.demo@example.com",phone:"0300-0000002"}
];
function loadIdRecords(){
  try{const saved=localStorage.getItem(ID_STORAGE_KEY);if(saved)return JSON.parse(saved);}
  catch(error){console.warn("Could not read demo ID records:",error);}
  return starterIdRecords.map(record=>({...record}));
}
let idRecords=loadIdRecords();
function saveIdRecords(){
  try{localStorage.setItem(ID_STORAGE_KEY,JSON.stringify(idRecords));}
  catch(error){showToast("Could not save the demo ID record in this browser.");}
}
function normalizeRecoveryCode(value){return String(value||"").toUpperCase().replace(/[^A-Z0-9]/g,"");}
function generateRecoveryCode(){
  if(!window.crypto||!window.crypto.getRandomValues) throw new Error("Secure random generator unavailable in this browser.");
  const alphabet="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code="";
  do{
    const bytes=new Uint8Array(6);
    window.crypto.getRandomValues(bytes);
    code="CF-"+Array.from(bytes,byte=>alphabet[byte%alphabet.length]).slice(0,4).join("")+"-"+Array.from(bytes,byte=>alphabet[byte%alphabet.length]).slice(4,6).join("");
  }while(idRecords.some(record=>normalizeRecoveryCode(record.code)===normalizeRecoveryCode(code)));
  return code;
}
function showLookupResult(record){
  const target=$("lookupResult");
  if(!record) target.innerHTML="<strong>No matching ID found.</strong><br>Check the code and try again. If the code is correct, ask the campus help desk for assistance.";
  else target.innerHTML='<span class="result-name">'+escapeHTML(record.name)+'</span><strong>Registered student · Demo record</strong><div class="result-contact"><span>✉ Email: <a href="mailto:'+encodeURIComponent(record.email)+'">'+escapeHTML(record.email)+'</a></span><span>☎ Phone: <a href="tel:'+escapeHTML(record.phone.replace(/[^+0-9]/g,""))+'">'+escapeHTML(record.phone)+'</a></span></div>';
  target.classList.remove("hidden");
}
$("lookupForm").addEventListener("submit",event=>{
  event.preventDefault();
  const code=normalizeRecoveryCode($("lookupCode").value);
  showLookupResult(idRecords.find(item=>normalizeRecoveryCode(item.code)===code));
});
document.querySelectorAll(".sample-code").forEach(button=>button.addEventListener("click",()=>{
  $("lookupCode").value=button.dataset.code;
  $("lookupForm").requestSubmit();
}));
$("registerForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name=$("studentName").value.trim(),email=$("studentEmail").value.trim(),phone=$("studentPhone").value.trim();
  if(!name||!email||!phone){showToast("Please complete all student details.");return;}
  let code;
  try{code=generateRecoveryCode();}catch(error){showToast(error.message);return;}
  idRecords.unshift({code,name,email,phone});
  saveIdRecords();
  const result=$("generatedCode");
  result.innerHTML='<strong>Recovery code generated!</strong><span class="code-value">'+escapeHTML(code)+'</span><span>Print this code or scan the QR on the sample ID card.</span><div class="qr-wrap"><div class="qr-code" id="recoveryQr"></div><div class="qr-caption"><b>Scan to look up this ID</b>The QR opens CampusFind with this recovery code filled in.</div></div><br><button type="button" class="copy-code" id="copyRecoveryCode">Copy code</button>';
  result.classList.remove("hidden");
  const qrTarget=$("recoveryQr");
  if(window.QRCode&&qrTarget){
    const recoveryUrl=new URL(window.location.href);
    recoveryUrl.searchParams.set("recover",code);
    new QRCode(qrTarget,{text:recoveryUrl.toString(),width:82,height:82,colorDark:"#102b46",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M});
  }
  $("copyRecoveryCode").addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(code);showToast("Recovery code copied.");}
    catch(error){showToast("Select and copy the code manually.");}
  });
  $("registerForm").reset();
  showToast("Demo student registered successfully.");
});

const sharedRecoveryCode=new URLSearchParams(window.location.search).get("recover");
if(sharedRecoveryCode){
  $("lookupCode").value=sharedRecoveryCode;
  $("lookupForm").requestSubmit();
  document.getElementById("id-recovery").scrollIntoView({behavior:"smooth"});
}
render();