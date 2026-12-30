/* arrival screen: presentation template. */
async function viewArrival(d=draft){
  let body='';
      app.innerHTML='<section class="wizard fade"><p class="demo center" style="margin-top:60px">편지를 확인하는 중…</p></section>';
      const r=await api('/api/letters/'+encodeURIComponent(arg));if(active!=='arrival')return;
      if(!r.ok)body='<div class="center">'+info('편지를 찾을 수 없어요.',esc(r.data.error||'메일의 링크를 다시 확인해 주세요.'))+'<button class="primary wide" onclick="home()">처음으로</button></div>';
      else{const L=r.data;window.letterData=L;
        body=L.arrived?'<div class="center"><span class="status">편지 도착</span>'+info('당신에게<br>편지가 도착했어요.',esc(L.name)+'님, 1년 전 남겨 둔 마음을 이제 열어 볼 시간이에요.','A little gift from the past')+'<p class="hint">'+fmt(L.date)+'</p>'+envelope(L)+'<button class="primary wide open-button" onclick="openEnvelope()">봉투 열기 '+TX('✳')+'</button><p class="demo">천천히, 마음의 준비가 되면 열어 보세요.</p></div>'
          :'<div class="center"><span class="status">봉인된 편지</span>'+info('아직 봉인된<br>편지예요.',fmt(L.date)+' 아침에 열 수 있어요.<br>그때까지 목표를 향해 한 걸음씩 걸어가 봐요.','Until the day')+envelope(L)+'<button class="quiet wide" onclick="home()">처음으로</button></div>'}
  return body;
}
