'use strict';
const $=i=>document.getElementById(i);
const el=(t,p={},...k)=>{const e=document.createElement(t);for(const a in p){if(a in e&&a!=='style')e[a]=p[a];else e.setAttribute(a,p[a])}e.append(...k.filter(x=>x!=null&&x!==''));return e};
// seven streams, in the Thai colours of the days of the week
const LANES={rulers:'Kings and rulers',power:'Power and government',war:'Wars and borders',scandal:'Scandals and mysteries',people:'People and protest',trade:'Trade and money',faith:'Belief and early times'};
const HOUSES={S:['Sukhothai','1238 to 1438. Dates before about 1350 are approximate.'],A:['Ayutthaya','1351 to 1767. Five dynasties and more than 30 reigns, many ended by force.'],T:['Thonburi','1767 to 1782. One king.'],C:['Rattanakosin (Bangkok)','1782 to today. The Chakri dynasty.']};
const slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const yr=y=>{y=Math.floor(y);return y<0?`${(-y).toLocaleString('en')} BC`:`${y<1000?'AD ':''}${y}`};
const ALL=[
 ...RULERS.map(r=>({...r,l:'rulers',bar:1,d:(r.c?'About ':'')+(r.y===r.e?yr(r.y):`${r.y} to ${r.e===2026?'today':r.e}`)})),
 ...PMS.map(p=>({l:'power',bar:1,pm:1,y:p[0],e:p[1],n:p[2],th:p[3],w:p[4],f:p[5],d:p[0]|0===p[1]|0?`${p[0]|0}`:''})),
 ...EVENTS.map(e=>({...e,d:(e.c?'About ':'')+yr(e.y)}))];
const seen={};
ALL.forEach((a,i)=>{if(a.pm){const s=Math.floor(a.y),e=Math.floor(a.e);a.d=a.e>2026?`${s} to today`:s===e?`${s}`:`${s} to ${e}`}let s=slug(a.n);if(seen[s])s+='-'+Math.floor(a.y);seen[s]=1;a.id=s;a.i=i});
const byId=Object.fromEntries(ALL.map(a=>[a.id,a]));
const ORDER=[...ALL].sort((a,b)=>a.y-b.y||a.i-b.i);

/* photos, from Wikimedia Commons */
const file=k=>encodeURIComponent(PHOTOS[k][0].replace(/ /g,'_'));
const src=(k,w)=>`https://commons.wikimedia.org/wiki/Special:FilePath/${file(k)}?width=${w}`;

/* time scale: uneven on purpose, recent centuries get more room */
const KN=[[-42000,0],[-2500,330],[600,1050],[1238,1900],[1351,2250],[1767,4900],[1851,6200],[1932,8400],[1973,10300],[2001,12300],[2027,15800]];
let z=1;const PAD=20;
const X=y=>{let i=1;while(i<KN.length-1&&y>KN[i][0])i++;const[a,p]=KN[i-1],[b,q]=KN[i];return PAD+(p+(q-p)*(y-a)/(b-a))*z};
const inv=x=>{x=(x-PAD)/z;let i=1;while(i<KN.length-1&&x>KN[i][1])i++;const[a,p]=KN[i-1],[b,q]=KN[i];return a+(b-a)*(x-p)/(q-p)};
const ERAS=[['Prehistory',-42000],['Mon and Khmer',500],['Sukhothai',1225],['Ayutthaya',1345],['Early Bangkok',1764],['Colonial pressure',1850],['After 1932',1930],['Cold War',1956],['Boom and bust',1979],['2001 to today',2000.5]];
const TICKS=[-38000,-9000,-2500,-1500,-500,1,600,900,1200];for(let y=1250;y<1850;y+=50)TICKS.push(y);for(let y=1850;y<1930;y+=10)TICKS.push(y);for(let y=1930;y<=2000;y+=5)TICKS.push(y);for(let y=2001;y<=2026;y++)TICKS.push(y);
const ctx=document.createElement('canvas').getContext('2d');
let cur=null;
const nodes={},FIT={};
// each stream is only as tall as what is on screen
function fit(left){const r=left+$('sc').clientWidth;for(const l in FIT){let h=64;for(const q of FIT[l][1])if(q[0]<r&&q[1]>left)h=Math.max(h,q[3]);FIT[l][0].style.height=h+8+'px'}}
function draw(){
 const W=X(2027)+240;$('in').style.width=W+'px';
 let last=-99;$('axis').textContent='';
 for(const y of TICKS){const x=X(y);if(x-last<78)continue;last=x;$('axis').append(el('span',{textContent:yr(y),style:`left:${x}px`}))}
 $('lanes').textContent='';ctx.font='600 14px Anuphan,system-ui,sans-serif';
 for(const l in LANES){
  const lane=el('section',{className:'lane '+l,style:`--c:var(--${l})`},el('h2',{textContent:LANES[l]}));
  const rects=[];
  for(const bar of[1,0])for(const a of ORDER.filter(a=>a.l===l&&!!a.bar===!!bar)){
    const x=X(a.y),h=bar?42:56;let w,b;
    if(bar){const bw=Math.max(5,X(Math.max(a.e,a.y+.1))-x);w=Math.max(bw,ctx.measureText(a.n).width+12);b=el('button',{className:'rg',style:`left:${x}px;width:${w}px`},el('b',{textContent:a.n}),el('i',{style:`width:${bw}px`}))}
    else{const tw=ctx.measureText(a.n).width;w=(a.p?66:14)+Math.min(170,Math.max(84,tw>150?tw*.6:tw+6))+8;b=el('button',{className:'ev'+(a.p?' pic':''),style:`left:${x}px;width:${w}px`});
     if(a.p){const im=el('img',{alt:''});im.dataset.s=src(a.p,120);b.append(im)}
     b.append(el('span',{},el('b',{textContent:a.n}),el('small',{textContent:a.d})))}
    // highest free spot in this stream
    let y=32;for(let hit=1;hit;){hit=rects.find(r=>r[0]<x+w+4&&r[1]>x-4&&r[2]<y+h&&r[3]>y);if(hit)y=hit[3]}
    rects.push([x,x+w,y,y+h]);b.style.top=y+'px';b.dataset.id=a.id;b.setAttribute('aria-label',`${a.n}, ${a.d}`);nodes[a.id]=b;lane.append(b)}
  FIT[l]=[lane,rects];
  $('lanes').append(lane)}
 fit($('sc').scrollLeft);
 if(cur)nodes[cur.id].classList.add('sel');see()}
