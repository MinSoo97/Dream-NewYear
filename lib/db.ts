import postgres from 'postgres';
import { LIMITS } from './config';

/**
 * Supabase(Postgres) 저장소.
 * DATABASE_URL은 Supabase 대시보드 > Connect 의 Transaction pooler(6543) 주소.
 * 서버리스에서 연결이 매번 새로 생기므로 풀러를 쓰고 prepare는 끈다.
 */
const sql = postgres(process.env.DATABASE_URL!, { prepare: false, max: 1 });
type Tx = postgres.TransactionSql;

export type Letter = {
  id: number; token: string; flag: 'O' | 'D'; stat: 'N' | 'S' | 'F'; created_at: Date; send_date: string;
  email: string; name: string; age: number; gender: string;
  mode: 'check' | 'free'; goals: string[]; note: string; free_text: string; tone: string; paper: string;
  direction: string | null; letter: string | null; checks: boolean[];
  ip_hash: string; receipt_sent_at: Date | null; sent_at: Date | null; opened_at: Date | null; error: string | null;
};
const COLS = sql`id, token, flag, stat, created_at, to_char(send_date, 'YYYY-MM-DD') as send_date, email, name, age, gender,
  mode, goals, note, free_text, tone, paper, direction, letter, checks, ip_hash, receipt_sent_at, sent_at, opened_at, error`;

// ---------------------------------------------------------------- 발송량 계산
// 메일 계정 두 개 (Gmail 또는 Resend):
//  · 편지 계정  — 지정일 편지만. 크론이 07:50 KST에 보내고 08:50 KST에 실패분을 재발송한다(둘 다 전날 UTC).
//                 → 받을 날짜별 편지 수 = 그 실행의 발송 수 (Resend 하루 = UTC 자정 기준)
//  · 접수 계정  — 예약 직후 접수 메일만. 예약한 시각(UTC 날짜)의 하루·한 달에 잡힌다.

const utcToday = () => new Date().toISOString().slice(0, 10);
const monthOf = (d: string) => d.slice(0, 7) + '-01';

/** 받을 날짜별 / 받을 달별 편지 수 */
async function letterUsed(q: Tx | typeof sql, date: string) {
  const m = monthOf(date);
  const [r] = await q`select
    (select count(*) from letters where flag = 'O' and send_date = ${date}::date) as day,
    (select count(*) from letters where flag = 'O' and send_date >= ${m}::date and send_date < (${m}::date + interval '1 month')) as month`;
  return { day: Number(r.day), month: Number(r.month) };
}

/** 오늘(UTC) / 이번 달(UTC) 접수 메일 수 = 그 기간에 들어온 예약 수 */
async function receiptUsed(q: Tx | typeof sql) {
  const d = utcToday(), m = monthOf(d);
  const [r] = await q`select
    (select count(*) from letters where created_at >= (${d}::date)::timestamp at time zone 'UTC') as day,
    (select count(*) from letters where created_at >= (${m}::date)::timestamp at time zone 'UTC') as month`;
  return { day: Number(r.day), month: Number(r.month) };
}

export type QuotaCode = 'DATE_FULL' | 'MONTH_FULL' | 'TODAY_FULL' | 'RECEIPT_MONTH_FULL';

/** 받을 날짜 date로 한 통 예약할 수 있는지. 한도 0은 제한 없음 */
async function checkQuota(q: Tx | typeof sql, date: string): Promise<{ code: QuotaCode | null; remaining: number }> {
  const L = LIMITS;
  const [rc, lt] = await Promise.all([receiptUsed(q), letterUsed(q, date)]);
  const over = (used: number, cap: number) => cap > 0 && used + 1 > cap;
  if (over(rc.day, L.receiptDaily)) return { code: 'TODAY_FULL', remaining: 0 };
  if (over(rc.month, L.receiptMonthly)) return { code: 'RECEIPT_MONTH_FULL', remaining: 0 };
  if (over(lt.day, L.mailDaily)) return { code: 'DATE_FULL', remaining: 0 };
  if (over(lt.month, L.mailMonthly)) return { code: 'MONTH_FULL', remaining: 0 };
  const left = [L.mailDaily && L.mailDaily - lt.day, L.mailMonthly && L.mailMonthly - lt.month].filter(n => n) as number[];
  return { code: null, remaining: left.length ? Math.min(...left) : 9999 };
}

export const capacity = (date: string) => checkQuota(sql, date);

