/* Interactive lesson engine. Each lesson page defines LESSON (content.js) before this script loads. */
(function(){
const U=LESSON.units, B=LESSON.branch||{}, KEY='dma'+LESSON.n+'-progress';
let S={done:{},cur:0};
try{const r=JSON.parse(localStorage.getItem(KEY)||'null'); if(r&&r.done) S=r;}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const $=(s,r=document)=>r.querySelector(s);
const el=(tag,cls,html)=>{const e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e;};
const shuffle=a=>{a=a.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]];} return a;};
const maxOf=a=>a.t==='mcq'?1:a.t==='match'?a.pairs.length:a.t==='classify'?a.items.length:a.t==='branch'?6:0;
const aid=(u,i)=>'u'+u+'a'+i;
const TOTAL=U.reduce((s,u)=>s+u.acts.reduce((t,a)=>t+maxOf(a),0),0);

$('#l-eyebrow').textContent='Digital Marketing Analytics · BA (Hons) Marketing Management · Διάλεξη '+LESSON.n;
$('#l-title').textContent=LESSON.title;

function unitState(ui){let got=0,max=0,all=true; U[ui].acts.forEach((a,i)=>{const m=maxOf(a); if(!m)return; max+=m; const d=S.done[aid(ui,i)]; if(d==null)all=false; else got+=d;}); return {got,max,all};}
function allAnswered(){return U.every((u,ui)=>u.acts.every((a,i)=>!maxOf(a)||S.done[aid(ui,i)]!=null));}
function refreshScore(){
  const pts=Object.values(S.done).reduce((s,v)=>s+v,0); let b=0,answered=0,scored=0;
  U.forEach((u,ui)=>{const st=unitState(ui); if(st.all)b++; u.acts.forEach((a,i)=>{if(maxOf(a)){scored++; if(S.done[aid(ui,i)]!=null)answered++;}});
    const btn=$('#rail').children[ui]; if(btn){btn.classList.toggle('done',st.all); $('.n',btn).textContent=st.all?'✓':ui+1;}});
  $('#pts').textContent=pts; $('#max').textContent=TOTAL; $('#bdg').textContent=b+'/'+U.length; $('#prog').style.width=(100*answered/scored)+'%';
}

/* ---------- student identity and logging to the lecturer's sheet ---------- */
const LOG_URL='https://script.google.com/macros/s/AKfycbwY6WSHOH4IV2QVDt5y4MNxhMuf40kc-EI6Z-52-c3gBEvmr_ypm_AspXRVgz0OI1XxkA/exec';
const WHO_KEY='dma-student'; let WHO=null;
try{const w=JSON.parse(localStorage.getItem(WHO_KEY)||'null'); if(w&&w.email)WHO=w;}catch(e){}
function send(o){if(!LOG_URL||!WHO)return; o.email=WHO.email; o.name=WHO.name; o.lesson=LESSON.n;
  try{fetch(LOG_URL,{method:'POST',mode:'no-cors',keepalive:true,headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)}).catch(()=>{});}catch(e){}}
