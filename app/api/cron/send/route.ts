import { dueLetters, update, purgeOld } from '@/lib/db';
import { pickDirection, writeLetter, Direction } from '@/lib/gpt';
import { sendDayMail } from '@/lib/mail';
import { Tone } from '@/lib/config';
import { todayKST, json } from '@/lib/util';

export const runtime = 'nodejs';
export const maxDuration = 300;

/**
 * Vercel Cron이 하루 두 번 호출한다.
 *  · run=main  : 07:50 KST(22:50 UTC) — 받을 날짜가 된 편지 발송
 *  · run=retry : 08:50 KST(23:50 UTC) — 07:50에 실패해 sealed로 남은 편지 재발송
 * 둘 다 UTC 자정(09:00 KST) 전이라 Resend의 같은 하루 안에서 끝난다.
 * 두 실행 모두 '받을 날짜가 지났고 아직 sealed인 편지'를 보내므로 코드는 같다.
 */
export async function GET(req: Request) {
  if (req.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`) return json({ error: 'unauthorized' }, 401);

  const run = new URL(req.url).searchParams.get('run') || 'manual';
  const started = Date.now(), today = todayKST();
  let sent = 0, failed = 0;
  for (const r of await dueLetters(today)) {
    if (Date.now() - started > 240_000) break; // 남은 건 다음 실행에서
    try {
      if (!r.letter) { // 접수 때 GPT가 실패한 편지
        const input = { name: r.name, age: String(r.age), gender: r.gender, tone: r.tone as Tone, mode: r.mode,
          goals: r.goals, note: r.note, free: r.free_text };
        const dir = (r.direction as Direction) || pickDirection(input);
        await update(r.id, { letter: await writeLetter(input, dir), direction: dir });
      }
      await sendDayMail(r);
      await update(r.id, { status: 'sent', sent_at: new Date(), error: null });
      sent++;
    } catch (e: any) {
      await update(r.id, { error: 'SEND: ' + String(e?.message || e).slice(0, 200) });
      failed++;
    }
    await new Promise(res => setTimeout(res, 600)); // Resend API 초당 요청 제한 여유
  }
  const purged = run === 'main' ? await purgeOld(today) : 0; // 보유기간(받을 날짜 + 1년) 지난 편지 파기
  console.log(`[cron ${run}] ${today} sent=${sent} failed=${failed} purged=${purged}`);
  return json({ run, today, sent, failed, purged });
}
