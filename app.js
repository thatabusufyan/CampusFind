const STORAGE_KEY = "campusfind-reports-v2";
const OWNER_KEY = "campusfind-owner-v1";
const ownerId = localStorage.getItem(OWNER_KEY) || ("owner-"+(window.crypto?.randomUUID?.() || Date.now()+"-"+Math.random().toString(36).slice(2)));
localStorage.setItem(OWNER_KEY,ownerId);
const starterReports = [];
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
    if(saved) return JSON.parse(saved).filter(item=>!item.seed&&!String(item.id).startsWith("demo-"));
  }catch(error){ console.warn("Could not read saved reports:",error); }
  return [];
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
  const status=statusOf(item),canManage=item.ownerId===ownerId;
  const visual=item.image ? '<img class="item-photo" src="'+item.image+'" alt="Item photo" loading="lazy">' : '<div class="item-emoji" aria-hidden="true">'+(item.emoji||emojiByCategory[item.category]||"📦")+'</div>';
  return '<article class="item-card"><div class="card-top"><span class="status '+status.toLowerCase()+'">'+status.toUpperCase()+'</span><span class="category">'+escapeHTML(item.category)+'</span></div><div class="item-visual">'+visual+'</div><h3>'+escapeHTML(item.name)+'</h3><p class="description">'+escapeHTML(item.description)+'</p><div class="card-meta"><span class="meta-line">⌖ '+escapeHTML(item.location)+'</span><span class="meta-line">▦ '+formatDate(item.date)+'</span>'+(item.contact?'<span class="meta-line">✉ '+escapeHTML(item.contact)+'</span>':'')+'</div><div class="card-footer"><span class="card-date">'+(canManage?"YOUR REPORT":"COMMUNITY REPORT")+'</span><div class="card-actions">'+(!item.recovered&&canManage?'<button class="small-action primary" data-action="recover" data-id="'+escapeHTML(item.id)+'">Mark recovered</button>':'')+(canManage?'<button class="small-action" data-action="delete" data-id="'+escapeHTML(item.id)+'" aria-label="Delete report">Delete</button>':'')+'</div></div></article>';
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

async function compressImage(file){
  if(!file)return "";
  if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Choose a JPG, PNG or WebP picture.");
  if(file.size>5*1024*1024)throw new Error("Picture must be 5 MB or smaller.");
  const bitmap=await createImageBitmap(file),scale=Math.min(1,1000/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement("canvas");canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();
  return canvas.toDataURL("image/jpeg",0.7);
}
$("itemImage").addEventListener("change",()=>{
  const file=$("itemImage").files[0];if(!file)return;
  if(file.size>5*1024*1024){showToast("Picture must be 5 MB or smaller.");$("itemImage").value="";return;}
  $("imagePreview").src=URL.createObjectURL(file);$("imagePreviewWrap").classList.remove("hidden");
});
$("removeImage").addEventListener("click",()=>{$("itemImage").value="";$("imagePreview").removeAttribute("src");$("imagePreviewWrap").classList.add("hidden");});
$("reportForm").addEventListener("submit",async event=>{
  event.preventDefault();
  const name=$("itemName").value.trim(),description=$("itemDescription").value.trim(),location=$("itemLocation").value.trim(),date=$("itemDate").value;
  if(!name||!description||!location||!date){$("formError").textContent="Please complete all required fields.";$("formError").classList.remove("hidden");return;}
  if(date>new Date().toISOString().slice(0,10)){$("formError").textContent="Please choose today or an earlier date.";$("formError").classList.remove("hidden");return;}
  try{
    const image=await compressImage($("itemImage").files[0]),category=$("reportCategory").value;
    reports.unshift({id:"user-"+Date.now()+"-"+Math.random().toString(36).slice(2,7),ownerId,type:$("reportType").value,category,name,description,location,date,contact:$("itemContact").value.trim(),image,emoji:emojiByCategory[category]||"📦",recovered:false,createdAt:Date.now(),seed:false});
    saveReports();render();closeModal();showToast("Your report has been published on this device.");
  }catch(error){$("formError").textContent=error.message;$("formError").classList.remove("hidden");}
});
$("itemGrid").addEventListener("click",event=>{
  const button=event.target.closest("button[data-action]");if(!button)return;
  const item=reports.find(report=>report.id===button.dataset.id);if(!item)return;
  if(button.dataset.action==="recover" && item.ownerId===ownerId){
    item.recovered=true;saveReports();render();showToast("Your report has been marked recovered.");
  }else if(button.dataset.action==="delete" && item.ownerId===ownerId){
    if(confirm("Delete this report from this browser?")){reports=reports.filter(report=>report.id!==item.id);saveReports();render();showToast("Your report has been deleted.");}
  }
});

render();
