import { LIMITS, TONES, PAPERS, Tone } from '@/lib/config';
import { reserve, update } from '@/lib/db';
import { LIMIT_MSG, limitStatus } from '@/lib/limits';
import { pickDirection, writeLetter, LetterInput } from '@/lib/gpt';
import { sendReceipt } from '@/lib/mail';
import { todayKST, newToken, clientIp, hashIp, isDate, isEmail, json } from '@/lib/util';

export const runtime = 'nodejs';
export const maxDuration = 60;

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/** 편지 예약(봉인) */
export async function POST(req: Request) {
  let b: any;
  try { b = await req.json(); } catch { return json({ error: '잘못된 요청이에요.' }, 400); }
  if (b?.website) return json({ error: '잘못된 요청이에요.' }, 400); // 봇용 숨은 칸
  if (b?.agree !== true) return json({ error: '개인정보 수집·이용에 동의해 주세요.' }, 400);

  // ---- 입력 검증 ----
  const mode = b.mode === 'free' ? 'free' : 'check';
  const goals: string[] = mode === 'check' && Array.isArray(b.items)
    ? b.items.map((s: unknown) => str(s, LIMITS.maxItemLen)).filter(Boolean).slice(0, LIMITS.maxItems) : [];
  const note = mode === 'check' ? str(b.note, LIMITS.maxNoteLen) : '';
  const free = mode === 'free' ? str(b.free, LIMITS.maxFreeLen) : '';
  const name = str(b.name, 20), gender = str(b.gender, 10), email = str(b.email, 254).toLowerCase();
  const age = Math.floor(Number(b.age)), date = b.date;
  let tone = (b.tone in TONES ? b.tone : '') as Tone;
  if (tone === 'me' && mode !== 'free') tone = 'mom'; // '나' 말투는 1년 뒤의 나에게(자유 글)에서만
  const paper = b.paper in PAPERS ? b.paper : '';
  const today = todayKST();
  const maxDate = `${+today.slice(0, 4) + 3}-12-31`;

  if (mode === 'check' && !goals.length) return json({ error: '목표를 하나 이상 적어 주세요.' }, 400);
  if (mode === 'free' && !free) return json({ error: '편지 내용을 적어 주세요.' }, 400);
  if (!name || !gender || !tone || !paper || !(age > 0 && age < 120)) return json({ error: '입력한 정보를 확인해 주세요.' }, 400);
  if (!isEmail(email)) return json({ error: '이메일 주소를 확인해 주세요.' }, 400);
  if (!isDate(date) || date <= today || date > maxDate) return json({ error: '내일 이후 날짜를 골라 주세요.' }, 400);

  // ---- 한도 확인 + 저장 (한 트랜잭션) ----
  const token = newToken();
  const r = await reserve({
    token, send_date: date, email, name, age, gender, mode, goals, note, free_text: free,
    tone, paper, checks: goals.map(() => false), ip_hash: hashIp(clientIp(req)),
  });
  if (!r.ok) return json({ error: LIMIT_MSG[r.code], code: r.code }, limitStatus(r.code));

  // ---- GPT 편지 생성 (실패하면 발송 전에 크론이 다시 쓴다) ----
  const input: LetterInput = { name, age: String(age), gender, tone, mode, goals, note, free, sendDate: date };
  const direction = pickDirection(input);
  const done: Parameters<typeof update>[1] = { direction };
  try { done.letter = await writeLetter(input, direction); }
  catch (e: any) { done.error = 'GPT: ' + String(e?.message || e).slice(0, 200); }

  // ---- 접수 메일 ----
  try {
    await sendReceipt({ token, email, name, send_date: date, mode, goals, note, free_text: free, paper });
    done.receipt_sent_at = new Date();
  } catch (e: any) { done.error = ((done.error || '') + ' MAIL: ' + String(e?.message || e)).trim().slice(0, 300); }

  await update(r.id, done);
  return json({ token, date, email }); // 편지 본문은 응답에 담지 않는다
}
