(function(){
"use strict";
/* Towhid Khan portfolio script. Content comes from js/data.js */
var RESET_UNUSED=":root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}";
var FONTS="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=IBM+Plex+Mono:wght@500&family=Inter:wght@400;500;600&display=swap";
var STASH="tk-portfolio-draft", THEME="tk-theme";
var saved=JSON.parse(JSON.stringify(window.PORTFOLIO_DATA||{}));
["profile"].forEach(function(k){if(!saved[k])saved[k]={};});
["stats","facts","skills","projects","experience","education","credentials","resumes"].forEach(function(k){if(!Array.isArray(saved[k]))saved[k]=[];});
var state=clone(saved);
var editing=false, canEdit=false, busy=false, barMsg="";
var filter="All", tab="work", sel=0, cycleTimer=null, openIds={}, observer=null;
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;

function clone(o){return JSON.parse(JSON.stringify(o));}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function h(tag,attrs){var el=document.createElement(tag);if(attrs)for(var k in attrs){var v=attrs[k];if(v==null||v===false)continue;if(k==="class")el.className=v;else if(k==="text")el.textContent=v;else if(k==="html")el.innerHTML=v;else if(k.slice(0,2)==="on")el.addEventListener(k.slice(2),v);else el.setAttribute(k,v===true?"":v);}
  for(var i=2;i<arguments.length;i++)add(el,arguments[i]);return el;}
function rc(el){el.textContent="";for(var i=1;i<arguments.length;i++)add(el,arguments[i]);}
function add(el,c){if(c==null||c===false)return;if(Array.isArray(c)){c.forEach(function(x){add(el,x);});return;}el.append(c.nodeType?c:document.createTextNode(String(c)));}
function list(s){return String(s||"").split(",").map(function(x){return x.trim();}).filter(Boolean);}
function lines(s){return String(s||"").split("\n").map(function(x){return x.trim();}).filter(Boolean);}
function safeUrl(u){u=String(u||"").trim();return /^https:\/\//i.test(u)?u:null;}
function blob(id){id=String(id||"").trim();if(/^[0-9a-f]{32}$/.test(id))return "/_blob/"+id;if(/^https:\/\/[^\s"'()<>]+$/i.test(id))return id;if(/^(\.\/)?[\w\-]+(\/[\w\-.]+)*\.(png|jpe?g|webp|gif|svg|mp4|webm|pdf)$/i.test(id))return id;return null;}
function digits(s){return String(s||"").replace(/\D/g,"");}
function initials(n){return String(n||"").replace(/[,()]/g," ").split(/\s+/).filter(function(w){return !/^(of|the|and|&|pty|ltd|inc)$/i.test(w);}).filter(Boolean).slice(0,2).map(function(w){return w[0].toUpperCase();}).join("")||"•";}
function joinRoles(a){a=a.map(function(x){return x.split(" ").map(function(w){return /^[A-Z0-9]{2,}$/.test(w)?w:w.toLowerCase();}).join(" ");});return a.length>1?a.slice(0,-1).join(", ")+" or "+a[a.length-1]:a[0];}
function first(){return (state.profile.name||"").split(" ")[0]||"";}
function waLink(text){var n=digits(state.profile.whatsapp);return n?"https://wa.me/"+n+(text?"?text="+encodeURIComponent(text):""):null;}
function prettyPhone(){var n=digits(state.profile.whatsapp);if(n.indexOf("61")===0&&n.length===11)return "+61 "+n.slice(2,5)+" "+n.slice(5,8)+" "+n.slice(8);return n?"+"+n:"";}
function uid(){return Math.random().toString(36).slice(2,9);}
function hash(s){var x=0;s=String(s);for(var i=0;i<s.length;i++)x=(x*31+s.charCodeAt(i))>>>0;return x;}

var P='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
var I={
  chat:P+'<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.5L3 21l2-5.5A8.4 8.4 0 1 1 21 11.5z"/></svg>',
  person:P+'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 11v6M8 7.5v.01M12 17v-6M12 13.5c0-1.5 1-2.5 2.5-2.5S17 12 17 13.5V17"/></svg>',
  code:P+'<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg>',
  mail:P+'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
  doc:P+'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/></svg>',
  monitor:P+'<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/></svg>',
  chip:P+'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/></svg>',
  cloud:P+'<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19 10a4 4 0 0 1 0 8z"/></svg>',
  net:P+'<circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/><path d="M12 7v5M12 12l-5.5 5.5M12 12l5.5 5.5"/></svg>',
  ticket:P+'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 12l2 2 4-4"/></svg>',
  spark:P+'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/></svg>',
  chev:P+'<path d="M6 9l6 6 6-6"/></svg>',
  sun:P+'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon:P+'<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  arrow:P+'<path d="M7 17L17 7M8 7h9v9"/></svg>'
};
var NODE_ICONS=["monitor","chip","cloud","net","ticket","code"];
function icon(n){return h("span",{html:I[n],style:"display:contents"});}

/* ---------- edit schemas ---------- */
var S={
  profile:[["name","Name"],["role","Headline"],["status","Status line (green dot)"],["openTo","Roles you are open to","text","Separate with commas, e.g. IT Support, Web Designer"],["about","About you","textarea"],["location","Location"],["whatsapp","WhatsApp number","text","Country code and number, e.g. 61451848037"],["linkedin","LinkedIn URL","url"],["github","GitHub URL","url"],["email","Email"],["photo","Profile photo (shown in the centre of the network)","image"],["cover","Background picture behind the top section (optional)","image"],["video","Background video behind the top section (optional, MP4 or WebM, loops silently)","video"]],
  facts:[["v","Text"]],
  stats:[["v","Big number or word","text","e.g. 6.31/7"],["l","Label"]],
  skills:[["short","Short label (on the node)"],["group","Group name"],["items","Skills","textarea","Separate with commas"]],
  projects:[["title","Project title"],["year","Context or year","text","e.g. 2026 · Personal project"],["summary","Description","textarea"],["tags","Tags","text","Separate with commas, e.g. Python, Azure"],["link","Live link","url","Must start with https://"],["repo","Code link","url","Must start with https://"],["image","Cover image (optional; a pattern is drawn if empty)","image"],["video","Demo video (optional, MP4 or WebM, plays in the project details)","video"]],
  experience:[["logo","Company logo","image"],["role","Role"],["org","Organisation"],["place","Location"],["dates","Dates"],["points","Highlights","textarea","One per line"],["skills","Skills","text","Separate with commas"]],
  education:[["logo","Institution logo","image"],["title","Qualification"],["org","Institution"],["dates","Dates"],["detail","Details","textarea"]],
  credentials:[["title","Title"],["detail","Status or detail"]],
  resumes:[["label","Name","text","e.g. IT Technician CV"],["updated","Updated","text","e.g. Dec 2026"],["file","PDF file","pdf"]]
};
var META={facts:["Quick facts","v"],stats:["Highlights","v"],skills:["Skill areas","group"],projects:["Projects","title"],experience:["Work","role"],education:["Education","title"],credentials:["Qualifications","title"],resumes:["Resumes","label"]};

/* ---------- render ---------- */
function render(){
  stopCycle();
  var app=document.getElementById("app");
  rc(app,topbar(),h("main",{id:"top"},hero(),spotlight(),stats(),projects(),journey(),contact()),footer(),editing?h("div",{class:"spacer"}):null,editing?editbar():null);
  selectSkill(Math.min(sel,Math.max(0,state.skills.length-1)),false);
  observe();onScroll();watchHero();reveal();countUp();
  if(editing)saveStash();
  if(!editing&&!reduce&&state.skills.length>1)startCycle();
}
function refresh(id,fn){var old=document.getElementById(id);if(old)old.replaceWith(fn());observe();reveal(true);onScroll();}
function tool(label,fn){return editing?h("button",{class:"edit-tool",type:"button",onclick:fn},label):null;}

function topbar(){
  var wa=waLink(), dark=isDark();
  return h("header",{class:"top"},h("div",{class:"wrap top-in"},
    h("a",{class:"mark",href:"#top","aria-label":"Back to top"},initials(state.profile.name)),
    h("nav",{class:"nav","aria-label":"Sections"},[["about","About"],["projects","Projects"],["journey","Journey"],["contact","Contact"]].map(function(x){return h("a",{href:"#"+x[0],"data-sec":x[0]},x[1]);})),
    h("button",{class:"icon-btn",type:"button","aria-label":dark?"Switch to light mode":"Switch to dark mode",title:dark?"Light mode":"Dark mode",onclick:toggleTheme,html:dark?I.sun:I.moon}),
    canEdit&&!editing?h("button",{class:"btn ghost sm",type:"button",onclick:function(){editing=true;barMsg="";render();}},"Edit"):null,
    wa?h("a",{class:"btn primary sm",href:wa,target:"_blank",rel:"noopener"},icon("chat"),h("span",{class:"wa-label"},"WhatsApp")):null),
    h("div",{class:"progress",id:"progress"}));
}
function isDark(){var t=document.documentElement.getAttribute("data-theme");if(t)return t==="dark";return !!(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);}
function toggleTheme(){var next=isDark()?"light":"dark";document.documentElement.setAttribute("data-theme",next);try{localStorage.setItem(THEME,next);}catch(e){}var hd=document.querySelector(".top");if(hd)hd.replaceWith(topbar());observe();onScroll();}

function hero(){
  var p=state.profile, wa=waLink("Hi "+first()+", I saw your portfolio and would like to get in touch."), li=safeUrl(p.linkedin), gh=safeUrl(p.github);
  var cv=state.resumes.find(function(r){return blob(r.file);});
  var parts=String(p.name||"").split(" "), last=parts.length>1?parts.pop():"";
  var bg=blob(p.cover);
  return h("section",{class:"hero-band",id:"about"},
    bg?h("div",{class:"hero-bg",style:"background-image:url('"+bg+"')"}):null,
    blob(p.video)&&!reduce?h("video",{class:"hero-video",src:blob(p.video),autoplay:true,muted:true,loop:true,playsinline:true,"aria-hidden":"true",oncanplay:function(e){e.target.muted=true;var pr=e.target.play();if(pr&&pr.catch)pr.catch(function(){});}}):null,
    h("canvas",{id:"bg-canvas","aria-hidden":"true"}),
    h("div",{class:"wrap hero"},
    h("div",null,
      p.status?h("div",{class:"status"},h("i"),p.status):null,
      list(p.openTo).length?h("ul",{class:"open-to","aria-label":"Roles I'm open to"},list(p.openTo).map(function(r){return h("li",{text:r});})):null,
      h("h1",null,parts.join(" ")+(last?" ":""),last?h("span",{text:last}):null),
      h("div",{class:"role",text:p.role}),
      h("p",{class:"about",text:p.about}),
      h("div",{class:"ctas"},
        wa?h("a",{class:"btn primary",href:wa,target:"_blank",rel:"noopener"},icon("chat"),"Message on WhatsApp"):null,
        li?h("a",{class:"btn ghost",href:li,target:"_blank",rel:"noopener"},icon("person"),"LinkedIn"):null,
        cv?h("a",{class:"btn ghost",href:blob(cv.file),target:"_blank",rel:"noopener"},icon("doc"),"Resume"):(gh?h("a",{class:"btn ghost",href:gh,target:"_blank",rel:"noopener"},icon("code"),"GitHub"):null)),
      state.facts.length?h("ul",{class:"pills"},state.facts.map(function(f){return h("li",{text:f.v});})):null,
      editing?h("div",{style:"display:flex;gap:8px;flex-wrap:wrap"},tool("Edit profile",function(){editObj();}),tool("Edit quick facts",function(){manage("facts");}),tool("Edit skill areas",function(){manage("skills");})):null),
    network()));
}

function network(){
  var p=state.profile, n=state.skills.length, photo=blob(p.photo);
  var wrap=h("div",{class:"net-wrap"});
  if(!n){wrap.append(h("div",{class:"empty"},"Add skill areas to draw your network."));return wrap;}
  var net=h("div",{class:"net",role:"group","aria-label":"Skill areas. Choose one to see the skills."});
  var R=37, svg='<svg class="net-svg" viewBox="0 0 100 100" aria-hidden="true"><circle class="orbit" cx="50" cy="50" r="'+R+'"/><circle class="orbit o2" cx="50" cy="50" r="25"/>';
  var pos=[];
  for(var i=0;i<n;i++){var a=(-90+i*360/n)*Math.PI/180,x=50+R*Math.cos(a),y=50+R*Math.sin(a);pos.push([x,y]);svg+='<line class="link" data-i="'+i+'" x1="50" y1="50" x2="'+x.toFixed(2)+'" y2="'+y.toFixed(2)+'"/>';}
  net.innerHTML=svg+'</svg>';
  net.append(h("div",{class:"hub"},photo?h("img",{src:photo,alt:p.name}):h("b",{text:initials(p.name)})));
  state.skills.forEach(function(g,i){
    net.append(h("button",{class:"node",type:"button","data-i":String(i),"aria-pressed":"false",style:"left:"+pos[i][0].toFixed(2)+"%;top:"+pos[i][1].toFixed(2)+"%",
      onclick:function(){selectSkill(i,true);},onmouseenter:function(){selectSkill(i,true);}},
      h("span",{class:"dot",html:I[NODE_ICONS[i%NODE_ICONS.length]]}),h("span",{class:"nl",text:g.short||g.group})));
  });
  wrap.append(net,h("div",{class:"skill-panel",id:"skill-panel","aria-live":"polite"}));
  return wrap;
}
function selectSkill(i,user){
  if(user)stopCycle();
  if(!state.skills.length)return;
  sel=i;
  document.querySelectorAll(".node").forEach(function(b){b.setAttribute("aria-pressed",String(b.getAttribute("data-i")===String(i)));});
  document.querySelectorAll(".link").forEach(function(l){l.classList.toggle("on",l.getAttribute("data-i")===String(i));});
  var pn=document.getElementById("skill-panel");if(!pn)return;
  var g=state.skills[i],items=list(g.items);
  rc(pn,h("div",{class:"fade-in"},
    h("div",{class:"ph"},h("h3",{text:g.group}),h("small",null,(i+1)+" / "+state.skills.length)),
    h("div",{class:"chips"},items.map(function(s){return h("span",{class:"chip",text:s});}))));
}
function startCycle(){stopCycle();cycleTimer=setInterval(function(){if(document.hidden)return;selectSkill((sel+1)%state.skills.length,false);},3800);}
function stopCycle(){if(cycleTimer){clearInterval(cycleTimer);cycleTimer=null;}}

function spotlight(){
  var now=state.experience[0],m=state.education[0],b=state.education[1];
  function logo(x){var u=blob(x.logo);return u?h("img",{class:"spot-logo",src:u,alt:x.org+" logo"}):h("span",{class:"spot-logo ph","aria-hidden":"true",text:initials(x.org)});}
  function card(x,cls,tag,title,sub,live){return h("article",{class:"spot-card rv "+cls},
    h("div",{class:"spot-top"},logo(x),h("span",{class:"spot-tag"},live?h("i"):null,tag)),
    h("div",null,h("h3",{text:title}),h("div",{class:"org",text:x.org})),
    sub?h("p",{text:sub}):null);}
  var cards=[];
  if(now)cards.push(card(now,"now","Currently",now.role,[now.dates,now.place].filter(Boolean).join(" · "),true));
  if(m)cards.push(card(m,"","Graduated",m.title.replace(/\s*\(.*\)\s*$/,""),lines(m.detail)[0]||m.dates,false));
  if(b)cards.push(card(b,"","Bachelor's",b.title,b.dates,false));
  if(!cards.length)return h("div",{id:"spot"});
  return h("div",{class:"wrap",id:"spot"},h("div",{class:"spot"},cards),
    editing?h("div",{style:"display:flex;gap:8px;flex-wrap:wrap"},tool("Add job logos",function(){manage("experience");}),tool("Add university logos",function(){manage("education");})):null);
}

function stats(){
  if(!state.stats.length&&!editing)return h("div",{id:"stats"});
  return h("div",{class:"wrap",id:"stats"},
    h("div",{class:"stats"},state.stats.map(function(s){return h("div",{class:"stat rv"},h("b",{text:s.v}),h("span",{text:s.l}));})),
    tool("Edit highlights",function(){manage("stats");}));
}

function cover(p,big){
  var img=blob(p.image);
  if(img)return h("img",{class:"cover",src:img,alt:"",loading:"lazy"});
  var x=hash(p.title||p.id), c=1+(x%4), kind=(x>>3)%3, svg='<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="180" class="cov-'+c+'"/>';
  var w='rgba(255,255,255,';
  if(kind===0){for(var r=0;r<7;r++)for(var q=0;q<12;q++){var on=((r*12+q+x)%7)===0;svg+='<circle cx="'+(28+q*26)+'" cy="'+(20+r*24)+'" r="'+(on?5:2)+'" fill="'+w+(on?'.55':'.22')+')"/>';}}
  else if(kind===1){for(var k=1;k<9;k++)svg+='<circle cx="290" cy="170" r="'+(k*30)+'" fill="none" stroke="'+w+(0.08+k*0.025).toFixed(3)+')" stroke-width="2"/>';svg+='<circle cx="290" cy="170" r="16" fill="'+w+'.5)"/>';}
  else{for(var d=-6;d<14;d++)svg+='<path d="M'+(d*30)+' 180 L'+(d*30+180)+' 0" stroke="'+w+'.13)" stroke-width="10"/>';svg+='<rect x="210" y="24" width="80" height="80" rx="18" fill="'+w+'.16)"/>';}
  var mono=String(p.title||"").split(/\s+/).filter(Boolean).slice(0,2).map(function(t){return t[0];}).join("").toUpperCase();
  svg+='<text x="26" y="150" font-family="Bricolage Grotesque, Segoe UI, sans-serif" font-weight="700" font-size="'+(big?64:72)+'" fill="'+w+'.92)">'+esc(mono)+'</text></svg>';
  return h("div",{class:"cover",html:svg});
}

function projects(){
  var tags=["All"];state.projects.forEach(function(p){list(p.tags).forEach(function(t){if(tags.indexOf(t)<0)tags.push(t);});});
  if(tags.indexOf(filter)<0)filter="All";
  var shown=state.projects.filter(function(p){return filter==="All"||list(p.tags).indexOf(filter)>=0;});
  var gh=safeUrl(state.profile.github);
  return h("section",{class:"wrap sec",id:"projects"},
    h("div",{class:"sec-head"},h("div",null,h("div",{class:"eyebrow"},"Selected work"),h("h2",null,"Projects"),h("p",null,"From study, work and research. Tap a card for details.")),
      gh?h("a",{class:"btn ghost sm",href:gh,target:"_blank",rel:"noopener"},icon("code"),"GitHub"):null),
    state.projects.length>1?h("div",{class:"filters",role:"group","aria-label":"Filter projects by tag"},tags.map(function(t){return h("button",{type:"button","aria-pressed":String(t===filter),onclick:function(){filter=t;refresh("projects",projects);}},t);})):null,
    shown.length?h("div",{class:"grid"},shown.map(function(p){
      return h("button",{class:"card rv",type:"button",onclick:function(){openProject(p);},onpointermove:tilt,onpointerleave:untilt},
        cover(p),
        h("div",{class:"card-body"},
          p.year?h("div",{class:"meta",text:p.year}):null,
          h("h3",{text:p.title}),
          h("p",{text:p.summary}),
          h("div",{class:"chips"},list(p.tags).map(function(t){return h("span",{class:"chip accent",text:t});})),
          h("span",{class:"more"},"View details →")));})):h("div",{class:"empty"},"Projects coming soon."),
    tool("Edit projects",function(){manage("projects");}));
}

function openProject(p){
  var live=safeUrl(p.link),repo=safeUrl(p.repo);
  sheet(p.title,function(body,close){
    var vid=blob(p.video);
    body.append(vid?h("video",{src:vid,controls:true,playsinline:true,preload:"metadata"}):cover(p,true),
      p.year?h("div",{class:"eyebrow",text:p.year}):null,
      h("h3",{text:p.title}),
      h("p",{class:"lead",text:p.summary}),
      h("div",{class:"chips"},list(p.tags).map(function(t){return h("span",{class:"chip accent",text:t});})),
      h("div",{class:"row"},
        live?h("a",{class:"btn primary sm",href:live,target:"_blank",rel:"noopener"},"Open project",icon("arrow")):null,
        repo?h("a",{class:"btn ghost sm",href:repo,target:"_blank",rel:"noopener"},icon("code"),"Source code"):null,
        h("button",{class:"btn ghost sm",type:"button",onclick:close},"Close")));
  });
}

function journey(){
  var items=tab==="work"?state.experience:state.education;
  if(!Object.keys(openIds).length&&state.experience[0])openIds[state.experience[0].id]=true;
  function item(x){
    var hasBody=tab==="work"?(lines(x.points).length||list(x.skills).length):!!String(x.detail||"").trim();
    var open=hasBody&&!!openIds[x.id], bodyId="tb-"+x.id;
    var head=h(hasBody?"button":"div",{class:"t-head",type:hasBody?"button":null,"aria-expanded":hasBody?String(open):null,"aria-controls":hasBody?bodyId:null,style:hasBody?null:"cursor:default",onclick:hasBody?function(){openIds[x.id]=!openIds[x.id];refresh("journey",journey);}:null},
      blob(x.logo)?h("img",{class:"logo",src:blob(x.logo),alt:x.org+" logo"}):h("span",{class:"logo ph","aria-hidden":"true",text:initials(x.org)}),
      h("div",{class:"txt"},
        h("div",{class:"when",text:tab==="work"?[x.dates,x.place].filter(Boolean).join(" · "):x.dates}),
        h("h3",{text:tab==="work"?x.role:x.title}),
        h("div",{class:"org",text:x.org})),
      hasBody?h("span",{class:"chev",html:I.chev}):h("span"));
    var body=open?h("div",{class:"t-body fade-in",id:bodyId},
      tab==="work"?[lines(x.points).length?h("ul",null,lines(x.points).map(function(l){return h("li",{text:l});})):null,
        h("div",{class:"chips"},list(x.skills).map(function(s){return h("span",{class:"chip",text:s});}))]:h("p",{text:x.detail})):null;
    return h("li",{class:"t-item rv"},h("div",{class:"t-card"},head,body));
  }
  return h("section",{class:"wrap sec",id:"journey"},
    h("div",{class:"sec-head"},h("div",null,h("div",{class:"eyebrow"},"Career path"),h("h2",null,"Journey"),h("p",null,"Most recent first. Tap a role to see what I did.")),
      h("div",{class:"tabs",role:"tablist","aria-label":"Journey"},[["work","Work"],["edu","Education"]].map(function(t){
        return h("button",{type:"button",role:"tab","aria-selected":String(tab===t[0]),onclick:function(){tab=t[0];refresh("journey",journey);}},t[1]);}))),
    items.length?h("ol",{class:"timeline",id:"timeline"},h("span",{class:"tl-fill",id:"tl-fill","aria-hidden":"true"}),items.map(item)):h("div",{class:"empty"},"Nothing here yet."),
    tab==="edu"&&state.credentials.length?h("div",{class:"creds"},state.credentials.map(function(c){return h("div",{class:"cred"},h("b",{text:c.title}),h("span",{text:c.detail}));})):null,
    editing?h("div",{style:"display:flex;gap:8px;flex-wrap:wrap"},tool("Edit work",function(){manage("experience");}),tool("Edit education",function(){manage("education");}),tool("Edit qualifications",function(){manage("credentials");})):null);
}

function contact(){
  var p=state.profile;
  var nameIn=h("input",{type:"text",id:"c-name",autocomplete:"organization",placeholder:"e.g. Sarah, Service Tasmania"});
  var msgIn=h("textarea",{id:"c-msg",placeholder:"We have an IT support role you might be interested in…"});
  var preview=h("div",{class:"preview","aria-live":"polite"});
  var send=h("a",{class:"btn primary",target:"_blank",rel:"noopener"},icon("chat"),"Send on WhatsApp");
  function text(){return "Hi "+first()+","+(nameIn.value.trim()?" this is "+nameIn.value.trim()+".":"")+" "+(msgIn.value.trim()||"I saw your portfolio and would like to get in touch.");}
  function upd(){var t=text();preview.textContent=t;var l=waLink(t);if(l)send.href=l;}
  nameIn.addEventListener("input",upd);msgIn.addEventListener("input",upd);upd();
  var li=safeUrl(p.linkedin),gh=safeUrl(p.github);
  function chan(ic,k,v,href,copy){
    return h("div",{class:"chan"},h("div",{class:"k",html:I[ic]}),h("div",null,h("small",null,k),href?h("a",{class:"v",href:href,target:"_blank",rel:"noopener",text:v}):h("span",{class:"v",text:v})),
      copy?h("button",{class:"copy",type:"button",onclick:function(e){copyText(copy,e.currentTarget);}},"Copy"):null);
  }
  var docs=state.resumes.filter(function(r){return blob(r.file);});
  return h("section",{class:"wrap",id:"contact",style:"scroll-margin-top:70px"},h("div",{class:"band rv"},h("div",{class:"band-in"},
    h("div",null,
      h("div",{class:"eyebrow"},"Get in touch"),
      h("h2",null,"Let's work together."),
      h("p",{class:"lead"},(list(p.openTo).length?"Hiring for "+joinRoles(list(p.openTo))+" roles? ":"")+"WhatsApp is the fastest way to reach me."),
      prettyPhone()?chan("chat","WhatsApp / phone",prettyPhone(),waLink(),prettyPhone()):null,
      li?chan("person","LinkedIn",li.replace(/^https:\/\/(www\.)?/,"").replace(/\/$/,""),li,null):null,
      p.email?chan("mail","Email",p.email,null,p.email):null,
      gh?chan("code","GitHub",gh.replace(/^https:\/\/(www\.)?/,""),gh,null):null,
      docs.length?h("div",{class:"docs"},docs.map(function(r){return h("a",{class:"doc-btn",href:blob(r.file),target:"_blank",rel:"noopener"},icon("doc"),h("span",null,r.label||"Resume",r.updated?h("small",null," · "+r.updated):null));})):
        h("p",{class:"lead",style:"margin:18px 0 0;font-size:14px"},"Resume available on request."),
      tool(state.resumes.length?"Edit resumes":"+ Add resume (PDF)",function(){manage("resumes");})),
    waLink()?h("form",{class:"composer",onsubmit:function(e){e.preventDefault();}},
      h("h3",null,"Send a quick message"),
      h("div",{class:"field"},h("label",{for:"c-name"},"Your name and company"),nameIn),
      h("div",{class:"field"},h("label",{for:"c-msg"},"Message"),msgIn),
      h("div",{class:"field"},h("small",null,"Preview"),preview),
      send,
      h("small",{class:"note"},"Opens WhatsApp with this message ready. You press send there.")):null)));
}

function footer(){
  return h("footer",null,h("div",{class:"wrap"},h("span",null,"© "+new Date().getFullYear()+" "+state.profile.name),h("span",{text:state.profile.location})));
}

/* ---------- animated network background ---------- */
var ptr={x:0,y:0,on:false},ripples=[],heroObs=null,pts=[],cw=0,chh=0,lastT=0,heroVisible=true;
function seed(w,hh){var n=Math.round(Math.min(70,Math.max(26,w*hh/16000)));pts=[];for(var i=0;i<n;i++)pts.push({x:Math.random()*w,y:Math.random()*hh,vx:(Math.random()-.5)*.25,vy:(Math.random()-.5)*.25,r:Math.random()<.15?2.6:1.5});}
function frame(t){
  requestAnimationFrame(frame);
  var c=document.getElementById("bg-canvas");if(!c||!heroVisible||document.hidden)return;
  if(t-lastT<33&&!reduce)return;lastT=t;
  var dpr=Math.min(2,window.devicePixelRatio||1),w=c.clientWidth,hh=c.clientHeight;if(!w||!hh)return;
  if(c.width!==Math.round(w*dpr)||c.height!==Math.round(hh*dpr)){c.width=Math.round(w*dpr);c.height=Math.round(hh*dpr);}
  if(w!==cw||Math.abs(hh-chh)>80){cw=w;chh=hh;seed(w,hh);}
  var x=c.getContext("2d"),cs=getComputedStyle(document.documentElement),ac=cs.getPropertyValue("--accent").trim()||"#0B7A72",wm=cs.getPropertyValue("--warm").trim()||"#C47A24";
  x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,w,hh);
  var D=Math.min(150,w/5);
  for(var r=ripples.length-1;r>=0;r--){var rp=ripples[r];rp.t+=1;var rr=rp.t*6;x.globalAlpha=Math.max(0,.5-rp.t/60);x.strokeStyle=ac;x.lineWidth=1.5;x.beginPath();x.arc(rp.x,rp.y,rr,0,6.283);x.stroke();if(rp.t>30)ripples.splice(r,1);}
  for(var i=0;i<pts.length;i++){var a=pts[i];if(!reduce){
      if(ptr.on){var px=a.x-ptr.x,py=a.y-ptr.y,pd=Math.sqrt(px*px+py*py)||1;if(pd<110){a.vx+=px/pd*.06;a.vy+=py/pd*.06;}
        if(pd<180){x.globalAlpha=(1-pd/180)*.6;x.strokeStyle=ac;x.lineWidth=1;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(ptr.x,ptr.y);x.stroke();}}
      var sp=Math.sqrt(a.vx*a.vx+a.vy*a.vy);if(sp>.9){a.vx*=.96;a.vy*=.96;}else if(sp<.12){a.vx*=1.05;a.vy*=1.05;}
      a.x+=a.vx;a.y+=a.vy;if(a.x<0){a.x=0;a.vx=Math.abs(a.vx);}if(a.x>w){a.x=w;a.vx=-Math.abs(a.vx);}if(a.y<0){a.y=0;a.vy=Math.abs(a.vy);}if(a.y>hh){a.y=hh;a.vy=-Math.abs(a.vy);}}
    for(var j=i+1;j<pts.length;j++){var b=pts[j],dx=a.x-b.x,dy=a.y-b.y,d=Math.sqrt(dx*dx+dy*dy);if(d<D){x.globalAlpha=(1-d/D)*.35;x.strokeStyle=ac;x.lineWidth=1;x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke();}}}
  for(var k=0;k<pts.length;k++){var q=pts[k];x.globalAlpha=q.r>2?.75:.5;x.fillStyle=q.r>2?wm:ac;x.beginPath();x.arc(q.x,q.y,q.r,0,6.283);x.fill();}
  if(ptr.on&&!reduce){x.globalAlpha=.9;x.fillStyle=ac;x.beginPath();x.arc(ptr.x,ptr.y,3,0,6.283);x.fill();}
  x.globalAlpha=1;
}
function canvasPos(e){var c=document.getElementById("bg-canvas");if(!c)return null;var r=c.getBoundingClientRect();if(e.clientY<r.top||e.clientY>r.bottom)return null;return {x:e.clientX-r.left,y:e.clientY-r.top};}
document.addEventListener("pointermove",function(e){var q=canvasPos(e);if(q){ptr.x=q.x;ptr.y=q.y;ptr.on=true;}else ptr.on=false;},{passive:true});
document.addEventListener("pointerleave",function(){ptr.on=false;});
document.addEventListener("pointerdown",function(e){if(reduce)return;if(e.target.closest&&e.target.closest("a,button,input,textarea,.sheet"))return;var q=canvasPos(e);if(!q)return;ripples.push({x:q.x,y:q.y,t:0});
  pts.forEach(function(a){var dx=a.x-q.x,dy=a.y-q.y,d=Math.sqrt(dx*dx+dy*dy)||1;if(d<220){a.vx+=dx/d*2.2*(1-d/220);a.vy+=dy/d*2.2*(1-d/220);}});},{passive:true});

/* ---------- card tilt ---------- */
var fine=window.matchMedia&&matchMedia("(pointer:fine)").matches;
function tilt(e){var c=e.currentTarget,r=c.getBoundingClientRect(),mx=(e.clientX-r.left)/r.width,my=(e.clientY-r.top)/r.height;c.style.setProperty("--mx",(mx*100)+"%");c.style.setProperty("--my",(my*100)+"%");
  if(!fine||reduce||c.classList.contains("pre"))return;c.style.transform="perspective(900px) rotateX("+((.5-my)*7).toFixed(2)+"deg) rotateY("+((mx-.5)*9).toFixed(2)+"deg) translateY(-4px)";}
function untilt(e){e.currentTarget.style.transform="";}

/* ---------- scroll reveal (visible at rest; only a slide) ---------- */
var rvObs=null;
function reveal(immediate){
  if(reduce||!("IntersectionObserver" in window))return;
  if(rvObs)rvObs.disconnect();
  rvObs=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){var el=en.target,idx=Array.prototype.indexOf.call(el.parentNode.children,el)%3;setTimeout(function(){el.classList.remove("pre");},idx*90);rvObs.unobserve(el);}});},{rootMargin:"0px 0px -8% 0px"});
  var vh=window.innerHeight;
  document.querySelectorAll(".rv").forEach(function(el){if(immediate)return;if(el.getBoundingClientRect().top>vh){el.classList.add("pre");rvObs.observe(el);}});
}

