/* Organon Info extra cards. No credentials in source or exported settings. */
"use strict";
window.OrganonExtras=(()=>{
const E=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const str=(v,d="",n=4000)=>typeof v==="string"?v.slice(0,n):d;
const num=(v,d,min,max)=>typeof v==="number"&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):d;
const url=v=>{try{const u=new URL(v);return ["https:","http:"].includes(u.protocol)&&!u.username&&!u.password?u.href:""}catch{return ""}};
const iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const dateTime=t=>Number.isFinite(Date.parse(t))?new Date(t).toLocaleString("en-GB"):"Time unknown";
const fmt=n=>Number.isFinite(n)?new Intl.NumberFormat("en-GB",{maximumFractionDigits:3}).format(n):"—";
const button=(name,fn)=>{const b=E("button",name);b.type="button";b.addEventListener("click",fn);return b};
const field=(parent,label,value,type="text")=>{const l=E("label",label),i=E("input");i.type=type;if(type==="number")i.step="any";i.value=value??"";l.append(i);parent.append(l);return i};
const select=(parent,label,options,value)=>{const l=E("label",label),s=E("select");for(const [v,n] of options)s.append(new Option(n,v));s.value=value;l.append(s);parent.append(l);return s};
const metric=(body,value,detail)=>{const box=E("div",undefined,"module-summary"),m=E("div",value,"metric");box.append(m);if(detail)box.append(E("p",detail,"muted"));body.append(box);return m};
const status=body=>{const p=E("p","","muted");p.setAttribute("role","status");body.append(p);return p};
const row=(body,a,b)=>{const r=E("div",undefined,"reference-row");r.append(E("strong",String(a??"—")),E("span",String(b??"—")));body.append(r);return r};
const link=(body,label,href)=>{const safe=url(href);if(!safe)return;const a=E("a",label);a.href=safe;a.target="_blank";a.rel="noopener noreferrer";body.append(a);return a};
const form=(body,fn)=>{const f=E("form",undefined,"extra-form");f.addEventListener("submit",e=>{e.preventDefault();fn()});body.append(f);return f};
const submit=(f,name)=>{const b=E("button",name);b.type="submit";f.append(b)};
const cached=new Map(),pending=new Map();
async function request(href,age=300000,kind="json",force=false){
 const key=kind+href,p=cached.get(key);if(!force&&p&&Date.now()-p.at<age)return p.data;
 if(pending.has(key))return pending.get(key);
 const promise=(async()=>{const r=await fetch(href,{signal:AbortSignal.timeout(15000),credentials:"omit"});if(!r.ok)throw Error("HTTP "+r.status);const data=kind==="text"?await r.text():await r.json();cached.set(key,{data,at:Date.now()});return data})().finally(()=>pending.delete(key));pending.set(key,promise);return promise;
}
const modules={};
function define(id,name,icon,description,defaults,clean,render){modules[id]={name,icon,pixel:"▦",description,defaults,clean,render}}
const safeDate=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))?v:"";
const safeTime=v=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)&&Number.isFinite(Date.parse(v))?v:"";
define("notes","Notes","📝","Local editable notepad.",()=>({text:""}),c=>({text:str(c?.text,"",50000)}),(b,c,change)=>{
 const t=E("textarea");t.value=c.text;t.placeholder="Write a note…";t.rows=6;t.setAttribute("aria-label","Notes");b.append(t);t.addEventListener("input",()=>change({text:t.value},false));
});
define("todo","To-do list","☑️","Saved tasks and completion checkboxes.",()=>({items:[]}),c=>({items:Array.isArray(c?.items)?c.items.slice(0,200).filter(x=>x&&typeof x.text==="string").map(x=>({text:str(x.text,"",500),done:!!x.done})):[]}),(b,c,change)=>{
 const list=E("div",undefined,"todo-list");b.append(list);for(const [i,t] of c.items.entries()){const r=E("div",undefined,"todo-row"),l=E("label"),cb=E("input");cb.type="checkbox";cb.checked=t.done;l.append(cb,E("span",t.text));cb.addEventListener("change",()=>{const items=c.items.map((x,j)=>j===i?{...x,done:cb.checked}:x);c.items=items;change({items},false);l.classList.toggle("completed",cb.checked)});l.classList.toggle("completed",t.done);r.append(l,button("×",()=>change({items:c.items.filter((_,j)=>j!==i)})));list.append(r)}
 let input;const f=form(b,()=>{if(input.value.trim())change({items:[...c.items,{text:input.value.trim(),done:false}]})});input=field(f,"New task","");submit(f,"Add task");
});
define("calculator","Calculator","🧮","Arithmetic calculator.",()=>({a:0,b:0,op:"+"}),c=>({a:num(c?.a,0,-1e15,1e15),b:num(c?.b,0,-1e15,1e15),op:["+","−","×","÷","%","^"].includes(c?.op)?c.op:"+"}),(b,c,change)=>{
 const m=metric(b,"0");let a,op,d;const f=form(b,()=>update());a=field(f,"First number",c.a,"number");a.step="any";op=select(f,"Operation",["+","−","×","÷","%","^"].map(x=>[x,x]),c.op);d=field(f,"Second number",c.b,"number");d.step="any";submit(f,"Calculate");
 function update(){const x=a.valueAsNumber,y=d.valueAsNumber,k=op.value;const n=k==="+"?x+y:k==="−"?x-y:k==="×"?x*y:k==="÷"?x/y:k==="%"?x%y:x**y;m.textContent=Number.isFinite(n)?fmt(n):"Undefined";if(Number.isFinite(x)&&Number.isFinite(y))change({a:x,b:y,op:k},false)}update();
});
const units={Length:{m:1,km:1000,cm:.01,mm:.001,mi:1609.344,ft:.3048,in:.0254},Mass:{kg:1,g:.001,lb:.45359237,oz:.028349523125},Volume:{L:1,mL:.001,"US gal":3.785411784,"US fl oz":.0295735295625},Temperature:{"°C":1,"°F":1,K:1}};
define("units","Unit converter","📏","Length, mass, volume and temperature conversion.",()=>({group:"Length",from:"km",to:"mi",amount:1}),c=>{const group=Object.hasOwn(units,c?.group)?c.group:"Length",keys=Object.keys(units[group]);return{group,from:keys.includes(c?.from)?c.from:keys[0],to:keys.includes(c?.to)?c.to:keys[1],amount:num(c?.amount,1,-1e15,1e15)}},(b,c,change)=>{
 const m=metric(b,"—");let group,from,to,amount;const f=form(b,()=>update());group=select(f,"Measurement",Object.keys(units).map(x=>[x,x]),c.group);from=select(f,"From",Object.keys(units[c.group]).map(x=>[x,x]),c.from);to=select(f,"To",Object.keys(units[c.group]).map(x=>[x,x]),c.to);amount=field(f,"Amount",c.amount,"number");amount.step="any";submit(f,"Convert");
 group.addEventListener("change",()=>{const keys=Object.keys(units[group.value]);for(const s of [from,to])s.replaceChildren(...keys.map(k=>new Option(k,k)));to.selectedIndex=1;update()});
 function update(){const g=group.value,x=amount.valueAsNumber,a=from.value,d=to.value;let n;if(g==="Temperature"){const cel=a==="°F"?(x-32)*5/9:a==="K"?x-273.15:x;n=d==="°F"?cel*9/5+32:d==="K"?cel+273.15:cel}else n=x*units[g][a]/units[g][d];m.textContent=fmt(n)+" "+d;if(Number.isFinite(x))change({group:g,from:a,to:d,amount:x},false)}update();
});
define("calendar","Calendar","🗓️","Monthly calendar with today highlighted.",()=>({month:iso(new Date()).slice(0,7)}),c=>({month:typeof c?.month==="string"&&/^\d{4}-(0[1-9]|1[0-2])$/.test(c.month)?c.month:iso(new Date()).slice(0,7)}),(b,c,change)=>{
 const [year,month]=c.month.split("-").map(Number),d=new Date(year,month-1,1),today=iso(new Date());const h=E("div",undefined,"extra-toolbar");
 const shift=n=>{const x=new Date(year,month-1+n,1);change({month:iso(x).slice(0,7)})};h.append(button("‹",()=>shift(-1)),E("strong",d.toLocaleDateString("en-GB",{month:"long",year:"numeric"})),button("›",()=>shift(1)),button("Today",()=>change({month:today.slice(0,7)})));b.append(h);
 const grid=E("div",undefined,"calendar-grid");for(const day of ["Mo","Tu","We","Th","Fr","Sa","Su"])grid.append(E("strong",day));const blank=(d.getDay()+6)%7;for(let i=0;i<blank;i++)grid.append(E("span",""));for(let i=1;i<=new Date(year,month,0).getDate();i++){const cell=E("span",String(i));if(iso(new Date(year,month-1,i))===today)cell.className="calendar-today";grid.append(cell)}b.append(grid);
});
const live=new Map();let audio=null;
function beep(){try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{});for(let i=0;i<3;i++){const o=audio.createOscillator(),g=audio.createGain();o.frequency.value=880;o.connect(g);g.connect(audio.destination);const t=audio.currentTime+i*.35;g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.25);o.start(t);o.stop(t+.26)}}catch{}}
function duration(ms){const s=Math.max(0,Math.ceil(ms/1000)),days=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60);return (days?days+"d ":"")+[h,m,s%60].map(n=>String(n).padStart(2,"0")).join(":")}
function liveNode(node,fn){live.set(node,fn);fn()}
function unlock(){try{if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)();audio.resume().catch(()=>{})}catch{}}
define("countdown","Countdown","⏳","Time remaining until an event.",()=>({title:"My event",target:""}),c=>({title:str(c?.title,"My event",100),target:safeTime(c?.target)}),(b,c,change)=>{
 const m=metric(b,"—",c.title);let name,target;const f=form(b,()=>change({title:name.value,target:target.value}));name=field(f,"Event",c.title);target=field(f,"Date and time",c.target,"datetime-local");submit(f,"Set countdown");liveNode(m,()=>m.textContent=c.target?duration(Date.parse(c.target)-Date.now()):"Set date");
});
define("timer","Timer / stopwatch","⏱️","Countdown timer and elapsed-time stopwatch.",()=>({mode:"timer",seconds:300,start:0,elapsed:0}),c=>({mode:c?.mode==="stopwatch"?"stopwatch":"timer",seconds:num(c?.seconds,300,1,86400),start:num(c?.start,0,0,Date.now()),elapsed:num(c?.elapsed,0,0,1e12)}),(b,c,change)=>{
 const m=metric(b,"00:00:00"),s=status(b),bar=E("div",undefined,"extra-toolbar");b.append(bar);const mode=select(b,"Mode",[["timer","Countdown"],["stopwatch","Stopwatch"]],c.mode),seconds=field(b,"Duration in seconds",c.seconds,"number");seconds.min="1";seconds.max="86400";seconds.disabled=c.mode==="stopwatch";
 mode.addEventListener("change",()=>change({...c,mode:mode.value,start:0,elapsed:0}));
 const elapsed=()=>c.elapsed+(c.start?Math.max(0,Date.now()-c.start):0);
 bar.append(button(c.start?"Pause":"Start",()=>{unlock();if(c.start)change({...c,start:0,elapsed:elapsed()});else{const secs=Math.max(1,Math.min(86400,seconds.valueAsNumber||c.seconds));change({...c,seconds:secs,start:Date.now(),elapsed:secs!==c.seconds?0:c.elapsed})}}),button("Reset",()=>change({...c,start:0,elapsed:0,seconds:seconds.valueAsNumber||c.seconds})));
 let rung=false;liveNode(m,()=>{const e=elapsed(),remaining=c.mode==="timer"?c.seconds*1000-e:e;m.textContent=duration(remaining);if(c.mode==="timer"&&c.start&&remaining<=0){s.textContent="Time is up";if(!rung){rung=true;beep();change({...c,start:0,elapsed:c.seconds*1000},false)}}});
});
define("alarm","Alarm","⏰","Local alarm while Organon Info is open.",()=>({title:"Alarm",target:"",armed:false}),c=>({title:str(c?.title,"Alarm",100),target:safeTime(c?.target),armed:c?.armed===true}),(b,c,change)=>{
 const m=metric(b,c.armed?"ARMED":"OFF",c.title),s=status(b);let title,target;const f=form(b,()=>{if(!safeTime(target.value)||Date.parse(target.value)<=Date.now()){s.textContent="Choose a future date and time.";return}unlock();change({title:title.value,target:target.value,armed:true})});title=field(f,"Alarm name",c.title);target=field(f,"Alarm time",c.target,"datetime-local");submit(f,"Arm alarm");b.append(button("Disarm",()=>change({...c,armed:false})),button("Test sound",()=>{unlock();beep()}),E("p","Keep this page open. Browser audio, sleep and background restrictions can delay or prevent alarms.","muted"));liveNode(m,()=>{m.textContent=c.armed?duration(Date.parse(c.target)-Date.now()):"OFF"});
});
function tick(state,serviceConfigs,save){
 for(const [node,fn] of live){if(!node.isConnected)live.delete(node);else try{fn()}catch{}}
 const alarmConfigs=[...state.overviews.flatMap(o=>[...o.cards,...(o.featured?[o.featured]:[])].filter(c=>c.type==="alarm").map(c=>c.config)),serviceConfigs.alarm].filter(Boolean);
 let changed=false;for(const c of alarmConfigs)if(c.armed&&safeTime(c.target)&&Date.parse(c.target)<=Date.now()){c.armed=false;changed=true;beep();const notice=document.getElementById("notice");if(notice)notice.textContent="Alarm: "+c.title;}
 if(changed)save();
}
define("bookmarks","Bookmarks","🔖","Custom website shortcuts.",()=>({links:""}),c=>({links:str(c?.links,"",20000)}),(b,c,change)=>{
 for(const line of c.links.split("\n")){const [name,...rest]=line.split("|"),u=rest.length?rest.join("|").trim():name.trim();if(url(u)){const r=E("p");link(r,rest.length?name.trim():u,u);b.append(r)}}const t=E("textarea");t.value=c.links;t.placeholder="Name | https://example.com";t.rows=4;t.setAttribute("aria-label","One bookmark per line");b.append(t,button("Save bookmarks",()=>change({links:t.value})));
});
define("slideshow","Image slideshow","🖼️","Cycle through selected image URLs.",()=>({images:"",seconds:10}),c=>({images:str(c?.images,"",20000),seconds:num(c?.seconds,10,2,300)}),(b,c,change)=>{
 const urls=c.images.split("\n").map(x=>url(x.trim())).filter(Boolean);let index=0,at=Date.now();const img=E("img");img.className="slideshow-image";img.alt="Slideshow image";img.referrerPolicy="no-referrer";const counter=E("p","","muted");function show(){if(urls.length){img.src=urls[index];counter.textContent=(index+1)+" / "+urls.length}else counter.textContent="Enter image URLs below."}if(urls.length)b.append(img);b.append(counter,button("Previous",()=>{if(urls.length){index=(index+urls.length-1)%urls.length;at=Date.now();show()}}),button("Next",()=>{if(urls.length){index=(index+1)%urls.length;at=Date.now();show()}}));show();liveNode(counter,()=>{if(urls.length>1&&Date.now()-at>=c.seconds*1000){index=(index+1)%urls.length;at=Date.now();show()}});
 const t=E("textarea");t.value=c.images;t.rows=3;t.placeholder="One HTTPS image URL per line";b.append(t);const sec=field(b,"Seconds per image",c.seconds,"number");b.append(button("Save slideshow",()=>change({images:t.value,seconds:sec.valueAsNumber})));
});
define("webpage","Embedded webpage","🌐","Embed a compatible external HTTPS page.",()=>({url:""}),c=>({url:url(c?.url)}),(b,c,change)=>{
 if(c.url){const frame=E("iframe");frame.src=c.url;frame.title="Embedded webpage";frame.loading="lazy";frame.setAttribute("sandbox","allow-scripts allow-forms allow-popups");frame.referrerPolicy="no-referrer";b.append(frame);link(b,"Open website directly ↗",c.url)}const i=field(b,"Website URL",c.url,"url");b.append(button("Load webpage",()=>change({url:i.value})),E("p","Some sites prohibit embedding; use the direct link instead.","muted"));
});
function queryModule(id,name,icon,description,defaults,fields,clean,load,source,sourceURL,age=300000){
 define(id,name,icon,description,defaults,clean,(b,c,change)=>{
   const out=E("div",undefined,"extra-results");b.append(out);const s=status(b);
   let inputs=[];const f=form(b,()=>{const v={...c};fields.forEach(([key,label,type],i)=>v[key]=type==="number"?inputs[i].valueAsNumber:inputs[i].value.trim());change(v)});
   f.classList.add("card-config");inputs=fields.map(([key,label,type])=>field(f,label,c[key],type||"text"));if(fields.length)submit(f,"Apply");else f.hidden=true;
   const refresh=button("Refresh",()=>update(true));b.append(refresh);if(sourceURL){const p=E("p",undefined,"muted");link(p,source,sourceURL);b.append(p)}
   async function update(force=false){if(refresh.disabled)return;s.textContent="Loading…";refresh.disabled=true;const temp=E("div");try{await load(c,temp,force,age);if(!out.isConnected)return;out.replaceChildren(...temp.childNodes);b.organReport?.(out.textContent);s.textContent="Updated "+new Date().toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}catch(e){if(out.isConnected)s.textContent="Unavailable: "+e.message+(out.childNodes.length?" · Previous data shown.":"")}finally{refresh.disabled=false}}b.organRefresh=()=>update(false);update();
 });
 modules[id].refreshable=true;
}
const locationDefaults=()=>({lat:52.52,lon:13.405});
const locationClean=c=>({lat:num(c?.lat,52.52,-90,90),lon:num(c?.lon,13.405,-180,180)});
const locationFields=[["lat","Latitude","number"],["lon","Longitude","number"]];
function locationQuery(c,extra){return new URLSearchParams({latitude:c.lat,longitude:c.lon,...extra})}
queryModule("air","Air quality","🍃","European AQI, particulate matter, UV and pollen forecast.",locationDefaults,locationFields,locationClean,async(c,b,force,age)=>{
 const fields="european_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,uv_index,grass_pollen,birch_pollen";const d=await request("https://air-quality-api.open-meteo.com/v1/air-quality?"+locationQuery(c,{current:fields,timezone:"auto"}),age,"json",force);if(!d.current)throw Error("No forecast returned");metric(b,fmt(d.current.european_aqi),"European AQI · model forecast");for(const [k,v] of Object.entries(d.current))if(k!=="time"&&k!=="interval"&&k!=="european_aqi")row(b,k.replaceAll("_"," "),v==null?"Unavailable":fmt(v)+" "+(d.current_units?.[k]||""));
},"Open-Meteo / CAMS ENSEMBLE","https://open-meteo.com/en/docs/air-quality-api",600000);
queryModule("astronomy","Astronomy","🌙","Local sunrise, sunset, daylight and approximate moon phase.",locationDefaults,locationFields,locationClean,async(c,b,force,age)=>{
 const d=await request("https://api.open-meteo.com/v1/forecast?"+locationQuery(c,{daily:"sunrise,sunset,daylight_duration",forecast_days:"1",timezone:"auto"}),age,"json",force);if(!d.daily?.sunrise?.length)throw Error("No solar data returned");
 const cycle=29.530588853,days=(Date.now()-Date.UTC(2000,0,6,18,14))/86400000,phase=((days%cycle)+cycle)%cycle;const names=["New moon","Waxing crescent","First quarter","Waxing gibbous","Full moon","Waning gibbous","Last quarter","Waning crescent"],i=Math.round(phase/cycle*8)%8;metric(b,["🌑","🌒","🌓","🌔","🌕","🌖","🌗","🌘"][i],names[i]+" · approximate");row(b,"Sunrise",d.daily.sunrise[0].split("T")[1]);row(b,"Sunset",d.daily.sunset[0].split("T")[1]);row(b,"Daylight",fmt(d.daily.daylight_duration[0]/3600)+" h");row(b,"Moon illumination",fmt((1-Math.cos(2*Math.PI*phase/cycle))*50)+"% (approx.)");
},"Solar data: Open-Meteo","https://open-meteo.com/",3600000);
const rssClean=c=>({url:url(c?.url),limit:Math.round(num(c?.limit,8,1,30))});
async function rss(c,b,force,age){if(!c.url){b.append(E("p","Enter an RSS or Atom feed URL."));return}const xml=await request(c.url,age,"text",force),doc=new DOMParser().parseFromString(xml,"application/xml");if(doc.querySelector("parsererror"))throw Error("Invalid RSS or Atom response");const items=[...doc.querySelectorAll("item, entry")].slice(0,c.limit);if(!items.length){b.append(E("p","No feed items returned."));return}for(const item of items){const title=item.querySelector("title")?.textContent||"Untitled",a=item.querySelector("link"),p=E("p");if(!link(p,title,a?.getAttribute("href")||a?.textContent))p.textContent=title;b.append(p);const date=item.querySelector("pubDate, published, updated")?.textContent;if(date)b.append(E("small",dateTime(date)))}}
queryModule("news","News","📰","Headline feed from a configurable news source.",()=>({url:"https://www.tagesschau.de/xml/rss2/",limit:8}),[["url","News RSS URL","url"],["limit","Items","number"]],rssClean,rss,"Tagesschau RSS (default)","https://www.tagesschau.de/",600000);
queryModule("rss","Custom RSS","📡","Read any browser-accessible RSS or Atom feed.",()=>({url:"",limit:8}),[["url","RSS / Atom URL","url"],["limit","Items","number"]],rssClean,rss,"","",600000);
queryModule("television","Television","📺","TVmaze programme schedule by country and date.",()=>({country:"DE",date:iso(new Date())}),[["country","Country code"],["date","Date","date"]],c=>({country:/^[A-Z]{2}$/.test(str(c?.country).toUpperCase())?c.country.toUpperCase():"DE",date:safeDate(c?.date)||iso(new Date())}),async(c,b,force,age)=>{
 const d=await request("https://api.tvmaze.com/schedule?"+new URLSearchParams({country:c.country,date:c.date}),age,"json",force);if(!Array.isArray(d))throw Error("Unexpected schedule");metric(b,String(d.length),"Episodes listed");for(const x of d.slice(0,40)){const r=row(b,x.airtime||"—",(x.show?.name||"")+" · "+(x.name||""));if(x.url)link(r,"↗",x.url)}
},"TVmaze","https://www.tvmaze.com/",3600000);
queryModule("earthquakes","Earthquakes","🌍","Recent worldwide earthquakes from USGS.",()=>({period:"day"}),[["period","Feed period (hour, day, week, month)"]],c=>({period:["hour","day","week","month"].includes(c?.period)?c.period:"day"}),async(c,b,force,age)=>{
 const d=await request("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_"+c.period+".geojson",age,"json",force);if(!Array.isArray(d.features))throw Error("Unexpected earthquake feed");metric(b,String(d.features.length),"Recorded events · past "+c.period);const sorted=d.features.slice().sort((a,b)=>b.properties.mag-a.properties.mag);for(const f of sorted.slice(0,30)){const p=f.properties,r=row(b,"M "+fmt(p.mag),p.place||"Unknown location");link(r,"Map / details ↗",p.url)}
},"USGS earthquake feed","https://earthquake.usgs.gov/earthquakes/map/",300000);
queryModule("music","Music","🎵","Artist release search using MusicBrainz.",()=>({artist:""}),[["artist","Artist name"]],c=>({artist:str(c?.artist,"",120)}),async(c,b,force,age)=>{
 if(!c.artist.trim()){b.append(E("p","Enter an artist to find releases."));return}const d=await request("https://musicbrainz.org/ws/2/release-group/?"+new URLSearchParams({query:'artist:"'+c.artist.replaceAll('"',"")+'"',fmt:"json",limit:"25"}),age,"json",force);if(!Array.isArray(d["release-groups"]))throw Error("Unexpected MusicBrainz response");const items=d["release-groups"].slice().sort((a,b)=>(b["first-release-date"]||"").localeCompare(a["first-release-date"]||""));for(const r of items){const rr=row(b,r["first-release-date"]||"Undated",r.title+" · "+(r["primary-type"]||"Release"));link(rr,"↗","https://musicbrainz.org/release-group/"+r.id)}if(!items.length)b.append(E("p","No releases found."));
},"MusicBrainz","https://musicbrainz.org/",3600000);
queryModule("groceries","Groceries / prices","🛒","Barcode product information and observed prices.",()=>({barcode:""}),[["barcode","Product barcode"]],c=>({barcode:/^\d{8,14}$/.test(str(c?.barcode))?c.barcode:""}),async(c,b,force,age)=>{
 if(!c.barcode){b.append(E("p","Enter the product barcode."));return}const d=await request("https://world.openfoodfacts.org/api/v2/product/"+c.barcode+"?fields=product_name,brands,quantity,nutriscore_grade,image_front_small_url,nutriments",age,"json",force);if(d.status!==1||!d.product)throw Error("Product not found");const p=d.product;metric(b,p.product_name||"Product",p.brands||"");row(b,"Quantity",p.quantity);row(b,"Nutri-score",p.nutriscore_grade||"Unknown");if(p.nutriments)row(b,"Energy / 100 g",fmt(p.nutriments["energy-kcal_100g"])+" kcal");if(url(p.image_front_small_url)){const i=E("img");i.src=p.image_front_small_url;i.alt=p.product_name||"Product image";i.className="product-photo";b.append(i)}const pr=E("p");link(pr,"Compare observed prices ↗","https://prices.openfoodfacts.org/products/"+c.barcode);b.append(pr);
},"Open Food Facts / Open Prices","https://world.openfoodfacts.org/",3600000);
queryModule("traffic","Traffic","🚧","German motorway roadworks and closure notices.",()=>({road:"A100"}),[["road","Motorway (e.g. A100)"]],c=>({road:/^A\d{1,3}$/.test(str(c?.road).toUpperCase())?c.road.toUpperCase():"A100"}),async(c,b,force,age)=>{
 const base="https://verkehr.autobahn.de/o/autobahn/"+c.road+"/services/";const data=await Promise.all([request(base+"roadworks",age,"json",force),request(base+"closure",age,"json",force)]);for(const [i,d] of data.entries()){const key=i?"closure":"roadworks",rows=d[key];if(!Array.isArray(rows))throw Error("Unexpected "+key+" response");b.append(E("h3",(i?"Closures":"Roadworks")+" · "+rows.length));for(const r of rows.slice(0,20))row(b,r.title||c.road,Array.isArray(r.description)?r.description.join(" · "):r.subtitle||r.description||"See motorway service")}
},"Autobahn GmbH","https://www.autobahn.de/",300000);
queryModule("warnings","Emergency warnings","⚠️","NINA civil-protection alerts for a German region.",()=>({region:"110000000000"}),[["region","12-digit regional key (ARS)"]],c=>({region:/^\d{12}$/.test(str(c?.region))?c.region:"110000000000"}),async(c,b,force,age)=>{
 const d=await request("https://warnung.bund.de/api31/dashboard/"+c.region+".json",age,"json",force);if(!Array.isArray(d))throw Error("Unexpected warnings response");metric(b,String(d.length),"Warnings returned · not an official alert replacement");for(const w of d)row(b,w.payload?.data?.severity||w.severity||"Warning",w.i18nTitle?.de||w.payload?.data?.headline||w.headline||w.id||"See NINA");if(!d.length)b.append(E("p","No warnings returned for this region at the last request."));
},"Official warning portal","https://warnung.bund.de/",300000);
queryModule("energy","Energy","⚡","Day-ahead wholesale electricity prices, not household tariffs.",()=>({zone:"DE-LU"}),[["zone","Bidding zone (e.g. DE-LU)"]],c=>({zone:/^[A-Z]{2}(?:-[A-Z]{2}){0,2}$/.test(str(c?.zone))?c.zone:"DE-LU"}),async(c,b,force,age)=>{
 const today=iso(new Date());const d=await request("https://api.energy-charts.info/price?"+new URLSearchParams({bzn:c.zone,start:today,end:today}),age,"json",force);if(!Array.isArray(d.price)||!Array.isArray(d.unix_seconds))throw Error("Unexpected price response");const now=Date.now()/1000,idx=d.unix_seconds.findLastIndex(t=>t<=now);metric(b,fmt(d.price[idx]),"EUR/MWh · "+c.zone);for(let i=Math.max(0,idx);i<Math.min(d.price.length,idx+12);i++)row(b,new Date(d.unix_seconds[i]*1000).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}),fmt(d.price[i])+" €/MWh");
},"Fraunhofer ISE Energy-Charts","https://energy-charts.info/",900000);
queryModule("space","Space launches","🚀","Upcoming space launches from Launch Library 2.",()=>({}),[],()=>({}),async(c,b,force,age)=>{
 const d=await request("https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=10",age,"json",force);if(!Array.isArray(d.results))throw Error("Unexpected launch response");for(const x of d.results)row(b,dateTime(x.net),x.name+" · "+(x.status?.abbrev||""));if(!d.results.length)b.append(E("p","No upcoming launches returned."));
},"The Space Devs","https://thespacedevs.com/",3600000);
queryModule("flights","Aircraft","✈️","Nearby live aircraft position reports, subject to API access.",locationDefaults,locationFields,locationClean,async(c,b,force,age)=>{
 const p=new URLSearchParams({lamin:Math.max(-90,c.lat-1),lamax:Math.min(90,c.lat+1),lomin:Math.max(-180,c.lon-1),lomax:Math.min(180,c.lon+1)}),d=await request("https://opensky-network.org/api/states/all?"+p,age,"json",force);if(!Object.hasOwn(d,"states"))throw Error("Unexpected aircraft response");const rows=Array.isArray(d.states)?d.states:[];metric(b,String(rows.length),"Reported aircraft in local area");for(const a of rows.slice(0,30))row(b,String(a[1]||a[0]).trim(),a[2]+" · "+(a[8]?"On ground":fmt(a[7])+" m · "+fmt(a[9]*3.6)+" km/h"));
},"OpenSky Network · anonymous access limits","https://opensky-network.org/",120000);
queryModule("countries","Country statistics","🌎","Country information and recent population statistics from World Bank.",()=>({code:"DE"}),[["code","Country code (ISO)"]],c=>({code:/^[A-Z]{2,3}$/.test(str(c?.code).toUpperCase())?c.code.toUpperCase():"DE"}),async(c,b,force,age)=>{
 const [d,p]=await Promise.all([request("https://api.worldbank.org/v2/country/"+c.code+"?format=json",age,"json",force),request("https://api.worldbank.org/v2/country/"+c.code+"/indicator/SP.POP.TOTL?format=json&mrnev=1",age,"json",force)]);const country=d?.[1]?.[0],pop=p?.[1]?.[0];if(!country)throw Error("Country not found");metric(b,country.name,country.iso2Code);row(b,"Capital",country.capitalCity);row(b,"Region",country.region?.value);row(b,"Population",pop?.value==null?"Unavailable":fmt(pop.value)+" ("+pop.date+")");
},"World Bank open data","https://data.worldbank.org/",86400000);
define("internet","Internet status","📶","Browser connectivity and manual HTTPS endpoint check.",()=>({url:"https://api.open-meteo.com/"}),c=>({url:url(c?.url)}),(b,c,change)=>{
 const m=metric(b,navigator.onLine?"ONLINE":"OFFLINE","Browser network status"),s=status(b),i=field(b,"Endpoint",c.url,"url");b.append(button("Save endpoint",()=>change({url:i.value})),button("Check connection",async()=>{if(!url(i.value)){s.textContent="Enter a valid URL.";return}try{const start=performance.now(),r=await fetch(i.value,{signal:AbortSignal.timeout(10000),credentials:"omit"});s.textContent="HTTP "+r.status+" · "+Math.round(performance.now()-start)+" ms"}catch(e){s.textContent="Unable to verify (network or cross-origin restriction)."}}));liveNode(m,()=>m.textContent=navigator.onLine?"ONLINE":"OFFLINE");
});

