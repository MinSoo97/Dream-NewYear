/* ===== 편지지 21종 ===== */
const LINES=c=>`repeating-linear-gradient(transparent 0 27px,${c} 27px 28px)`;
const DOTS=(c,s=18)=>`radial-gradient(${c} 1.4px,transparent 1.6px) 0 0/${s}px ${s}px`;
const PAPERS=[
 {cat:'포근한 손편지',id:'vanilla',nm:'바닐라 크림',bg:`${LINES('#ecdcb8')},#fbf3df`,ink:'#6b4a2b',f:'pen',env:['#f6e3c6','#e6cba4']},
 {cat:'포근한 손편지',id:'milk',nm:'우유 한 잔',bg:`${DOTS('#dfe6f2')},#fdfcf8`,ink:'#3f5276',f:'pen',env:['#f4f5f9','#dde2ec']},
 {cat:'포근한 손편지',id:'apricot',nm:'살구빛 오후',bg:'linear-gradient(170deg,#ffe8d6,#ffd0b2)',ink:'#874220',f:'pen',env:['#ffd9bf','#f3b993']},
 {cat:'담백하고 차분한',id:'white',nm:'흰 여백',bg:'#ffffff',ink:'#222222',f:'batang',env:['#f7f7f5','#e3e3df']},
 {cat:'담백하고 차분한',id:'blueink',nm:'푸른 잉크',bg:`${LINES('#d7e1f3')},#fafcff`,ink:'#1d3d8f',f:'batang',env:['#e7eefb','#c9d6ef']},
 {cat:'담백하고 차분한',id:'gray',nm:'고요한 회색',bg:'#eceeee',ink:'#30373c',f:'dodum',env:['#dfe2e3','#c6cbcd']},
 {cat:'빈티지한',id:'drawer',nm:'오래된 서랍',bg:'radial-gradient(circle at 30% 20%,#f0e0c0,#dcc49a)',ink:'#4b3520',f:'batang',env:['#d9be8f','#bf9f6c']},
 {cat:'빈티지한',id:'typewriter',nm:'타자기 편지',bg:'#f1ead8',ink:'#2b2b2b',f:'code',env:['#e6dcc2','#cbbd9b']},
 {cat:'빈티지한',id:'faraway',nm:'먼 곳에서 온 우편',bg:'#f3e8cf',ink:'#3a3258',f:'batang',border:'repeating-linear-gradient(45deg,#c8323a 0 10px,#f3e8cf 10px 20px,#2c4a9a 20px 30px,#f3e8cf 30px 40px)',env:['#f1e4c7','#dccaa1']},
 {cat:'귀엽고 경쾌한',id:'doodle',nm:'낙서 노트',bg:'linear-gradient(#d9e8f6 1px,transparent 1px) 0 0/20px 20px,linear-gradient(90deg,#d9e8f6 1px,transparent 1px) 0 0/20px 20px,#ffffff',ink:'#2d4778',f:'pen',env:['#eef5fc','#cfe0f2']},
 {cat:'귀엽고 경쾌한',id:'lemon',nm:'레몬 사탕',bg:`${DOTS('#ffe36b',22)},#fff8c9`,ink:'#665600',f:'pen',env:['#fff1a3','#f2d75e']},
 {cat:'귀엽고 경쾌한',id:'confetti',nm:'색종이 조각',bg:'radial-gradient(#ff8fa3 2px,transparent 2.5px) 0 0/34px 34px,radial-gradient(#7cc6ff 2px,transparent 2.5px) 11px 17px/34px 34px,radial-gradient(#ffd24d 2px,transparent 2.5px) 23px 6px/34px 34px,#ffffff',ink:'#333333',f:'pen',env:['#fff','#ececec']},
 {cat:'다정하고 로맨틱한',id:'rose',nm:'장밋빛 저녁',bg:'linear-gradient(170deg,#ffe4e9,#f6c1cd)',ink:'#7a2a3d',f:'pen',env:['#f9cfd8','#eaa9b8']},
 {cat:'다정하고 로맨틱한',id:'secret',nm:'둘만의 비밀',bg:'linear-gradient(160deg,#3a2648,#24182f)',ink:'#f4dcea',f:'batang',env:['#4a3159','#2f1f3b']},
 {cat:'다정하고 로맨틱한',id:'moon',nm:'달빛 리본',bg:'linear-gradient(170deg,#eeebff,#d5cff6)',ink:'#3a3380',f:'batang',env:['#dcd6fa','#bdb4ee']},
 {cat:'테마형',id:'snow',nm:'첫눈 오는 밤',bg:`${DOTS('rgba(255,255,255,.55)',26)},linear-gradient(#1f2c48,#2f4068)`,ink:'#eef3ff',f:'batang',env:['#34466e','#243354']},
 {cat:'테마형',id:'post',nm:'새해 우체국',bg:'#ffffff',ink:'#a11d2a',f:'dodum',border:'repeating-linear-gradient(90deg,#b3262e 0 16px,#fff 16px 22px)',env:['#c33a41','#9b1f27']},
 {cat:'테마형',id:'stars',nm:'심야 별자리',bg:'radial-gradient(#fff 1px,transparent 1.5px) 0 0/43px 37px,radial-gradient(#ffe9a8 1.3px,transparent 1.8px) 19px 11px/61px 53px,#10163a',ink:'#e6e9ff',f:'batang',env:['#1d255a','#121a44']},
 {cat:'테마형',id:'sea',nm:'바닷가 엽서',bg:'linear-gradient(#dff3f6,#fdf6e3 70%)',ink:'#1d5868',f:'pen',env:['#cfeef2','#a7dbe2']},
 {cat:'테마형',id:'flower',nm:'말린 꽃 책갈피',bg:'linear-gradient(175deg,#f8f2e8,#efe4d2)',ink:'#5b4636',f:'batang',env:['#efe3d0','#d9c6a8']},
 {cat:'테마형',id:'film',nm:'한 해의 필름',bg:'#1b1b1b',ink:'#f1f1f1',f:'dodum',border:'repeating-linear-gradient(#000 0 8px,#d8d8d8 8px 14px)',env:['#2a2a2a','#141414']},
];
/* 편지지 오른쪽 아래의 작은 그림 (인라인 SVG) */
const svg=b=>`url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'>${b}</svg>`).replace(/'/g,'%27')}')`; // style="" 속성 안에 들어가므로 작은따옴표
const S=(c,w=2.4)=>`fill='none' stroke='${c}' stroke-width='${w}' stroke-linecap='round' stroke-linejoin='round'`;
const leaf=(x,y,a,c)=>`<ellipse cx='${x}' cy='${y}' rx='9' ry='3.6' fill='${c}' transform='rotate(${a} ${x} ${y})'/>`;
const MOTIF={
 vanilla:svg(`<path d='M30 92Q45 60 78 18' ${S('#c4a476',2)}/>${leaf(42,70,-70,'#d8bf93')}${leaf(52,64,-15,'#d8bf93')}${leaf(55,47,-75,'#d8bf93')}${leaf(66,40,-20,'#d8bf93')}${leaf(70,26,-80,'#d8bf93')}`),
 milk:svg(`<g ${S('#9fb0cc')}><path d='M24 52h44v14a18 18 0 0 1-18 18h-8a18 18 0 0 1-18-18z'/><path d='M68 58h6a8 8 0 0 1 0 16h-7'/><path d='M38 44c-5-6 5-10 0-17M52 44c-5-6 5-10 0-17'/></g>`),
 apricot:svg(`<circle cx='56' cy='50' r='15' fill='#ffb889'/><g ${S('#f0a070',2)}><path d='M56 24v-8M56 84v-8M30 50h-8M90 50h-8M37 31l-6-6M81 75l-6-6M75 31l6-6M31 75l6-6'/><path d='M14 90h76'/></g>`),
 white:svg(`<path d='M16 72c12-22 22 8 34-10s20-6 26 0 10 4 14 0' ${S('#9a9a9a',1.8)}/>`),
 blueink:svg(`<g ${S('#3a5fb0',2.2)}><path d='M50 14L67 52 50 86 33 52z'/><path d='M50 56v30'/></g><circle cx='50' cy='52' r='4' fill='#3a5fb0'/><path d='M76 70c0 6-8 6-8 0s4-10 4-10 4 4 4 10z' fill='#3a5fb0' opacity='.6'/>`),
 gray:svg(`<g ${S('#8a9298',2)}><path d='M24 90Q36 40 82 14Q74 58 24 90z'/><path d='M24 90L70 32M44 64l-8-6M52 54l-9-5M60 44l-9-4'/></g>`),
 drawer:svg(`<g ${S('#8f6c3f',3)}><circle cx='34' cy='34' r='14'/><path d='M44 44l36 36M66 66l8-8M74 74l6-6'/></g>`),
 typewriter:svg(`<path d='M42 82V30a12 12 0 0 1 24 0v44a7 7 0 0 1-14 0V36' ${S('#7c7c7c',3)}/>`),
 faraway:svg(`<rect x='22' y='14' width='56' height='70' fill='#fffaf0' stroke='#c8323a' stroke-width='2.4' stroke-dasharray='4 3'/><rect x='29' y='21' width='42' height='42' fill='#2c4a9a' opacity='.25'/><path d='M50 56c-10-7-14-13-8-18 4-3 8 0 8 3 0-3 4-6 8-3 6 5 2 11-8 18z' fill='#c8323a'/><text x='50' y='78' font-size='9' text-anchor='middle' fill='#3a3258' font-family='serif'>AIR MAIL</text>`),
 doodle:svg(`<g ${S('#5b7fbf',2.2)}><path d='M30 18l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z'/><path d='M66 74c0-6 10-6 10 0s-16 8-16-2 22-10 22 2'/><path d='M74 34c-4-5-12 0-6 6l6 5 6-5c6-6-2-11-6-6z'/></g>`),
 lemon:svg(`<circle cx='54' cy='56' r='26' fill='#fff3a0' stroke='#e0b62a' stroke-width='3'/><g ${S('#e0c24a',1.6)}><path d='M54 30v52M28 56h52M36 38l36 36M72 38L36 74'/></g><path d='M60 27q14-14 26-6q-12 12-26 6z' fill='#9cc46b'/>`),
 confetti:'',
 rose:svg(`<g ${S('#c4576f',2.2)}><path d='M50 38c8 0 10 10 2 12s-12-8-4-14 20-2 20 10-14 20-24 12'/><path d='M50 62Q47 78 52 92'/></g>${leaf(42,78,30,'#8fae7a')}${leaf(60,74,-30,'#8fae7a')}`),
 secret:svg(`<path d='M50 84C22 64 16 46 26 34c8-9 20-6 24 4 4-10 16-13 24-4 10 12 4 30-24 50z' ${S('#e8b4cf',2.4)}/><circle cx='50' cy='52' r='5' fill='#e8b4cf'/><path d='M48 56l-3 12h10l-3-12' fill='#e8b4cf'/>`),
 moon:svg(`<path d='M60 18a30 30 0 1 0 20 52a24 24 0 1 1-20-52z' fill='#b9b0f0'/><g ${S('#8f84e0',2)}><path d='M30 74q-8 8-16 2M30 74q2 10-6 14M30 74c-4-6 4-10 6-4s-8 8-6 4z'/></g><path d='M82 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z' fill='#8f84e0'/>`),
 snow:svg(`<g ${S('#ffffff',2.4)} opacity='.85'><path d='M50 20v60M24 35l52 30M24 65l52-30'/><path d='M44 26l6 6 6-6M44 74l6-6 6 6'/></g><g ${S('#ffffff',1.6)} opacity='.6'><path d='M84 70v16M77 74l14 8M77 82l14-8'/></g>`),
 post:svg(`<g fill='none' stroke='#b3262e' stroke-width='2' opacity='.7'><circle cx='40' cy='50' r='26'/><circle cx='40' cy='50' r='20'/><path d='M68 38q6-5 12 0t12 0M68 50q6-5 12 0t12 0M68 62q6-5 12 0t12 0'/></g><text x='40' y='47' font-size='9' text-anchor='middle' fill='#b3262e' opacity='.75' font-family='serif'>새해</text><text x='40' y='59' font-size='9' text-anchor='middle' fill='#b3262e' opacity='.75' font-family='serif'>2027</text>`),
 stars:svg(`<g ${S('#ffe9a8',1.2)} opacity='.7'><path d='M18 70L36 54 52 60 66 36 84 28M52 60l10 22'/></g>${[[18,70],[36,54],[52,60],[66,36],[84,28],[62,82]].map(([x,y])=>`<circle cx='${x}' cy='${y}' r='2.6' fill='#fff6d6'/>`).join('')}`),
 sea:svg(`<g ${S('#4f9fb0',2.4)}><path d='M8 68q10-8 20 0t20 0 20 0 20 0'/><path d='M8 80q10-8 20 0t20 0 20 0 20 0'/></g><path d='M58 50a16 16 0 0 1 32 0z' fill='#f5c9a8'/><g ${S('#d99a76',1.5)}><path d='M74 50V36M66 50l6-12M82 50l-6-12'/></g>`),
 flower:svg(`<path d='M40 50Q44 72 36 94' ${S('#8a9a5b',2)}/>${[0,72,144,216,288].map(a=>`<ellipse cx='40' cy='38' rx='6' ry='12' fill='#e9a6b0' opacity='.9' transform='rotate(${a} 40 50)'/>`).join('')}<circle cx='40' cy='50' r='5' fill='#f0c27a'/>${leaf(46,74,-40,'#a9b97a')}<path d='M70 60Q74 76 70 92' ${S('#8a9a5b',1.6)}/>${[0,90,180,270].map(a=>`<ellipse cx='70' cy='52' rx='4' ry='8' fill='#c8a6e0' opacity='.85' transform='rotate(${a} 70 60)'/>`).join('')}`),
 film:'',
};
const TAPE={vanilla:'#e9c89a',milk:'#c9d6ef',apricot:'#f7b38d',white:'#d9d4c7',blueink:'#a9bde6',gray:'#c3c9cc',drawer:'#c9a46c',typewriter:'#d6c9a6',faraway:'#e7a3a6',doodle:'#ffd36b',lemon:'#9cc46b',confetti:'#ff9fb2',rose:'#f2a3b6',secret:'#c99bd8',moon:'#c8c0f4',snow:'#a8bce0',post:'#f0d7a0',stars:'#e8cf7a',sea:'#9fd4dc',flower:'#e9b7a0',film:'#d8d8d8'};
const P=id=>PAPERS.find(p=>p.id===id)||PAPERS[0];
const paperStyle=(p,deco=true)=>{const m=deco&&MOTIF[p.id];
  return`background:${m?m+' left 6% bottom 4%/min(30%,120px) no-repeat,':''}${p.bg};color:${p.ink};--tape:repeating-linear-gradient(45deg,${TAPE[p.id]} 0 7px,color-mix(in srgb,${TAPE[p.id]} 70%,#fff) 7px 14px);`+(p.border?`border:10px solid transparent;border-image:${p.border} 10;`:'')};

/* ===== 말투 ===== */
const TONES={
 mom:{nm:'엄마',hint:'포근하게 챙겨 주는 말투',by:'엄마 말투로'},
 friend:{nm:'친구',hint:'편하게 장난치다 진심을 건네는 말투',by:'친구 말투로'},
 bf:{nm:'남자친구',hint:'담백하고 묵직하게 다정한 말투',by:'남자친구 말투로'},
 gf:{nm:'여자친구',hint:'섬세하고 사랑스러운 말투',by:'여자친구 말투로'},
 me:{nm:'나',hint:'1년 뒤의 나에게 쓴 내 글의 말투 그대로',by:'1년 전 내 말투로',free:1}, // '1년 뒤의 나에게'로 썼을 때만
};