/* ---------- stat count-up ---------- */
var counted=false;
function countUp(){
  if(counted||reduce||!("IntersectionObserver" in window))return;
  var box=document.querySelector(".stats");if(!box)return;
  var o=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;o.disconnect();counted=true;
    box.querySelectorAll(".stat b").forEach(function(b){var full=b.textContent,m=full.match(/^(\d+(?:\.\d+)?)(.*)$/);if(!m)return;var end=parseFloat(m[1]),dec=(m[1].split(".")[1]||"").length,t0=performance.now();
      (function step(t){var k=Math.min(1,(t-t0)/1200),e2=1-Math.pow(1-k,3);b.textContent=(end*e2).toFixed(dec)+m[2];if(k<1)requestAnimationFrame(step);else b.textContent=full;})(t0);});},{threshold:.4});
  o.observe(box);
}
requestAnimationFrame(frame);
function watchHero(){if(!("IntersectionObserver" in window))return;var el=document.getElementById("about");if(!el)return;if(heroObs)heroObs.disconnect();heroObs=new IntersectionObserver(function(es){heroVisible=es[0].isIntersecting;});heroObs.observe(el);}

/* ---------- scroll: progress + active section ---------- */
var ticking=false;
function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(function(){ticking=false;var d=document.documentElement,m=d.scrollHeight-d.clientHeight,pb=document.getElementById("progress");if(pb)pb.style.transform="scaleX("+(m>0?Math.min(1,d.scrollTop/m):0)+")";var tl=document.getElementById("timeline"),tf=document.getElementById("tl-fill");if(tl&&tf){var r=tl.getBoundingClientRect(),vh=window.innerHeight,f=Math.max(0,Math.min(r.height-20,vh*.6-r.top));tf.style.height=f+"px";}});}
window.addEventListener("scroll",onScroll,{passive:true});
function observe(){
  if(!("IntersectionObserver" in window))return;
  if(observer)observer.disconnect();
  observer=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){document.querySelectorAll(".nav a").forEach(function(a){a.setAttribute("aria-current",String(a.getAttribute("data-sec")===e.target.id));});}});},{rootMargin:"-45% 0px -50% 0px"});
  ["about","projects","journey","contact"].forEach(function(id){var el=document.getElementById(id);if(el)observer.observe(el);});
}

