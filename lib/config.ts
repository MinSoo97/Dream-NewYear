const num = (v: string | undefined, d: number) => (v && !isNaN(+v) ? +v : d);

export const LIMITS = {
  // ---- 메일 발송량 (Resend 무료: 계정당 월 3,000통 · 하루 100통. 0이면 제한 없음) ----
  mailMonthly: num(process.env.MAIL_MONTHLY_LIMIT, 3000),       // 편지 계정: 한 달에 도착하는 편지 수
  mailDaily: num(process.env.MAIL_DAILY_LIMIT, 100),            // 편지 계정: 하루(받을 날짜)에 도착하는 편지 수
  receiptMonthly: num(process.env.RECEIPT_MONTHLY_LIMIT, 3000), // 접수 계정: 한 달 접수 메일 수
  receiptDaily: num(process.env.RECEIPT_DAILY_LIMIT, 100),      // 접수 계정: 하루 접수 메일 수 (UTC 자정 = 09:00 KST 초기화)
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
  mom: { nm: '엄마', persona: '엄마가 다 큰 자녀에게 쓰는 다정한 반말. 걱정과 응원이 함께 묻어난다.', sign: '— 언제나 네 편인 엄마가' },
  friend: { nm: '친구', persona: '오랜 친구의 편한 반말. 장난스럽지만 끝은 진심이다.', sign: '— 너의 오랜 친구가' },
  bf: { nm: '남자친구', persona: '남자친구가 연인에게 다정하게 말을 건네는 반말. 담백하고 따뜻하다.', sign: '— 너를 아끼는 내가' },
  gf: { nm: '여자친구', persona: '여자친구가 연인에게 다정하게 말을 건네는 반말. 사랑스럽고 따뜻하다.', sign: '— 너를 좋아하는 내가' },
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

export const GOAL_YEAR = 2027;