function sendScore(){let b=0; U.forEach((u,ui)=>{if(unitState(ui).all)b++;}); send({kind:'score',points:Object.values(S.done).reduce((s,v)=>s+v,0),max:TOTAL,badges:b,badgesMax:U.length});}
function showWho(){const w=$('#who'); if(!w)return; w.innerHTML=''; if(!WHO)return; w.append(el('span',null,WHO.name+' · '+WHO.email+' · ')); const c=el('button','who-btn','Αλλαγή'); c.onclick=()=>gate(true); w.append(c);}
function gate(change){const ov=el('div','gate'); const f=el('form','gate-box');
  f.innerHTML='<a class="home" href="../">← Όλα τα μαθήματα</a><h2>'+(change?'Αλλαγή στοιχείων':'Πριν ξεκινήσετε')+'</h2><p>Συμπληρώστε τα στοιχεία σας για να ανοίξει το μάθημα.</p><label for="g-name">Ονοματεπώνυμο</label><input id="g-name" type="text" required autocomplete="name" minlength="3" maxlength="100"><label for="g-email">Email</label><input id="g-email" type="email" required autocomplete="email" inputmode="email" maxlength="100" placeholder="onoma@example.com"><p class="gate-note">Το email, το ονοματεπώνυμο, οι απαντήσεις και η πρόοδός σας καταγράφονται και είναι ορατά στον διδάσκοντα, μόνο για τις ανάγκες του μαθήματος.</p><p class="gate-err" hidden></p>';
  const go=el('button','btn',change?'Αποθήκευση':'Είσοδος στο μάθημα'); go.type='submit'; f.append(go);
  if(change){const x=el('button','btn ghost','Άκυρο'); x.type='button'; x.onclick=()=>{ov.remove(); document.body.classList.remove('locked');}; f.append(x);}
  f.onsubmit=ev=>{ev.preventDefault(); const em=$('#g-email',f).value.trim().toLowerCase(), nm=$('#g-name',f).value.trim(); const err=$('.gate-err',f);
    if(nm.length<3){err.hidden=false; err.textContent='Γράψτε το ονοματεπώνυμό σας.'; return;}
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){err.hidden=false; err.textContent='Γράψτε ένα έγκυρο email, π.χ. onoma@example.com.'; return;}
    WHO={email:em,name:nm}; try{localStorage.setItem(WHO_KEY,JSON.stringify(WHO));}catch(e){} ov.remove(); document.body.classList.remove('locked'); showWho(); sendScore();};
  ov.append(f); document.body.append(ov); document.body.classList.add('locked'); window.scrollTo(0,0);
  if(WHO){$('#g-email',f).value=WHO.email; $('#g-name',f).value=WHO.name;} $('#g-name',f).focus();}

/* One attempt per activity. A full reset is offered only at the wrap-up, after every activity is answered. */
function finish(box,id,pts,max,detail){
  S.done[id]=pts; save(); refreshScore();
  {const m=/^u(\d+)a(\d+)$/.exec(id); const ui=+m[1], u=U[ui], a=u.acts[+m[2]]; const d=detail||{};
   send({kind:'answer',unit:(ui+1)+'. '+u.q,activity:a.q||a.title,answer:d.answer||'',correct:d.correct,points:pts,max:max}); sendScore();}
  box.append(el('div','done-row','<span><b>Ολοκληρώθηκε:</b> '+pts+' από '+max+' πόντους</span>'));
}
function shell(a,tag){const box=el('section','act'); box.append(el('span','tag',tag)); if(a.title||a.q)box.append(el('h3',null,a.title||a.q)); if(a.hint)box.append(el('p','hint',a.hint)); return box;}
function doneView(a,id,box){box.append(el('div','done-row','<span><b>Ολοκληρώθηκε:</b> '+S.done[id]+' από '+maxOf(a)+' πόντους</span>'));}

/* ---------- scored activities ---------- */
function reveal(a){const box=shell(a,'Ανακαλύψτε'); const g=el('div','cards');
  a.cards.forEach(c=>{const b=el('button','flip','<strong>'+c[0]+'</strong><span>Πατήστε για την απάντηση</span>'); b.setAttribute('aria-expanded','false');
    b.onclick=()=>{const o=b.classList.toggle('open'); b.setAttribute('aria-expanded',o); $('span',b).textContent=o?c[1]:'Πατήστε για την απάντηση';}; g.append(b);});
  box.append(g); return box;}

function mcq(a,id){const box=shell(a,'Ερώτηση'); const body=el('div','opts'); box.append(body);
  if(S.done[id]!=null){const c=a.o.find(o=>o[1]); body.append(el('div','fb ok','<b>'+c[0]+'.</b> '+c[2])); doneView(a,id,box); return box;}
  shuffle(a.o).forEach(o=>{const b=el('button','opt',o[0]); b.onclick=()=>{
    [...body.children].forEach(x=>x.disabled=true); b.classList.add(o[1]?'right':'wrong');
    box.append(el('div','fb '+(o[1]?'ok':'no'),(o[1]?'<b>Σωστά.</b> ':'<b>Όχι ακριβώς.</b> ')+o[2]));
    if(!o[1]){const c=a.o.find(x=>x[1]); box.append(el('div','fb ok','<b>Σωστή απάντηση:</b> '+c[0]+'. '+c[2]));}
    finish(box,id,o[1]?1:0,1,{answer:o[0],correct:!!o[1]});}; body.append(b);});
  return box;}

