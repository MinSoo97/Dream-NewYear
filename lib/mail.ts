import { Resend } from 'resend';
import { PAPERS, GOAL_YEAR } from './config';
import { esc, fmtDate } from './util';
import type { Letter } from './db';

/**
 * Resend 계정 두 개: 편지 계정(지정일 편지) / 접수 계정(예약 직후 접수 메일).
 * 보내는 주소의 도메인은 각 계정에서 인증(DNS 등록)을 마친 도메인이어야 한다.
 * 무료 플랜 한도는 예약 단계에서 lib/db.ts의 checkQuota가 미리 막는다.
 */
const clients: Record<string, Resend> = {};
const client = (key: string) => (clients[key] ??= new Resend(key));

async function send(kind: 'letter' | 'receipt', to: string, subject: string, html: string) {
  const [key, from] = kind === 'letter'
    ? [process.env.RESEND_API_KEY!, process.env.MAIL_FROM!]
    : [process.env.RESEND_RECEIPT_API_KEY!, process.env.RECEIPT_FROM!];
  const { error } = await client(key).emails.send({ from, to, subject, html });
  if (error) throw new Error(`${error.name}: ${error.message}`);
}

type MailRow = Pick<Letter, 'token' | 'email' | 'name' | 'send_date' | 'mode' | 'goals' | 'note' | 'free_text' | 'paper'>;

const shell = (inner: string) => `<!doctype html><html><body style="margin:0;background:#f4eeee;padding:24px 12px;font-family:'Apple SD Gothic Neo','Malgun Gothic',sans-serif;color:#241c1e">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table role="presentation" width="100%" style="max-width:520px;background:#fff;border-radius:16px" cellpadding="0" cellspacing="0">
<tr><td style="background:#b3262e;color:#fff;padding:16px 22px;border-radius:16px 16px 0 0;font-weight:700">꿈꾸던 올해가 되었나요</td></tr>
<tr><td style="padding:24px 22px;font-size:15px;line-height:1.7">${inner}</td></tr></table>
</td></tr></table></body></html>`;

/** 예약 직후 · 목표 원문 메일 */
export async function sendReceipt(r: MailRow) {
  const cancelUrl = `${process.env.SITE_URL}/cancel?t=${encodeURIComponent(r.token)}`;
  const body = r.mode === 'check'
    ? `<p><b>내가 적은 목표</b></p><ul style="padding-left:20px">${r.goals.map(g => `<li>${esc(g)}</li>`).join('')}</ul>` +
      (r.note ? `<p><b>미래의 나에게 한마디</b></p><p style="border-left:3px solid #b3262e;padding-left:12px;white-space:pre-wrap">${esc(r.note)}</p>` : '')
    : `<p><b>내가 쓴 글</b></p><p style="border-left:3px solid #b3262e;padding-left:12px;white-space:pre-wrap">${esc(r.free_text)}</p>`;
  await send('receipt', r.email, `${GOAL_YEAR}년, 내가 남긴 목표`,
    shell(`<p>${esc(r.name)}님, ${GOAL_YEAR}년을 향한 목표를 잘 받아 두었어요.<br><b>${fmtDate(r.send_date)}</b>에 편지 한 통이 도착할 거예요.</p>${body}
<p style="margin-top:28px;padding-top:16px;border-top:1px solid #eee;font-size:13px;color:#76696c">목표를 다시 잡고 싶거나 잘못 신청했다면
<a href="${esc(cancelUrl)}" style="color:#b3262e">예약 취소하기</a> (편지가 도착하기 전까지 가능해요)</p>`));
}

/** 지정일 · 봉투와 '봉투 열기' 버튼만 담은 메일 (편지 본문은 웹에서만) */
export async function sendDayMail(r: MailRow) {
  const [envColor] = PAPERS[r.paper] || PAPERS.vanilla;
  const url = `${process.env.SITE_URL}/open?t=${encodeURIComponent(r.token)}`;
  await send('letter', r.email, `꿈꾸던 ${GOAL_YEAR}년이 되었나요?`, shell(`<p style="text-align:center">${esc(r.name)}님, 1년 전 봉인한 편지가 도착했어요.</p>
<table role="presentation" align="center" cellpadding="0" cellspacing="0" style="margin:20px auto"><tr>
<td style="width:260px;height:160px;background:${envColor};border-radius:10px;text-align:center;vertical-align:middle;box-shadow:0 8px 20px rgba(0,0,0,.15)">
<span style="display:inline-block;width:52px;height:52px;line-height:52px;border-radius:50%;background:#8f1c23;color:#fbd7d9;font-weight:700">27</span>
</td></tr></table>
<p style="text-align:center"><a href="${esc(url)}" style="display:inline-block;background:#b3262e;color:#fff;text-decoration:none;padding:14px 28px;border-radius:999px;font-weight:700">봉투 열기</a></p>
<p style="text-align:center;font-size:12px;color:#76696c">버튼이 열리지 않으면 이 주소를 복사해 주세요<br>${esc(url)}</p>`));
}
