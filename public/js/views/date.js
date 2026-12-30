/* date screen: presentation template. */
function viewDate(d=draft){
  let body='';
      const presets=[['한 해의 마지막 날',YEAR+'-12-31'],['새해 첫날',(YEAR+1)+'-01-01'],['딱 1년 뒤',afterMonths(12)],['6개월 후 중간 점검',afterMonths(6)]].filter(v=>v[1]>=tomorrow());
      body=prog(2)+info('언제의 당신에게<br>이 마음을 전할까요?','미래의 어느 날 아침, 목표에 대한 편지가 작은 선물처럼 메일로 도착할 거예요.','Until we meet again')
        +'<label class="section-label" for="date">받을 날짜</label><input class="field" id="date" type="date" min="'+tomorrow()+'" max="'+(new Date().getFullYear()+3)+'-12-31" value="'+d.date+'" onchange="setDate(this.value)">'
        +'<div id="cap" class="cap" aria-live="polite"></div>'+calendar()+'<div class="date-banner">'+fmt(d.date)+'에 만나요.</div>'
        +'<label class="section-label">이런 날은 어때요?</label><div class="choices">'+presets.map(v=>choice(v[0],fmt(v[1]),d.date===v[1],"setDate('"+v[1]+"')",'',' " data-day="'+v[1])).join('')+'</div>'+nav('paper','이날에 만나요');
      setTimeout(()=>{checkCap();markPresets(presets)});
  return body;
}
