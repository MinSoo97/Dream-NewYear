/* Home / existing reservation. */
function viewHome(){
  let html='',body='';
    const act=load().filter(L=>L.date>today());
    if(act.length){const L=act[0];arg=L.token;
      body=info('이미 '+YEAR+'년 목표를<br>세웠어요.',fmt(L.date)+' 아침, 목표에 대한 편지가 '+esc(tn(L.tone).by)+' 찾아가요.<br>그때까지 목표를 잊지 말고, 한 걸음씩 걸어가 봐요.','Until the day')
        +envelope(L)+details(L)+summary(L)
        +'<button class="secondary wide" onclick="go(\'cancel\',\''+esc(L.token)+'\')">목표 다시 잡기 (예약 취소)</button><p class="demo">다시 잡으면 지금 예약은 취소되고, 적어 둔 목표를 불러와 고쳐 쓸 수 있어요.</p><button class="quiet wide" onclick="start()">다른 목표 편지 쓰기</button>';
      html='<section class="wizard fade view-pending">'+body+'</section>';
      // 메일 링크로 이미 취소한 편지면 정리
      api('/api/letters/'+encodeURIComponent(L.token)).then(r=>{if(r.status===404&&active==='home'){save(load().filter(x=>x.token!==L.token));render()}});
    }else{
      html='<section class="hero fade"><div class="hero-copy"><div class="eyebrow">A letter to my future self</div><h1>꿈꾸던 올해가<br><em>되었나요?</em></h1><p class="hero-desc">지금의 내가 품은 꿈을, 그날의 내가 잊지 않도록.<br>오늘의 마음을 봉투에 담아 보세요.<br>당신이 고른 날, 다정한 편지로 찾아갈게요.</p><button class="primary" onclick="start()">목표 편지 쓰기 <span>'+'✧'+'</span></button></div>'
        +'<div class="hero-media"><img class="hero-photo" src="/hero.webp" alt="자연광 아래 세이지색 봉인과 올리브 가지가 놓인 아이보리 봉투"><div class="photo-note"><span>With love, from today.</span><span>오늘의 마음에서</span></div></div></section>'
        +'<section class="how"><div class="how-title"><h2>우리의 작은 약속</h2></div><div class="how-grid">'
        +'<div class="how-item"><span class="how-icon">'+TX('✎')+'</span><div><h3>오늘, 다짐을 적어요</h3><p>목표 체크리스트로 또박또박, 혹은 1년 뒤의 나에게 편지처럼 적어요.</p></div></div>'
        +'<div class="how-item"><span class="how-icon">'+TX('✉')+'</span><div><h3>1년 동안, 한 걸음씩</h3><p>엄마·친구·연인, 혹은 나의 말투로 쓴 편지가 봉인된 채 기다려요.</p></div></div>'
        +'<div class="how-item"><span class="how-icon">'+'✧'+'</span><div><h3>그날, 봉투를 열어요</h3><p>얼마나 이뤘는지는 그날의 당신이 답해 주세요.</p></div></div></div></section>';
    }
  return html;
}