/* thumbnails load only near the screen */
function see(){const s=$('sc'),a=s.scrollLeft-500,b=s.scrollLeft+s.clientWidth+700;document.querySelectorAll('#lanes img[data-s]').forEach(m=>{const x=parseFloat(m.parentNode.style.left);if(x<a||x>b)return;m.onerror=()=>{m.parentNode.classList.remove('pic');m.remove()};m.src=m.dataset.s;delete m.dataset.s});
 const y=inv(s.scrollLeft+s.clientWidth*.35);let k=0;ERAS.forEach((e,i)=>{if(y>=e[1]-1)k=i});[...$('eras').querySelectorAll('[data-e]')].forEach((b,i)=>b.classList.toggle('on',i===k))}

/* reader */
const link=(h,t)=>el('a',{href:h,target:'_blank',rel:'noopener',textContent:t});
function show(a,o={}){
 if(cur&&nodes[cur.id])nodes[cur.id].classList.remove('sel');cur=a;nodes[a.id].classList.add('sel');
 const c=$('card');c.textContent='';
 if(a.p){const p=PHOTOS[a.p],im=el('img',{alt:p[3]}),f=el('figure',{className:'photo'},im,el('figcaption',{},p[3]+'. Photo: ',link('https://commons.wikimedia.org/wiki/File:'+file(a.p),`${p[1]}, ${p[2]}`)));
  im.onerror=()=>im.remove();im.src=src(a.p,960);c.append(f)}
 const t=el('div',{className:'tx',style:`--c:var(--${a.l})`},el('span',{className:'kind '+a.l,textContent:a.pm?'Prime minister':LANES[a.l]}),el('h2',{textContent:a.n}));
 if(a.th)t.append(el('p',{className:'thai',lang:'th',textContent:a.th}));
 t.append(el('p',{className:'date',textContent:a.d}),el('p',{textContent:a.f}));
 if(a.r)t.append(el('div',{className:'rum'},el('h3',{},a.v==='True'||a.v==='Documented'?'Sounds like a rumour':'The rumour',el('span',{className:'vd',textContent:a.v||''})),el('p',{textContent:a.r})));
 if(a.t)t.append(el('h3',{textContent:'In Thailand today'}),el('p',{textContent:a.t}));
 if(a.g)t.append(el('h3',{textContent:'For the neighbours'}),el('p',{textContent:a.g}));
 if(a.k)t.append(el('h3',{textContent:'Follow the thread'}),el('div',{className:'chips'},...a.k.map(k=>el('button',{textContent:THREADS[k][0],onclick:()=>{view('today');close();$('t-'+k).scrollIntoView()}}))));
 t.append(el('p',{className:'src'},link('https://en.wikipedia.org/wiki/'+encodeURIComponent(a.w.replace(/ /g,'_')),'Read more on Wikipedia'),...(a.s||[]).map(s=>link(s[1],s[0]))));
 const k=ORDER.indexOf(a),step=d=>show(ORDER[k+d],{move:1});
 t.append(el('div',{className:'nav'},el('button',{textContent:'Earlier',disabled:k===0,onclick:()=>step(-1)}),el('button',{textContent:'Later',disabled:k===ORDER.length-1,onclick:()=>step(1)})));
 c.append(t);$('rd').scrollTop=0;if(!o.quiet)$('rd').classList.add('open');
 if(o.move)center(a,o.quiet);
 if(!o.quiet)history.replaceState(null,'','#'+a.id)}
