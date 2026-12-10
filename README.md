# Dream-NewYear · 꿈꾸던 올해가 되었나요

새해 목표를 봉인해 두면, 고른 날 GPT가 쓴 편지와 함께 메일로 다시 받는 서비스.

- **스택**: Next.js 16 (App Router, TypeScript) · Vercel(호스팅 + Cron) · Supabase(PostgreSQL) · OpenAI(편지 생성) · Resend(발송)
- **화면**: `public/index.html` 한 장 (`/`, `/open?t=토큰`, `/cancel?t=토큰` 모두 이 화면)
- **API**

| 경로 | 역할 |
|---|---|
| `POST /api/letters` | 예약·봉인. 한도 확인과 저장(한 트랜잭션) → GPT 편지 생성 → 접수 메일 |
| `GET /api/capacity?date=` | 그 날짜로 더 예약할 수 있는 수와 마감 사유 |
| `GET /api/letters/:token` | 지정일 전: 봉투 정보만 / 지정일부터: 편지 + 목표 |
| `PATCH /api/letters/:token` | 이룬 목표 체크 저장 |
| `DELETE /api/letters/:token` | 예약 취소(도착 전만). 행째 삭제 |
| `GET /api/cron/send` | 07:50 KST 그날 편지 발송, 08:50 KST 실패분 재발송 (Vercel Cron 2개) |

편지 본문은 DB에만 있고, 지정일 전에는 어떤 API도 본문을 돌려주지 않는다.

## 메일 발송 한도 (Resend 무료 플랜: 계정당 월 3,000통 · 하루 100통)

Resend 계정을 둘로 나눴다.

| 계정 | 보내는 메일 | 한도 계산 |
|---|---|---|
| 편지 계정 (`RESEND_API_KEY`) | 지정일 편지 | 받을 날짜별 편지 수, 받을 달별 편지 수 |
| 접수 계정 (`RESEND_RECEIPT_API_KEY`) | 예약 직후 접수 메일 | 오늘·이번 달 들어온 예약 수 |

| 마감 사유 | 조건 | 화면 안내 |
|---|---|---|
| `DATE_FULL` | 받을 날짜의 편지가 하루 한도 | 이 날짜는 예약이 가득 찼어요 |
| `MONTH_FULL` | 받을 달의 편지가 월 한도 | 이 달에 도착하는 편지가 가득 찼어요 |
| `TODAY_FULL` | 오늘 접수 메일이 하루 한도 | 오늘 접수가 마감됐어요 (오전 9시 이후 다시) |
| `RECEIPT_MONTH_FULL` | 이번 달 접수 메일이 월 한도 | 이번 달 접수가 마감됐어요 |

- Resend의 하루는 UTC 자정(09:00 KST)에 바뀐다. 크론은 07:50 KST(22:50 UTC)에 그날 편지를 보내고 08:50 KST(23:50 UTC)에 실패분을 다시 보낸다. 둘 다 09:00 전이라 받을 날짜 하나의 발송과 재발송이 Resend의 하루 하나에 들어간다.
- 08:50에도 실패하면 다음 날 07:50 실행에서 다시 시도한다. 실패가 이어지면 `error` 칸을 확인할 것.
- **Vercel Hobby(무료) 크론은 정한 시각이 아니라 그 시간대 안(±59분)에 실행된다.** 07:50으로 걸어도 07:00~07:59, 08:50은 08:00~08:59 사이 어딘가에 돈다(둘 다 09:00 전이라 한도 계산은 그대로 맞는다). 분 단위로 맞추려면 Vercel Pro로 올리거나 cron-job.org 같은 외부 크론이 `Authorization: Bearer CRON_SECRET` 헤더로 `/api/cron/send?run=main`을 호출하게 하면 된다.
- 유료 플랜으로 바꾸면 해당 계정의 `*_DAILY_LIMIT=0`(하루 제한 없음), `*_MONTHLY_LIMIT`은 플랜 월 한도로.

## 같은 사람 과다 요청 제한

| 항목 | 기본값 |
|---|---|
| `MAX_ACTIVE_PER_EMAIL` | 한 이메일로 아직 도착 전인 편지 3통 |
| `MAX_PER_IP_PER_DAY` | 같은 IP 24시간 5통 (IP는 해시로만 저장) |
| `IP_COOLDOWN_SEC` | 같은 IP 연속 예약 60초 간격 |

모든 확인과 저장은 `pg_advisory_xact_lock`으로 한 줄로 세운 트랜잭션 안에서 한다. 마지막 한 자리에 요청이 동시에 와도 하나만 들어간다. 숨은 입력칸으로 단순 봇도 거른다.

## 설정 순서

1. **Supabase**: 프로젝트 생성(리전은 Seoul 권장) → SQL Editor에서 `supabase/schema.sql` 실행 → Connect > Transaction pooler 연결 문자열을 `DATABASE_URL`에
2. **Resend 두 계정**: 각 계정 Domains에 도메인 추가 → 안내된 DNS 레코드(SPF·DKIM) 등록 → API 키 발급. 같은 도메인이 두 계정에 동시에 등록되지 않을 수 있으니 `letter.내도메인` / `notice.내도메인`처럼 서브도메인을 나누는 걸 권장. 무료 계정을 여러 개 쓰는 것이 Resend 약관에 맞는지도 확인
3. **OpenAI**: API 키 발급, 쓸 모델명을 `OPENAI_MODEL`에
4. `.env.example`을 `.env.local`로 복사해 채우고 `npm install && npm run dev`
5. **배포**: Vercel에 올리고 환경 변수 등록. `CRON_SECRET`을 넣으면 Vercel Cron이 그 값으로 인증해 호출한다

## 운영 메모

- 상태값: `sealed`(봉인) → `sent`(발송). 한도에 걸린 요청은 저장하지 않는다
- 접수 때 GPT가 실패해도 예약은 유지되고, 발송 직전 크론이 다시 쓴다(`error` 칸에 기록). 발송 실패도 `sealed`로 남아 다음 날 재시도
- 데이터는 Supabase 대시보드 Table Editor에서 표로 볼 수 있다

## 개인정보

- 예약 화면에 수집·이용 동의(필수) 체크와 상세 안내(항목·목적·보유기간·처리 위탁·국외 이전)가 있다. 동의 없이는 API가 예약을 받지 않고, 동의 시각은 `agreed_at`에 남는다.
- 보유기간: 받을 날짜로부터 1년. 매일 07:50 크론이 지난 행을 삭제한다. 예약 취소는 즉시 삭제.
- 안내 문구는 기본 틀이다. 공개 전에 운영자 정보와 문의처를 담은 개인정보처리방침 페이지를 따로 두고, 필요하면 전문가 검토를 받을 것.