function match(a,id){const box=shell(a,'Αντιστοίχιση'); const body=el('div','match'); const msg=el('div','fb info'); msg.hidden=true; box.append(body,msg);
  if(S.done[id]!=null){const c=el('div','col'); c.style.gridColumn='1/-1'; a.pairs.forEach(p=>c.append(el('div','chip right','<b>'+p[0]+':</b> '+p[1]))); body.append(c); doneView(a,id,box); return box;}
  let sel=null,left=a.pairs.length,pts=0; const missed=new Set();
  const L=el('div','col'),R=el('div','col'); body.append(L,R);
  a.pairs.forEach((p,i)=>{const b=el('button','chip',p[0]); b.onclick=()=>{[...L.children].forEach(x=>x.classList.remove('sel')); b.classList.add('sel'); sel=i;}; L.append(b);});
  shuffle(a.pairs.map((p,i)=>i)).forEach(i=>{const b=el('button','chip',a.pairs[i][1]); b.onclick=()=>{
    if(sel==null){msg.hidden=false; msg.className='fb info'; msg.textContent='Επιλέξτε πρώτα έναν όρο από την αριστερή στήλη.'; return;}
    if(sel===i){b.classList.add('right'); b.disabled=true; const l=L.children[i]; l.classList.remove('sel'); l.classList.add('right'); l.disabled=true;
      if(!missed.has(i))pts++; left--; sel=null; msg.hidden=false; msg.className='fb ok'; msg.innerHTML='<b>Σωστά.</b> '+a.pairs[i][0]+': '+a.pairs[i][1];
      if(!left)finish(box,id,pts,a.pairs.length,{answer:missed.size?'Λάθη στην πρώτη επιλογή: '+[...missed].map(j=>a.pairs[j][0]).join(' | '):'Όλα σωστά με την πρώτη επιλογή',correct:!missed.size});
    }else{missed.add(sel); b.classList.add('shake'); setTimeout(()=>b.classList.remove('shake'),500); msg.hidden=false; msg.className='fb no';
      msg.innerHTML='<b>Δεν ταιριάζει.</b> Η περιγραφή αυτή ανήκει σε άλλον όρο. Ο όρος δεν μετράει πλέον πόντο, αλλά συνεχίστε για να ολοκληρώσετε την αντιστοίχιση.';}}; R.append(b);});
  return box;}

function classify(a,id){const box=shell(a,'Ταξινόμηση'); const body=el('div','stack'); box.append(body);
  if(S.done[id]!=null){const ul=el('ul','plain'); a.items.forEach(it=>ul.append(el('li',null,'<b>'+a.buckets[it[1]]+':</b> '+it[0]))); body.append(ul); doneView(a,id,box); return box;}
  const order=shuffle(a.items); let k=0,pts=0; const wrong=[];
  const cnt=el('p','hint'),deck=el('div','deck'),bk=el('div','buckets'),fb=el('div','fb'),next=el('button','btn','Επόμενη κάρτα'); fb.hidden=true; next.hidden=true; next.style.alignSelf='center';
  body.append(cnt,deck,bk,fb,next);
  const show=()=>{const it=order[k]; cnt.textContent='Κάρτα '+(k+1)+' από '+order.length; deck.textContent=it[0]; fb.hidden=true; next.hidden=true; bk.innerHTML='';
    a.buckets.forEach((name,bi)=>{const b=el('button','btn ghost',name); b.onclick=()=>{const ok=bi===it[1]; if(ok)pts++; else wrong.push(it[0]+' → '+name); [...bk.children].forEach(x=>x.disabled=true);
      fb.hidden=false; fb.className='fb '+(ok?'ok':'no'); fb.innerHTML=(ok?'<b>Σωστά.</b> ':'<b>Όχι.</b> Η σωστή κατηγορία είναι «'+a.buckets[it[1]]+'». ')+it[2];
      if(k<order.length-1){next.hidden=false; next.focus();} else finish(box,id,pts,order.length,{answer:wrong.length?'Λάθη: '+wrong.join(' | '):'Όλες οι κάρτες σωστές',correct:!wrong.length});}; bk.append(b);});};
  next.onclick=()=>{k++; show();}; show();
  return box;}

