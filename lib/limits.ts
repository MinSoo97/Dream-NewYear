import { LIMITS } from './config';
import type { QuotaCode, UserCode } from './db';

export type LimitCode = QuotaCode | UserCode;

export const LIMIT_MSG: Record<LimitCode, string> = {
  DATE_FULL: '이날은 벌써 편지를 너무 많이 써서 손이 아파요. 다른 날을 골라 주면 정성껏 써 드릴게요!',
  MONTH_FULL: '이 달은 편지를 너무 많이 써서 손이 아파요. 다른 달의 날을 골라 주면 정성껏 써 드릴게요!',
  TODAY_FULL: '오늘은 편지를 너무 많이 받아서 손이 아파요. 오전 9시 이후에 다시 찾아와 주세요!',
  RECEIPT_MONTH_FULL: '이번 달은 편지를 너무 많이 받아서 손이 아파요. 다음 달에 다시 찾아와 주세요!',
  EMAIL_LIMIT: `한 이메일로는 아직 도착하지 않은 편지를 ${LIMITS.activePerEmail}통까지 예약할 수 있어요.`,
  IP_DAILY: `하루에 예약할 수 있는 편지 수(${LIMITS.perIpPerDay}통)를 넘었어요. 내일 다시 시도해 주세요.`,
  IP_COOLDOWN: '조금 전에 편지를 보냈어요. 잠시 후 다시 시도해 주세요.',
};

/** 사람이 너무 자주 보낸 건 429, 자리가 없는 건 409 */
export const limitStatus = (c: LimitCode) => (c.startsWith('IP') ? 429 : 409);
