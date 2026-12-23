const STORAGE_KEY = "campusfind-reports-v2";
const OWNER_KEY = "campusfind-owner-v1";
const ID_REGISTRY_KEY = "campusfind-id-registry-v1";
const ownerId = localStorage.getItem(OWNER_KEY) || ("owner-"+(window.crypto?.randomUUID?.() || Date.now()+"-"+Math.random().toString(36).slice(2)));
localStorage.setItem(OWNER_KEY,ownerId);
const starterReports = [];
const emojiByCategory = {"Electronics":"🎧","Accessories":"🎒","Books & Notes":"📚","Cards & Wallets":"💳","Keys":"🔑","Other":"📦"};
const $ = id => document.getElementById(id);
let reports = loadReports();

function loadReports(){
  try{
    const saved = localStorage.getItem(STORAGE_KEY);
    if(saved) return JSON.parse(saved).filter(item=>!item.seed&&!String(item.id).startsWith("demo-"));
    const old=JSON.parse(localStorage.getItem("campusfind-reports-v1")||"[]");
    const migrated=old.filter(item=>!item.seed&&!String(item.id).startsWith("demo-")).map(item=>({...item,ownerId:item.ownerId||ownerId}));
    localStorage.setItem(STORAGE_KEY,JSON.stringify(migrated));
    return migrated;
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
  $("imagePreviewWrap").classList.add("hidden");$("imagePreview").removeAttribute("src");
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

/* ID card recovery-code registry */
window.addEventListener("pageshow",()=>{
  $("idRegisterForm")?.reset();
  $("idStudentName").value="";
  $("idStudentEmail").value="";
});


function getIdRegistry(){
  try{
    const entries=JSON.parse(localStorage.getItem(ID_REGISTRY_KEY)||"[]");
    // Remove phone numbers saved by older versions; the current system uses email only.
    const safeEntries=entries.map(({phone,...entry})=>entry);
    if(entries.some(entry=>Object.prototype.hasOwnProperty.call(entry,"phone"))){
      localStorage.setItem(ID_REGISTRY_KEY,JSON.stringify(safeEntries));
    }
    return safeEntries;
  }catch{return [];}
}
function makeRecoveryCode(){
  const chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes=new Uint8Array(6);
  if(window.crypto?.getRandomValues)window.crypto.getRandomValues(bytes);
  else for(let i=0;i<6;i++)bytes[i]=Math.floor(Math.random()*256);
  return "CF-"+Array.from(bytes,byte=>chars[byte%chars.length]).join("");
}
$("idRegisterForm").addEventListener("submit",event=>{
  event.preventDefault();
  const name=$("idStudentName").value.trim(),email=$("idStudentEmail").value.trim();
  if(!name||!email)return;
  const registry=getIdRegistry();let code=makeRecoveryCode();while(registry.some(entry=>entry.code===code))code=makeRecoveryCode();
  registry.push({code,name,email,createdAt:Date.now()});
  try{localStorage.setItem(ID_REGISTRY_KEY,JSON.stringify(registry));}
  catch(error){$("idRegisterResult").textContent="Could not save your details in this browser."; $("idRegisterResult").classList.remove("hidden");return;}
  $("generatedIdCode").textContent=code;
  $("idRegisterForm").reset();
  $("idRegisterResult").innerHTML="Your recovery code is <strong>"+escapeHTML(code)+"</strong>. Add this code to your ID card. Keep it private until printed.";
  $("idRegisterResult").classList.remove("hidden");
});
$("idLookupForm").addEventListener("submit",event=>{
  event.preventDefault();
  const code=$("idLookupCode").value.trim().toUpperCase(),entry=getIdRegistry().find(item=>item.code===code);
  const result=$("idLookupResult");result.classList.remove("hidden");
  $("idLookupForm").reset();
  if(!entry){result.textContent="No registered ID card matches that code. Check the code and try again.";return;}
  result.innerHTML="<strong>Card owner: "+escapeHTML(entry.name)+"</strong><br>University email: <a href=\"mailto:"+escapeHTML(entry.email)+"\">"+escapeHTML(entry.email)+"</a><br><span>Contact the owner directly to arrange a safe return of the card.</span>";
});

render();



/* CampusFind intro sound — gentle garden birdsong */
(function(){
  const intro=$("introScreen");
  let audioContext=null, soundStarted=false, starting=false;
  const scheduleBirdsong=()=>{
    if(soundStarted||!audioContext||audioContext.state!=="running")return;
    soundStarted=true;
    const now=audioContext.currentTime;
    const master=audioContext.createGain();
    master.gain.setValueAtTime(0,now);
    master.gain.linearRampToValueAtTime(.13,now+.55);
    master.gain.setValueAtTime(.13,now+3.7);
    master.gain.linearRampToValueAtTime(0,now+5.4);
    master.connect(audioContext.destination);
    // Short, airy bird calls: small rising/falling whistles, not musical piano tones.
    const chirps=[
      [0.35,2450,3150,.16],[0.62,2850,3500,.13],[1.22,2200,2950,.18],
      [1.48,3100,3650,.12],[2.15,2550,3250,.16],[2.42,2850,3350,.12],
      [3.05,2300,3050,.18],[3.38,3000,3550,.12],[4.05,2450,3200,.16]
    ];
    chirps.forEach(([offset,from,to,duration])=>{
      const osc=audioContext.createOscillator();
      const envelope=audioContext.createGain();
      const filter=audioContext.createBiquadFilter();
      const t=now+offset;
      osc.type="sine";
      osc.frequency.setValueAtTime(from,t);
      osc.frequency.exponentialRampToValueAtTime(to,t+duration*.48);
      osc.frequency.exponentialRampToValueAtTime(from*.92,t+duration);
      filter.type="bandpass";filter.frequency.value=(from+to)/2;filter.Q.value=1.1;
      envelope.gain.setValueAtTime(0,t);
      envelope.gain.linearRampToValueAtTime(.18,t+.025);
      envelope.gain.exponentialRampToValueAtTime(.001,t+duration);
      osc.connect(filter);filter.connect(envelope);envelope.connect(master);
      osc.start(t);osc.stop(t+duration+.02);
    });
  };
  const startSound=()=>{
    if(soundStarted||starting)return;
    const AudioContextClass=window.AudioContext||window.webkitAudioContext;
    if(!AudioContextClass)return;
    try{
      audioContext=audioContext||new AudioContextClass();
      starting=true;
      const resume=audioContext.state==="running"?Promise.resolve():audioContext.resume();
      resume.then(()=>{starting=false;scheduleBirdsong();}).catch(()=>{starting=false;});
    }catch(error){starting=false;}
  };
  // Attempt autoplay; retry on the first user gesture if the browser blocks it.
  startSound();
  ["pointerdown","keydown","touchstart"].forEach(type=>{
    document.addEventListener(type,startSound,{passive:true});
  });
  if(intro){
    const dismiss=()=>{intro.classList.add("is-leaving");window.setTimeout(()=>intro.remove(),600);};
    window.setTimeout(dismiss,4700);
  }
  const progress=$("pageProgress");
  const updateProgress=()=>{
    if(!progress)return;
    const max=document.documentElement.scrollHeight-window.innerHeight;
    progress.style.width=(max>0?Math.min(100,window.scrollY/max*100):0)+"%";
  };
  window.addEventListener("scroll",updateProgress,{passive:true});
  window.addEventListener("resize",updateProgress);updateProgress();
  const revealTargets=document.querySelectorAll(".stats,.browse-section,.id-finder-section,.how-section,.notice,footer");
  revealTargets.forEach(element=>element.classList.add("js-reveal"));
  if("IntersectionObserver" in window){
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting){entry.target.classList.add("is-visible");observer.unobserve(entry.target);}
    }),{threshold:.08});
    revealTargets.forEach(element=>observer.observe(element));
  }else revealTargets.forEach(element=>element.classList.add("is-visible"));
  const navLinks=[...document.querySelectorAll('.nav-links a[href^="#"]')];
  const sections=navLinks.map(link=>$(link.getAttribute("href").slice(1))).filter(Boolean);
  if("IntersectionObserver" in window){
    const navObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting)navLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")==="#"+entry.target.id));
    }),{rootMargin:"-25% 0px -65% 0px",threshold:0});
    sections.forEach(section=>navObserver.observe(section));
  }
  const menu=$("menuToggle"),nav=$("navLinks");
  const closeMenu=()=>{nav?.classList.remove("open");menu?.setAttribute("aria-expanded","false");};
  menu?.setAttribute("aria-expanded","false");
  menu?.addEventListener("click",()=>menu.setAttribute("aria-expanded",String(nav.classList.contains("open"))));
  navLinks.forEach(link=>link.addEventListener("click",closeMenu));
  document.addEventListener("keydown",event=>{if(event.key==="Escape")closeMenu();});
})();