function branch(a,id){const box=shell(a,'Σενάριο αποφάσεων'); box.append(el('p','note',a.note||'Υποθετικό σενάριο. Η επιχείρηση και τα γεγονότα δεν είναι πραγματικά.')); const body=el('div','stack'); box.append(body);
  const V=LESSON.verdict;
  if(S.done[id]!=null){const p=S.done[id]; body.append(el('div','story','<p><b>Απολογισμός</b></p><p>'+V[p>=5?0:p>=3?1:2]+'</p>')); doneView(a,id,box); return box;}
  let pts=0,step=0; const path=[];
  const go=(key,prev)=>{body.innerHTML=''; if(prev)body.append(el('div','fb '+(prev.p===2?'ok':prev.p===1?'info':'no'),'<b>'+(prev.p===2?'Καλή επιλογή.':prev.p===1?'Μερική λύση.':'Ριψοκίνδυνη επιλογή.')+'</b> '+prev.t));
    if(key==='fin'){body.append(el('div','story','<p><b>Απολογισμός</b></p><p>'+V[pts>=5?0:pts>=3?1:2]+'</p>')); finish(box,id,pts,6,{answer:path.join(' | '),correct:pts>=5}); return;}
    const n=B[key]; step++; body.append(el('div','story','<p class="hint" style="margin:0 0 6px">Απόφαση '+step+' από 3</p>'+n.txt.map(t=>'<p>'+t+'</p>').join('')));
    const o=el('div','opts'); n.ch.forEach(c=>{const b=el('button','opt',c[0]); b.onclick=()=>{pts+=c[2]; path.push(step+'. '+c[0]); go(c[1],{p:c[2],t:c[3]||(B[c[1]]&&B[c[1]].fb)||''});}; o.append(b);}); body.append(o);};
  go('start');
  return box;}

