import { Resend } from 'resend';
import nodemailer, { type Transporter } from 'nodemailer';
import { PAPERS, goalYear } from './config';
import { esc, fmtDate } from './util';
import type { Letter } from './db';

/**
 * 발송 수단은 MAIL_PROVIDER로 고른다. (기본 gmail)
 *  · gmail  : Gmail SMTP + 앱 비밀번호. 도메인 없이 쓸 수 있다. 계정당 하루 약 500통.
 *  · resend : Resend API. 인증한 도메인이 필요하다.
 * 어느 쪽이든 계정을 둘로 나눈다: 편지 계정(지정일 편지) / 접수 계정(예약 직후 접수 메일).
 * 한도는 예약 단계에서 lib/db.ts의 checkQuota가 미리 막는다.
 */
type Kind = 'letter' | 'receipt';
const PROVIDER = process.env.MAIL_PROVIDER === 'resend' ? 'resend' : 'gmail';
const SENDER_NAME = '꿈꾸던 올해가 되었나요';

// ---- Gmail ----
const transports: Record<string, Transporter> = {};
function gmail(kind: Kind) {
  // 접수 계정을 따로 안 넣으면 편지 계정으로 보낸다(이 경우 하루 한도를 둘이 나눠 쓴다)
  const user = (kind === 'receipt' && process.env.GMAIL_RECEIPT_USER) || process.env.GMAIL_USER!;
  const pass = (kind === 'receipt' && process.env.GMAIL_RECEIPT_USER && process.env.GMAIL_RECEIPT_APP_PASSWORD) || process.env.GMAIL_APP_PASSWORD!;
  transports[user] ??= nodemailer.createTransport({ service: 'gmail', auth: { user, pass } });
  return { tx: transports[user], from: `"${SENDER_NAME}" <${user}>` };
}

// ---- Resend ----
const clients: Record<string, Resend> = {};
const resend = (key: string) => (clients[key] ??= new Resend(key));

async function send(kind: Kind, to: string, subject: string, html: string) {
  if (PROVIDER === 'gmail') {
    const { tx, from } = gmail(kind);
    await tx.sendMail({ from, to, subject, html });
    return;
  }
  const [key, from] = kind === 'letter'
    ? [process.env.RESEND_API_KEY!, process.env.MAIL_FROM!]
    : [process.env.RESEND_RECEIPT_API_KEY!, process.env.RECEIPT_FROM!];
  const { error } = await resend(key).emails.send({ from, to, subject, html });
  if (error) throw new Error(`${error.name}: ${error.message}`);
}

type MailRow = Pick<Letter, 'token' | 'email' | 'name' | 'send_date' | 'mode' | 'goals' | 'note' | 'free_text' | 'paper'> & { created_at?: Date };

// ---- 사이트와 같은 크림·세이지 디자인 (메일 앱 호환을 위해 표와 인라인 스타일만 사용) ----
const C = { bg: '#f7f5ed', card: '#fffefa', ink: '#303b31', mute: '#6d7568', line: '#e3e2d6', sage: '#5f7a5b', sageDark: '#4b6248', soft: '#eef0e5' };
const SERIF = `'Noto Serif KR','Nanum Myeongjo','AppleMyungjo','Batang',serif`;
const SANS = `'Pretendard','Apple SD Gothic Neo','Malgun Gothic',sans-serif`;
const LATIN = `Georgia,'Times New Roman',serif`;

const yearOf = (d?: Date) => goalYear(d);
const isDark = (h: string) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 < 120; };

/** 밀랍 도장: 목표의 해 끝 두 자리 (2027 → 27) */
const seal = (year: number, size = 56) => `<table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr><td width="${size}" height="${size}" align="center" valign="middle" style="width:${size}px;height:${size}px;border-radius:50%;background:${C.sage};border:3px double #a4b39a;color:#f0f1e8;font:600 ${Math.round(size * 0.34)}px/1 ${LATIN};box-shadow:0 3px 5px rgba(59,77,56,.3)">${String(year).slice(2)}</td></tr></table>`;

const shell = (preheader: string, inner: string) => `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:${C.bg};color:${C.ink};font-family:${SANS};-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg}"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:540px">
<tr><td style="padding:0 6px 18px;border-bottom:1px solid ${C.line}">
 <table role="presentation" cellpadding="0" cellspacing="0"><tr>
  <td style="color:${C.sage};font:28px/1 ${LATIN};padding-right:10px">&#10035;&#65038;</td>
  <td><div style="font:600 15px/1.3 ${SERIF};color:${C.ink}">꿈꾸던 올해가 되었나요</div><div style="font:italic 13px/1.4 ${LATIN};color:${C.mute}">dear, my future.</div></td>
 </tr></table>
</td></tr>
<tr><td style="padding:26px 0 0">
 <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.card};border:1px solid ${C.line};border-radius:14px">
 <tr><td style="padding:32px 26px 30px;font-size:15px;line-height:1.8">${inner}</td></tr></table>
</td></tr>
<tr><td style="padding:22px 6px 0;color:${C.mute};font-size:12px;line-height:1.7">
 <span style="font:italic 15px ${LATIN}">dear, my future.</span><br>오늘의 다짐이, 그날의 나에게 닿기를.<br>이 메일은 '꿈꾸던 올해가 되었나요'에서 목표 편지를 예약하신 분께 보내 드려요.
</td></tr>
</table></td></tr></table></body></html>`;

