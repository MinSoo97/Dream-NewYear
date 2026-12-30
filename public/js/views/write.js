/* write screen: presentation template. */
function viewWrite(d=draft){
  let body='';
      body=prog(0)+info('올해의 나는<br>무엇을 꿈꾸나요?','거창하지 않아도 괜찮아요. 1년 뒤의 내가 살짝 미소 지을 만큼이면 충분해요.','Today, I hope')
        +'<div class="choices">'+choice('목표 체크리스트','목표를 하나씩 적고, 1년 뒤 이룬 것에 체크해요.',d.mode==='check',"setMode('check')",'☷','mode-check')+choice('1년 뒤의 나에게','미래의 나에게 편지를 쓰듯 마음껏 적어요.',d.mode==='free',"setMode('free')",TX('✉'),'mode-free')+'</div>';
      if(d.mode==='check')body+='<label class="section-label">올해의 목표</label><div class="sheet">'+d.goals.map((g,i)=>'<div class="goalrow"><span class="num">'+pad(i+1)+'</span><input aria-label="목표 '+(i+1)+'" maxlength="80" value="'+esc(g)+'" placeholder="'+['매일 30분 걷기','책 12권 읽기','혼자 여행 떠나 보기'][i%3]+'" oninput="setGoal('+i+',this.value)"><button class="remove" onclick="removeGoal('+i+')" aria-label="목표 삭제">×</button></div>').join('')+'<button class="add" onclick="addGoal()">＋ 목표 추가하기</button></div>'
        +'<label class="section-label" for="note">미래의 나에게 한마디 <span class="hint">(선택)</span></label><textarea id="note" maxlength="200" placeholder="너무 조급해하지 말자." oninput="setDraft(\'note\',this.value)">'+esc(d.note)+'</textarea>';
      else body+='<label class="section-label" for="free">1년 뒤의 나에게</label><textarea id="free" class="lined" maxlength="3000" placeholder="1년 뒤의 나에게, 올해 이루고 싶은 것들을 편지처럼 적어 보세요." oninput="setDraft(\'free\',this.value)">'+esc(d.free)+'</textarea>';
      body+=nav('home','마음을 담았어요');
  return body;
}
