/* opened screen: presentation template. */
function viewOpened(d=draft){
  let body='';
      const L=window.letterData;if(!L||!L.arrived)return go('arrival');const p=P(L.paper);
      const lines=String(L.letter||'').trim().split('\n'),last=lines[lines.length-1]||'',sign=/^\s*[—–-]/.test(last)?lines.pop():'';
      const paras=lines.join('\n').trim().split(/\n\s*\n/).map(t=>'<p>'+esc(t.trim())+'</p>').join('');
      body='<div class="intro center"><div class="eyebrow">Dear, '+esc(L.name)+'</div><h2>꿈꾸던 올해가<br>되었나요?</h2><p>1년 전의 당신이 부친 편지예요.</p></div>'
        +'<article class="letter-page f-'+p.f+'" style="'+paperStyle(p)+'"><div class="letter-date">'+fmt(L.date)+'</div>'+paras+(sign?'<p class="signature">'+esc(sign)+'</p>':'')+'</article>';
      if(L.mode==='check')body+='<div class="panel"><h3>그때 적어 둔 목표</h3><p class="hint">이룬 목표에 살며시 체크하며 올해를 돌아보세요. <strong id="reflectionCount">'+L.checks.filter(Boolean).length+' / '+L.goals.length+'개</strong></p>'+L.goals.map((g,i)=>'<label class="reflect"><input type="checkbox" '+(L.checks[i]?'checked':'')+' onchange="toggleReflect('+i+',this.checked)">'+esc(g)+'</label>').join('')+(L.note?'<p style="margin-top:16px;color:var(--sage-dark)">그때의 한마디<br>“'+esc(L.note)+'”</p>':'')+'</div>';
      else body+='<div class="panel"><h3>1년 뒤의 나에게</h3><p style="white-space:pre-wrap;margin-top:12px">'+esc(L.free)+'</p></div>';
      body+='<button class="primary wide" onclick="toast(\'편지를 마음에 간직할게요\');home()">편지를 간직할게요</button>';
  return body;
}
