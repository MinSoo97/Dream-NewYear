import { findByToken, update, cancelByToken, Letter } from '@/lib/db';
import { pickDirection, writeLetter, Direction, LetterInput } from '@/lib/gpt';
import { Tone, goalYear } from '@/lib/config';
import { todayKST, json } from '@/lib/util';

export const runtime = 'nodejs';
export const maxDuration = 60;

type Ctx = { params: Promise<{ token: string }> };

const arrived = (r: Letter) => r.send_date <= todayKST();
const find = async (token: string) => (token.length >= 20 ? findByToken(token) : null);

const toInput = (r: Letter): LetterInput => ({ name: r.name, age: String(r.age), gender: r.gender,
  tone: r.tone as Tone, mode: r.mode, goals: r.goals, note: r.note, free: r.free_text, sendDate: r.send_date, year: goalYear(r.created_at) });

/** 생성이 실패했던 편지는 처음 열 때라도 쓴다 */
async function ensureLetter(r: Letter) {
  if (r.letter) return r.letter;
  const dir = (r.direction as Direction) || pickDirection(toInput(r));
  r.letter = await writeLetter(toInput(r), dir);
  await update(r.id, { letter: r.letter, direction: dir });
  return r.letter;
}

/** 편지 조회: 지정일 전에는 봉투 정보만, 지정일부터 편지와 목표 */
export async function GET(_: Request, { params }: Ctx) {
  const r = await find((await params).token);
  if (!r) return json({ error: '편지를 찾을 수 없어요.' }, 404);
  const [id, dom] = r.email.split('@');
  const email = id.slice(0, 2) + '*'.repeat(Math.max(1, id.length - 2)) + '@' + dom; // 링크만 가진 사람에게 주소를 다 보이지 않게
  const base = { date: r.send_date, name: r.name, paper: r.paper, tone: r.tone, mode: r.mode, email, stat: r.stat, year: goalYear(r.created_at) };
  if (!arrived(r)) return json({ ...base, arrived: false });

  const letter = await ensureLetter(r);
  if (!r.opened_at) await update(r.id, { opened_at: new Date() });
  return json({ ...base, arrived: true, letter, goals: r.goals, note: r.note, free: r.free_text, checks: r.checks });
}

/** 이룬 목표 체크 저장: { index, done } */
export async function PATCH(req: Request, { params }: Ctx) {
  const r = await find((await params).token);
  if (!r || !arrived(r)) return json({ error: '아직 열 수 없는 편지예요.' }, 403);
  const b = await req.json().catch(() => ({}));
  if (!Number.isInteger(b.index) || b.index < 0 || b.index >= r.goals.length) return json({ error: '잘못된 항목이에요.' }, 400);
  const checks = r.goals.map((_, i) => !!r.checks[i]);
  checks[b.index] = !!b.done;
  await update(r.id, { checks });
  return json({ checks });
}

/** 예약 취소 (접수 메일의 취소 링크, 웹의 '목표 다시 잡기') */
export async function DELETE(_: Request, { params }: Ctx) {
  const token = (await params).token;
  if (token.length < 20) return json({ error: '편지를 찾을 수 없어요.' }, 404);
  const r = await cancelByToken(token);
  if (r === 'notfound') return json({ error: '이미 취소했거나 찾을 수 없는 편지예요.' }, 404);
  if (r === 'sent') return json({ error: '이미 도착한 편지는 취소할 수 없어요.' }, 409);
  return json({ ok: true });
}
