/* tone screen: presentation template. */
function viewTone(d=draft){
  let body='';
      body=prog(1)+info('누가 쓴 편지로<br>받아 볼까요?','1년 뒤 도착할 편지는 내 목표를 읽고 쓴 편지예요. 누구의 말투로 받을지 골라 주세요.','Words for you')
        +'<label class="section-label">편지 말투</label><div class="choices">'+Object.entries(TONES).filter(([,v])=>!v.free||d.mode==='free').map(([k,v])=>choice(v.nm,v.hint,d.tone===k,"setTone('"+k+"')",TONE_SYM[k],(k==='me'?'me ':'')+'tone-'+k)).join('')+'</div>'
        +'<div class="panel"><p class="hint">이런 느낌의 편지가 와요</p><p style="font-family:var(--serif);margin-top:10px">'+TONE_SAMPLE[d.tone]+'</p></div>'+nav('write','편지지 고르기');
  return body;
}
