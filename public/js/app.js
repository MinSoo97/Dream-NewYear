/* Render dispatcher. Classic scripts share the existing state and inline event handlers. */
async function render(){
  const page=active;
  if(page==='home'){
    app.innerHTML=viewHome();
    return;
  }
  let body;
  switch(page){
    case 'write': body=viewWrite(); break;
    case 'tone': body=viewTone(); break;
    case 'paper': body=viewPaper(); break;
    case 'date': body=viewDate(); break;
    case 'person': body=viewPerson(); break;
    case 'complete': body=viewComplete(); break;
    case 'cancel': body=await viewCancel(); break;
    case 'cancelled': body=viewCancelled(); break;
    case 'arrival': body=await viewArrival(); break;
    case 'opened': body=viewOpened(); break;
    default: return;
  }
  // Async screens may be left while a request is in flight.
  if(body===undefined || active!==page) return;
  app.innerHTML='<section class="wizard fade view-'+page+'">'+body+'</section>';
}

/* 메일 속 링크: /open?t=토큰 (봉투 열기), /cancel?t=토큰 (예약 취소) */
const qt=new URLSearchParams(location.search).get('t');
if(qt){const isCancel=location.pathname.startsWith('/cancel');try{history.replaceState(null,'','/')}catch(e){}go(isCancel?'cancel':'arrival',qt)}else render();
