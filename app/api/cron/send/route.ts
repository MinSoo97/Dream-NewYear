import { processNextDue } from '@/lib/db';
import { pickDirection, writeLetter, Direction } from '@/lib/gpt';
import { sendDayMail } from '@/lib/mail';
import { Tone, goalYear } from '@/lib/config';
import { todayKST, json } from '@/lib/util';

export const runtime = 'nodejs';
export const maxDuration = 300;

/**
 * Vercel Cron이 하루 두 번 호출한다.
 *  · run=main  : 07:50 KST(22:50 UTC) — 받을 날짜가 된 편지 발송
 *  · run=retry : 08:50 KST(23:50 UTC) — 07:50에 실패한(stat=F) 편지 재발송
 * 무료 플랜 크론은 그 시간대 아무 때나 돌아서 두 실행이 겹칠 수 있다 → 편지를 한 통씩 잠그고 보내 중복 발송을 막는다.
 * 두 실행 모두 '받을 날짜가 지났고 취소되지 않았고(flag=O) 아직 못 보낸(stat=N·F) 편지'를 보내므로 코드는 같다.
 */
export async function GET(req: Request) {
  if (req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return json({ error: 'unauthorized' }, 401);

  const run = new URL(req.url).searchParams.get('run') || 'manual';
  const started = Date.now(), today = todayKST();
  let sent = 0, failed = 0, last = 0, id: number | null;
  while (Date.now() - started < 240_000) { // 남은 건 다음 실행에서
    id = await processNextDue(today, last, async r => {
      let gen: { letter?: string; direction?: string } = {};
      try {
        if (!r.letter) { // 접수 때 GPT가 실패한 편지
          const input = { name: r.name, age: String(r.age), gender: r.gender, tone: r.tone as Tone, mode: r.mode,
            goals: r.goals, note: r.note, free: r.free_text, sendDate: r.send_date, year: goalYear(r.created_at) };
          const dir = (r.direction as Direction) || pickDirection(input);
          gen = { letter: await writeLetter(input, dir), direction: dir };
        }
        await sendDayMail({ ...r, ...gen });
        sent++;
        return { ...gen, stat: 'S', sent_at: new Date(), error: null };                      // 전송 완료
      } catch (e: any) {
        failed++;
        return { ...gen, stat: 'F', error: 'SEND: ' + String(e?.message || e).slice(0, 200) }; // 전송 실패 → 다음 실행에서 재시도
      }
    });
    if (id === null) break;
    last = id;
    await new Promise(res => setTimeout(res, 600)); // 메일 서버 요청 간격 여유
  }
  console.log(`[cron ${run}] ${today} sent=${sent} failed=${failed}`);
  return json({ run, today, sent, failed });
}
