/* complete screen: presentation template. */
function viewComplete(d=draft){
  let body='';
      const L=load().find(x=>x.token===arg);
      if(!L)return go('home');
      body='<div class="center"><span class="status reveal r0">목표 편지 예약 완료</span>'+envelope(L,'sealing')
        +'<div class="reveal r1">'+info('목표를 세웠어요!','1년 동안 이 목표를 잊지 말고, 오늘부터 한 걸음씩 걸어가 봐요.<br><b>'+fmt(L.date)+'</b>에 목표에 대한 편지를 <b>'+esc(tn(L.tone).by)+'</b> 보내 드릴게요.','See you in the future')+'</div>'
        +'<div class="reveal r2"><p class="hint">우리가 다시 만날 날</p><h2 style="color:var(--sage)">'+fmt(L.date)+'</h2></div></div><div class="reveal r3">'+details(L)+'</div>'
        +'<div class="reveal r4"><p class="demo center">목표 원문을 담은 접수 메일을 '+esc(L.email)+'로 보냈어요.<br>편지는 그날 메일 속 봉투를 열어야만 읽을 수 있어요.<br>메일이 보이지 않으면 <b>스팸함</b>도 꼭 확인해 주세요.</p><button class="primary wide" onclick="home()">처음으로</button></div>';
  return body;
}
