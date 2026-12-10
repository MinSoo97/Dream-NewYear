import { capacity } from '@/lib/db';
import { LIMIT_MSG } from '@/lib/limits';
import { isDate, json } from '@/lib/util';

export const runtime = 'nodejs';

/** GET /api/capacity?date=2027-12-31 → 그 날짜로 더 예약할 수 있는 수 */
export async function GET(req: Request) {
  const date = new URL(req.url).searchParams.get('date');
  if (!isDate(date)) return json({ error: '날짜 형식이 올바르지 않아요.' }, 400);
  const c = await capacity(date);
  return json({ date, full: !!c.code, remaining: c.remaining, code: c.code, message: c.code ? LIMIT_MSG[c.code] : '' });
}