function copyText(t,btn){
  function ok(){var o=btn.textContent;btn.textContent="Copied";setTimeout(function(){btn.textContent=o;},1500);}
  try{navigator.clipboard.writeText(t).then(ok,function(){selectNear(btn);});}catch(e){selectNear(btn);}
}
function selectNear(btn){var v=btn.parentNode.querySelector(".v");if(!v)return;var r=document.createRange();r.selectNodeContents(v);var s=getSelection();s.removeAllRanges();s.addRange(r);toast("Selected. Press Ctrl+C or long-press to copy.");}
function toast(m){var t=h("div",{class:"toast",role:"status",text:m});document.body.append(t);setTimeout(function(){t.remove();},2600);}

/* ---------- sheets ---------- */
function sheet(title,build){
  var prev=document.activeElement;
  var box=h("div",{class:"sheet",role:"dialog","aria-modal":"true","aria-label":title});
  var ov=h("div",{class:"overlay",onclick:function(e){if(e.target===ov)close();}},box);
  function close(){ov.remove();document.removeEventListener("keydown",key);if(prev&&prev.focus)prev.focus();}
  function key(e){if(e.key==="Escape"&&ov===document.querySelector(".overlay:last-of-type"))close();}
  document.addEventListener("keydown",key);
  build(box,close);
  document.body.append(ov);
  var f=box.querySelector("input,textarea,button,a");if(f)f.focus();
  return close;
}

