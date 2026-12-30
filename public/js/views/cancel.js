/* cancel screen: presentation template. */
async function viewCancel(d=draft){
  let body='';
      app.innerHTML='<section class="wizard fade"><p class="demo center" style="margin-top:60px">예약을 확인하는 중…</p></section>';
      const r=await api('/api/letters/'+encodeURIComponent(arg));if(active!=='cancel')return;
      if(!r.ok){save(load().filter(x=>x.token!==arg));body='<div class="center">'+info('이미 취소했거나<br>찾을 수 없는 예약이에요.','언제든 마음이 준비되면 새로운 목표 편지를 써 보세요.')+'<button class="primary wide" onclick="home()">처음으로</button></div>'}
      else if(r.data.arrived||r.data.stat==='S'){body='<div class="center">'+info('이미 도착한 편지예요.','도착한 편지는 취소할 수 없어요. 봉투를 열어 보세요.')+'<button class="primary wide" onclick="go(\'arrival\')">편지 열기</button><button class="quiet wide" onclick="home()">처음으로</button></div>'}
      else{const L=r.data;body='<div class="center">'+info('예약을 취소할까요?','취소하면 봉인한 편지는 보내지 않아요.<br>마음을 바꾸는 것도 괜찮아요.')+envelope(L)+'</div>'+details(L)
        +'<div id="error" class="error" role="alert"></div><div class="nav"><button class="secondary" onclick="home()">그대로 두기</button><button class="primary danger" onclick="cancelNow(this)">예약 취소하기</button></div>'}
  return body;
}
