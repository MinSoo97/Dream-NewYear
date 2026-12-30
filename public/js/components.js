/* ===== 조각들 (A안 구성) ===== */
const info=(title,desc,kicker='')=>'<div class="intro">'+(kicker?'<div class="eyebrow">'+kicker+'</div>':'')+'<h2>'+title+'</h2>'+(desc?'<p>'+desc+'</p>':'')+'</div>';
const prog=n=>'<div class="progress">'+['마음 적기','편지 꾸미기','받는 날','받는 사람'].map((v,i)=>'<button disabled class="'+(i<=n?'active':'')+'"><i></i>'+v+'</button>').join('')+'</div>';
const nav=(prev,label='다음')=>'<div id="error" class="error" role="alert"></div><div class="nav"><button class="secondary" onclick="go(\''+prev+'\')">'+(prev==='home'?'처음으로':'이전')+'</button><button class="primary" onclick="next()">'+label+'</button></div>';
const choice=(title,desc,sel,action,symbol='',extra='')=>'<button class="choice '+(sel?'selected ':'')+extra+'" onclick="'+action+'" aria-pressed="'+sel+'">'+(symbol?'<span class="symbol">'+symbol+'</span>':'')+'<span class="check"></span><b>'+title+'</b><p>'+desc+'</p></button>';
// 밀랍 도장에는 목표의 해 끝 두 자리 (2027 → 27). 12월에 쓴 목표는 다음 해
const yearOfLetter=r=>r.year||(r.createdAt?(+r.createdAt.slice(5,7)===12?+r.createdAt.slice(0,4)+1:+r.createdAt.slice(0,4)):YEAR);
const envelope=(r,cls='')=>{const p=P(r.paper);return '<div class="envelope-wrap '+cls+'"><div class="envelope" style="--env:'+p.env[0]+'"><div class="letter">dear, my future.</div><div class="flap"></div><div class="front"></div><div class="bottom"></div><div class="seal" style="font:600 21px Georgia,serif">'+String(yearOfLetter(r)).slice(2)+'</div><span class="recipient" style="color:'+(isDark(p.env[0])?'#eef1e8':'#52624d')+'">'+esc(r.name||YEAR+'년의 나')+'에게</span></div></div>'};
const isDark=h=>{const n=parseInt(h.slice(1),16);return((n>>16)*299+((n>>8)&255)*587+(n&255)*114)/1000<120};
const details=r=>'<div class="panel details"><div><span>받는 이메일</span><strong>'+esc(r.email)+'</strong></div><div><span>받는 날</span><strong>'+fmt(r.date)+'</strong></div><div><span>편지</span><strong>'+esc(tn(r.tone).nm)+' 말투 · '+esc(P(r.paper).nm)+'</strong></div></div>';
const summary=r=>'<div class="panel"><h3>'+(r.mode==='check'?'그때 적어 둔 목표':'1년 뒤의 나에게')+'</h3>'+(r.mode==='check'?'<ul>'+r.items.map(g=>'<li>'+esc(g)+'</li>').join('')+'</ul>':'<p style="white-space:pre-wrap;margin-top:12px">'+esc(r.free)+'</p>')+(r.note?'<p style="color:var(--sage-dark);margin-top:15px">“'+esc(r.note)+'”</p>':'')+'</div>';
function calendar(){const y=month.getFullYear(),m=month.getMonth(),s=new Date(y,m,1).getDay(),last=new Date(y,m+1,0).getDate(),min=tomorrow(),max=(new Date().getFullYear()+3)+'-12-31';let cells='';
  for(let i=0;i<s;i++)cells+='<span></span>';
  for(let d=1;d<=last;d++){const dt=ymd(new Date(y,m,d));cells+='<button '+(dt<min||dt>max?'disabled':'')+' class="'+(dt===draft.date?'chosen':'')+'" onclick="setDate(\''+dt+'\')" aria-label="'+fmt(dt)+'">'+d+'</button>'}
  return '<div class="calendar"><div class="calendar-head"><button aria-label="이전 달" onclick="moveMonth(-1)">‹</button><b>'+y+'년 '+(m+1)+'월</b><button aria-label="다음 달" onclick="moveMonth(1)">›</button></div><div class="calendar-grid">'+['일','월','화','수','목','금','토'].map(d=>'<span>'+d+'</span>').join('')+cells+'</div></div>'}
const TONE_SAMPLE={mom:'사랑하는 우리 아이야, 한 해 동안 정말 애썼다.',friend:'야, 잘 지냈어? 네가 걸어온 길 진심으로 응원해.',bf:'오늘도 고생했어. 네가 바라는 모든 순간을 응원할게.',gf:'소중한 너에게, 올해도 정말 고생 많았어.',me:'1년 전의 내가, 그때 쓴 내 말투 그대로 지금의 나에게 답장해요.'};
const TONE_SYM={mom:'♡',friend:TX('✳'),bf:'◌',gf:'✿',me:TX('✎')};
const swatch=p=>'background:'+(MOTIF[p.id]?MOTIF[p.id]+' center/52px no-repeat,':'')+p.bg+';color:'+p.ink;
