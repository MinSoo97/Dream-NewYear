import { LIMITS } from './config';
import type { QuotaCode, UserCode } from './db';

export type LimitCode = QuotaCode | UserCode;

export const LIMIT_MSG: Record<LimitCode, string> = {
  DATE_FULL: '이 날짜는 예약이 가득 찼어요. 다른 날짜를 골라 주세요.',
  MONTH_FULL: '이 달에 도착하는 편지가 가득 찼어요. 다른 달의 날짜를 골라 주세요.',
  TODAY_FULL: '오늘 접수가 마감됐어요. 오전 9시 이후에 다시 찾아와 주세요.',
  RECEIPT_MONTH_FULL: '이번 달 접수가 마감됐어요. 다음 달에 다시 찾아와 주세요.',
  EMAIL_LIMIT: `한 이메일로는 아직 도착하지 않은 편지를 ${LIMITS.activePerEmail}통까지 예약할 수 있어요.`,
  IP_DAILY: `하루에 예약할 수 있는 편지 수(${LIMITS.perIpPerDay}통)를 넘었어요. 내일 다시 시도해 주세요.`,
  IP_COOLDOWN: '조금 전에 편지를 보냈어요. 잠시 후 다시 시도해 주세요.',
};

/** 사람이 너무 자주 보낸 건 429, 자리가 없는 건 409 */
export const limitStatus = (c: LimitCode) => (c.startsWith('IP') ? 429 : 409);