queryModule("iss","ISS tracker","🛰️","International Space Station position, altitude and speed.",()=>({}),[],()=>({}),async(c,b,force,age)=>{
 const d=await request("https://api.wheretheiss.at/v1/satellites/25544",age,"json",force);
 if(!Number.isFinite(d.latitude)||!Number.isFinite(d.longitude))throw Error("Position not returned");
 metric(b,fmt(d.altitude)+" km","Altitude");row(b,"Speed",fmt(d.velocity)+" km/h");row(b,"Latitude",fmt(d.latitude));row(b,"Longitude",fmt(d.longitude));row(b,"Visibility",d.visibility);
 link(b,"Position on map ↗","https://www.openstreetmap.org/?mlat="+d.latitude+"&mlon="+d.longitude+"#map=4/"+d.latitude+"/"+d.longitude);
},"Where the ISS at?","https://wheretheiss.at/",60000);
queryModule("apod","Astronomy picture","🌌","NASA Astronomy Picture of the Day (demo access).",()=>({}),[],()=>({}),async(c,b,force,age)=>{
 const d=await request("https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY&thumbs=true",age,"json",force);if(!d.title)throw Error("No picture returned");
 b.append(E("h3",d.title),E("small",d.date||""));
 const src=d.media_type==="image"?d.url:d.thumbnail_url;if(url(src)){const img=E("img");img.src=src;img.alt=d.title;img.className="slideshow-image";b.append(img)}
 b.append(E("p",d.explanation||""));if(d.copyright)b.append(E("small","Copyright: "+d.copyright));link(b,"NASA APOD ↗","https://apod.nasa.gov/");
},"NASA · demo quota","https://api.nasa.gov/",86400000);
queryModule("research","Wikipedia search","📚","Search Wikipedia articles.",()=>({query:""}),[["query","Search term"]],c=>({query:str(c?.query,"",160)}),async(c,b,force,age)=>{
 if(!c.query){b.append(E("p","Enter a search term."));return}
 const d=await request("https://en.wikipedia.org/w/api.php?"+new URLSearchParams({action:"query",list:"search",srsearch:c.query,srlimit:"15",format:"json",origin:"*"}),age,"json",force);
 if(!Array.isArray(d.query?.search))throw Error("No search results returned");
 for(const r of d.query.search){const p=E("p");link(p,r.title,"https://en.wikipedia.org/?curid="+r.pageid);b.append(p)}
},"Wikipedia / Wikimedia","https://en.wikipedia.org/",600000);
const amenities=["restaurant","cafe","pharmacy","supermarket","cinema","bank","fuel","toilets"];
queryModule("places","Nearby places","📍","Search OpenStreetMap amenities around selected coordinates.",()=>({...locationDefaults(),category:"restaurant",radius:1000}),[...locationFields,["category","Amenity (restaurant, cafe, pharmacy, cinema, bank, fuel, toilets)"],["radius","Radius in metres","number"]],c=>({...locationClean(c),category:amenities.includes(c?.category)?c.category:"restaurant",radius:Math.round(num(c?.radius,1000,100,5000))}),async(c,b,force,age)=>{
 const selector=c.category==="supermarket"?'["shop"="supermarket"]':'["amenity"="'+c.category+'"]';
 const q="[out:json][timeout:12];nwr"+selector+"(around:"+c.radius+","+c.lat+","+c.lon+");out center 30;";
 const d=await request("https://overpass-api.de/api/interpreter?"+new URLSearchParams({data:q}),age,"json",force);if(!Array.isArray(d.elements))throw Error("Unexpected map response");
 metric(b,String(d.elements.length),"Places returned (up to 30)");for(const v of d.elements){const t=v.tags||{},r=row(b,t.name||c.category,t.opening_hours||"Hours not recorded");link(r,"Map ↗","https://www.openstreetmap.org/"+v.type+"/"+v.id)}
},"© OpenStreetMap contributors","https://www.openstreetmap.org/copyright",3600000);
queryModule("prices","Open Prices","🏷️","Crowdsourced price observations for a product barcode.",()=>({barcode:""}),[["barcode","Product barcode"]],c=>({barcode:/^\d{8,14}$/.test(str(c?.barcode))?c.barcode:""}),async(c,b,force,age)=>{
 if(!c.barcode){b.append(E("p","Enter a product barcode."));return}
 const d=await request("https://prices.openfoodfacts.org/api/v1/prices?"+new URLSearchParams({product_code:c.barcode,size:"20",order_by:"-date"}),age,"json",force);const rows=Array.isArray(d.items)?d.items:Array.isArray(d.results)?d.results:null;if(!rows)throw Error("Unexpected price response");
 metric(b,String(rows.length),"Reported observations, not guaranteed current prices");for(const p of rows)row(b,p.price+" "+(p.currency||""),(p.date||"")+" · "+(p.location?.osm_name||p.location?.osm_address_city||p.price_per||"Location not supplied"));
 link(b,"Open Prices product ↗","https://prices.openfoodfacts.org/products/"+c.barcode);
},"Open Prices","https://prices.openfoodfacts.org/",3600000);
// Credentials are deliberately held in memory only, never included in card configuration or exports.
const sessionKeys=new Map();
function keyedModule(id,name,icon,description,defaults,clean,fields,keyLabel,load,provider,providerURL){
 define(id,name,icon,description,defaults,clean,(b,c,change)=>{
 const out=E("div",undefined,"extra-results");b.append(out);const s=status(b);
 const f=E("form",undefined,"extra-form");b.append(f);const inputs=fields.map(([k,label])=>field(f,label,c[k]||""));
 const key=field(f,keyLabel,sessionKeys.get(id)||"","password");key.autocomplete="off";key.required=true;
 submit(f,"Connect / refresh");link(b,provider,providerURL);
 b.append(E("p","Use your own authorised provider credential. It is held for this open page only and is not saved or exported. Provider browser access may be restricted.","muted"));
 async function update(cfg,token){s.textContent="Loading…";try{const temp=E("div");await load(cfg,temp,token);if(!out.isConnected)return;out.replaceChildren(...temp.childNodes);s.textContent="Updated "+new Date().toLocaleTimeString("en-GB")}catch(e){if(out.isConnected)s.textContent="Unavailable: "+e.message}}
 f.addEventListener("submit",e=>{e.preventDefault();const token=key.value.trim();if(!token)return;sessionKeys.set(id,token);const cfg=clean(Object.fromEntries(fields.map(([k],i)=>[k,inputs[i].value.trim()])));change(cfg,false);update(cfg,token)});
 if(sessionKeys.has(id)&&(!fields.length||fields.every(([k])=>c[k])))update(c,sessionKeys.get(id));else s.textContent="Provider credential required.";
 });
}
async function authJSON(href,headers={}){const r=await fetch(href,{headers,signal:AbortSignal.timeout(15000),credentials:"omit"});if(!r.ok)throw Error("HTTP "+r.status);return r.json()}
keyedModule("cinema","Cinema","🎬","Upcoming films from TMDB.",()=>({region:"DE"}),c=>({region:/^[A-Z]{2}$/.test(str(c?.region).toUpperCase())?c.region.toUpperCase():"DE"}),[["region","Release region"]],"TMDB API read access token",async(c,b,k)=>{
 const d=await authJSON("https://api.themoviedb.org/3/movie/upcoming?"+new URLSearchParams({region:c.region,language:"en-US"}),{Authorization:"Bearer "+k});if(!Array.isArray(d.results))throw Error("Unexpected film response");
 for(const x of d.results){const r=row(b,x.release_date||"Date TBA",x.title);link(r,"↗","https://www.themoviedb.org/movie/"+x.id)}
 b.append(E("small","This product uses the TMDB API but is not endorsed or certified by TMDB."));
},"TMDB developer access","https://developer.themoviedb.org/docs/authentication-application");
keyedModule("events","Events","🎟️","Ticketmaster event discovery by city.",()=>({city:"Berlin"}),c=>({city:str(c?.city,"Berlin",100)||"Berlin"}),[["city","City"]],"Ticketmaster Discovery API key",async(c,b,k)=>{
 const d=await authJSON("https://app.ticketmaster.com/discovery/v2/events.json?"+new URLSearchParams({apikey:k,city:c.city,size:"20",sort:"date,asc"}));const rows=d._embedded?.events||[];metric(b,String(rows.length),"Upcoming events returned");
 for(const x of rows){const r=row(b,x.dates?.start?.localDate||"Date TBA",x.name+" · "+(x._embedded?.venues?.[0]?.name||""));link(r,"↗",x.url)}
},"Ticketmaster developer access","https://developer.ticketmaster.com/");
keyedModule("parcels","Parcel tracking","📦","Track authorised DHL shipments.",()=>({tracking:""}),c=>({tracking:str(c?.tracking,"",100)}),[["tracking","Tracking number"]],"DHL Shipment Tracking API key",async(c,b,k)=>{
 if(!c.tracking)throw Error("Enter a tracking number");
 const d=await authJSON("https://api-eu.dhl.com/track/shipments?"+new URLSearchParams({trackingNumber:c.tracking}),{"DHL-API-Key":k});if(!Array.isArray(d.shipments))throw Error("Unexpected shipment response");
 for(const s of d.shipments){metric(b,s.status?.status||s.status?.statusCode||"Shipment",s.id);for(const x of (s.events||[]).slice(0,20))row(b,dateTime(x.timestamp),x.description||x.statusCode||"Update")}
},"DHL developer access","https://developer.dhl.com/api-reference/shipment-tracking");

return {modules,tick};
})();
