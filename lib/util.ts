import crypto from 'crypto';

/** 한국 시간 기준 오늘 (YYYY-MM-DD) */
export const todayKST = () => new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
export const nowISO = () => new Date().toISOString();
export const newToken = () => crypto.randomBytes(18).toString('base64url');
export const newId = () => 'L' + Date.now().toString(36) + crypto.randomBytes(3).toString('hex');

export const clientIp = (req: Request) =>
  (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || req.headers.get('x-real-ip') || 'unknown';

export const hashIp = (ip: string) =>
  crypto.createHash('sha256').update((process.env.IP_SALT || '') + ip).digest('hex').slice(0, 24);

export const isDate = (s: unknown): s is string =>
  typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));

export const isEmail = (s: unknown): s is string =>
  typeof s === 'string' && s.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

export const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export const fmtDate = (s: string) => { const [y, m, d] = s.split('-'); return `${y}년 ${+m}월 ${+d}일`; };

export const json = (data: unknown, status = 200) => Response.json(data, { status });
