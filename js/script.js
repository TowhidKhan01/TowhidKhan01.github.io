(function(){
"use strict";
/* Towhid Khan portfolio script. Content comes from js/data.js */
var RESET_UNUSED=":root{color-scheme:light;box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}html{scroll-padding-top:env(safe-area-inset-top,0px)}body{margin:0;padding:0;font:14px -apple-system,BlinkMacSystemFont,sans-serif;background:#fff;color:#000}img{max-width:100%}[hidden]:not([hidden=until-found i]){display:none!important}";
var FONTS="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&family=IBM+Plex+Mono:wght@500&family=Inter:wght@400;500;600&display=swap";
var STASH="tk-portfolio-draft", THEME="tk-theme";
var saved=JSON.parse(JSON.stringify(window.PORTFOLIO_DATA||{}));
["profile"].forEach(function(k){if(!saved[k])saved[k]={};});
["stats","facts","skills","projects","research","experience","education","credentials","resumes","story"].forEach(function(k){if(!Array.isArray(saved[k]))saved[k]=[];});
var state=clone(saved);
var BASE=String(hash(JSON.stringify(window.PORTFOLIO_DATA||{})));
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
  arrow:P+'<path d="M7 17L17 7M8 7h9v9"/></svg>',
  shield:P+'<path d="M12 3l8 3v6c0 5-3.4 8.3-8 9-4.6-.7-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/></svg>',
  brain:P+'<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V5a3 3 0 0 0-3-1z"/><path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/><path d="M12 9h2M12 14h2"/></svg>',
  paper:P+'<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h7M9 16h7"/></svg>'
};
var NODE_ICONS=["monitor","chip","cloud","net","ticket","code"];
/* pick an icon from the skill name, e.g. "Security" gets a shield */
function nodeIcon(g,i){var t=((g.short||"")+" "+(g.group||"")).toLowerCase();
  var m=[["secur","shield"],["cyber","shield"],["ai","brain"],["machine","brain"],["code","code"],["develop","code"],["network","net"],["microsoft","cloud"],["cloud","cloud"],["hardware","chip"],["support","monitor"],["desktop","monitor"],["service","ticket"]];
  for(var k=0;k<m.length;k++){if(new RegExp("\\b"+m[k][0]).test(t))return m[k][1];}return NODE_ICONS[i%NODE_ICONS.length];}
function icon(n){return h("span",{html:I[n],style:"display:contents"});}

/* ---------- edit schemas ---------- */
var S={
  profile:[["name","Name"],["role","Headline"],["status","Status line (green dot)"],["openTo","Roles you are open to","text","Separate with commas, e.g. IT Support, Web Designer"],["about","About you","textarea"],["location","Location"],["whatsapp","WhatsApp number","text","Country code and number, e.g. 61451848037"],["linkedin","LinkedIn URL","url"],["github","GitHub URL","url"],["email","Email"],["photo","Profile photo (shown in the centre of the network)","image"],["cover","Background picture behind the top section (optional)","image"],["video","Background video behind the top section (optional, MP4 or WebM, loops silently)","video"]],
  facts:[["v","Text"]],
  stats:[["v","Big number or word","text","e.g. 6.31/7"],["l","Label"]],
  skills:[["short","Short label (on the node)"],["group","Group name"],["items","Skills","textarea","Separate with commas"]],
  projects:[["title","Project title"],["year","Context or year","text","e.g. 2026 · Personal project"],["summary","Description","textarea"],["tags","Tags","text","Separate with commas, e.g. Python, Azure"],["link","Live link","url","Must start with https://"],["repo","Code link","url","Must start with https://"],["image","Cover image (optional; a pattern is drawn if empty)","image"],["video","Demo video (optional, MP4 or WebM, plays in the project details)","video"]],
  research:[["title","Paper title"],["venue","Conference or journal","text","e.g. IJCNN 2023 · International Joint Conference on Neural Networks"],["publisher","Publisher","text","e.g. IEEE"],["year","Year"],["summary","What the paper is about","textarea"],["tags","Topics","text","Separate with commas, e.g. NLP, AI"],["link","Link to the paper","url","Must start with https://"]],
  experience:[["logo","Company logo","image"],["role","Role"],["org","Organisation"],["place","Location"],["dates","Dates"],["points","Highlights","textarea","One per line"],["skills","Skills","text","Separate with commas"]],
  education:[["logo","Institution logo","image"],["photo","Photo (optional, e.g. graduation day)","image"],["title","Qualification"],["org","Institution"],["dates","Dates"],["detail","Details","textarea"]],
  credentials:[["title","Title"],["detail","Status or detail"]],
  resumes:[["label","Name","text","e.g. IT Technician CV"],["updated","Updated","text","e.g. Dec 2026"],["file","PDF file","pdf"]],
  story:[["year","Year (shown on the signpost)"],["place","Place"],["title","Chapter title"],["text","What happened","textarea"],["scene","Scene","text","One of: study, code, flight, shifts, car, campus, energy, next"],["outfit","Outfit (optional)","text","Leave empty to match the scene, or one of: hoodie, dev, travel, hivis, polo, gown, headset, suit"],["logo","Logo (optional). Logos you add to Work and Education show up here automatically","image"],["photo","Photo (optional). A graduation photo added in Education shows on that chapter automatically","image"]]
};
var META={facts:["Quick facts","v"],stats:["Highlights","v"],skills:["Skill areas","group"],projects:["Projects","title"],research:["Research papers","title"],experience:["Work","role"],education:["Education","title"],credentials:["Qualifications","title"],resumes:["Resumes","label"],story:["Story chapters","title"]};

/* ---------- render ---------- */
function render(){
  stopCycle();
  var app=document.getElementById("app");
  storyStop();
  rc(app,topbar(),h("main",{id:"top"},hero(),spotlight(),stats(),projects(),research(),idea(),storySec(),journey(),contact()),footer(),editing?h("div",{class:"spacer"}):null,editing?editbar():null);
  selectSkill(Math.min(sel,Math.max(0,state.skills.length-1)),false);
  observe();onScroll();watchHero();reveal();countUp();storyWatch();
  if(editing)saveStash();
  if(!editing&&!reduce&&state.skills.length>1)startCycle();
}
function refresh(id,fn){var old=document.getElementById(id);if(old)old.replaceWith(fn());observe();reveal(true);onScroll();}
function tool(label,fn){return editing?h("button",{class:"edit-tool",type:"button",onclick:fn},label):null;}

function topbar(){
  var wa=waLink(), dark=isDark();
  return h("header",{class:"top"},h("div",{class:"wrap top-in"},
    h("a",{class:"mark",href:"#top","aria-label":"Back to top"},initials(state.profile.name)),
    h("nav",{class:"nav","aria-label":"Sections"},[["about","About"],["projects","Projects"],["research","Research"],["story","Story"],["journey","Journey"],["contact","Contact"]].map(function(x){return h("a",{href:"#"+x[0],"data-sec":x[0]},x[1]);})),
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
      h("span",{class:"dot",html:I[nodeIcon(g,i)]}),h("span",{class:"nl",text:g.short||g.group})));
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
  function card(x,cls,tag,title,sub,live){var ph=blob(x.photo);return h("article",{class:"spot-card rv "+cls+(ph?" has-photo":"")},
    ph?h("div",{class:"spot-photo"},h("img",{src:ph,alt:"Graduation day, "+x.org,loading:"lazy"})):null,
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
    h("div",{class:"sec-head"},h("div",null,h("div",{class:"eyebrow"},"Selected work"),h("h2",null,"Projects"),h("p",null,"From study and work. Tap a card for details.")),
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

function research(){
  var rs=state.research||[];
  if(!rs.length&&!editing)return null;
  return h("section",{class:"wrap sec",id:"research"},
    h("div",{class:"sec-head"},h("div",null,h("div",{class:"eyebrow"},"Published research"),h("h2",null,"Research"),
      h("p",null,"Peer-reviewed papers in artificial intelligence and natural language processing."))),
    rs.length?h("div",{class:"papers"},rs.map(function(r,i){
      var link=safeUrl(r.link);
      return h("article",{class:"paper rv"},
        h("div",{class:"paper-side","aria-hidden":"true"},h("span",{class:"paper-ico",html:I.paper}),h("span",{class:"paper-no",text:String(i+1).padStart(2,"0")})),
        h("div",{class:"paper-body"},
          h("div",{class:"paper-meta"},r.publisher?h("span",{class:"chip accent",text:r.publisher}):null,h("span",{text:[r.venue,r.year&&r.venue&&r.venue.indexOf(r.year)>=0?"":r.year].filter(Boolean).join(" · ")}),h("span",{class:"peer"},"Peer-reviewed")),
          h("h3",{text:r.title}),
          r.summary?h("p",{text:r.summary}):null,
          h("div",{class:"paper-foot"},
            h("div",{class:"chips"},list(r.tags).map(function(t){return h("span",{class:"chip",text:t});})),
            link?h("a",{class:"btn ghost sm",href:link,target:"_blank",rel:"noopener"},"Read the paper",icon("arrow")):null)));
    })):h("div",{class:"empty"},"No papers yet."),
    tool("Edit research",function(){manage("research");}));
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
        h("div",{class:"chips"},list(x.skills).map(function(s){return h("span",{class:"chip",text:s});}))]:[h("p",{text:x.detail}),blob(x.photo)?h("img",{class:"t-photo",src:blob(x.photo),alt:"Graduation day, "+x.org,loading:"lazy"}):null]):null;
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

/* ---------- project idea call-to-action ---------- */
var BULB='<svg viewBox="0 0 240 240" fill="none"><circle class="ib-glow" cx="120" cy="104" r="86"/><circle class="ib-orbit" cx="120" cy="110" r="100"/>'+
  '<g class="ib-rays">'+[0,45,90,135,180,225,270,315].map(function(a){var r=a*Math.PI/180,x1=120+Math.cos(r)*66,y1=100+Math.sin(r)*66,x2=120+Math.cos(r)*80,y2=100+Math.sin(r)*80;return '<path d="M'+x1.toFixed(1)+' '+y1.toFixed(1)+'L'+x2.toFixed(1)+' '+y2.toFixed(1)+'"/>';}).join("")+'</g>'+
  '<path class="ib-bulb" d="M120 48a48 48 0 0 1 28 87c-7 6-9 12-9 20v6h-38v-6c0-8-2-14-9-20a48 48 0 0 1 28-87z"/>'+
  '<path class="ib-fil" d="M108 150v-22l-8-14M132 150v-22l8-14M100 114q10 10 20 0q10 10 20 0"/>'+
  '<rect class="ib-base" x="100" y="163" width="40" height="9" rx="4"/><rect class="ib-base" x="104" y="175" width="32" height="9" rx="4"/>'+
  '<g class="ib-spin"><g class="ib-sat"><circle cx="220" cy="110" r="15"/><path d="M215 105l-5 5 5 5M225 105l5 5-5 5"/></g><g class="ib-sat w"><circle cx="20" cy="110" r="13"/><path d="M14 110h12M20 104v12"/></g></g></svg>';
function validEmail(e){return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(String(e||""));}
function idea(){
  var p=state.profile,wa=waLink("Hi "+first()+", I have a project idea: "),
      em=validEmail(p.email)?"mailto:"+p.email+"?subject="+encodeURIComponent("Project idea")+"&body="+encodeURIComponent("Hi "+first()+",\n\nI have a project idea:\n\n"):null;
  if(!wa&&!em)return null;
  return h("section",{class:"wrap sec",id:"idea"},h("div",{class:"idea rv"},
    h("div",{class:"idea-art","aria-hidden":"true",html:BULB}),
    h("div",{class:"idea-txt"},
      h("div",{class:"eyebrow"},"Let's build something"),
      h("h2",null,"Got a project idea?"),
      h("p",null,"A website, a small web app, an IT setup or a process that needs sorting out. Text me or email me and we can talk it through."),
      h("div",{class:"chips"},["Websites","Web apps","IT setup & support","Business analysis"].map(function(c){return h("span",{class:"chip",text:c});})),
      h("div",{class:"idea-cta"},
        wa?h("a",{class:"btn primary",href:wa,target:"_blank",rel:"noopener"},icon("chat"),"Text me"):null,
        em?h("a",{class:"btn ghost",href:em},icon("mail"),"Email me"):null),
      validEmail(p.email)?h("small",{class:"idea-mail"},"or write to ",h("b",{text:p.email})):null)));
}

/* ---------- story mode ---------- */
var SW=800, story={i:0,x:0,raf:0,timer:0,playing:false,userStopped:false,autoed:false,resume:false,el:null,io:null};
function rng(seed){return function(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646;};}
function sceneOf(i){var c=(state.story||[])[i];return c?String(c.scene||"").trim().toLowerCase():"";}
var SCENES={
  study:'<path class="sv-2" d="M450 202L545 160 640 202Z"/><rect class="sv-s" x="455" y="202" width="180" height="98"/>'+
    '<rect class="sv-2" x="470" y="214" width="14" height="76"/><rect class="sv-2" x="500" y="214" width="14" height="76"/><rect class="sv-2" x="576" y="214" width="14" height="76"/><rect class="sv-2" x="606" y="214" width="14" height="76"/>'+
    '<rect class="sv-a" x="531" y="244" width="28" height="56" rx="4"/><text class="sv-t" x="545" y="195" text-anchor="middle">CSE</text>'+
    '<rect class="sv-a" x="384" y="288" width="44" height="12" rx="2"/><rect class="sv-w" x="388" y="276" width="38" height="12" rx="2"/><rect class="sv-m" x="386" y="264" width="40" height="12" rx="2"/>'+
    '<g class="fl"><circle class="sv-w" cx="410" cy="216" r="17"/><text class="sv-tw" x="410" y="221" text-anchor="middle">A+</text></g>',
  code:'<rect class="sv-i" x="430" y="250" width="180" height="8" rx="3"/><rect class="sv-m" x="442" y="258" width="6" height="42"/><rect class="sv-m" x="592" y="258" width="6" height="42"/>'+
    '<rect class="sv-i" x="468" y="176" width="104" height="68" rx="7"/><rect class="sv-m" x="514" y="244" width="12" height="6"/>'+
    '<rect class="sv-a" x="480" y="190" width="40" height="5" rx="2"/><rect class="sv-w" x="490" y="201" width="52" height="5" rx="2"/><rect class="sv-a" x="490" y="212" width="30" height="5" rx="2"/><rect class="sv-m" x="480" y="223" width="46" height="5" rx="2"/><rect class="sv-tw blink" x="530" y="222" width="7" height="8"/>'+
    '<rect class="sv-w" x="582" y="232" width="15" height="18" rx="3"/><path class="sv-l steam" d="M586 226q-4-6 0-12M593 226q-4-6 0-12"/>'+
    '<g class="fl"><circle class="sv-a" cx="420" cy="196" r="20"/><text class="sv-tw" x="420" y="201" text-anchor="middle">&lt;/&gt;</text></g>',
  flight:'<rect class="sv-i" x="452" y="188" width="170" height="60" rx="9"/><text class="sv-tw" x="537" y="214" text-anchor="middle">DAC → HBA</text><text class="sv-tg" x="537" y="234" text-anchor="middle">BOARDING</text><rect class="sv-m" x="534" y="248" width="6" height="52"/>'+
    '<rect class="sv-w" x="336" y="262" width="34" height="36" rx="6"/><path class="sv-l" d="M345 262v-8h16v8"/><circle class="sv-i" cx="343" cy="299" r="3"/><circle class="sv-i" cx="363" cy="299" r="3"/>'+
    '<g class="plane"><path class="sv-s" d="M0 0L44-5Q54-5 54 0T44 5L0 5Z"/><path class="sv-a" d="M20 0L10-18H17L34 0ZM20 5L10 23H17L34 5ZM3 0L-4-12H4L11 0Z"/></g>',
  shifts:'<rect class="sv-s" x="440" y="202" width="200" height="98"/>'+[0,1,2,3,4,5,6,7].map(function(k){return '<rect class="'+(k%2?'sv-s':'sv-a')+'" x="'+(440+k*25)+'" y="190" width="25" height="16"/>';}).join("")+
    '<rect class="sv-2" x="454" y="220" width="112" height="56" rx="3"/><path class="sv-l" d="M454 238h112M454 257h112"/>'+
    '<rect class="sv-w" x="462" y="226" width="12" height="12"/><rect class="sv-a" x="480" y="229" width="10" height="9"/><rect class="sv-w" x="520" y="226" width="14" height="12"/><rect class="sv-a" x="470" y="245" width="12" height="12"/><rect class="sv-w" x="500" y="247" width="12" height="10"/><rect class="sv-a" x="540" y="245" width="14" height="12"/>'+
    '<rect class="sv-glow" x="582" y="226" width="44" height="74" rx="3"/><rect class="sv-i" x="490" y="164" width="100" height="22" rx="5"/><text class="sv-tg" x="540" y="179" text-anchor="middle">OPEN LATE</text>'+
    '<path class="sv-l" d="M372 258h44l-6 26h-32zM366 252l6 6"/><circle class="sv-i" cx="382" cy="294" r="4"/><circle class="sv-i" cx="406" cy="294" r="4"/><rect class="sv-w" x="380" y="246" width="14" height="12"/>',
  car:'<path class="sv-a" d="M430 286L440 256Q450 240 472 240H560Q580 240 596 258L616 264Q626 268 626 280V288H430Z"/><path class="sv-s" d="M458 256L466 246H508V258ZM516 246H558Q572 246 584 258H516Z"/>'+
    '<circle class="sv-i" cx="470" cy="290" r="14"/><circle class="sv-2" cx="470" cy="290" r="6"/><circle class="sv-i" cx="586" cy="290" r="14"/><circle class="sv-2" cx="586" cy="290" r="6"/><circle class="sv-w" cx="619" cy="272" r="4"/>'+
    '<rect class="sv-i" x="362" y="238" width="30" height="62" rx="4"/><path class="sv-l" d="M369 250h16M369 256h16M369 262h16"/><circle class="sv-ok blink" cx="377" cy="284" r="3"/>'+
    '<g class="fl"><circle class="sv-w" cx="420" cy="200" r="19"/><path class="sv-wh" d="M413 207l10-10M421 193a5 5 0 1 0 7 7"/></g>',
  campus:'<rect class="sv-sand" x="450" y="212" width="190" height="88"/><rect class="sv-sand" x="525" y="152" width="40" height="60"/><path class="sv-i op" d="M519 154L545 126 571 154Z"/><circle class="sv-s" cx="545" cy="174" r="10"/><path class="sv-l" d="M545 168v6l4 3"/>'+
    '<rect class="sv-2" x="464" y="232" width="16" height="30" rx="8"/><rect class="sv-2" x="492" y="232" width="16" height="30" rx="8"/><rect class="sv-2" x="582" y="232" width="16" height="30" rx="8"/><rect class="sv-2" x="610" y="232" width="16" height="30" rx="8"/><rect class="sv-a" x="532" y="250" width="26" height="50" rx="13"/>'+
    '<g class="toss"><path class="sv-i" d="M278 160L300 150 322 160 300 170Z"/><path class="sv-wl" d="M300 160l14 4v12"/></g>'+
    '<g class="conf"><rect class="sv-w" x="262" y="130" width="6" height="6"/><rect class="sv-a" x="338" y="122" width="6" height="6"/><rect class="sv-w" x="350" y="160" width="5" height="5"/><rect class="sv-a" x="250" y="168" width="5" height="5"/><rect class="sv-m" x="320" y="112" width="5" height="5"/></g>',
  energy:'<rect class="sv-m" x="410" y="178" width="8" height="122"/><rect class="sv-m" x="394" y="188" width="40" height="6" rx="2"/><path class="sv-l" d="M432 192Q470 222 504 236"/><path class="zap" d="M432 192Q470 222 504 236"/>'+
    '<path class="sv-a" d="M490 234L556 186 622 234Z"/><rect class="sv-s" x="500" y="232" width="112" height="68"/><rect class="sv-glow" x="518" y="250" width="28" height="22" rx="2"/><rect class="sv-2" x="566" y="260" width="24" height="40" rx="2"/>'+
    '<g class="fl"><circle class="sv-a" cx="604" cy="146" r="20"/><path class="sv-wf" d="M607 134l-10 14h7l-3 11 10-15h-7z"/></g>',
  next:'<path class="sv-beam" d="M506 300H574L660 360H420Z"/><rect class="sv-s" x="498" y="176" width="84" height="124" rx="8"/><rect class="sv-glow door" x="506" y="184" width="68" height="116" rx="4"/>'+
    '<rect class="sv-m" x="416" y="232" width="6" height="68"/><rect class="sv-i" x="372" y="208" width="94" height="30" rx="7"/><text class="sv-tw" x="419" y="228" text-anchor="middle">Your team? →</text>'+
    '<g class="tw"><path class="sv-w" d="M610 168l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/><path class="sv-a" d="M470 160l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/></g>'
};
var NIGHT={shifts:1};
function farPath(n){
  var r=rng(7),d="",x=-200,end=n*SW*.35+SW+200;
  while(x<900){var w=26+r()*40,hh=36+r()*90;d+="M"+x.toFixed(0)+" 300V"+(300-hh).toFixed(0)+"H"+(x+w).toFixed(0)+"V300Z";x+=w+2+r()*6;}
  var pts=[[900,300],[960,282],[1040,268]],px=1040;
  while(px<end){px+=70+r()*70;var hh2=(px>1500&&px<1700)?175:50+r()*90;pts.push([px,300-hh2]);}
  pts.push([end,300]);
  d+="M"+pts[0][0]+" 300";pts.forEach(function(p,i){if(!i)return;var q=pts[i-1],mx=(q[0]+p[0])/2;d+="Q"+q[0]+" "+q[1]+" "+mx.toFixed(0)+" "+((q[1]+p[1])/2).toFixed(0);});
  return d+"L"+end+" 300Z";
}
function cloudsSvg(n){var r=rng(3),o="",end=n*SW*.6+SW;for(var x=40;x<end;x+=180+r()*160){var y=50+r()*70,s=.7+r()*.6;o+='<g transform="translate('+x.toFixed(0)+' '+y.toFixed(0)+') scale('+s.toFixed(2)+')"><circle cx="0" cy="0" r="16"/><circle cx="20" cy="-8" r="20"/><circle cx="42" cy="0" r="15"/><rect x="0" y="0" width="42" height="15"/></g>';}return o;}
function starsSvg(){var r=rng(11),o="";for(var i=0;i<40;i++)o+='<circle cx="'+(r()*800).toFixed(0)+'" cy="'+(r()*170).toFixed(0)+'" r="'+(r()<.2?1.8:1.1)+'"/>';return o;}
var CHAR='<g class="ch-face"><g class="ch-bob">'+
  '<rect class="acc acc-pack ch-pack" x="-24" y="-80" width="14" height="32" rx="6"/>'+
  '<g class="ch-leg l"><rect class="ch-pants" x="-8" y="-42" width="9" height="38" rx="4"/><ellipse class="ch-shoe" cx="-1" cy="-3" rx="8" ry="4"/></g>'+
  '<g class="ch-leg r"><rect class="ch-pants" x="-2" y="-42" width="9" height="38" rx="4"/><ellipse class="ch-shoe" cx="5" cy="-3" rx="8" ry="4"/></g>'+
  '<g class="ch-arm b"><rect class="ch-sleeve2" x="-4" y="-78" width="8" height="34" rx="4"/></g>'+
  '<rect class="ch-hood" x="-16" y="-84" width="32" height="48" rx="13"/>'+
  '<g class="acc acc-gown"><rect class="ch-top" x="-18" y="-84" width="36" height="66" rx="12"/><path class="g-sash" d="M-6 -84L2 -58 10 -84"/></g>'+
  '<g class="acc acc-vest"><rect class="v-body" x="-16" y="-84" width="32" height="48" rx="13"/><path class="ch-top" d="M-1 -84L4 -70 9 -84Z"/><rect class="v-strip" x="-16" y="-66" width="32" height="4"/><rect class="v-strip" x="-16" y="-54" width="32" height="4"/></g>'+
  '<g class="acc acc-suit"><path class="w-fill" d="M-2 -84L4 -62 10 -84Z"/><path class="t-fill" d="M4 -80L2 -68 4 -63 6 -68Z"/><path class="lapel" d="M-2 -84L4 -62M10 -84L4 -62"/></g>'+
  '<path class="acc acc-zip ch-zip" d="M6 -80v40"/>'+
  '<g class="acc acc-collar"><path class="w-fill" d="M-5 -85L0 -77 3 -85ZM5 -85L8 -77 13 -85Z"/></g>'+
  '<g class="acc acc-lanyard"><path class="lny" d="M-2 -82L4 -66 10 -82"/><rect class="w-fill" x="0" y="-67" width="9" height="12" rx="2"/><rect class="t-fill" x="0" y="-67" width="9" height="3" rx="1"/></g>'+
  '<g class="acc acc-phones"><path class="dk" d="M-7 -86q9 9 19 0"/><circle class="dk-f" cx="-7" cy="-85" r="3.5"/><circle class="dk-f" cx="12" cy="-85" r="3.5"/></g>'+
  '<rect class="ch-skin" x="-4" y="-90" width="8" height="8"/>'+
  '<circle class="ch-skin" cx="2" cy="-104" r="17"/>'+
  '<path class="ch-hair" d="M-15 -104a17 17 0 0 1 33-5q-8-4-17-1-3 6-10 6-2 3-3 9z"/>'+
  '<g class="acc acc-beanie"><path class="bn" d="M-16 -110a18 18 0 0 1 36 0z"/><rect class="bn2" x="-17" y="-113" width="38" height="7" rx="3.5"/><circle class="bn2" cx="2" cy="-128" r="4.5"/></g>'+
  '<g class="ch-eye"><ellipse cx="10" cy="-104" rx="2.2" ry="2.6"/></g><path class="ch-smile" d="M8 -96q4 3 8 -1"/>'+
  '<g class="acc acc-glasses"><rect class="dk" x="5" y="-109" width="11" height="9" rx="3"/><path class="dk" d="M5 -106h-6"/></g>'+
  '<g class="acc acc-headset"><path class="dk" d="M-4 -107C-2 -125 13 -126 16 -117"/><ellipse class="dk-f" cx="-3" cy="-103" rx="4" ry="5.5"/><path class="dk thin" d="M-1 -99Q4 -92 12 -94"/><circle class="t-fill" cx="12.5" cy="-94" r="2.2"/></g>'+
  '<g class="ch-arm f"><rect class="ch-sleeve" x="-4" y="-78" width="8" height="34" rx="4"/><circle class="ch-skin" cx="0" cy="-43" r="4.5"/></g>'+
  '</g></g>';
var OUTFITS={study:"hoodie",code:"dev",flight:"travel",shifts:"hivis",car:"polo",campus:"gown",energy:"headset",next:"suit"};
var OUTFIT_LIST=["hoodie","dev","travel","hivis","polo","gown","headset","suit"];
function outfitOf(i){var c=(state.story||[])[i]||{},o=String(c.outfit||"").trim().toLowerCase();return OUTFIT_LIST.indexOf(o)>=0?o:(OUTFITS[sceneOf(i)]||"hoodie");}
function orgKey(o){return String(o||"").split(",")[0].replace(/\b(pty|ltd|limited|inc|supermarket)\b\.?/gi,"").replace(/\s+/g," ").trim().toLowerCase();}
function chapterLogos(c){
  if(blob(c.logo))return [{src:blob(c.logo),alt:(c.place||c.title||"")+" logo"}];
  var hay=[c.text,c.place,c.title].join(" ").toLowerCase(),out=[],seen={};
  state.experience.concat(state.education).forEach(function(x){var u=blob(x.logo),k=orgKey(x.org);if(u&&k&&!seen[u]&&hay.indexOf(k)>=0){seen[u]=1;out.push({src:u,alt:x.org+" logo"});}});
  return out.slice(0,3);
}
function chapterPhoto(c){
  if(blob(c.photo))return {src:blob(c.photo),alt:c.title||""};
  var hay=[c.place,c.title].join(" ").toLowerCase(),r=null;
  state.education.concat(state.experience).forEach(function(x){var u=blob(x.photo),k=orgKey(x.org);if(!r&&u&&k&&hay.indexOf(k)>=0)r={src:u,alt:"Graduation day, "+x.org};});
  return r;
}
function setOutfit(i,fx){var e=story.el;if(!e)return;var o=outfitOf(i);if(e.chr.getAttribute("data-outfit")===o)return;e.chr.setAttribute("data-outfit",o);
  if(fx&&!reduce){e.chr.classList.remove("poof");void e.chr.getBoundingClientRect();e.chr.classList.add("poof");}}
function storySvg(ch){
  var n=ch.length,near="";
  ch.forEach(function(c,i){var sc=String(c.scene||"").trim().toLowerCase();
    near+='<g transform="translate('+(i*SW)+' 0)">'+(SCENES[sc]||"")+
      '<rect class="sv-m" x="222" y="252" width="4" height="48"/><rect class="sv-s" x="190" y="232" width="68" height="24" rx="6"/><text class="sv-tm" x="224" y="248" text-anchor="middle">'+esc(String(c.year||"").slice(0,10))+'</text></g>';});
  return '<svg viewBox="0 0 800 360" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+
    '<g class="st-stars">'+starsSvg()+'</g><circle class="st-sun" cx="560" cy="72" r="26"/><g class="st-moon"><circle cx="560" cy="72" r="22"/><circle class="st-moon-cut" cx="571" cy="64" r="19"/></g>'+
    '<g class="st-clouds" id="st-clouds">'+cloudsSvg(n)+'</g>'+
    '<path class="st-far" id="st-far" d="'+farPath(n)+'"/>'+
    '<g id="st-near"><rect class="st-ground" x="-800" y="300" width="'+(n*SW+1600)+'" height="80"/><path class="st-edge" d="M-800 300H'+(n*SW+800)+'"/><path class="st-road" d="M-800 330H'+(n*SW+800)+'"/>'+near+'</g>'+
    '<g class="st-char" transform="translate(300 300)"><ellipse class="ch-shadow" cx="2" cy="1" rx="22" ry="4"/>'+CHAR+'<g class="st-poof"><circle cx="-30" cy="-110" r="4"/><circle cx="32" cy="-120" r="3"/><circle cx="-34" cy="-60" r="3"/><circle cx="36" cy="-70" r="4"/><circle cx="0" cy="-140" r="3"/><circle cx="-18" cy="-20" r="3"/><circle cx="24" cy="-24" r="3"/></g></g></svg>';
}
function storySec(){
  var ch=state.story||[];
  var head=h("div",{class:"sec-head"},h("div",null,h("div",{class:"eyebrow"},"Story mode"),h("h2",null,"My journey, as a story"),h("p",null,"Press play or tap through the chapters, from Dhaka to Hobart. On a phone you can swipe the scene.")));
  if(!ch.length)return editing?h("section",{class:"wrap sec",id:"story"},head,h("div",{class:"empty"},"No chapters yet."),tool("Edit story chapters",function(){manage("story");})):null;
  story.i=Math.max(0,Math.min(story.i,ch.length-1));story.x=story.i*SW;
  var stage=h("div",{class:"stage"+(NIGHT[sceneOf(story.i)]?" night":""),tabindex:"0","aria-label":"Story scene. Use the left and right arrow keys to change chapter.",html:storySvg(ch)});
  var bubble=h("div",{class:"st-bubble","aria-hidden":"true"}),badge=h("div",{class:"st-badge","aria-hidden":"true"});
  var logos=h("div",{class:"st-logos"}),photoEl=h("div",{class:"st-photo"});
  stage.append(bubble,badge,logos,photoEl);
  var cap=h("div",{class:"st-cap","aria-live":"polite"});
  var prev=h("button",{class:"btn ghost sm",type:"button",onclick:function(){storyGo(story.i-1,true);}},"‹ Back");
  var next=h("button",{class:"btn ghost sm",type:"button",onclick:function(){storyGo(story.i+1,true);}},"Next ›");
  var play=h("button",{class:"btn primary sm st-play",type:"button",onclick:function(){if(story.playing){story.userStopped=true;storyPause();}else{story.userStopped=false;storyPlay();}}});
  var dots=h("div",{class:"st-dots"},ch.map(function(c,i){return h("button",{type:"button","aria-label":"Chapter "+(i+1)+": "+(c.title||""),onclick:function(){storyGo(i,true);}});}));
  stage.addEventListener("keydown",function(e){if(e.key==="ArrowRight"){e.preventDefault();storyGo(story.i+1,true);}else if(e.key==="ArrowLeft"){e.preventDefault();storyGo(story.i-1,true);}});
  var sx=null;
  stage.addEventListener("pointerdown",function(e){sx=e.clientX;});
  stage.addEventListener("pointerup",function(e){if(sx==null)return;var dx=e.clientX-sx;sx=null;if(Math.abs(dx)>40)storyGo(story.i+(dx<0?1:-1),true);});
  story.el={stage:stage,bubble:bubble,badge:badge,cap:cap,prev:prev,next:next,play:play,dots:dots,near:stage.querySelector("#st-near"),far:stage.querySelector("#st-far"),clouds:stage.querySelector("#st-clouds"),face:stage.querySelector(".ch-face"),chr:stage.querySelector(".st-char"),logos:logos,photo:photoEl};
  setOutfit(story.i,false);
  storyUI();applyX(story.x);
  return h("section",{class:"wrap sec",id:"story"},head,
    h("div",{class:"story rv"},stage,h("div",{class:"st-ui"},cap,h("div",{class:"st-ctl"},prev,play,next,dots))),
    tool("Edit story chapters",function(){manage("story");}));
}
function storyUI(){
  var e=story.el;if(!e)return;var ch=state.story,c=ch[story.i]||{},last=story.i===ch.length-1;
  e.bubble.textContent=c.title||"";e.bubble.classList.remove("pop");void e.bubble.offsetWidth;e.bubble.classList.add("pop");
  e.badge.textContent="Chapter "+(story.i+1)+" / "+ch.length;
  var lg=chapterLogos(c);
  rc(e.logos,lg.length?lg.map(function(l){return h("span",{class:"st-logo"},h("img",{src:l.src,alt:l.alt}));}):(editing?h("span",{class:"st-logo ph"},"Logo goes here"):null));
  e.logos.classList.remove("pop");void e.logos.offsetWidth;e.logos.classList.add("pop");
  var ph=chapterPhoto(c);rc(e.photo,ph?h("img",{src:ph.src,alt:ph.alt}):null);e.photo.hidden=!ph;
  if(ph){e.photo.classList.remove("pop");void e.photo.offsetWidth;e.photo.classList.add("pop");}
  var p=state.profile,wa=waLink("Hi "+first()+", I saw your portfolio and would like to talk about a role.");
  rc(e.cap,h("div",{class:"when",text:[c.year,c.place].filter(Boolean).join(" · ")}),h("h3",{text:c.title||""}),h("p",{text:c.text||""}),
    sceneOf(story.i)==="next"?h("div",{class:"idea-cta"},wa?h("a",{class:"btn primary sm",href:wa,target:"_blank",rel:"noopener"},icon("chat"),"Text me"):null,
      validEmail(p.email)?h("a",{class:"btn ghost sm",href:"mailto:"+p.email+"?subject="+encodeURIComponent("Opportunity")},icon("mail"),"Email me"):null):null);
  e.cap.classList.remove("swap");void e.cap.offsetWidth;e.cap.classList.add("swap");
  Array.prototype.forEach.call(e.dots.children,function(b,i){b.setAttribute("aria-current",String(i===story.i));b.classList.toggle("done",i<story.i);});
  e.prev.disabled=story.i===0;e.next.disabled=last;
  e.play.textContent=story.playing?"❚❚ Pause":(last?"↺ Replay":"▶ Play story");
  placeBubble();
}
function applyX(x){var e=story.el;story.x=x;if(!e)return;e.near.setAttribute("transform","translate("+(-x).toFixed(1)+" 0)");e.far.setAttribute("transform","translate("+(-x*.35).toFixed(1)+" 0)");e.clouds.setAttribute("transform","translate("+(-x*.6).toFixed(1)+" 0)");}
function storyGo(i,user){
  var ch=state.story||[],e=story.el;if(!e||!ch.length)return;
  if(user){story.userStopped=true;storyPause();}
  i=Math.max(0,Math.min(ch.length-1,i));
  var from=story.x,to=i*SW;story.i=i;storyUI();
  var night=!!NIGHT[sceneOf(i)];
  cancelAnimationFrame(story.raf);story.raf=0;
  if(reduce||from===to){applyX(to);e.stage.classList.toggle("night",night);setOutfit(i,from!==to);e.chr.classList.remove("walking");return;}
  e.face.style.transform=to<from?"scaleX(-1)":"";e.chr.classList.add("walking");
  var dur=Math.min(2600,900+Math.abs(to-from)*.6),t0=null,flipped=false;
  function step(t){if(t0==null)t0=t;var k=Math.min(1,(t-t0)/dur),ez=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;applyX(from+(to-from)*ez);
    if(!flipped&&k>.5){e.stage.classList.toggle("night",night);setOutfit(i,true);flipped=true;}
    if(k<1)story.raf=requestAnimationFrame(step);else{story.raf=0;e.chr.classList.remove("walking");e.face.style.transform="";}}
  story.raf=requestAnimationFrame(step);
}
function storyPlay(){
  var n=(state.story||[]).length;if(!story.el||n<2)return;
  clearTimeout(story.timer);story.playing=true;story.autoed=true;
  if(story.i>=n-1)storyGo(0,false);else storyUI();
  (function tick(){story.timer=setTimeout(function(){if(!story.playing)return;if(story.i<n-1){storyGo(story.i+1,false);if(story.i<n-1)tick();else{story.playing=false;storyUI();}}},5200);})();
}
function storyPause(){clearTimeout(story.timer);story.playing=false;storyUI();}
function storyStop(){clearTimeout(story.timer);cancelAnimationFrame(story.raf);story.raf=0;story.playing=false;story.x=story.i*SW;if(story.io){story.io.disconnect();story.io=null;}story.el=null;}
function storyWatch(){
  if(!story.el||!("IntersectionObserver" in window))return;
  story.io=new IntersectionObserver(function(es){var v=es[0].isIntersecting;
    if(v){if(!editing&&!reduce&&!story.userStopped&&(!story.autoed||story.resume)){story.resume=false;storyPlay();}}
    else if(story.playing){story.resume=true;storyPause();}},{threshold:.45});
  story.io.observe(story.el.stage);
}
function placeBubble(){var e=story.el;if(!e)return;requestAnimationFrame(function(){var r=e.stage.getBoundingClientRect();if(!r.width)return;var k=Math.max(r.width/800,r.height/360),ox=(r.width-800*k)/2,oy=r.height-360*k;
  e.bubble.style.left=(ox+300*k)+"px";e.bubble.style.top=(oy+178*k)+"px";});}
window.addEventListener("resize",placeBubble,{passive:true});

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
  ["about","projects","research","story","journey","contact"].forEach(function(id){var el=document.getElementById(id);if(el)observer.observe(el);});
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
function saveStash(){try{if(dirty()){var o=clone(state);o.__base=BASE;localStorage.setItem(STASH,JSON.stringify(o));}else clearStash();}catch(e){}}

function downloadData(){
  var text="/* Your portfolio content. Edit this file to change the website.\n   Tip: open the site with ?edit at the end of the address to edit it with forms. */\nwindow.PORTFOLIO_DATA = "+JSON.stringify(state,null,2)+";\n";
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([text],{type:"text/javascript"}));a.download="data.js";document.body.append(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1000);
  barMsg="Downloaded data.js. Replace js/data.js in your project with it, then upload to GitHub.";render();
}

/* Edit mode: add ?edit to the address, e.g. https://towhidkhan01.github.io/?edit */
canEdit=/[?&]edit\b/.test(location.search);
if(canEdit){editing=true;var stash=null;try{stash=localStorage.getItem(STASH);}catch(e){}
  /* Only restore a draft made from the current data.js; an older draft would hide newer published changes. */
  if(stash){try{var st=JSON.parse(stash);if(st&&st.__base===BASE){delete st.__base;state=st;barMsg="Restored your unsaved edits from this browser.";}else clearStash();}catch(e){clearStash();}}}

var th=null;try{th=localStorage.getItem(THEME);}catch(e){}document.documentElement.setAttribute("data-theme",th==="dark"?"dark":"light");
render();
})();
