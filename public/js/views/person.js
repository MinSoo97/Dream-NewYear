/* person screen: presentation template. */
function viewPerson(d=draft){
  let body='';
      body=prog(3)+info('편지가 찾아갈<br>당신을 알려 주세요.','적어 준 이름으로, 편지가 다정하게 당신을 불러요.','To you')
        +'<label class="section-label" for="name">이름</label><input id="name" class="field" maxlength="20" placeholder="편지에서 불릴 이름" value="'+esc(d.name)+'" oninput="setDraft(\'name\',this.value)">'
        +'<div class="row2"><div><label class="section-label" for="age">나이</label><input id="age" type="number" inputmode="numeric" min="1" max="120" class="field" placeholder="나이" value="'+esc(d.age)+'" oninput="setDraft(\'age\',this.value)"></div><div><label class="section-label" for="gender">성별</label><select id="gender" onchange="setDraft(\'gender\',this.value)">'+['','여성','남성','밝히지 않음'].map(v=>'<option value="'+v+'" '+(d.gender===v?'selected':'')+'>'+(v||'선택해 주세요')+'</option>').join('')+'</select></div></div>'
        +'<label class="section-label" for="email">이메일 주소</label><input id="email" class="field" type="email" inputmode="email" autocomplete="email" placeholder="you@gmail.com" value="'+esc(d.email)+'" oninput="setDraft(\'email\',this.value)">'
        +'<div class="consent"><input type="checkbox" id="agree" '+(d.agree?'checked':'')+' onchange="setDraft(\'agree\',this.checked)"><div><label for="agree">개인정보 수집·이용에 동의합니다. (필수)</label><details><summary>수집 항목과 이용 안내</summary><table>'
        +'<tr><th>수집 항목</th><td>이름, 나이, 성별, 이메일 주소, 받을 날짜, 작성한 목표와 글</td></tr>'
        +'<tr><th>이용 목적</th><td>편지 작성, 접수 메일과 지정일 편지 발송, 같은 사람의 과다 예약 방지</td></tr>'
        +'<tr><th>보유 기간</th><td>받을 날짜로부터 1년 이내 파기. 예약을 취소하면 발송이 중단되고, 같은 기간 안에 파기</td></tr>'
        +'<tr><th>처리 위탁·국외 이전</th><td>편지 작성 OpenAI(미국), 메일 발송 Google Gmail(미국), 데이터 보관 Supabase, 서비스 운영 Vercel(미국). 목표와 받는 분 정보가 편지 작성을 위해 OpenAI로 전송돼요.</td></tr>'
        +'<tr><th>동의 거부</th><td>동의하지 않을 수 있지만, 이 경우 편지를 예약할 수 없어요.</td></tr></table></details></div></div>'
        +'<input id="website" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">'
        +nav('date','꿈꾸던 '+YEAR+'년 보내기');
  return body;
}