/* ---------- editing ---------- */
function dirty(){return JSON.stringify(state)!==JSON.stringify(saved);}
function editObj(){form("Edit profile",S.profile,state.profile,function(v){state.profile=v;render();},null);}
function manage(key){
  var m=META[key];
  sheet(m[0],function(box,close){
    function draw(){
      rc(box,h("h3",{text:m[0]}),
        state[key].length?h("div",null,state[key].map(function(it,i){return h("div",{class:"mrow"},h("span",{text:it[m[1]]||"Untitled"}),
          h("button",{class:"mini",type:"button","aria-label":"Move up",onclick:function(){mv(i,-1);}},"↑"),
          h("button",{class:"mini",type:"button","aria-label":"Move down",onclick:function(){mv(i,1);}},"↓"),
          h("button",{class:"mini",type:"button",onclick:function(){form("Edit",S[key],it,function(v){state[key][i]=v;draw();render();},function(){state[key].splice(i,1);draw();render();});}},"Edit"));})):h("p",{class:"note"},"Nothing here yet."),
        h("div",{class:"row"},h("button",{class:"btn ghost sm grow",type:"button",onclick:function(){var o={id:uid()};S[key].forEach(function(f){o[f[0]]="";});form("Add",S[key],o,function(v){state[key].push(v);draw();render();},null);}},"+ Add"),
          h("button",{class:"btn primary sm",type:"button",onclick:close},"Done")));
    }
    function mv(i,d){var a=state[key],j=i+d;if(j<0||j>=a.length)return;var t=a[i];a[i]=a[j];a[j]=t;draw();render();}
    draw();
  });
}
function form(title,fields,value,onSave,onDelete){
  var v=clone(value);
  sheet(title,function(box,close){
    var f=h("form",{style:"display:flex;flex-direction:column;gap:14px"});
    f.append(h("h3",{text:title}));
    fields.forEach(function(fd){
      var key=fd[0],label=fd[1],type=fd[2]||"text",hint=fd[3],id="f-"+key;
      if(type==="image"||type==="pdf"||type==="video"){f.append(uploadField(id,label,type,v,key));return;}
      var inp=type==="textarea"?h("textarea",{id:id}):h("input",{type:type==="url"?"url":"text",id:id,inputmode:key==="whatsapp"?"numeric":null});
      inp.value=v[key]||"";inp.addEventListener("input",function(){v[key]=inp.value;});
      f.append(h("div",{class:"field"},h("label",{for:id},label),inp,hint?h("small",null,hint):null));
    });
    var del=onDelete?h("button",{class:"btn danger sm grow",type:"button",onclick:function(){if(del.dataset.armed){onDelete();close();}else{del.dataset.armed="1";del.textContent="Tap again to delete";}}},"Delete"):null;
    f.append(h("div",{class:"row"},del,h("button",{class:"btn ghost sm",type:"button",onclick:close},"Cancel"),h("button",{class:"btn primary sm",type:"submit"},"Save")));
    f.addEventListener("submit",function(e){e.preventDefault();
      var bad=fields.filter(function(fd){return fd[2]==="url"&&v[fd[0]]&&!safeUrl(v[fd[0]]);});
      if(bad.length){toast(bad[0][1]+" must start with https://");return;}
      onSave(v);close();});
    box.append(f);
  });
}
function uploadField(id,label,type,v,key){
  /* Static site: files live in the images/ folder; type the path. */
  var wrap=h("div",{class:"field"});
  var inp=h("input",{type:"text",id:id,placeholder:type==="pdf"?"images/cv.pdf":type==="video"?"images/video.mp4":"images/logo.png"});
  inp.value=v[key]||"";
  var prev=h("div",{class:"upl"});
  function draw(){var u=blob(inp.value);prev.replaceChildren(u?(type==="pdf"?h("a",{href:u,target:"_blank",rel:"noopener"},"Open PDF ↗"):type==="video"?h("video",{src:u,muted:true,playsinline:true,style:"width:120px;border-radius:10px"}):h("img",{src:u,alt:""})):h("span",{class:"note"},inp.value?"File not found yet. Check the name.":"No file yet"));}
  inp.addEventListener("input",function(){v[key]=inp.value.trim();draw();});
  draw();
  wrap.append(h("label",{for:id},label),inp,h("small",null,"Put the file in the images folder, then type its path, e.g. images/aurora.png"),prev);
  return wrap;
}

