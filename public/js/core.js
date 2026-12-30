/* ===== 저장 =====
   편지 본문은 서버에만 있다. 브라우저에는 '이미 목표를 정했어요' 화면과 다시 쓰기용으로 토큰·날짜·내가 쓴 목표만 둔다. */
const KEY='dream2027.mine';let mem=[];
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return mem}};
const save=a=>{mem=a;try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}};
const upd=(token,fn)=>{const a=load();const L=a.find(x=>x.token===token);if(L){fn(L);save(a)}return L};

/* ===== 서버 API ===== */
async function api(path,opt={}){
  let res,data={};
  try{res=await fetch(path,{headers:{'Content-Type':'application/json'},...opt});data=await res.json().catch(()=>({}))}
  catch(e){return{ok:false,status:0,data:{error:'네트워크 연결을 확인해 주세요.'}}}
  return{ok:res.ok,status:res.status,data};
}


/* ===== 공통 ===== */
const $=s=>document.querySelector(s), app=$('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const TX=s=>s+'\uFE0E'; // ✳ ✉ 같은 기호가 이모지로 바뀌지 않게
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const today=()=>ymd(new Date());
const tomorrow=()=>{const d=new Date();d.setDate(d.getDate()+1);return ymd(d)};
const afterMonths=n=>{const d=new Date();d.setMonth(d.getMonth()+n);return ymd(d)};
const fmt=s=>{const[y,m,d]=s.split('-');return`${y}년 ${+m}월 ${+d}일`};
const YEAR=(()=>{const d=new Date();return d.getMonth()===11?d.getFullYear()+1:d.getFullYear()})(); // 12월에 쓰면 다음 해 목표
const tn=t=>(TONES[t]||TONES.mom);
function toast(t){const el=$('#toast');el.textContent=t;el.style.display='block';clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>el.style.display='none',2800)}
function fail(t){const e=$('#error');if(e){e.textContent=t;e.scrollIntoView({block:'nearest',behavior:'smooth'})}else toast(t)}

/* ===== 작성 중인 편지 ===== */
const blank=()=>({mode:'check',goals:['','',''],note:'',free:'',tone:'mom',toneSet:0,paper:'vanilla',date:YEAR+'-12-31',name:'',age:'',gender:'',email:'',agree:false});
// 취소한 편지의 내용을 불러와 다시 쓰기
const draftFrom=L=>L?{...blank(),mode:L.mode,goals:L.mode==='check'&&L.items.length?[...L.items]:['','',''],note:L.note||'',free:L.free||'',
  tone:L.tone,toneSet:1,paper:L.paper,name:L.name||'',age:L.age||'',gender:L.gender||'',email:L.email||''}:blank();
let draft=blank(),active='home',arg=null,month=new Date(YEAR,11,1),cap={date:'',full:false};

function go(page,a){active=page;if(a!==undefined)arg=a;render();window.scrollTo({top:0,behavior:'instant'})}
function home(){go('home')}
function start(d){draft=d||blank();const x=new Date(draft.date+'T00:00:00');month=new Date(x.getFullYear(),x.getMonth(),1);go('write')}
function setDraft(k,v){draft[k]=v}
function setMode(v){draft.mode=v;if(v==='free'&&!draft.toneSet)draft.tone='me';if(v==='check'&&draft.tone==='me')draft.tone='mom';render()}
function setTone(v){draft.tone=v;draft.toneSet=1;const y=window.scrollY;render();window.scrollTo(0,y)}
function setPaper(v){draft.paper=v;const y=window.scrollY;render();window.scrollTo(0,y)}
function setDate(v){if(!v||v<tomorrow())return;draft.date=v;const d=new Date(v+'T00:00:00');month=new Date(d.getFullYear(),d.getMonth(),1);const y=window.scrollY;render();window.scrollTo(0,y)}
function moveMonth(n){month.setMonth(month.getMonth()+n);const y=window.scrollY;render();window.scrollTo(0,y)}
function setGoal(i,v){draft.goals[i]=v}
function addGoal(){if(draft.goals.length>=20)return toast('목표는 20개까지 적을 수 있어요');draft.goals.push('');render();const ins=document.querySelectorAll('.goalrow input');ins[ins.length-1]?.focus()}
function removeGoal(i){draft.goals.splice(i,1);if(!draft.goals.length)draft.goals.push('');render()}

function next(){
  if(active==='write'){
    if(draft.mode==='check'&&!draft.goals.some(g=>g.trim()))return fail('올해 이루고 싶은 목표를 하나 이상 적어 주세요.');
    if(draft.mode==='free'&&!draft.free.trim())return fail('1년 뒤의 나에게 전하고 싶은 마음을 적어 주세요.');
    go('tone')}
  else if(active==='tone')go('paper');
  else if(active==='paper')go('date');
  else if(active==='date'){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(draft.date)||draft.date<tomorrow())return fail('내일 이후의 날짜를 골라 주세요.');
    if(cap.date===draft.date&&cap.full)return fail(cap.msg);
    go('person')}
  else if(active==='person')submit();
}