const eyebrow = (t: string) => `<div style="font:italic 17px/1.4 ${LATIN};color:${C.sage};margin:0 0 8px">${t}</div>`;
const title = (t: string) => `<h1 style="margin:0 0 14px;font:500 27px/1.45 ${SERIF};color:${C.ink};letter-spacing:-.03em">${t}</h1>`;
const quote = (t: string) => `<div style="margin:10px 0 0;padding:4px 0 4px 14px;border-left:3px solid ${C.sage};color:${C.mute};white-space:pre-wrap">${esc(t)}</div>`;
const button = (href: string, label: string) => `<table role="presentation" cellpadding="0" cellspacing="0" align="center" style="margin:26px auto 0"><tr><td align="center" style="background:${C.sage};border-radius:8px"><a href="${esc(href)}" style="display:inline-block;padding:15px 34px;color:#ffffff;font:600 16px/1 ${SANS};text-decoration:none">${label}</a></td></tr></table>`;

/** 예약 직후 · 목표 원문 메일 */
/** 지정일 편지를 보내는 주소 (연락처 추가 안내용) */
const letterFrom = () => (PROVIDER === 'resend' ? (process.env.MAIL_FROM || '').replace(/.*<|>.*/g, '') : process.env.GMAIL_USER) || '';

export function receiptHtml(r: MailRow) {
  const year = yearOf(r.created_at);
  const cancelUrl = `${process.env.SITE_URL}/cancel?t=${encodeURIComponent(r.token)}`;
  const goals = r.mode === 'check'
    ? `<div style="font-weight:600;margin:0 0 6px">${year}년의 목표</div>` +
      r.goals.map((g, i) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td width="30" valign="top" style="padding:9px 0;color:${C.sage};font:italic 16px/1.6 ${LATIN};border-bottom:1px solid ${C.line}">${String(i + 1).padStart(2, '0')}</td><td style="padding:9px 0;border-bottom:1px solid ${C.line}">${esc(g)}</td></tr></table>`).join('') +
      (r.note ? `<div style="font-weight:600;margin:20px 0 0">미래의 나에게 한마디</div>${quote(r.note)}` : '')
    : `<div style="font-weight:600;margin:0 0 6px">1년 뒤의 나에게</div>${quote(r.free_text)}`;
  return shell(`${fmtDate(r.send_date)}에 목표에 대한 편지가 도착해요.`, `
${eyebrow('See you in the future')}${title('목표를 세웠어요!')}
<p style="margin:0;color:${C.mute}">${esc(r.name)}님, ${year}년을 향한 목표를 잘 받아 두었어요.<br>1년 동안 이 목표를 잊지 말고, 오늘부터 한 걸음씩 걸어가 봐요.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;background:${C.soft};border-radius:12px"><tr><td align="center" style="padding:20px 12px">
 <div style="font-size:13px;color:${C.mute}">우리가 다시 만날 날</div>
 <div style="font:500 26px/1.4 ${SERIF};color:${C.sage};margin-top:4px">${fmtDate(r.send_date)}</div>
</td></tr></table>
<div style="margin-top:6px">${goals}</div>
<p style="margin:28px 0 0;padding-top:18px;border-top:1px solid ${C.line};font-size:13px;line-height:1.7;color:${C.mute}">편지는 그날 아침 메일 속 봉투를 열어야만 읽을 수 있어요.<br>그날 메일이 보이지 않으면 <b>스팸함</b>도 꼭 확인해 주세요.${letterFrom() ? ` 보내는 주소 <b>${esc(letterFrom())}</b>를 연락처에 추가해 두면 더 잘 도착해요.` : ''}<br>목표를 다시 잡고 싶거나 잘못 신청했다면 <a href="${esc(cancelUrl)}" style="color:${C.sageDark};font-weight:600">예약 취소하기</a> (편지가 도착하기 전까지 가능해요)</p>`);
}

/** 지정일 · 봉투와 '봉투 열기' 버튼만 담은 메일 (편지 본문은 웹에서만) */
export function dayMailHtml(r: MailRow) {
  const year = yearOf(r.created_at);
  const [envColor] = PAPERS[r.paper] || PAPERS.vanilla;
  const url = `${process.env.SITE_URL}/open?t=${encodeURIComponent(r.token)}`;
  return shell(`${esc(r.name)}님, 1년 전 봉인한 편지가 도착했어요.`, `
<div style="text-align:center">${eyebrow('A little gift from the past')}${title(`꿈꾸던 ${year}년이<br>되었나요?`)}
<p style="margin:0;color:${C.mute}">${esc(r.name)}님, 1년 전 남겨 둔 마음이 도착했어요.<br>천천히, 마음의 준비가 되면 열어 보세요.</p></div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:28px 0 0"><tr><td align="center">
 <table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;max-width:340px;background:${envColor};border-radius:6px;box-shadow:0 14px 28px rgba(52,59,41,.16)"><tr><td align="center" style="padding:44px 16px 20px">
  ${seal(year)}
  <div style="margin-top:22px;font:15px/1.4 ${SERIF};color:${isDark(envColor) ? '#eef1e8' : '#52624d'}">${esc(r.name)}에게</div>
 </td></tr></table>
</td></tr></table>
${button(url, '봉투 열기')}
<p style="margin:18px 0 0;text-align:center;font-size:12px;line-height:1.7;color:${C.mute}">버튼이 열리지 않으면 아래 주소를 복사해 주세요<br><span style="word-break:break-all">${esc(url)}</span></p>`);
}

export async function sendReceipt(r: MailRow) {
  await send('receipt', r.email, `${yearOf(r.created_at)}년, 내가 남긴 목표`, receiptHtml(r));
}
export async function sendDayMail(r: MailRow) {
  await send('letter', r.email, `꿈꾸던 ${yearOf(r.created_at)}년이 되었나요?`, dayMailHtml(r));
}
