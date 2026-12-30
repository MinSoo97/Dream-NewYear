/* cancelled screen: presentation template. */
function viewCancelled(d=draft){
  let body='';
      body='<div class="center">'+info('편지 예약을 취소했어요.','이 편지는 보내지 않을게요.<br>새로운 마음으로 목표를 다시 잡아 보세요.')+'<button class="primary wide" onclick="start(draftFrom(window.cancelledFrom))">목표 다시 쓰기</button><button class="quiet wide" onclick="home()">처음으로</button></div>';
  return body;
}