function center(a,now){const s=$('sc'),n=nodes[a.id],left=X(a.y)-s.clientWidth*.35;fit(left);let top=n.offsetTop;for(const l in FIT){if(l===a.l)break;top+=parseFloat(FIT[l][0].style.height)}s.scrollTo({left,top:top-s.clientHeight*.35,behavior:now||matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
const close=()=>$('rd').classList.remove('open');
$('x').onclick=close;

/* list views */
const GROUPS={'False or debunked':/debunked|^false|fiction|rejected|myth/i,'Disputed':/disputed|debated|minority|exaggerated|simplified|partly|charge made/i,'Never proven':/unproven|resolved|not proven|believed|speculation|courts/i,'Folklore':/folklore|legend$|chronicles|popular/i,'Backed by evidence':/^true|^documented|backed|accepted|^cleared/i};
const group=v=>Object.keys(GROUPS).find(k=>GROUPS[k].test(v||''));
function rumours(g){const v=$('rumours');v.textContent='';const L=ORDER.filter(a=>a.r);
 const d=el('div',{className:'doc'},el('h2',{textContent:'Rumours, checked'}),el('p',{textContent:'The stories people tell about Thai history, and how well each one stands up. The label is a short summary of what courts, inquiries or historians have said.'}));
 const f=el('div',{className:'filter'});for(const k of['All',...Object.keys(GROUPS)]){const n=k==='All'?L.length:L.filter(a=>group(a.v)===k).length;f.append(el('button',{textContent:`${k} (${n})`,'aria-pressed':String(k===g),onclick:()=>rumours(k)}))}
 d.append(f);for(const a of L)if(g==='All'||group(a.v)===g)d.append(el('button',{className:'row',onclick:()=>show(a,{move:1})},el('time',{textContent:a.d}),el('span',{},el('strong',{textContent:a.n}),el('span',{textContent:a.r})),el('span',{className:'vd',textContent:a.v})));
 v.append(d)}
function rulers(){const d=el('div',{className:'doc'},el('h2',{textContent:'Everyone who ruled'}),el('p',{textContent:'Every king from Sukhothai to today, then every prime minister since 1932. Short acting terms and coup leaders who never took the title are left out. Several kingdoms existed side by side, and this follows the central Thai line used in Thai schools.'}));
 const row=a=>el('button',{className:'row k',onclick:()=>show(a,{move:1})},el('time',{textContent:a.d}),el('strong',{textContent:a.n}),el('span',{lang:'th',textContent:a.th}));
 for(const h in HOUSES)d.append(el('section',{},el('h3',{textContent:HOUSES[h][0]}),el('p',{textContent:HOUSES[h][1]}),...ALL.filter(a=>a.h===h).map(row)));
 d.append(el('section',{},el('h3',{textContent:'Prime ministers'}),el('p',{textContent:'Since the revolution of 1932. Those who came back later are described at their first or longest term.'}),...ALL.filter(a=>a.pm).map(row)));
 $('rulers').append(d)}
function today(){const d=el('div',{className:'doc'},el('h2',{textContent:'How the past made Thailand today'}),el('p',{textContent:'Ten questions visitors and Thais ask, each traced back through the timeline.'}));
 for(const k in THREADS)d.append(el('section',{id:'t-'+k},el('h3',{textContent:THREADS[k][0]}),el('p',{textContent:THREADS[k][1]}),el('div',{className:'chips'},...ORDER.filter(a=>(a.k||[]).includes(k)).map(a=>el('button',{textContent:`${yr(a.y)}: ${a.n}`,onclick:()=>show(a,{move:1})})))));
 d.append(el('section',{},el('h3',{textContent:'What it did to the neighbours'}),el('dl',{},...NEIGHBOURS.map(n=>el('div',{},el('dt',{textContent:n[0]}),el('dd',{textContent:n[1]}))))));
 d.append(el('section',{},el('h3',{textContent:'About this page'}),
  el('p',{textContent:'Facts were gathered from Wikipedia and from news reports up to December 2026, and each entry links to its reading. Dates before 1300 are approximate, and royal chronicles were often rewritten by the winners. Entries on the present royal family repeat only what the palace announced or major news organisations reported.'}),
  el('p',{textContent:'Thailand’s royal insult law carries 3 to 15 years in prison for each offence and has been used over online posts. Please keep that in mind before sharing pages about the monarchy from inside Thailand.'}),
  el('p',{textContent:'Photos show places, objects and monuments, and each keeps its own licence. The seven stream colours are the Thai colours of the days of the week, from Sunday red to Saturday purple.'}),
  el('p',{},el('a',{href:'../',textContent:'Go to Streams of history, the world timeline'}))));
 $('today').append(d)}
function view(v){for(const b of document.querySelectorAll('.tabs button')){const on=b.dataset.v===v;on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');$(b.dataset.v).hidden=!on}if(v==='stream'&&cur)center(cur,true)}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{close();view(b.dataset.v)});

/* controls */
ERAS.forEach(e=>$('eras').append(el('button',{textContent:e[0],'data-e':e[1],onclick:()=>$('sc').scrollTo({left:X(e[1])-10,behavior:'auto'})})));
const zoom=k=>{const s=$('sc'),y=inv(s.scrollLeft+s.clientWidth/2);z=Math.max(.6,Math.min(2.2,z*k));draw();s.scrollLeft=X(y)-s.clientWidth/2};
$('eras').prepend(el('button',{className:'z',textContent:'−','aria-label':'Zoom out',onclick:()=>zoom(1/1.3)}),el('button',{className:'z',textContent:'+','aria-label':'Zoom in',onclick:()=>zoom(1.3)}));
let raf=0,still;$('sc').addEventListener('scroll',()=>{clearTimeout(still);still=setTimeout(()=>fit($('sc').scrollLeft),140);if(!raf)raf=requestAnimationFrame(()=>{raf=0;see()})});
let dg=null,moved=false;$('sc').addEventListener('pointerdown',e=>{moved=false;if(e.pointerType==='mouse'&&e.button===0)dg=[e.clientX,e.clientY,$('sc').scrollLeft,$('sc').scrollTop]});
addEventListener('pointermove',e=>{if(!dg)return;const x=e.clientX-dg[0],y=e.clientY-dg[1];if(!moved&&Math.hypot(x,y)<6)return;moved=true;$('sc').classList.add('drag');$('sc').scrollLeft=dg[2]-x;$('sc').scrollTop=dg[3]-y});
addEventListener('pointerup',()=>{dg=null;$('sc').classList.remove('drag')});
$('lanes').addEventListener('dragstart',e=>e.preventDefault());
$('lanes').addEventListener('click',e=>{const b=e.target.closest('[data-id]');if(b&&!moved)show(byId[b.dataset.id])});
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const text=ALL.map(a=>norm([a.n,a.th,a.d,a.f,a.r,a.t,a.g].join(' ')));
$('q').oninput=()=>{const q=norm($('q').value.trim()),h=$('hits');h.textContent='';h.hidden=!q;if(!q)return;
 let L=/^\d{3,4}$/.test(q)?[...ALL].sort((a,b)=>{const f=a=>a.bar&&a.y<=+q&&a.e>=+q?0:Math.abs(a.y-q);return f(a)-f(b)}):ALL.filter(a=>text[a.i].includes(q)).sort((a,b)=>norm(b.n).includes(q)-norm(a.n).includes(q));
 L.slice(0,12).forEach(a=>h.append(el('button',{onclick:()=>{h.hidden=true;$('q').value='';view('stream');show(a,{move:1})}},el('small',{textContent:a.d}),el('span',{textContent:a.n}))));if(!L.length)h.append(el('p',{style:'padding:0 14px',textContent:'Nothing found. Try a king, a place or a year.'}))};
$('q').onkeydown=e=>{if(e.key==='Enter')$('hits').querySelector('button')?.click();if(e.key==='Escape')$('hits').hidden=true};
addEventListener('click',e=>{if(!e.target.closest('.find'))$('hits').hidden=true});
addEventListener('keydown',e=>{if(e.key==='Escape')close()});
addEventListener('hashchange',()=>{const a=byId[location.hash.slice(1)];if(a){view('stream');show(a,{move:1})}});

draw();rulers();rumours('All');today();
{const a=byId[location.hash.slice(1)];view('stream');show(a||byId['bangkok-founded'],{move:1,quiet:!a})}
document.fonts?.ready.then(()=>{draw();center(cur,true)});
