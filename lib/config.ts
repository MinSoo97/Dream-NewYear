const num = (v: string | undefined, d: number) => (v && !isNaN(+v) ? +v : d);
const GMAIL = process.env.MAIL_PROVIDER !== 'resend';

export const LIMITS = {
  // ---- 메일 발송량 (계정별, 0이면 제한 없음) ----
  // 기본값: Gmail은 하루 약 500통(편지 계정은 크론 두 번에 다 보낼 수 있게 300, 접수 계정은 450, 월 제한 없음) / Resend 무료는 하루 100통·월 3,000통
  mailMonthly: num(process.env.MAIL_MONTHLY_LIMIT, GMAIL ? 0 : 3000),       // 편지 계정: 한 달에 도착하는 편지 수
  mailDaily: num(process.env.MAIL_DAILY_LIMIT, GMAIL ? 300 : 100),          // 편지 계정: 하루(받을 날짜)에 도착하는 편지 수
  receiptMonthly: num(process.env.RECEIPT_MONTHLY_LIMIT, GMAIL ? 0 : 3000), // 접수 계정: 한 달 접수 메일 수
  receiptDaily: num(process.env.RECEIPT_DAILY_LIMIT, GMAIL ? 450 : 100),    // 접수 계정: 하루 접수 메일 수
  // ---- 같은 사람 과다 요청 ----
  activePerEmail: num(process.env.MAX_ACTIVE_PER_EMAIL, 3), // 아직 도착 전인 편지, 이메일당
  perIpPerDay: num(process.env.MAX_PER_IP_PER_DAY, 5),      // 24시간 안 예약, IP당
  ipCooldownSec: num(process.env.IP_COOLDOWN_SEC, 60),      // 같은 IP 연속 예약 간격
  // ---- 입력 길이 ----
  maxItems: 20,
  maxItemLen: 80,
  maxNoteLen: 200,
  maxFreeLen: 3000,
};

export const TONES = {
  mom: { nm: '엄마', as: '그 사람을 누구보다 아끼는 엄마가 되어', persona: '엄마가 다 큰 자녀에게 쓰는 다정한 반말. 걱정과 응원이 함께 묻어난다.', sign: '— 언제나 네 편인 엄마가' },
  friend: { nm: '친구', as: '그 사람의 오랜 친구가 되어', persona: '오랜 친구의 편한 반말. 장난스럽지만 끝은 진심이다.', sign: '— 너의 오랜 친구가' },
  bf: { nm: '남자친구', as: '그 사람을 깊이 아끼는 남자친구가 되어', persona: '남자친구가 연인에게 다정하게 말을 건네는 반말. 담백하고 따뜻하다.', sign: '— 너를 아끼는 내가' },
  gf: { nm: '여자친구', as: '그 사람을 깊이 아끼는 여자친구가 되어', persona: '여자친구가 연인에게 다정하게 말을 건네는 반말. 사랑스럽고 따뜻하다.', sign: '— 너를 좋아하는 내가' },
  me: { nm: '나', as: '1년 전의 바로 그 사람 자신이 되어', persona: '1년 전의 내가 지금의 나에게 쓰는 편지. 내가 쓴 글의 말투를 그대로 따른다.', sign: '— 1년 전의 내가' }, // 1년 뒤의 나에게(자유 글)에서만
} as const;
export type Tone = keyof typeof TONES;

// 편지지 id → [봉투 색, 이름] (메일 화면용, 프런트 PAPERS와 같은 id)
export const PAPERS: Record<string, [string, string]> = {
  vanilla: ['#f6e3c6', '바닐라 크림'], milk: ['#f4f5f9', '우유 한 잔'], apricot: ['#ffd9bf', '살구빛 오후'],
  white: ['#f7f7f5', '흰 여백'], blueink: ['#e7eefb', '푸른 잉크'], gray: ['#dfe2e3', '고요한 회색'],
  drawer: ['#d9be8f', '오래된 서랍'], typewriter: ['#e6dcc2', '타자기 편지'], faraway: ['#f1e4c7', '먼 곳에서 온 우편'],
  doodle: ['#eef5fc', '낙서 노트'], lemon: ['#fff1a3', '레몬 사탕'], confetti: ['#ffffff', '색종이 조각'],
  rose: ['#f9cfd8', '장밋빛 저녁'], secret: ['#4a3159', '둘만의 비밀'], moon: ['#dcd6fa', '달빛 리본'],
  snow: ['#34466e', '첫눈 오는 밤'], post: ['#c33a41', '새해 우체국'], stars: ['#1d255a', '심야 별자리'],
  sea: ['#cfeef2', '바닷가 엽서'], flower: ['#efe3d0', '말린 꽃 책갈피'], film: ['#2a2a2a', '한 해의 필름'],
};

/** 목표의 해: 12월에 쓴 목표는 다음 해, 그 밖에는 그해 (한국 시간 기준). 2026년 12월 → 2027 */
export const goalYear = (d: Date = new Date()) => {
  const k = new Date(d.getTime() + 9 * 3600_000);
  return k.getUTCMonth() === 11 ? k.getUTCFullYear() + 1 : k.getUTCFullYear();
};
