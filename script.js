const $=s=>document.querySelector(s);
const SERVER = location.port==="3030" || location.hostname==="localhost" && location.port!=="";
let current=null, historyData=JSON.parse(localStorage.getItem("lv_history")||"[]");
if(SERVER)$("#modeBadge").textContent="🟢 Server mode (yt-dlp ready)";
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
function classify(url){
 try{const u=new URL(url),h=u.hostname,p=u.pathname.toLowerCase(),q=u.search;
  if(url.startsWith("magnet:"))return{type:"🧲 Magnet",kind:"magnet"};
  if(/youtube\.com|youtu\.be/.test(h))return{type:"▶️ YouTube",kind:"youtube"};
  if(/instagram/.test(h))return{type:"📸 Instagram",kind:"social"};
  if(/tiktok|twitter\.com|x\.com|facebook|vimeo/.test(h))return{type:"🎬 Social video",kind:"social"};
  const ext=p.split(".").pop();
  const map={mp4:["🎬 Video","video"],webm:["🎬 Video","video"],mov:["🎬 Video","video"],mkv:["🎬 Video","video"],mp3:["🎵 Audio","audio"],wav:["🎵 Audio","audio"],flac:["🎵 Audio","audio"],jpg:["🖼️ Image","image"],jpeg:["🖼️ Image","image"],png:["🖼️ Image","image"],gif:["🖼️ Image","image"],webp:["🖼️ Image","image"],avif:["🖼️ Image","image"],pdf:["📄 PDF","file"],zip:["🗜️ Archive","file"],rar:["🗜️ Archive","file"],apk:["📱 APK","file"],exe:["💿 App","file"],msi:["💿 App","file"],iso:["💿 Disc image","file"],txt:["📄 Text","file"],json:["📄 JSON","file"],csv:["📊 CSV","file"],docx:["📄 Document","file"],xlsx:["📊 Spreadsheet","file"],pptx:["📊 Slides","file"]};
  if(map[ext])return{type:map[ext][0],kind:map[ext][1],ext};
  return{type:"🌐 Web link",kind:"web",ext};
 }catch{return{type:"🧲 Magnet / link",kind:"magnet"}}
}
function saveHist(item){historyData.unshift(item);historyData=historyData.slice(0,100);localStorage.setItem("lv_history",JSON.stringify(historyData));renderHist()}
function renderHist(){
 const el=$("#historyList");el.innerHTML="";$("#count").textContent=historyData.length?`(${historyData.length})`:"";
 $("#emptyHist").style.display=historyData.length?"none":"block";
 historyData.forEach((h,i)=>{
  const d=document.createElement("div");d.className="item";
  d.innerHTML=`<img src="https://www.google.com/s2/favicons?domain=${h.host}&sz=64" onerror="this.style.display='none'"><div class="grow"><b>${h.name}</b><span>${h.type} · ${h.date}</span></div>`;
  const b=document.createElement("button");b.className="primary small";b.textContent="⬇️ Again";b.onclick=()=>downloadURL(h.url,h.name);
  const x=document.createElement("button");x.className="ghost small";x.textContent="✕";x.onclick=()=>{historyData.splice(i,1);localStorage.setItem("lv_history",JSON.stringify(historyData));renderHist()};
  d.append(b,x);el.append(d);
 });
}
function analyze(raw){
 const url=raw.trim();if(!url)return toast("Paste a link first 🔗");
 const fixed=/^https?:|magnet:/i.test(url)?url:"https://"+url;
 const c=classify(fixed);let host="",name=fixed;
 try{const u=new URL(fixed);host=u.hostname;name=decodeURIComponent(u.pathname.split("/").filter(Boolean).pop()||u.search||host)}catch{}
 current={url:fixed,...c,host,name};
 $("#result").classList.remove("hidden");
 $("#favicon").src=`https://www.google.com/s2/favicons?domain=${host}&sz=128`;
 $("#title").textContent=name.length>60?name.slice(0,60)+"…":name;
 $("#host").textContent=host||"magnet link";$("#typeBadge").textContent=c.type;$("#urlText").textContent=fixed;
 $("#progressWrap").classList.add("hidden");
 const note=$("#note");
 if(c.kind==="youtube"||c.kind==="social")note.textContent=SERVER?"Server mode: this will download with yt-dlp in your chosen format.":"ℹ️ Social/YouTube links need the local server for direct download (run: node server.js). In browser mode we'll try Open ↗ — or use direct media links for instant download.";
 else if(c.kind==="magnet")note.textContent="🧲 Magnet links can't download in a browser — open them in your torrent client (qBittorrent recommended).";
 else if(c.kind==="web")note.textContent="This looks like a webpage. If it points to a file we'll download it; otherwise we'll open it in a new tab.";
 else note.textContent="";
 $("#result").scrollIntoView({behavior:"smooth",block:"center"});
}
async function downloadURL(url,fallbackName){
 const c=classify(url);const fmt=document.querySelector('input[name=fmt]:checked')?.value||"best";
 const fname=fallbackName||current?.name||"download";
 if(c.kind==="magnet"){location.href=url;return toast("Opened in your torrent client 🧲")}
 if((c.kind==="youtube"||c.kind==="social")){
   if(SERVER){startDownload(`/api/download?url=${encodeURIComponent(url)}&format=${fmt}`);finishHist(url,fname,c);return}
   toast("▶️ Opening source — run local server for direct download");window.open(url,"_blank");return;
 }
 if(SERVER && fmt!=="best" && (c.kind==="video"||c.kind==="audio")){startDownload(`/api/download?url=${encodeURIComponent(url)}&format=${fmt}`);finishHist(url,fname,c);return}
 // Browser direct download with progress (works for CORS-enabled direct file links)
 $("#progressWrap").classList.remove("hidden");$("#barFill").style.width="5%";$("#progressText").textContent="Connecting…";
 try{
  const res=await fetch(url);if(!res.ok)throw 0;
  const total=+res.headers.get("content-length")||0;let loaded=0;const chunks=[];
  const reader=res.body.getReader();
  while(true){const{done,value}=await reader.read();if(done)break;chunks.push(value);loaded+=value.length;
    const pct=total?Math.round(loaded/total*100):Math.min(90,loaded/1024/50);
    $("#barFill").style.width=pct+"%";$("#progressText").textContent=`Downloading… ${pct}%  (${(loaded/1048576).toFixed(1)} MB${total?" / "+(total/1048576).toFixed(1)+" MB":""})`;}
  const blob=new Blob(chunks,{type:res.headers.get("content-type")||""});
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=fname.includes(".")?fname:fname+"."+(c.ext||"dat");a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  $("#barFill").style.width="100%";$("#progressText").textContent="✅ Done! Check your Downloads folder.";
  finishHist(url,a.download,c,true);toast("✅ Downloaded!");
 }catch(e){
  $("#progressText").textContent="Browser blocked direct download (CORS) — opening the link in a new tab instead…";
  window.open(url,"_blank");finishHist(url,fname,c);
 }
}
function startDownload(src){$("#progressWrap").classList.remove("hidden");$("#barFill").style.width="65%";$("#progressText").textContent="Server downloading via yt-dlp… this may take a moment ⏳";const a=document.createElement("a");a.href=src;a.download="";document.body.append(a);a.click();a.remove();setTimeout(()=>{$("#barFill").style.width="100%";$("#progressText").textContent="✅ Started — check Downloads. (Server mode)"},800)}
function finishHist(url,name,c,silent){saveHist({url,name,type:c.type||classify(url).type,date:new Date().toLocaleString(),host:(()=>{try{return new URL(url).hostname}catch{return""}})()});if(!silent)toast("⬇️ Download started")}
$("#form").addEventListener("submit",e=>{e.preventDefault();analyze($("#url").value)});
$("#downloadBtn").onclick=()=>current&&downloadURL(current.url);
$("#openBtn").onclick=()=>current&&window.open(current.url,"_blank");
$("#copyBtn").onclick=async()=>{if(current){await navigator.clipboard.writeText(current.url);toast("📋 Link copied")}};
$("#clearBtn").onclick=()=>{historyData=[];localStorage.removeItem("lv_history");renderHist();toast("History cleared")};
document.querySelectorAll(".chip").forEach(ch=>ch.onclick=()=>{$("#url").value=ch.dataset.url;analyze(ch.dataset.url)});
document.addEventListener("paste",e=>{const t=e.clipboardData.getData("text");if(t&&/^https?:|^magnet:/i.test(t.trim())){$("#url").value=t.trim();analyze(t)}});
const drop=$("#form");
["dragenter","dragover"].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.add("drag")}));
["dragleave","drop"].forEach(ev=>drop.addEventListener(ev,e=>{e.preventDefault();drop.classList.remove("drag")}));
drop.addEventListener("drop",e=>{const t=e.dataTransfer.getData("text");if(t){$("#url").value=t;analyze(t)}});
renderHist();
// Probe server once
if(!SERVER)fetch("/api/ping").then(r=>{if(r.ok){$("#modeBadge").textContent="🟢 Server mode (yt-dlp ready)"}}).catch(()=>{});