// ---------------------------------------------------------------- 예약
export type UserCode = 'EMAIL_LIMIT' | 'IP_DAILY' | 'IP_COOLDOWN';
export type NewLetter = Pick<Letter, 'token' | 'send_date' | 'email' | 'name' | 'age' | 'gender' | 'mode' | 'goals'
  | 'note' | 'free_text' | 'tone' | 'paper' | 'checks' | 'ip_hash'>;

/**
 * 한도 확인과 저장을 한 트랜잭션에서. advisory lock으로 예약을 한 줄로 세우므로
 * 마지막 한 자리에 두 요청이 동시에 와도 하나만 들어간다.
 */
export async function reserve(n: NewLetter): Promise<{ ok: true; id: number } | { ok: false; code: QuotaCode | UserCode }> {
  return sql.begin(async q => {
    await q`select pg_advisory_xact_lock(hashtext('letters_reserve'))`;

    const [u] = await q`select
      (select count(*) from letters where ip_hash = ${n.ip_hash} and created_at > now() - make_interval(secs => ${LIMITS.ipCooldownSec})) as cool,
      (select count(*) from letters where ip_hash = ${n.ip_hash} and created_at > now() - interval '24 hours') as ip_day,
      (select count(*) from letters where email = ${n.email} and flag = 'O' and stat <> 'S') as active`;
    if (+u.cool > 0) return { ok: false as const, code: 'IP_COOLDOWN' as const };
    if (+u.ip_day >= LIMITS.perIpPerDay) return { ok: false as const, code: 'IP_DAILY' as const };
    if (+u.active >= LIMITS.activePerEmail) return { ok: false as const, code: 'EMAIL_LIMIT' as const };

    const quota = await checkQuota(q, n.send_date);
    if (quota.code) return { ok: false as const, code: quota.code };

    const [r] = await q`insert into letters
      (token, send_date, email, name, age, gender, mode, goals, note, free_text, tone, paper, checks, ip_hash)
      values (${n.token}, ${n.send_date}, ${n.email}, ${n.name}, ${n.age}, ${n.gender}, ${n.mode},
              ${q.json(n.goals)}, ${n.note}, ${n.free_text}, ${n.tone}, ${n.paper}, ${q.json(n.checks)}, ${n.ip_hash})
      returning id`;
    return { ok: true as const, id: Number(r.id) };
  });
}

// ---------------------------------------------------------------- 조회·갱신
export async function findByToken(token: string): Promise<Letter | null> {
  const [r] = await sql`select ${COLS} from letters where token = ${token} and flag = 'O'`;
  return (r as unknown as Letter) || null;
}

/**
 * 받을 날짜가 됐는데 아직 안 보낸(stat N·F) 편지를 한 통 잠그고 처리한다.
 * for update skip locked: 크론 두 개가 겹쳐 돌아도 다른 쪽이 잡은 편지는 건너뛰어 중복 발송을 막는다.
 * work가 돌려준 값으로 같은 트랜잭션 안에서 갱신한다. 처리할 편지가 없으면 null.
 */
export async function processNextDue(today: string, afterId: number, work: (r: Letter) => Promise<Patch>) {
  return sql.begin(async q => {
    const [r] = await q`select ${COLS} from letters where flag = 'O' and stat in ('N', 'F') and send_date <= ${today}::date
      and id > ${afterId} order by id limit 1 for update skip locked`;
    if (!r) return null;
    const patch = await work(r as unknown as Letter);
    await q`update letters set ${q(patch as Record<string, postgres.ParameterOrJSON<never>>)} where id = ${r.id}`;
    return r.id as number;
  });
}

type Patch = Partial<Pick<Letter, 'stat' | 'direction' | 'letter' | 'error' | 'receipt_sent_at' | 'sent_at' | 'opened_at'>>;
export async function update(id: number, p: Patch & { checks?: boolean[] }) {
  const { checks, ...rest } = p;
  const data: Record<string, unknown> = { ...rest };
  if (checks) data.checks = sql.json(checks);
  if (!Object.keys(data).length) return;
  await sql`update letters set ${sql(data as Record<string, postgres.ParameterOrJSON<never>>)} where id = ${id}`;
}

/** 예약 취소: 행은 남기고 flag를 D로 바꾼다 (삭제는 운영자가 직접) */
export async function cancelByToken(token: string): Promise<'ok' | 'notfound' | 'sent'> {
  const rows = await sql`update letters set flag = 'D' where token = ${token} and flag = 'O' and stat <> 'S' returning id`;
  if (rows.length) return 'ok';
  const [r] = await sql`select flag, stat from letters where token = ${token}`;
  return !r || r.flag === 'D' ? 'notfound' : 'sent';
}