/* ===== 날짜별 남은 자리 ===== */
async function checkCap(){
  const d=draft.date;if(!d||d<tomorrow())return;
  if(cap.date!==d){const r=await api('/api/capacity?date='+d);if(draft.date!==d||!r.ok)return;cap={date:d,full:r.data.full,remaining:r.data.remaining,msg:r.data.message}}
  const el=$('#cap'),btn=$('.nav .primary');if(!el)return;
  el.className='cap'+(cap.full?' full':'');
  el.textContent=cap.full?cap.msg:`이 날짜는 ${cap.remaining}통 더 예약할 수 있어요.`;
  if(btn)btn.disabled=cap.full;
}
const fullDays={};
async function markPresets(list){
  for(const v of list){if(!(v[1] in fullDays)){const r=await api('/api/capacity?date='+v[1]);fullDays[v[1]]=r.ok&&r.data.full}if(!fullDays[v[1]])continue;
    const b=$(`[data-day="${v[1]}"]`);if(b){b.classList.add('closed');b.querySelector('p').textContent='이날은 손이 아파서 마감이에요'}}
}

/* ===== 보내기 ===== */
async function submit(){
  const d=draft;d.name=d.name.trim();d.email=d.email.trim();
  if(!d.name)return fail('이름을 적어 주세요.');
  if(!(+d.age>0&&+d.age<120))return fail('나이를 확인해 주세요.');
  if(!d.gender)return fail('성별을 골라 주세요.');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email))return fail('올바른 이메일 주소를 적어 주세요.');
  if(!d.agree)return fail('개인정보 수집·이용에 동의해 주세요.');
  const btn=$('.nav .primary');btn.disabled=true;btn.textContent='편지를 봉인하는 중…';
  const items=d.mode==='check'?d.goals.map(g=>g.trim()).filter(Boolean):[];
  const r=await api('/api/letters',{method:'POST',body:JSON.stringify({mode:d.mode,items,note:d.note,free:d.free,tone:d.tone,paper:d.paper,
    name:d.name,age:+d.age,gender:d.gender,email:d.email,date:d.date,agree:d.agree,website:$('#website').value})});
  if(!r.ok){btn.disabled=false;btn.textContent='꿈꾸던 '+YEAR+'년 보내기';
    if(/FULL$/.test(r.data.code||'')){cap.date='';toast(r.data.error);return go('date')}
    return fail(r.data.error||'잠시 후 다시 시도해 주세요.')}
  const L={token:r.data.token,email:d.email,date:d.date,paper:d.paper,tone:d.tone,name:d.name,age:d.age,gender:d.gender,mode:d.mode,items,note:d.note,free:d.free,createdAt:today()};
  const a=load();a.unshift(L);save(a);go('complete',L.token);
}

/* ===== 예약 취소 ===== */
async function cancelNow(btn){
  if(!btn.dataset.sure){btn.dataset.sure=1;btn.textContent='한 번 더 누르면 취소돼요';return}
  btn.disabled=true;btn.textContent='취소하는 중…';
  const token=arg,mine=load().find(x=>x.token===token);
  const r=await api('/api/letters/'+encodeURIComponent(token),{method:'DELETE'});
  if(r.ok||r.status===404){save(load().filter(x=>x.token!==token));window.cancelledFrom=mine||null;go('cancelled')}
  else{btn.disabled=false;btn.textContent='예약 취소하기';delete btn.dataset.sure;fail(r.data.error||'취소하지 못했어요.')}
}

/* ===== 편지 열기 ===== */
function openEnvelope(){const el=$('.envelope-wrap');if(!el||el.classList.contains('opening'))return;el.classList.add('opening');$('.open-button').disabled=true;upd(arg,x=>x.opened=true);setTimeout(()=>go('opened'),1450)}
async function toggleReflect(i,checked){
  const L=window.letterData;if(!L)return;const before=L.checks.slice();L.checks[i]=checked;
  $('#reflectionCount').textContent=L.checks.filter(Boolean).length+' / '+L.goals.length+'개';
  const r=await api('/api/letters/'+encodeURIComponent(arg),{method:'PATCH',body:JSON.stringify({index:i,done:checked})});
  if(r.ok){L.checks=r.data.checks;toast(L.checks.every(Boolean)?'모두 이뤘네요. 정말 멋진 한 해였어요':'체크를 저장했어요')}
  else{L.checks=before;render();toast(r.data.error||'저장하지 못했어요')}
}
