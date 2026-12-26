const fs=require("fs"),path=require("path");const fl=fs.readdirSync("src",{recursive:true}).filter(f=>/\.tsx?$/.test(f)).map(f=>path.join("src",f)).filter(f=>fs.statSync(f).isFile());
const m=JSON.parse(fs.readFileSync("messages/en.json")),get=p=>p.split(".").reduce((o,k)=>o?.[k],m),used=new Set();
for(const f of fl){const s=fs.readFileSync(f,"utf8");const ns={};for(const x of s.matchAll(/const (\w+) = await getTranslations\((?:"([\w.]+)"|\{[^}]*namespace: "(\w+)")/g))(ns[x[1]]??=[]).push(x[2]||x[3]);
for(const x of s.matchAll(/const (\w+) = useTranslations\("([\w.]+)"\)/g))(ns[x[1]]??=[]).push(x[2]);
for(const v in ns)for(const x of s.matchAll(new RegExp("\\b"+v+"\\(([\"`])([^\"`]*)\\1","g"))){const p=x[2].split("${")[0].replace(/\.$/,"");const hit=ns[v].find(n=>get(p?n+"."+p:n)!==undefined);if(!hit)console.log("キーなし",f,ns[v],x[2]);else used.add(p?hit+"."+p:hit)}}
for(const n in m)for(const k in m[n])if(![...used].some(u=>u===n||u===n+"."+k||u.startsWith(n+"."+k+".")))console.log("未使用?",n+"."+k)