/* ---------- media ---------- */
function ytId(u){const m=/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/.exec(u); return m?m[1]:null;}
function video(a){const box=shell(a,'Βίντεο'); if(a.src)box.append(el('p','hint','Πηγή: '+a.src));
  const id=ytId(a.url);
  if(id){const w=el('div','yt'); const start=el('button','yt-start','<span aria-hidden="true">▶</span> Αναπαραγωγή βίντεο');
    start.style.backgroundImage='linear-gradient(rgba(10,20,40,.55),rgba(10,20,40,.55)),url(https://i.ytimg.com/vi/'+id+'/hqdefault.jpg)';
    start.onclick=()=>{w.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0" title="'+a.title.replace(/"/g,'')+'" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';};
    w.append(start); box.append(w);}
  if(a.ask)box.append(el('div','story','<p><b>Κατά την παρακολούθηση:</b> '+a.ask+'</p>'));
  const l=el('a','link','Άνοιγμα του βίντεο σε νέα καρτέλα'); l.href=a.url; l.target='_blank'; l.rel='noopener'; box.append(l); return box;}

let zoom=null;
function zoomTo(src,alt){if(!zoom){zoom=el('div','zoom'); zoom.onclick=()=>zoom.hidden=true; document.body.append(zoom); document.addEventListener('keydown',e=>{if(e.key==='Escape'&&zoom)zoom.hidden=true;});}
  zoom.innerHTML=''; const z=el('img'); z.src=src; z.alt=alt; zoom.append(z,el('p',null,'Πατήστε οπουδήποτε για κλείσιμο')); zoom.hidden=false;}
function figs(a){const box=shell(a,'Εικόνες'); const g=el('div','figs');
  a.items.forEach(it=>{const f=el('figure'); const b=el('button','fig-btn'); b.setAttribute('aria-label','Μεγέθυνση εικόνας');
    const im=el('img'); im.src=it[0]; im.alt=it[1].replace(/<[^>]*>/g,''); im.loading='lazy'; b.append(im); b.onclick=()=>zoomTo(it[0],im.alt);
    f.append(b,el('figcaption',null,it[1])); g.append(f);});
  box.append(el('p','hint','Πατήστε μια εικόνα για μεγέθυνση.'),g); return box;}
function htm(a){const box=shell(a,'Παράδειγμα'); box.append(el('div','tw',a.body)); return box;}

const R={reveal,mcq,match,classify,branch,video,figs,htm};

/* ---------- pages ---------- */
function nav(i){const n=el('div','nav'); const p=el('button','btn ghost','← Προηγούμενο'); p.disabled=i===0; p.onclick=()=>open(i-1);
  const x=el('button','btn',i<U.length-1?'Επόμενη ερώτηση →':'Ανακεφαλαίωση →'); x.onclick=()=>open(i+1); n.append(p,x); return n;}
function open(i){S.cur=i; save(); const m=$('#main'); m.innerHTML=''; const rail=$('#rail');
  [...rail.children].forEach((b,k)=>b.setAttribute('aria-current',k===i));
  const cur=rail.children[i]; if(cur&&rail.scrollWidth>rail.clientWidth)rail.scrollLeft=cur.offsetLeft-rail.offsetLeft-16;
  if(i>=U.length){finalPage(m); window.scrollTo(0,0); return;}
  const u=U[i]; m.append(el('div','q-head','<div class="eyebrow">Ερώτηση '+(i+1)+' από '+U.length+'</div><h2>'+u.q+'</h2><p>'+u.intro+'</p>'));
  u.acts.forEach((a,k)=>m.append(R[a.t](a,aid(i,k)))); m.append(nav(i)); refreshScore(); window.scrollTo(0,0);}
function finalPage(m){const pts=Object.values(S.done).reduce((s,v)=>s+v,0);
  m.append(el('div','q-head','<div class="eyebrow">Ανακεφαλαίωση</div><h2>Τι κρατάμε από τη διάλεξη;</h2><p>Συγκεντρώσατε '+pts+' από '+TOTAL+' πόντους. Κερδίζετε σήμα όταν απαντήσετε όλες τις δραστηριότητες μιας ερώτησης. Το σήμα γίνεται χρυσό στο 80% και άνω.</p>'));
  const b=el('section','act'); b.append(el('h3',null,'Σήματα')); const g=el('div','badges');
  U.forEach((u,i)=>{const s=unitState(i); const gold=s.all&&(!s.max||s.got/s.max>=.8); g.append(el('div','badge'+(s.all?' got':'')+(gold?' gold':''),'<b>'+(s.all?(gold?'★':'✓'):'·')+'</b>'+u.badge+'<br>'+s.got+'/'+s.max));}); b.append(g); m.append(b);
  (LESSON.sections||[]).forEach(x=>{const s=el('section','act'); s.append(el('h3',null,x[0]),el('ul','plain',x[1])); m.append(s);});
  const r=el('section','act'); r.append(el('h3',null,'Βιβλιογραφικές αναφορές'),el('ol','refs',LESSON.refs.map(x=>'<li>'+x+'</li>').join(''))); m.append(r);
  const n=el('div','nav'); const p=el('button','btn ghost','← Πίσω στις ερωτήσεις'); p.onclick=()=>open(U.length-1); n.append(p);
  if(allAnswered()){const z=el('button','btn ghost','Μηδενισμός προσπάθειας'); let armed=false;
    z.onclick=()=>{if(!armed){armed=true; z.textContent='Πατήστε ξανά για επιβεβαίωση'; return;} S={done:{},cur:0}; save(); open(0);}; n.append(z);}
  else{const left=U.reduce((s,u,ui)=>s+u.acts.filter((a,i)=>maxOf(a)&&S.done[aid(ui,i)]==null).length,0);
    n.append(el('p','hint reset-note','Ο μηδενισμός της προσπάθειας ενεργοποιείται όταν απαντήσετε όλες τις δραστηριότητες. Απομένουν '+left+'.'));}
  m.append(n); refreshScore();}

U.forEach((u,i)=>{const b=el('button',null,'<span class="n">'+(i+1)+'</span><span>'+u.q+'</span>'); b.onclick=()=>open(i); $('#rail').append(b);});
{const b=el('button',null,'<span class="n">★</span><span>Ανακεφαλαίωση και σήματα</span>'); b.onclick=()=>open(U.length); $('#rail').append(b);}
open(Math.min(S.cur||0,U.length));
showWho(); if(!WHO)gate(false);
})();
