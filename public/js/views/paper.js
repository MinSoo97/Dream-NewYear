/* paper screen: presentation template. */
function viewPaper(d=draft){
  let body='';
      body=prog(1)+info('마음을 담을<br>편지지를 골라요.','1년 뒤, 이 종이 위에 당신의 편지가 담겨요.','Paper & feeling');
      for(const g of [...new Set(PAPERS.map(p=>p.cat))])body+='<label class="section-label">'+g+'</label><div class="paper-grid">'+PAPERS.filter(p=>p.cat===g).map(p=>'<button aria-pressed="'+(d.paper===p.id)+'" class="paper-choice '+(d.paper===p.id?'selected':'')+'" onclick="setPaper(\''+p.id+'\')"><div class="swatch" style="'+swatch(p)+'"></div><span>'+p.nm+'</span></button>').join('')+'</div>';
      body+=nav('tone','이 편지지로 할게요');
  return body;
}