function editbar(){
  var d=dirty();
  return h("div",{class:"editbar",role:"region","aria-label":"Edit mode"},h("div",{class:"wrap"},
    h("div",{class:"msg",role:"status"},barMsg||(d?"Changes are saved in this browser only. Download data.js to make them permanent.":"Edit mode. Use the dashed buttons to add projects and more.")),
    h("button",{class:"btn ghost sm",type:"button",onclick:function(){state=clone(saved);barMsg="";clearStash();render();}},"Reset"),
    h("button",{class:"btn primary sm",type:"button",onclick:downloadData},"Download data.js")));
}
function clearStash(){try{localStorage.removeItem(STASH);}catch(e){}}
function saveStash(){try{if(dirty())localStorage.setItem(STASH,JSON.stringify(state));else clearStash();}catch(e){}}

function downloadData(){
  var text="/* Your portfolio content. Edit this file to change the website.\n   Tip: open the site with ?edit at the end of the address to edit it with forms. */\nwindow.PORTFOLIO_DATA = "+JSON.stringify(state,null,2)+";\n";
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/javascript"}));a.download="data.js";document.body.append(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1000);
  barMsg="Downloaded data.js. Replace js/data.js in your project with it, then upload to GitHub.";render();
}

/* Edit mode: add ?edit to the address, e.g. https://towhidkhan01.github.io/?edit */
canEdit=/[?&]edit\b/.test(location.search);
if(canEdit){editing=true;var stash=null;try{stash=localStorage.getItem(STASH);}catch(e){}
  if(stash){try{state=JSON.parse(stash);barMsg="Restored your unsaved edits from this browser.";}catch(e){clearStash();}}}

var th=null;try{th=localStorage.getItem(THEME);}catch(e){}document.documentElement.setAttribute("data-theme",th==="dark"?"dark":"light");
render();
})();
