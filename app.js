"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const el = (tag, text, cls) => {const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
  const STORE="organon-info-settings-v1";
  const themes={
    organon:{name:"Organon Default",colors:{bg:"#181919",card:"#292A24",primary:"#E0A360",secondary:"#896B49",accent:"#75B2DE",text:"#F0EBCB",muted:"#C0BBA6",border:"#896B49",signal:"#75B2DE"}},
    lcars:{name:"LCARS 2400",colors:{bg:"#000000",card:"#000000",primary:"#313748",secondary:"#53596C",accent:"#80C8EC",text:"#9FA5B8",muted:"#9FA5B8",border:"#53596C",signal:"#D55138"}},
    pixel:{name:"8-bit",colors:{bg:"#012318",card:"#195532",primary:"#6DBA68",secondary:"#195532",accent:"#D6F7B0",text:"#D6F7B0",muted:"#A6D99A",border:"#6DBA68",signal:"#D6F7B0"}},
    neon:{name:"Modern Neon",colors:{bg:"#121A26",card:"#251E49",primary:"#4376E9",secondary:"#7341CD",accent:"#FCB25C",text:"#F5F5FA",muted:"#C8C5E0",border:"#D649A1",signal:"#FCB25C"}}
  };
  const labels={bg:"Background",card:"Cards",primary:"Primary",secondary:"Secondary",accent:"Accent",text:"Text",muted:"Secondary text",border:"Border",signal:"Signal / warm accent"};
  const palettes=Array.isArray(window.ORGANON_PALETTES)?window.ORGANON_PALETTES:[];
  const modules={
    clock:{name:"Clock",icon:"🕒",pixel:"◷",description:"Time and date in a selected time zone."},
    weather:{name:"Weather",icon:"🌤️",pixel:"☀",description:"Current conditions and forecast from Open-Meteo."},
    transport:{name:"Transport",icon:"🚆",pixel:"▦",description:"Berlin/Brandenburg departures, with the full Organon Transit tool available separately."},
    currency:{name:"Currency",icon:"💱",pixel:"$",description:"Reference exchange rates and currency conversion."},
    holidays:{name:"Public holidays",icon:"📅",pixel:"▤",description:"Upcoming national and regional public holidays."}
  };
  const extras=window.OrganonExtras;
  Object.assign(modules,extras.modules);
  for(const key of ["weather","transport","currency","holidays"])modules[key].refreshable=true;
  const cardDesigns={classic:"Classic",technical:"Technical",instrument:"Instrument",minimal:"Minimal"};
  const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  const hex=v=>typeof v==="string"&&/^#[0-9a-f]{6}$/i.test(v);
  const bounded=(v,d,min,max)=>Number.isInteger(v)?Math.min(max,Math.max(min,v)):d;
  const GRID_COLS=36,LEGACY_GRID_COLS=12,GRID_DEFAULT_W=12;
  const uid=()=>globalThis.crypto?.randomUUID?.()||"card-"+Date.now().toString(36)+"-"+Math.random().toString(36).slice(2,10);
  const validZone=z=>{try{new Intl.DateTimeFormat("en",{timeZone:z});return typeof z==="string"&&z.length<=100}catch{return false}};
  const defaultConfig=type=>own(extras.modules,type)?extras.modules[type].defaults():type==="currency"?{base:"EUR",quote:"USD",amount:1}:type==="holidays"?{country:"DE",region:"DE-BE"}:type==="clock"?{zone:"Europe/Berlin"}:type==="weather"?{name:"Berlin, Germany",lat:52.52,lon:13.405}:{id:"",name:""};
  const freshCard=(type,x=0,y=0)=>({id:uid(),type,design:"classic",refreshInterval:0,notifyChanges:false,x,y,w:GRID_DEFAULT_W,h:["weather","holidays"].includes(type)?4:3,config:defaultConfig(type)});
  const defaultNavigation=()=>({top:["clock","weather","transport","currency","holidays"].map(target=>({target,label:""})),left:[{target:"dashboard",label:"Overview"},...["clock","weather","transport","currency","holidays"].map(target=>({target,label:""}))]});
  function attachCards(s){Object.defineProperty(s,"cards",{configurable:true,enumerable:false,get(){return (s.overviews.find(o=>o.id===s.activeOverview)||s.overviews[0]).cards},set(cards){(s.overviews.find(o=>o.id===s.activeOverview)||s.overviews[0]).cards=cards}});return s}
  const defaults=()=>attachCards({version:1,gridColumns:GRID_COLS,theme:"organon",lcarsMotion:true,lcarsSpeed:50,lcarsTransitionSpeed:50,appearances:{},textSize:100,iconSize:100,cycleInterval:0,lcarsSound:false,activeOverview:"overview-1",navigation:defaultNavigation(),overviews:[{id:"overview-1",name:"Overview 1",cards:[freshCard("clock",0,0),freshCard("weather",12,0),freshCard("transport",24,0)]}]});
  const countryCode=v=>typeof v==="string"&&/^[A-Z]{2}$/.test(v);
  const currencyCode=v=>typeof v==="string"&&/^[A-Z]{3}$/.test(v);
  const regionCode=(v,country)=>typeof v==="string"&&(v===""||(/^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(v)&&v.startsWith(country+"-")));
  function cleanConfig(type,c){
    if(own(extras.modules,type))return extras.modules[type].clean(c);
    if(type==="currency"&&currencyCode(c?.base)&&currencyCode(c?.quote)&&Number.isFinite(c.amount)&&c.amount>=0&&Number.isFinite(c.amount*1000000))return {base:c.base,quote:c.quote,amount:c.amount};
    if(type==="holidays"&&countryCode(c?.country)&&regionCode(c?.region,c.country))return {country:c.country,region:c.region};
    if(type==="clock")return {zone:validZone(c?.zone)?c.zone:"Europe/Berlin",size:["s","m","l","xl"].includes(c?.size)?c.size:"m",hour12:c?.hour12===true,seconds:c?.seconds!==false,showDate:c?.showDate!==false};
    if(type==="weather"&&typeof c?.name==="string"&&c.name.trim()&&c.name.length<=150&&Number.isFinite(c.lat)&&Math.abs(c.lat)<=90&&Number.isFinite(c.lon)&&Math.abs(c.lon)<=180)return {name:c.name,lat:c.lat,lon:c.lon};
    if(type==="transport"&&c?.mode==="route"&&typeof c.id==="string"&&c.id.length<=100&&typeof c.name==="string"&&c.name.length<=100)return {mode:"route",id:c.id,name:c.name,product:typeof c.product==="string"?c.product.slice(0,40):""};
    if(type==="transport"&&typeof c?.id==="string"&&c.id.length<=100&&typeof c?.name==="string"&&c.name.length<=150)return {id:c.id,name:c.name};
    return defaultConfig(type);
  }
  function validate(raw){
    if(!raw||raw.version!==1||(!Array.isArray(raw.cards)&&!Array.isArray(raw.overviews))||!own(themes,raw.theme))throw Error("Unsupported or invalid Organon Info settings file.");
    const result={version:1,gridColumns:GRID_COLS,theme:raw.theme,lcarsMotion:raw.lcarsMotion!==false,lcarsSpeed:bounded(raw.lcarsSpeed,50,25,200),lcarsTransitionSpeed:bounded(raw.lcarsTransitionSpeed,bounded(raw.lcarsSpeed,50,25,200),25,200),appearances:{},textSize:bounded(raw.textSize,100,80,150),iconSize:bounded(raw.iconSize,100,75,175),cycleInterval:[0,15,30,60,120,300].includes(raw.cycleInterval)?raw.cycleInterval:0,lcarsSound:raw.lcarsSound===true,overviews:[],navigation:defaultNavigation(),activeOverview:""}, ids=new Set();
    for(const [key,a] of Object.entries(raw.appearances||{})){
      if(!own(themes,key)||!a||typeof a!=="object")continue;
      const colors={};for(const role of Object.keys(labels))if(hex(a.colors?.[role]))colors[role]=a.colors[role];
      result.appearances[key]={palette:palettes.some(p=>p.id===a.palette)?a.palette:"default",colors};
    }
    function readCards(cards){const clean=[];
    for(const c of cards){
      if(!c||!own(modules,c.type))throw Error("Unknown card type.");
      let id=typeof c.id==="string"&&/^[a-zA-Z0-9_-]{1,80}$/.test(c.id)&&!ids.has(c.id)?c.id:uid();ids.add(id);
      const w=bounded(Number.isInteger(c.w)?c.w*gridScale:c.w,GRID_DEFAULT_W,6,GRID_COLS),h=bounded(c.h,3,2,12);
      clean.push({id,type:c.type,design:own(cardDesigns,c.design)?c.design:"classic",refreshInterval:modules[c.type].refreshable&&[0,60,300,900,1800,3600].includes(c.refreshInterval)?c.refreshInterval:0,notifyChanges:modules[c.type].refreshable===true&&c.notifyChanges===true,x:bounded(Number.isInteger(c.x)?c.x*gridScale:c.x,0,0,GRID_COLS-w),y:bounded(c.y,0,0,10000),w,h,config:cleanConfig(c.type,c.config)});
    }
    return clean;}
    const gridScale=raw.gridColumns===GRID_COLS?1:GRID_COLS/LEGACY_GRID_COLS;
    const overviews=Array.isArray(raw.overviews)&&raw.overviews.length?raw.overviews:[{id:"overview-1",name:"Overview 1",cards:raw.cards||[]}];
    const overviewIds=new Set();
    for(const o of overviews){if(!o||!Array.isArray(o.cards))throw Error("Invalid overview.");
      const id=typeof o.id==="string"&&/^[a-zA-Z0-9_-]{1,80}$/.test(o.id)&&!overviewIds.has(o.id)?o.id:uid();overviewIds.add(id);
      result.overviews.push({id,name:typeof o.name==="string"&&o.name.trim()?o.name.trim().slice(0,60):"Overview "+(result.overviews.length+1),cards:readCards(o.cards),featured:o.featured&&own(modules,o.featured.type)?readCards([o.featured])[0]:null});
    }
    result.activeOverview=overviewIds.has(raw.activeOverview)?raw.activeOverview:result.overviews[0].id;
    for(const key of ["top","left"]){if(Array.isArray(raw.navigation?.[key]))result.navigation[key]=raw.navigation[key].filter(n=>n&&typeof n.target==="string"&&(n.target==="dashboard"||own(modules,n.target)||n.target.startsWith("overview:")&&overviewIds.has(n.target.slice(9)))).map(n=>({target:n.target,label:typeof n.label==="string"?n.label.slice(0,50):""}));}
    return attachCards(result);
  }
  let state=defaults(), editing=false, page="dashboard", grid=null, rebuilding=false;
  try{const saved=localStorage.getItem(STORE);if(saved)state=validate(JSON.parse(saved))}catch(e){$("notice").textContent="Saved settings could not be loaded. Using defaults."}
  const serviceConfigs=Object.fromEntries(Object.keys(modules).map(type=>[type,defaultConfig(type)]));
  const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(state));return true}catch{$("notice").textContent="Browser storage unavailable. Export settings to keep your setup.";return false}};
  const setStatus=(s)=>{$("settings-status").textContent=s};
  function activeAppearance(){return state.appearances[state.theme]||{palette:"default",colors:{}}}
  function resolvedColors(){
    const a=activeAppearance(),colors={...themes[state.theme].colors},p=palettes.find(p=>p.id===a.palette);
    if(p){const t=p.tokens;Object.assign(colors,{primary:t[0],bg:t[1],card:t[2],text:t[3],muted:t[4],border:t[5],secondary:t[7],accent:p.roles?.secondary||t[0],signal:p.roles?.fourth||t[0]})}
    return {...colors,...a.colors};
  }
  let lcarsTimer=null;
  function syncLcarsTimer(){
    if(lcarsTimer!==null)clearInterval(lcarsTimer);
    lcarsTimer=null;
    if(state.theme==="lcars"&&state.lcarsMotion)lcarsTimer=setInterval(animateLcars,750*100/state.lcarsSpeed);
  }
  function applyAppearance(){
    document.documentElement.dataset.theme=state.theme;
    document.documentElement.dataset.lcarsMotion=state.lcarsMotion?"on":"off";
    $("lcars-motion").checked=state.lcarsMotion;
    $("lcars-motion-setting").hidden=state.theme!=="lcars";
    $("lcars-motion-status").hidden=state.theme!=="lcars";
    $("lcars-speed-setting").hidden=state.theme!=="lcars";
    $("lcars-speed").value=String(state.lcarsSpeed);
    $("lcars-speed").disabled=!state.lcarsMotion;
    $("lcars-speed-value").value=state.lcarsSpeed+"%";
    $("lcars-transition-speed-setting").hidden=state.theme!=="lcars";
    $("lcars-transition-speed").value=String(state.lcarsTransitionSpeed);
    $("lcars-transition-speed").disabled=!state.lcarsMotion;
    $("lcars-transition-speed-value").value=state.lcarsTransitionSpeed+"%";
    document.documentElement.style.setProperty("--lcars-duration",String(100/state.lcarsSpeed));
    document.documentElement.style.setProperty("--lcars-transition-duration",String(50/state.lcarsTransitionSpeed));
    syncLcarsTimer();
    for(const [id,value] of [["text-size",state.textSize],["icon-size",state.iconSize]]){$(id).value=String(value);$(id+"-value").value=value+"%"}
    document.documentElement.style.setProperty("--info-text-scale",String(state.textSize/100));
    document.documentElement.style.setProperty("--info-icon-scale",String(state.iconSize/100));
    $("cycle-interval").value=String(state.cycleInterval);
    $("lcars-sound-setting").hidden=state.theme!=="lcars";$("lcars-sound").checked=state.lcarsSound;
    $("lcars-motion-status").textContent=state.lcarsMotion?"Animations enabled in Organon Info.":"Animations paused in Organon Info.";
    const c=resolvedColors();for(const [k,v] of Object.entries(c))document.documentElement.style.setProperty("--"+k,v);
    // Keep theme identity and only change icon representation.
    document.querySelectorAll(".card[data-type]").forEach(card=>{const m=modules[card.dataset.type];card.querySelector(".card-icon").textContent=state.theme==="pixel"?m.pixel:m.icon;card.querySelectorAll("[data-weather-code]").forEach(icon=>drawWeatherIcon(icon,Number(icon.dataset.weatherCode)))});
    $("theme").value=state.theme;$("palette").value=activeAppearance().palette;
    $("colour-controls").querySelectorAll("input").forEach(i=>i.value=c[i.dataset.role]);
    $("swatches").replaceChildren(...Object.entries(c).map(([k,v])=>{const s=el("span");s.style.backgroundColor=v;s.title=labels[k]+": "+v;return s}));
    $("font-status").textContent="";
    if(state.theme==="lcars"&&document.fonts){document.fonts.load('400 16px Antonio').then(f=>{if(state.theme==="lcars"&&!f.length)$("font-status").textContent=" · Antonio font not loaded"}).catch(()=>{if(state.theme==="lcars")$("font-status").textContent=" · Antonio font not loaded"})}
  }
  for(const [key,t] of Object.entries(themes)){$("theme").append(new Option(t.name,key))}
  $("palette").append(new Option("Theme default","default"));
  for(const p of palettes)$("palette").append(new Option(p.name,p.id));
  for(const [role,label] of Object.entries(labels)){const l=el("label",label),i=el("input");i.type="color";i.dataset.role=role;i.setAttribute("aria-label",label);l.append(i);$("colour-controls").append(l);
    i.addEventListener("input",()=>{const a=activeAppearance();state.appearances[state.theme]={palette:a.palette,colors:{...a.colors,[role]:i.value}};applyAppearance();save()})}
  for(const [id,key,min,max] of [["text-size","textSize",80,150],["icon-size","iconSize",75,175]])$(id).addEventListener("input",e=>{state[key]=bounded(Number(e.target.value),100,min,max);applyAppearance();save()});
  $("cycle-interval").addEventListener("change",e=>{state.cycleInterval=Number(e.target.value);lastInteraction=Date.now();save()});
  $("lcars-sound").addEventListener("change",e=>{state.lcarsSound=e.target.checked;save();if(state.lcarsSound)playLcarsSound()});
  let soundContext=null;
  function playLcarsSound(){if(state.theme!=="lcars"||!state.lcarsSound)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!soundContext)soundContext=new AC();soundContext.resume().catch(()=>{});const osc=soundContext.createOscillator(),gain=soundContext.createGain(),t=soundContext.currentTime;osc.type="sine";osc.frequency.setValueAtTime(660,t);osc.frequency.exponentialRampToValueAtTime(440,t+.09);gain.gain.setValueAtTime(.035,t);gain.gain.exponentialRampToValueAtTime(.001,t+.12);osc.connect(gain);gain.connect(soundContext.destination);osc.start(t);osc.stop(t+.13)}catch{}}
  document.addEventListener("click",e=>{if(e.target.closest("button:not(:disabled)"))playLcarsSound()});
  function notificationStatus(){const b=$("enable-notifications"),s=$("notification-status");if(!("Notification" in window)){b.disabled=true;s.textContent="Browser notifications unavailable; in-app alerts still work.";return}b.disabled=Notification.permission!=="default";s.textContent=Notification.permission==="granted"?"Browser notifications enabled.":Notification.permission==="denied"?"Browser notifications blocked; in-app alerts still work.":"In-app alerts work without browser permission."}
  $("enable-notifications").addEventListener("click",async()=>{try{await Notification.requestPermission()}catch{}notificationStatus()});notificationStatus();
  $("dismiss-change-alert").addEventListener("click",()=>$("change-alert").hidden=true);
  function showDataAlert(title){$("change-alert-text").textContent=title+" · Information updated";$("change-alert").hidden=false;if("Notification" in window&&Notification.permission==="granted"){try{new Notification("Organon Info",{body:title+" · Information updated"})}catch{}}}
  function updateFullscreen(){const b=$("fullscreen-toggle");b.disabled=!document.fullscreenEnabled;b.textContent=document.fullscreenElement?"Exit fullscreen":"Enter fullscreen"}
  $("fullscreen-toggle").addEventListener("click",async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){setStatus("Fullscreen unavailable: "+e.message)}updateFullscreen()});
  document.addEventListener("fullscreenchange",updateFullscreen);updateFullscreen();
  $("lcars-transition-speed").addEventListener("input",e=>{state.lcarsTransitionSpeed=bounded(Number(e.target.value),50,25,200);applyAppearance();save()});
  $("lcars-speed").addEventListener("input",e=>{state.lcarsSpeed=bounded(Number(e.target.value),50,25,200);applyAppearance();save()});
  $("lcars-motion").addEventListener("change",e=>{state.lcarsMotion=e.target.checked;applyAppearance();save();if(state.lcarsMotion)animateLcars()});
  $("theme").addEventListener("change",e=>{captureLayout();state.theme=e.target.value;applyAppearance();if(page==="dashboard")renderDashboard();else renderService();save()});
  $("palette").addEventListener("change",e=>{state.appearances[state.theme]={palette:e.target.value,colors:{}};applyAppearance();save()});
  $("reset-colours").addEventListener("click",()=>{delete state.appearances[state.theme];applyAppearance();save()});
  $("settings").addEventListener("click",()=>{refreshWorkspaceSettings();$("settings-dialog").showModal();setStatus("")});
  $("export-settings").addEventListener("click",()=>{
    captureLayout();const blob=new Blob([JSON.stringify(state,null,2)+"\n"],{type:"application/json"}),url=URL.createObjectURL(blob),a=el("a");a.href=url;a.download="organon-info-settings.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setStatus("Settings exported.");
  });
  $("import-settings").addEventListener("click",()=>$("import-file").click());
  $("import-file").addEventListener("change",async e=>{
    const f=e.target.files[0];if(!f)return;
    try{if(f.size>2e6)throw Error("Settings file is too large.");const next=validate(JSON.parse(await f.text()));state=next;applyAppearance();page="dashboard";dashboard.hidden=false;$("dashboard-actions").hidden=false;$("service-page").hidden=true;$("service-page").replaceChildren();renderDashboard();renderNavigation();refreshWorkspaceSettings();updateDashboardHeading();save();setStatus("Settings restored.")}
    catch(err){setStatus(err.message||"Unable to import settings.")}finally{e.target.value=""}
  });
  const weatherCache=new Map(), pendingWeather=new Map(), weatherTTL=10*60*1000;
  async function getWeather(c,force=false){
    const key=c.lat+","+c.lon,entry=weatherCache.get(key);
    if(!force&&entry&&Date.now()-entry.at<weatherTTL)return entry;
    if(pendingWeather.has(key))return pendingWeather.get(key);
    const q=new URLSearchParams({latitude:String(c.lat),longitude:String(c.lon),current:"temperature_2m,apparent_temperature,weather_code,wind_speed_10m",daily:"temperature_2m_max,temperature_2m_min,weather_code",timezone:"auto",forecast_days:"3"});
    const p=(async()=>{const response=await fetch("https://api.open-meteo.com/v1/forecast?"+q,{signal:AbortSignal.timeout(15000)});if(!response.ok)throw Error("Weather service returned "+response.status);const data=await response.json();if(!Number.isFinite(data.current?.temperature_2m))throw Error("Weather data unavailable");const entry={data,at:Date.now()};weatherCache.set(key,entry);return entry})().finally(()=>pendingWeather.delete(key));
    pendingWeather.set(key,p);return p;
  }
  function weatherLabel(code){if(code===0)return ["☀️","Clear"];if(code<=3)return ["🌤️","Cloudy / partly cloudy"];if(code<=48)return ["🌫️","Fog"];if(code<=67)return ["🌧️","Rain or drizzle"];if(code<=77)return ["❄️","Snow"];if(code<=82)return ["🌦️","Showers"];if(code<=86)return ["🌨️","Snow showers"];return ["⛈️","Thunderstorm"]}
  function drawWeatherIcon(icon,code){
    const [symbol]=weatherLabel(code);icon.replaceChildren();icon.dataset.weatherCode=String(code);
    if(state.theme!=="lcars"){icon.textContent=state.theme==="pixel"?({0:"☀",1:"☀",2:"☁",3:"☁"}[code]||(code<=48?"≋":code>=71&&code<=77?"❄":"☂")):symbol;return}
    const NS="http://www.w3.org/2000/svg",svg=document.createElementNS(NS,"svg");svg.setAttribute("viewBox","0 0 82 70");svg.setAttribute("aria-hidden","true");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","2.4");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");
    const path=d=>{const p=document.createElementNS(NS,"path");p.setAttribute("d",d);svg.append(p)};const circle=(x,y,r)=>{const p=document.createElementNS(NS,"circle");p.setAttribute("cx",x);p.setAttribute("cy",y);p.setAttribute("r",r);svg.append(p)};
    if(code===0){circle(41,35,17);path("M41 6v8M41 56v8M12 35h8M62 35h8M20 14l6 6M56 50l6 6M20 56l6-6M56 20l6-6")}
    else{if(code<=2){circle(54,21,13);path("M54 2v5M74 21h5M69 7l4-4M70 35l5 4M36 5l4 4")}path("M16 53a14 14 0 0 1-3-28 19 19 0 0 1 36 6 11 11 0 1 1 11 22Z");if(code>=45&&code<=48)path("M12 60h54M20 66h42");else if(code>=71&&code<=77||code>=85&&code<=86)path("M24 59v9M20 64h8M46 59v9M42 64h8");else if(code>=95)path("M42 54l-9 10h10l-6 6");else if(code>=51)path("M24 59l-4 8M42 59l-4 8M60 59l-4 8")}
    icon.append(svg);
  }
  function renderWeather(body,c,onChange){
    const form=el("form",undefined,"weather-form"),input=el("input",undefined,"weather-input");input.type="search";input.placeholder="Search city";input.required=true;input.setAttribute("aria-label","Search city");
    const search=el("button","Find city");search.type="submit";const options=el("div"),status=el("p","Loading weather…","muted"),output=el("div");status.setAttribute("role","status");
    form.classList.add("card-config");form.append(input,search,options);body.append(form,el("p",c.name,"card-location muted"),output,status);
    let weatherBusy=false;const update=async(force=false)=>{if(weatherBusy)return;weatherBusy=true;status.textContent="Loading weather…";try{const {data,at}=await getWeather(c,force);if(!output.isConnected)return;const w=data.current,[symbol,description]=weatherLabel(w.weather_code);output.replaceChildren();const row=el("div",undefined,"row weather-summary"),icon=el("span",undefined,"weather-icon"),reading=el("div");drawWeatherIcon(icon,w.weather_code);reading.append(el("span",Math.round(w.temperature_2m)+"°C","metric"),el("p",description,"weather-description"));row.append(icon,reading);output.append(row,el("p","Feels like "+Math.round(w.apparent_temperature)+"° · Wind "+Math.round(w.wind_speed_10m)+" km/h","muted"));
      if(data.daily?.time)for(let i=0;i<data.daily.time.length;i++){const day=el("p",data.daily.time[i]+"   "+Math.round(data.daily.temperature_2m_min[i])+"° / "+Math.round(data.daily.temperature_2m_max[i])+"°","muted forecast-day");output.append(day)}
      body.organReport?.([w.temperature_2m,w.apparent_temperature,w.weather_code,w.wind_speed_10m,data.daily]);status.textContent="Updated "+new Date(at).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})+" · Open-Meteo";
    }catch(err){status.textContent="Weather unavailable. "+err.message+"; retry below."}finally{weatherBusy=false}};body.organRefresh=()=>update(false);
    form.addEventListener("submit",async e=>{e.preventDefault();options.replaceChildren(el("p","Searching…","muted"));search.disabled=true;
      try{const q=new URLSearchParams({name:input.value.trim(),count:"5",language:"en",format:"json"}),r=await fetch("https://geocoding-api.open-meteo.com/v1/search?"+q,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error("City search unavailable");const d=await r.json();options.replaceChildren();
        for(const loc of d.results||[]){const name=[loc.name,loc.admin1,loc.country].filter(Boolean).join(", "),b=el("button",name);b.type="button";b.addEventListener("click",()=>onChange({name,lat:loc.latitude,lon:loc.longitude}));options.append(b)}if(!options.children.length)options.append(el("p","No locations found.","muted"));
      }catch(err){options.replaceChildren(el("p",err.message,"muted"))}finally{search.disabled=false}});
    const refresh=el("button","Refresh");refresh.classList.add("card-config");refresh.type="button";refresh.addEventListener("click",()=>update(true));body.append(refresh);const source=el("a","Weather data: Open-Meteo");source.href="https://open-meteo.com/";source.target="_blank";source.rel="noopener noreferrer";const attribution=el("p");attribution.append(source);body.append(attribution);update();
  }
  function updateClocks(){const now=new Date();if($("neon-clock"))$("neon-clock").textContent=now.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"});if($("neon-today"))$("neon-today").textContent=now.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"});const zone=Intl.DateTimeFormat().resolvedOptions().timeZone||"Local";$("lcars-time").textContent=new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hour12:false}).format(now);$("lcars-date").textContent=new Intl.DateTimeFormat("en-GB",{dateStyle:"full"}).format(now);$("lcars-zone").textContent=zone.split("/").pop().replaceAll("_"," ");$("lcars-timezone").textContent=zone.replaceAll("_"," ");document.querySelectorAll("[data-clock-zone]").forEach(t=>{const z=t.dataset.clockZone,now=new Date(),h12=t.dataset.clockHour12==="true",sec=t.dataset.clockSeconds!=="false",dateOn=t.dataset.clockShowDate!=="false";const o={timeZone:z,hour:"2-digit",minute:"2-digit",hour12:h12};if(sec)o.second="2-digit";t.querySelector(".metric").textContent=new Intl.DateTimeFormat("en-GB",o).format(now);const d=t.querySelector(".clock-date");d.hidden=!dateOn;if(dateOn)d.textContent=new Intl.DateTimeFormat("en-GB",{timeZone:z,dateStyle:"full"}).format(now)})}
  const clockMetricSize={s:"1.6rem",m:"2.6rem",l:"4rem",xl:"6rem"};
  function renderClock(body,c,onChange){
    const size=clockMetricSize[c.size]?c.size:"m";
    const t=el("div");t.className="clock-widget";t.dataset.clockZone=c.zone;t.dataset.clockHour12=String(c.hour12===true);t.dataset.clockSeconds=String(c.seconds!==false);t.dataset.clockShowDate=String(c.showDate!==false);
    const metric=el("div","--:--:--","metric");metric.style.fontSize=clockMetricSize[size];const date=el("div","","clock-date");date.hidden=c.showDate===false;
    t.append(metric,date,el("p",c.zone,"muted"));body.append(t);
    const l=el("label","Time zone (IANA)"),i=el("input",undefined,"weather-input");i.value=c.zone;i.required=true;
    const f=el("form",undefined,"card-config");l.append(i);
    const lab=(text,node)=>{const w=el("label",text);w.append(node);return w};
    const sz=el("select"),fmt=el("select"),sec=el("select"),dt=el("select");
    for(const [k,v] of [["s","Small"],["m","Medium"],["l","Large"],["xl","Extra large"]])sz.append(new Option(v,k));sz.value=size;
    fmt.append(new Option("24-hour","24"),new Option("12-hour","12"));fmt.value=c.hour12===true?"12":"24";
    sec.append(new Option("Seconds shown","on"),new Option("Seconds hidden","off"));sec.value=c.seconds===false?"off":"on";
    dt.append(new Option("Date shown","on"),new Option("Date hidden","off"));dt.value=c.showDate===false?"off":"on";
    const b=el("button","Save clock settings");b.type="submit";const s=el("p","","muted");
    f.append(l,lab("Size",sz),lab("Format",fmt),lab("Seconds",sec),lab("Date",dt),b,s);body.append(f);
    f.addEventListener("submit",e=>{e.preventDefault();const zone=i.value.trim();if(!validZone(zone)){s.textContent="Enter a valid IANA zone, e.g. Europe/Berlin.";return}onChange({zone,size:sz.value,hour12:fmt.value==="12",seconds:sec.value==="on",showDate:dt.value==="on"})});updateClocks();
  }
  // Reuse the established Organon Transit request/validation contract.
  // Source: Organon/tools/transit/index.html; VBB primary, BVG fallback.
  const transitAPI="https://v6.vbb.transport.rest",transitFallback="https://v6.bvg.transport.rest";
  const transitCache=new Map(),transitPending=new Map();
  async function transitRequest(path,valid){
    let last;
    for(const base of [transitAPI,transitFallback]){
      try{
        const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000);
        try{const response=await fetch(base+path,{signal:controller.signal,cache:"no-store"});
          if(!response.ok)throw Error("HTTP "+response.status);
          const data=await response.json();if(!valid(data))throw Error("Unexpected transit response");
          return {data,base};
        }finally{clearTimeout(timeout)}
      }catch(e){last=e}
    }
    throw last||Error("Transit unavailable");
  }
  async function getDepartures(c,force=false){
    const previous=transitCache.get(c.id);
    if(!force&&previous&&Date.now()-previous.at<60000)return previous;
    if(transitPending.has(c.id))return transitPending.get(c.id);
    const path="/stops/"+encodeURIComponent(c.id)+"/departures?"+new URLSearchParams({duration:"30",results:"30",remarks:"true",language:"en"});
    const p=(async()=>{const {data,base}=await transitRequest(path,d=>Array.isArray(d?.departures)||Array.isArray(d));
      const rows=Array.isArray(data)?data:data.departures;
      const result={rows,base,at:Date.now()};transitCache.set(c.id,result);return result
    })().finally(()=>transitPending.delete(c.id));
    transitPending.set(c.id,p);return p;
  }
  function updateCountdowns(){document.querySelectorAll("[data-departure]").forEach(n=>{
    const time=Number(n.dataset.departure),minutes=Math.ceil((time-Date.now())/60000);
    n.textContent=minutes<0?"Departed":minutes===0?"Now":minutes+" min"
  })}
  function renderTransport(body,c,onChange){
    const f=el("form",undefined,"weather-form"),input=el("input",undefined,"weather-input");input.type="search";input.required=true;input.placeholder="Stop name or route, e.g. 187";input.setAttribute("aria-label","Search transport stop or route");
    const search=el("button","Find stop");search.type="submit";const findRoute=el("button","Find route");findRoute.type="button";const options=el("div"),status=el("p",c.id?"Loading transport data…":"Find a stop or route to begin.","muted"),output=el("div");status.setAttribute("role","status");
    f.classList.add("card-config");if(!c.id)body.closest(".card").classList.add("needs-config");else body.closest(".card").classList.remove("needs-config");f.append(input,search,findRoute,options);body.append(f,el("p",c.name?(c.mode==="route"?"Route "+c.name:c.name):"No stop or route selected","card-location muted"),output,status);
    let transitBusy=false;const refresh=async(force=false)=>{if(!c.id||transitBusy)return;transitBusy=true;try{if(c.mode==="route"){await showRoute();return}status.textContent="Loading departures…";
      try{const {rows,base,at}=await getDepartures(c,force);if(!output.isConnected)return;output.replaceChildren();
        const active=rows.filter(d=>!d.cancelled&&Number.isFinite(Date.parse(d.when||d.plannedWhen))&&Date.parse(d.when||d.plannedWhen)>=Date.now()-60000).sort((a,b)=>Date.parse(a.when||a.plannedWhen)-Date.parse(b.when||b.plannedWhen)).slice(0,8);
        for(const d of active){const row=el("div",undefined,"departure-row"),line=el("span",d.line?.name||"Service","line-badge"),destination=el("span",d.direction||d.destination?.name||"Destination not supplied","destination"),time=el("strong");time.dataset.departure=String(Date.parse(d.when||d.plannedWhen));row.append(line,destination,time);output.append(row)}
        if(!active.length)output.append(el("p","No upcoming departures returned.","muted"));
        body.organReport?.(active.map(d=>[d.line?.name,d.direction||d.destination?.name,d.when||d.plannedWhen]));updateCountdowns();status.textContent="Updated "+new Date(at).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})+" · "+(base===transitAPI?"VBB":"BVG fallback");
      }catch(err){status.textContent="Departures unavailable: "+err.message+(output.children.length?" · Previous results may be stale.":"")}
    }finally{transitBusy=false}};body.organRefresh=()=>refresh(false);
    async function showRoute(){
      status.textContent="Loading route "+c.name+"…";
      try{
        const {data}=await transitRequest("/lines?"+new URLSearchParams({id:c.id,variants:"true"}),d=>Array.isArray(d)||Array.isArray(d?.lines));
        if(!output.isConnected)return;
        const lines=Array.isArray(data)?data:data.lines,line=lines.find(l=>String(l.id)===c.id);
        output.replaceChildren();
        const head=el("div",undefined,"module-summary");head.append(el("div",c.name,"metric"),el("p",(line?.product||c.product||"Public transport").toUpperCase(),"muted"));output.append(head);
        if(Array.isArray(line?.variants)&&line.variants.length){const longest=Math.max(...line.variants.map(v=>Array.isArray(v)?v.length:0));output.append(el("p",line.variants.length+" route variants"+(longest?" · up to "+longest+" stops":""),"muted"))}
        status.textContent="Route details · VBB line data";
        try{
          const q=new URLSearchParams({query:c.name,lineName:c.name,onlyCurrentlyRunning:"true",stopovers:"true",remarks:"false",language:"en"});
          const {data:live}=await transitRequest("/trips?"+q,d=>Array.isArray(d)||Array.isArray(d?.trips));
          if(!output.isConnected)return;
          const trips=(Array.isArray(live)?live:live.trips).filter(t=>String(t.line?.name||"").replace(/\s/g,"").toUpperCase()===c.name.replace(/\s/g,"").toUpperCase());
          output.append(el("h3","Currently running trips"));
          for(const trip of trips.slice(0,12)){
            const stops=Array.isArray(trip.stopovers)?trip.stopovers:[],last=stops.at(-1),upcoming=stops.find(s=>Date.parse(s.departure||s.arrival||s.plannedDeparture||s.plannedArrival)>=Date.now());
            const row=el("div",undefined,"departure-row");row.append(el("span",c.name,"line-badge"),el("span",trip.direction||trip.destination?.name||last?.stop?.name||"Destination not supplied","destination"));
            if(upcoming){const info=el("div",undefined,"muted");info.append(el("span",upcoming.stop?.name||"Next stop"),el("br"));const t=el("strong");t.dataset.departure=String(Date.parse(upcoming.departure||upcoming.arrival||upcoming.plannedDeparture||upcoming.plannedArrival));info.append(t);row.append(info)}
            output.append(row);
          }
          if(!trips.length)output.append(el("p","No currently running trips returned.","muted"));
          body.organReport?.(trips.map(t=>[t.id||t.tripId,t.direction,t.stopovers?.map(s=>[s.stop?.id,s.departure||s.arrival||s.plannedDeparture||s.plannedArrival])]));updateCountdowns();
        }catch(err){output.append(el("p","Live trips unavailable: "+err.message,"muted"))}
      }catch(err){status.textContent="Route details unavailable: "+err.message}
    }
    findRoute.addEventListener("click",async()=>{
      const query=input.value.trim();if(!query){input.focus();return}
      options.replaceChildren(el("p","Searching routes…","muted"));search.disabled=true;findRoute.disabled=true;
      try{
        const {data}=await transitRequest("/lines?"+new URLSearchParams({name:query,variants:"false"}),d=>Array.isArray(d)||Array.isArray(d?.lines));
        options.replaceChildren();
        const lines=(Array.isArray(data)?data:data.lines).filter(l=>l&&l.id&&l.name);
        for(const line of lines.slice(0,30)){
          const b=el("button",line.name+" · "+(line.product||line.mode||"Route"));b.type="button";b.addEventListener("click",()=>onChange({mode:"route",id:String(line.id),name:String(line.name),product:line.product||line.mode||""}));options.append(b);
        }
        if(!options.children.length)options.append(el("p","No matching routes found.","muted"));
      }catch(err){options.replaceChildren(el("p","Route search failed: "+err.message,"muted"))}finally{search.disabled=false;findRoute.disabled=false}
    });
    f.addEventListener("submit",async e=>{e.preventDefault();options.replaceChildren(el("p","Searching…","muted"));search.disabled=true;
      try{const {data}=await transitRequest("/locations?"+new URLSearchParams({query:input.value.trim(),results:"15",stops:"true",addresses:"false",poi:"false",language:"en"}),Array.isArray);
        options.replaceChildren();for(const s of data.filter(s=>s.id&&s.name&&["stop","station"].includes(s.type))){const b=el("button",s.name);b.type="button";b.addEventListener("click",()=>onChange({id:String(s.id),name:s.name}));options.append(b)}if(!options.children.length)options.append(el("p","No stops found.","muted"));
      }catch(err){options.replaceChildren(el("p","Search failed: "+err.message,"muted"))}finally{search.disabled=false}
    });
    if(c.id){const b=el("button",c.mode==="route"?"Refresh route":"Refresh departures", "card-config");b.type="button";b.addEventListener("click",()=>refresh(true));body.append(b);refresh()}
    const a=el("a","Open full Organon Transit tool ↗");a.href="https://cinaedvsstudios.github.io/Organon/tools/transit/";a.target="_blank";a.rel="noopener noreferrer";const p=el("p");p.append(a);body.append(p);
  }

  // Public reference data. Cache successful requests only; coalesce matching requests.
  const referenceCache=new Map(),referencePending=new Map();
  async function referenceData(url,maxAge,check,force=false){
    const previous=referenceCache.get(url);
    if(!force&&previous&&Date.now()-previous.at<maxAge)return previous.data;
    if(referencePending.has(url))return referencePending.get(url);
    const task=(async()=>{
      const response=await fetch(url,{signal:AbortSignal.timeout(15000)});
      if(!response.ok)throw Error("HTTP "+response.status);
      const data=await response.json();
      if(!check(data))throw Error("Unexpected data format");
      referenceCache.set(url,{data,at:Date.now()});return data;
    })().finally(()=>referencePending.delete(url));
    referencePending.set(url,task);return task;
  }
  function labelledInput(form,label,value,options={}){
    const l=el("label",label),i=el("input",undefined,"weather-input");
    Object.assign(i,{value:String(value),...options});l.append(i);form.append(l);return i;
  }
  function providerLink(body,label,url){
    const p=el("p",undefined,"muted"),a=el("a",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";p.append(a);body.append(p);
  }
  function dateKey(now){return now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0")}
  function dateLabel(date){return new Intl.DateTimeFormat("en-GB",{dateStyle:"medium",timeZone:"UTC"}).format(new Date(date+"T00:00:00Z"))}
  function renderCurrency(body,c,onChange){
    const form=el("form",undefined,"card-config");
    const amount=labelledInput(form,"Amount",c.amount,{type:"number",min:"0",step:"any",required:true});
    const from=labelledInput(form,"From currency (ISO code)",c.base,{maxLength:3,required:true});
    const to=labelledInput(form,"To currency (ISO code)",c.quote,{maxLength:3,required:true});
    const submit=el("button","Convert");submit.type="submit";form.append(submit);
    const summary=el("div",undefined,"module-summary"),metric=el("div","—","metric"),detail=el("p",c.amount+" "+c.base+" → "+c.quote,"muted");
    summary.append(metric,detail);
    const status=el("p","Loading reference rate…","muted");status.setAttribute("role","status");
    const refresh=el("button","Refresh rate","card-config");refresh.type="button";
    body.append(summary,status,form,refresh);
    providerLink(body,"Exchange rates: Frankfurter","https://frankfurter.dev/");
    const update=async(force=false)=>{
      if(refresh.disabled)return;status.textContent="Loading reference rate…";refresh.disabled=true;
      try{
        let rate=1,date="";
        if(c.base!==c.quote){
          const d=await referenceData("https://api.frankfurter.dev/v2/rate/"+c.base.toLowerCase()+"/"+c.quote.toLowerCase(),3600000,d=>Number.isFinite(d?.rate)&&d.rate>0,force);
          rate=d.rate;date=typeof d.date==="string"?d.date:"";
        }
        if(!summary.isConnected)return;
        const result=c.amount*rate;
        metric.textContent=new Intl.NumberFormat("en-GB",{style:"currency",currency:c.quote,maximumFractionDigits:2}).format(result);
        detail.textContent=c.amount.toLocaleString("en-GB")+" "+c.base+" · 1 "+c.base+" = "+new Intl.NumberFormat("en-GB",{maximumSignificantDigits:7}).format(rate)+" "+c.quote;
        body.organReport?.([rate,date]);status.textContent=date?"Reference rate · "+date:"Same-currency conversion";
      }catch(err){status.textContent="Rate unavailable: "+err.message+(metric.textContent!=="—"?" · Previous value shown.":"")}
      finally{refresh.disabled=false}
    };
    form.addEventListener("submit",e=>{e.preventDefault();const base=from.value.trim().toUpperCase(),quote=to.value.trim().toUpperCase(),n=Number(amount.value);
      if(!currencyCode(base)||!currencyCode(quote)||!Number.isFinite(n)||n<0||!Number.isFinite(n*1000000)){status.textContent="Enter a valid amount and three-letter currency codes.";return}
      onChange({base,quote,amount:n});
    });
    body.organRefresh=()=>update(false);refresh.addEventListener("click",()=>update(true));update();
  }
  function renderHolidays(body,c,onChange){
    const form=el("form",undefined,"card-config");
    const country=labelledInput(form,"Country (ISO two-letter code)",c.country,{maxLength:2,required:true});
    const region=labelledInput(form,"Region (e.g. DE-BE; blank = nationwide)",c.region,{maxLength:6});
    const submit=el("button","Set location");submit.type="submit";form.append(submit);
    const heading=el("p",c.region||c.country,"card-location muted"),summary=el("div",undefined,"module-summary"),metric=el("div","—","metric"),detail=el("p","Next public holiday","muted");
    summary.append(metric,detail);const list=el("div",undefined,"reference-list"),status=el("p","Loading public holidays…","muted");
    status.setAttribute("role","status");const refresh=el("button","Refresh holidays","card-config");refresh.type="button";
    body.append(heading,summary,list,status,form,refresh);providerLink(body,"Holiday data: Nager.Date","https://nagerholidays.com/");
    const update=async(force=false)=>{
      if(refresh.disabled)return;status.textContent="Loading public holidays…";refresh.disabled=true;
      try{
        const now=new Date(),today=dateKey(now),year=now.getFullYear();
        const results=await Promise.all([year,year+1].map(y=>referenceData("https://nagerholidays.com/api/v4/Holidays/"+c.country+"/"+y,86400000,Array.isArray,force)));
        if(!summary.isConnected)return;
        const rows=results.flat().filter(h=>typeof h.date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(h.date)&&h.date>=today&&typeof h.name==="string"&&Array.isArray(h.holidayTypes)&&h.holidayTypes.includes("Public")&&(h.nationalHoliday===true||(c.region&&Array.isArray(h.subdivisionCodes)&&h.subdivisionCodes.includes(c.region)))).sort((a,b)=>a.date.localeCompare(b.date));
        list.replaceChildren();metric.textContent=rows.length?dateLabel(rows[0].date):"—";detail.textContent=rows.length?rows[0].name:"No upcoming public holidays returned.";
        const limit=body.closest(".service-card")?rows.length:6;
        for(const h of rows.slice(0,limit)){const row=el("div",undefined,"reference-row");row.append(el("strong",dateLabel(h.date)),el("span",h.name));list.append(row)}
        body.organReport?.(rows.map(h=>[h.date,h.name]));status.textContent=c.region?"Nationwide + "+c.region:"Nationwide only";
      }catch(err){status.textContent="Holidays unavailable: "+err.message+(list.children.length?" · Previous results shown.":"")}
      finally{refresh.disabled=false}
    };
    form.addEventListener("submit",e=>{e.preventDefault();const cc=country.value.trim().toUpperCase(),rr=region.value.trim().toUpperCase();
      if(!countryCode(cc)||!regionCode(rr,cc)){status.textContent="Enter a two-letter country and matching region code.";return}onChange({country:cc,region:rr})});
    body.organRefresh=()=>update(false);refresh.addEventListener("click",()=>update(true));update();
  }

  const autoRefresh=new Map();
  function resetAutoRefresh(body,c){const entry={card:c,nextAt:Date.now()+(c.refreshInterval||0)*1000,last:undefined,busy:false};autoRefresh.set(body,entry);body.organRefresh=null;body.organReport=data=>{if(autoRefresh.get(body)!==entry||!body.isConnected||body.closest("[hidden]"))return;const signature=typeof data==="string"?data:JSON.stringify(data);if(entry.last!==undefined&&entry.last!==signature&&c.notifyChanges)showDataAlert(modules[c.type].name);entry.last=signature}}
  function tickRefresh(){for(const [body,entry] of autoRefresh){if(!body.isConnected){autoRefresh.delete(body);continue}if(document.hidden||body.closest("[hidden]")||entry.busy||!entry.card.refreshInterval||typeof body.organRefresh!=="function"||Date.now()<entry.nextAt)continue;entry.nextAt=Date.now()+entry.card.refreshInterval*1000;entry.busy=true;Promise.resolve().then(()=>body.organRefresh()).catch(()=>{}).finally(()=>{entry.busy=false})}}
  function content(card,c,onChange){const body=card.querySelector(".card-body");body.replaceChildren();if(modules[c.type].refreshable)resetAutoRefresh(body,c);if(c.type==="clock")renderClock(body,c.config,onChange);else if(c.type==="weather")renderWeather(body,c.config,onChange);else if(c.type==="transport")renderTransport(body,c.config,onChange);else if(c.type==="currency")renderCurrency(body,c.config,onChange);else if(c.type==="holidays")renderHolidays(body,c.config,onChange);else if(own(extras.modules,c.type))extras.modules[c.type].render(body,c.config,onChange)}
  function makeCard(c,service=false,featured=false){
    const card=$("card-template").content.firstElementChild.cloneNode(true),m=modules[c.type];card.dataset.type=c.type;if(featured)card.classList.add("featured-display");card.dataset.design=own(cardDesigns,c.design)?c.design:"classic";card.querySelector("h3").textContent=m.name;card.querySelector(".card-icon").textContent=state.theme==="pixel"?m.pixel:m.icon;
    const designSelect=card.querySelector(".card-design-select");
    for(const [key,name] of Object.entries(cardDesigns))designSelect.append(new Option(name,key));
    designSelect.value=card.dataset.design;
    if(service)card.querySelector(".card-design-setting").hidden=true;
    designSelect.addEventListener("change",()=>{if(!own(cardDesigns,designSelect.value))return;c.design=designSelect.value;card.dataset.design=c.design;save()});
    if(featured)card.querySelector(".card-controls").hidden=true;
    if(modules[c.type].refreshable&&!service){const settings=card.querySelector(".card-data-settings"),interval=card.querySelector(".card-refresh-select"),notify=card.querySelector(".card-notify-change");settings.hidden=false;interval.value=String(c.refreshInterval||0);notify.checked=c.notifyChanges===true;interval.addEventListener("change",()=>{c.refreshInterval=Number(interval.value);const entry=autoRefresh.get(card.querySelector(".card-body"));if(entry)entry.nextAt=Date.now()+c.refreshInterval*1000;save()});notify.addEventListener("change",()=>{c.notifyChanges=notify.checked;save()})}
    const onChange=(cfg,rerender=true)=>{c.config=cleanConfig(c.type,cfg);if(service)serviceConfigs[c.type]=c.config;else save();if(rerender)content(card,c,onChange)};
    const configure=card.querySelector(".card-config-toggle");configure.addEventListener("click",()=>{const open=card.classList.toggle("config-open");configure.setAttribute("aria-expanded",String(open));configure.textContent=open?"Done":"Configure"});
    card.querySelector(".remove").addEventListener("click",()=>{captureLayout();state.cards=state.cards.filter(x=>x.id!==c.id);renderDashboard();save()});
    const move=delta=>{captureLayout();const i=state.cards.findIndex(x=>x.id===c.id),j=i+delta;if(j<0||j>=state.cards.length)return;[state.cards[i],state.cards[j]]=[state.cards[j],state.cards[i]];repack();renderDashboard();save()};
    card.querySelector(".move-up").addEventListener("click",()=>move(-1));card.querySelector(".move-down").addEventListener("click",()=>move(1));
    card.querySelector(".resize").addEventListener("click",()=>{captureLayout();c.w=c.w<18?18:c.w<36?36:12;c.h=c.h===3?4:3;repack();renderDashboard();save()});
    // Populate after attaching to the DOM, so asynchronous results can test isConnected.
    return {card,mount:()=>content(card,c,onChange)};
  }
  function repack(){let x=0,y=0,rowHeight=0;for(const c of state.cards){if(x+c.w>GRID_COLS){x=0;y+=rowHeight;rowHeight=0}c.x=x;c.y=y;x+=c.w;rowHeight=Math.max(rowHeight,c.h)}}
  const dashboard=$("dashboard");
  function captureLayout(){
    if(!grid||rebuilding||page!=="dashboard")return;
    const saved=grid.save(false);if(!Array.isArray(saved))return;
    for(const n of saved){const c=state.cards.find(x=>x.id===String(n.id));if(c){c.x=n.x??0;c.y=n.y??0;c.w=n.w??GRID_DEFAULT_W;c.h=n.h??3}}
    state.cards.sort((a,b)=>a.y-b.y||a.x-b.x);
  }
  function renderFeatured(){
    const host=$("featured-card");host.replaceChildren();const c=activeOverview().featured;
    host.hidden=page!=="dashboard"||!c;document.body.classList.toggle("has-featured",!host.hidden);
    if(host.hidden)return;
    const {card,mount}=makeCard(c,false,true);host.append(card);mount();
  }
  function renderDashboard(){
    renderFeatured();
    rebuilding=true;if(grid){grid.destroy(false);grid=null}
    dashboard.replaceChildren();dashboard.classList.add("fallback");dashboard.classList.toggle("editing",editing);
    const mounts=[];
    for(const c of state.cards){const item=el("div",undefined,"grid-stack-item"),wrap=el("div",undefined,"grid-stack-item-content"),{card,mount}=makeCard(c);
      for(const k of ["id","x","y","w","h"])item.setAttribute("gs-"+k,String(c[k]));
      item.setAttribute("gs-min-w","6");item.setAttribute("gs-min-h","2");item.style.setProperty("--span",c.w);item.style.setProperty("--height",c.h*100+"px");wrap.append(card);item.append(wrap);dashboard.append(item);mounts.push(mount)}
    if(!state.cards.length)dashboard.append(el("p","No cards yet. Choose Add card to begin.","empty"));
    if(window.GridStack&&state.cards.length&&page==="dashboard"){
      try{dashboard.classList.remove("fallback");grid=GridStack.init({column:GRID_COLS,cellHeight:100,margin:6,animate:true,handle:".card-head",columnOpts:{breakpoints:[{w:600,c:1},{w:900,c:18}]}},dashboard);grid.enableMove(editing);grid.enableResize(editing);grid.on("change",()=>{if(!rebuilding){captureLayout();save()}});$("notice").textContent=""}
      catch(e){grid=null;dashboard.classList.add("fallback");$("notice").textContent="Drag-and-resize unavailable. Use edit controls to move or resize cards."}
    }else if(!window.GridStack)$("notice").textContent="GridStack unavailable. Use edit controls to move or resize cards.";
    for(const mount of mounts)mount();rebuilding=false;updateClocks();
  }
  function renderService(){const area=$("service-page");area.replaceChildren();const c={id:"service-"+page,type:page,config:serviceConfigs[page]};const {card,mount}=makeCard(c,true);card.classList.add("service-card");area.append(card);mount();updateClocks()}

  function activeOverview(){return state.overviews.find(o=>o.id===state.activeOverview)||state.overviews[0]}
  function overviewTarget(id){return "overview:"+id}
  function targetOverview(target){return target.startsWith("overview:")?state.overviews.find(o=>overviewTarget(o.id)===target):null}
  function validTarget(target){return target==="dashboard"||own(modules,target)||!!targetOverview(target)}
  function targetName(target){return target==="dashboard"?"Dashboard":targetOverview(target)?.name||modules[target]?.name||target}
  function currentTarget(target){return target==="dashboard"?page==="dashboard":targetOverview(target)?page==="dashboard"&&overviewTarget(state.activeOverview)===target:page===target}
  function renderNavigation(){
    for(const [key,host] of [["top",$("top-links")],["left",$("left-links")]]){
      host.replaceChildren();
      for(const entry of state.navigation[key]){
        if(!validTarget(entry.target))continue;
        const b=el("button",entry.label||targetName(entry.target));b.type="button";b.dataset.page=entry.target;b.dataset.navIcon=modules[entry.target]?.icon||"▦";host.append(b);
      }
    }
    document.querySelectorAll("[data-page]").forEach(b=>b.setAttribute("aria-current",currentTarget(b.dataset.page)?"page":"false"));
  }
  function updateOverviewPicker(){
    const select=$("overview-picker");select.replaceChildren();
    for(const o of state.overviews)select.append(new Option(o.name,o.id));
    select.value=state.activeOverview;
  }
  function updateDashboardHeading(){
    $("page-title").textContent=page==="dashboard"?activeOverview().name:modules[page].name;
    $("lcars-side-page").textContent="01 / "+(page==="dashboard"?activeOverview().name:modules[page].name);
    $("page-subtitle").textContent=page==="dashboard"?"Your information, at a glance.":modules[page].description;
  }
  function targetOptions(select,current){
    select.append(new Option("Active dashboard","dashboard"));
    for(const o of state.overviews)select.append(new Option("Overview · "+o.name,overviewTarget(o.id)));
    for(const [key,m] of Object.entries(modules))select.append(new Option(m.name,key));
    select.value=current;
  }
  function button(label,fn){const b=el("button",label);b.type="button";b.addEventListener("click",fn);return b}
  function renderNavigationEditor(){
    for(const key of ["top","left"]){
      const host=$(key+"-nav-editor");host.replaceChildren();
      state.navigation[key].forEach((entry,index)=>{
        const row=el("div",undefined,"nav-edit-row"),label=el("input"),target=el("select");
        label.value=entry.label;label.placeholder="Automatic label";label.maxLength=50;label.setAttribute("aria-label",key+" button "+(index+1)+" label");
        targetOptions(target,entry.target);target.setAttribute("aria-label",key+" button "+(index+1)+" destination");
        label.addEventListener("change",()=>{entry.label=label.value.trim();renderNavigation();save()});
        target.addEventListener("change",()=>{entry.target=target.value;renderNavigation();save()});
        const move=delta=>{const a=state.navigation[key],j=index+delta;if(j<0||j>=a.length)return;[a[index],a[j]]=[a[j],a[index]];save();renderNavigation();renderNavigationEditor()};
        const up=button("↑",()=>move(-1)),down=button("↓",()=>move(1)),remove=button("×",()=>{state.navigation[key].splice(index,1);save();renderNavigation();renderNavigationEditor()});
        up.disabled=index===0;down.disabled=index===state.navigation[key].length-1;up.setAttribute("aria-label","Move earlier");down.setAttribute("aria-label","Move later");remove.setAttribute("aria-label","Remove navigation button");
        row.append(label,target,up,down,remove);host.append(row);
      });
    }
  }
  function renderOverviewEditor(){
    const host=$("overview-editor");host.replaceChildren();
    for(const o of state.overviews){
      const row=el("div",undefined,"overview-edit-row"),name=el("input");name.value=o.name;name.maxLength=60;name.setAttribute("aria-label","Overview name");
      name.addEventListener("change",()=>{o.name=name.value.trim()||"Overview";name.value=o.name;save();renderNavigation();updateOverviewPicker();updateDashboardHeading();renderNavigationEditor()});
      const open=button(o.id===state.activeOverview?"Active":"Open",()=>{$("settings-dialog").close();navigate(overviewTarget(o.id))});
      const duplicate=button("Duplicate",()=>{captureLayout();const copy={id:uid(),name:o.name+" copy",cards:JSON.parse(JSON.stringify(o.cards)).map(c=>({...c,id:uid()})),featured:o.featured?{...JSON.parse(JSON.stringify(o.featured)),id:uid()}:null};state.overviews.push(copy);save();renderOverviewEditor();renderNavigationEditor();updateOverviewPicker()});
      const remove=button("Remove",()=>{
        if(state.overviews.length===1)return;
        if(!confirm("Remove "+o.name+" and its cards?"))return;
        captureLayout();const wasActive=o.id===state.activeOverview;
        state.overviews=state.overviews.filter(x=>x.id!==o.id);
        for(const key of ["top","left"])state.navigation[key]=state.navigation[key].filter(n=>n.target!==overviewTarget(o.id));
        if(wasActive){state.activeOverview=state.overviews[0].id;if(page==="dashboard")renderDashboard()}
        save();renderOverviewEditor();renderNavigationEditor();renderNavigation();updateOverviewPicker();updateDashboardHeading();
      });
      remove.disabled=state.overviews.length===1;row.append(name,open,duplicate,remove);
      const featureLabel=el("label","Featured card","featured-setting"),feature=el("select");feature.setAttribute("aria-label","Featured card for "+o.name);feature.append(new Option("None",""));for(const [type,m] of Object.entries(modules))feature.append(new Option(m.name,type));feature.value=o.featured?.type||"";feature.addEventListener("change",()=>{o.featured=feature.value?freshCard(feature.value):null;save();if(o.id===state.activeOverview)renderFeatured()});featureLabel.append(feature);const group=el("div",undefined,"overview-editor-group");group.append(row,featureLabel);host.append(group);
    }
  }
  function refreshWorkspaceSettings(){renderOverviewEditor();renderNavigationEditor();updateOverviewPicker()}
  $("new-overview").addEventListener("click",()=>{const o={id:uid(),name:"Overview "+(state.overviews.length+1),cards:[]};state.overviews.push(o);save();refreshWorkspaceSettings()});
  for(const key of ["top","left"])$(key+"-nav-add").addEventListener("click",()=>{state.navigation[key].push({label:"",target:"dashboard"});save();renderNavigation();renderNavigationEditor()});
  $("overview-picker").addEventListener("change",e=>navigate(overviewTarget(e.target.value)));

  function switchPage(next){
    if(!validTarget(next)||currentTarget(next))return;
    captureLayout();const o=targetOverview(next);
    if(o){state.activeOverview=o.id;page="dashboard"}else page=next;
    dashboard.hidden=page!=="dashboard";$("dashboard-actions").hidden=page!=="dashboard";$("service-page").hidden=page==="dashboard";
    if(page==="dashboard"){$("service-page").replaceChildren();renderDashboard()}else{renderFeatured();renderService()}
    renderNavigation();updateOverviewPicker();updateDashboardHeading();save();
  }
  // Animate each visible card in place, not its GridStack wrapper.
  // Keep the frame geometry intact while the interior fades to black.
  let navigating=false,pendingPage=null;
  const motionAllowed=()=>state.theme==="lcars"&&state.lcarsMotion&&!document.hidden&&typeof Element.prototype.animate==="function";
  const activeView=()=>page==="dashboard"?dashboard:$("service-page");
  function transitionCards(view){
    return Array.from(view.querySelectorAll(".card")).concat(view===dashboard?Array.from($("featured-card").querySelectorAll(".card")):[]).map(card=>{
      const cover=el("div",undefined,"lcars-transition-cover");
      cover.setAttribute("aria-hidden","true");card.append(cover);
      return {card,cover,animations:[]};
    });
  }
  async function playCards(items,part,frames,options){
    const animations=items.map(item=>{
      const animation=item[part].animate(frames,{...options,duration:options.duration*100/state.lcarsTransitionSpeed,fill:"both"});
      item.animations.push(animation);return animation.finished.catch(()=>{});
    });
    await Promise.all(animations);
  }
  function cleanTransition(items){
    for(const item of items){for(const a of item.animations)a.cancel();item.cover.remove()}
  }
  async function navigate(next){
    if(navigating){pendingPage=next;return}
    if(!validTarget(next)||currentTarget(next))return;
    if(!motionAllowed()){switchPage(next);return}
    navigating=true;
    const outgoingView=activeView();let incomingView=null,outgoing=[],incoming=[];
    try{
      outgoingView.inert=true;outgoing=transitionCards(outgoingView);
      await playCards(outgoing,"cover",[{transform:"translateY(100%)"},{transform:"translateY(-20%)"}],{duration:280,easing:"ease-in-out"});
      if(motionAllowed())await playCards(outgoing,"card",[{transform:"scale(1)",opacity:1},{transform:"scale(.015)",opacity:1,offset:.87},{transform:"scale(0)",opacity:0}],{duration:260,easing:"cubic-bezier(.55,.05,.75,.35)"});
      switchPage(next);
      incomingView=activeView();incomingView.inert=true;
      cleanTransition(outgoing);outgoing=[];
      if(motionAllowed()){
        incoming=transitionCards(incomingView);
        for(const item of incoming)item.cover.style.transform="translateY(-20%)";
        await playCards(incoming,"card",[{transform:"scale(0)",opacity:0},{transform:"scale(.015)",opacity:1,offset:.13},{transform:"scale(1)",opacity:1}],{duration:260,easing:"cubic-bezier(.25,.65,.45,.95)"});
        await playCards(incoming,"cover",[{transform:"translateY(-20%)"},{transform:"translateY(100%)"}],{duration:280,easing:"ease-in-out"});
      }
    }finally{
      cleanTransition(outgoing);cleanTransition(incoming);
      outgoingView.inert=false;if(incomingView)incomingView.inert=false;
      navigating=false;const queued=pendingPage;pendingPage=null;
      if(queued&&!currentTarget(queued))navigate(queued);
    }
  }
  document.addEventListener("click",e=>{const b=e.target.closest("button[data-page]");if(b)navigate(b.dataset.page)});
  $("edit-layout").addEventListener("click",()=>{editing=!editing;$("edit-layout").setAttribute("aria-pressed",String(editing));$("edit-layout").textContent=editing?"Done editing":"Edit layout";dashboard.classList.toggle("editing",editing);if(grid){grid.enableMove(editing);grid.enableResize(editing)}captureLayout();save()});
  $("add-card").addEventListener("click",()=>{$("card-search").value="";filterLibrary();$("card-dialog").showModal()});
  // Static design previews never call a provider.
  for(const [type,m] of Object.entries(modules)){
    const tile=el("div",undefined,"library-tile");tile.dataset.search=(m.name+" "+m.description+" "+type).toLowerCase();
    const sample=el("article",undefined,"card preview-card");sample.dataset.design="classic";
    const head=el("header",undefined,"card-head");head.append(el("span",m.icon,"preview-icon"),el("h3",m.name));
    const body=el("div",undefined,"card-body");body.append(el("div","Preview","metric"),el("p",m.description,"muted"));const track=el("div",undefined,"card-track");track.setAttribute("aria-hidden","true");track.append(el("i"));sample.append(head,body,track);
    const label=el("label","Design"),select=el("select");select.setAttribute("aria-label",m.name+" design");for(const [k,v] of Object.entries(cardDesigns))select.append(new Option(v,k));label.append(select);select.addEventListener("change",()=>sample.dataset.design=select.value);
    const add=button("Add "+m.name,()=>{captureLayout();const y=state.cards.reduce((v,c)=>Math.max(v,c.y+c.h),0);const card=freshCard(type,0,y);card.design=select.value;state.cards.push(card);renderDashboard();save();$("card-dialog").close()});
    tile.append(sample,label,add);$("card-library").append(tile);
  }
  function filterLibrary(){const q=$("card-search").value.trim().toLowerCase();$("card-library").querySelectorAll(".library-tile").forEach(tile=>tile.hidden=!tile.dataset.search.includes(q))}
  $("card-search").addEventListener("input",filterLibrary);
  let lastInteraction=Date.now();
  for(const event of ["pointerdown","keydown","input"])document.addEventListener(event,()=>{lastInteraction=Date.now()},{passive:true});
  function cyclePages(){
    if(!state.cycleInterval||document.hidden||navigating||editing||document.querySelector("dialog[open]")||Date.now()-lastInteraction<state.cycleInterval*1000)return;
    const targets=[...new Set([...state.overviews.map(o=>overviewTarget(o.id)),...state.navigation.top.concat(state.navigation.left).map(n=>n.target).filter(t=>t!=="dashboard"&&validTarget(t))])];
    if(targets.length<2)return;const current=page==="dashboard"?overviewTarget(state.activeOverview):page;
    lastInteraction=Date.now();navigate(targets[(targets.indexOf(current)+1)%targets.length]);
  }
  // Decorative movement, not measured activity.
  function animateLcars(){
    if(state.theme!=="lcars"||document.hidden||!state.lcarsMotion)return;
    // Every footer segment participates, with independent fade-in/out states.
    document.querySelectorAll(".lcars-sequence i, .rail i:nth-child(2)").forEach(segment=>{
      if(segment.dataset.signal && Math.random()<.30)return;
      const r=Math.random();
      segment.dataset.signal=r<.52?"idle":r<.88?"blue":"red";
    });
    document.querySelectorAll(".rail b, .card-track i").forEach(segment=>{
      segment.dataset.signal=Math.random()<.8?"blue":"red";
    });
  }
  document.addEventListener("visibilitychange",()=>{document.body.classList.toggle("paused",document.hidden);if(!document.hidden)animateLcars()});
  setInterval(()=>{extras.tick(state,serviceConfigs,save);if(!document.hidden){updateClocks();updateCountdowns();tickRefresh();cyclePages()}},1000);
  applyAppearance();renderDashboard();renderNavigation();updateOverviewPicker();updateDashboardHeading();save();animateLcars();
})();
