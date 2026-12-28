// LinkVault local server — zero dependencies. Run: node server.js  ->  http://localhost:3030
// Downloads YouTube/social/direct files via yt-dlp when installed, else proxies direct files.
// Install yt-dlp (one time):  winget install yt-dlp.yt-dlp   OR   pip install yt-dlp   OR download from yt-dlp.github.io
const http=require("http"),fs=require("fs"),path=require("path"),{spawn}=require("child_process"),os=require("os");
const PORT=3030, OUT=path.join(os.homedir(),"Downloads");
const MIME={".html":"text/html",".css":"text/css",".js":"text/javascript",".json":"application/json",".png":"image/png",".ico":"image/x-icon"};
function hasYtDlp(){return new Promise(r=>{const p=spawn(process.platform==="win32"?"yt-dlp":"yt-dlp",["--version"]);p.on("error",()=>r(false));p.on("close",c=>r(c===0))})}
const server=http.createServer(async(req,res)=>{
 const u=new URL(req.url,`http://localhost:${PORT}`);
 if(u.pathname==="/api/ping"){res.writeHead(200,{"Content-Type":"application/json"});return res.end(JSON.stringify({ok:true,ytDlp:await hasYtDlp()}))}
 if(u.pathname==="/api/download"){
   const url=u.searchParams.get("url"),fmt=u.searchParams.get("format")||"best";
   if(!url){res.writeHead(400);return res.end("missing url")}
   if(await hasYtDlp()){
     const args=["--no-playlist","-o",path.join(OUT,"%(title)s.%(ext)s")];
     if(fmt==="mp3")args.push("--extract-audio","--audio-format","mp3");
     else if(fmt==="mp4")args.push("-f","bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]/b");
     else if(fmt==="webm")args.push("-f","bv*[ext=webm]+ba[ext=webm]/b[ext=webm]/b");
     args.push(url);
     res.writeHead(200,{"Content-Type":"text/plain"});res.write(`Downloading to ${OUT} via yt-dlp…\n`);
     const p=spawn(process.platform==="win32"?"yt-dlp":"yt-dlp",args);
     p.stdout.on("data",d=>res.write(d));p.stderr.on("data",d=>res.write(d));
     p.on("close",c=>{res.write(`\nDone (exit ${c}). Check your Downloads folder.`);res.end()});
     return;
   }
   // Fallback: proxy direct file
   try{const r=await fetch(url);res.writeHead(r.status,{"Content-Type":r.headers.get("content-type")||"application/octet-stream","Content-Disposition":`attachment; filename="download"`});
     const buf=Buffer.from(await r.arrayBuffer());res.end(buf);}catch(e){res.writeHead(502);res.end("Download failed: "+e.message)}
   return;
 }
 // Static files
 const file=path.join(__dirname,u.pathname==="/"?"index.html":u.pathname);
 if(!file.startsWith(__dirname)||!fs.existsSync(file)){res.writeHead(404);return res.end("Not found")}
 res.writeHead(200,{"Content-Type":MIME[path.extname(file)]||"application/octet-stream"});
 fs.createReadStream(file).pipe(res);
});
server.listen(PORT,async()=>{console.log(`\n⬇️  LinkVault running at http://localhost:${PORT}`);console.log(`   yt-dlp: ${await hasYtDlp()?"✅ installed (YouTube/social ready)":"⚠️  not found — direct files still work. Install: winget install yt-dlp.yt-dlp"}\n   Downloads go to your Downloads folder.\n`)});
