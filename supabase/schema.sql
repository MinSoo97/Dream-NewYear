-- Supabase 대시보드 > SQL Editor 에서 한 번 실행

create table if not exists letters (
  id              bigint generated always as identity primary key,
  token           text        not null unique,
  flag            char(1)     not null default 'O' check (flag in ('O', 'D')),       -- O: 정상, D: 예약 취소
  stat            char(1)     not null default 'N' check (stat in ('N', 'S', 'F')),  -- N: 전송 안 함, S: 전송 완료, F: 전송 실패
  created_at      timestamptz not null default now(),
  send_date       date        not null,             -- 받을 날짜 (KST 날짜)
  email           text        not null,
  name            text        not null,
  age             int         not null,
  gender          text        not null,
  mode            text        not null check (mode in ('check', 'free')),
  goals           jsonb       not null default '[]',
  note            text        not null default '',
  free_text       text        not null default '',
  tone            text        not null,
  paper           text        not null,
  direction       text,
  letter          text,                              -- GPT가 쓴 편지. 지정일 전에는 API가 내려주지 않는다
  checks          jsonb       not null default '[]',
  ip_hash         text        not null,
  receipt_sent_at timestamptz,
  sent_at         timestamptz,
  opened_at       timestamptz,
  error           text,
  agreed_at       timestamptz not null default now()  -- 개인정보 수집·이용 동의 시각
);

-- 이미 테이블을 만든 경우
alter table letters add column if not exists agreed_at timestamptz not null default now();

create index if not exists letters_send_date on letters (send_date);
create index if not exists letters_created  on letters (created_at);
create index if not exists letters_email    on letters (email);
create index if not exists letters_ip       on letters (ip_hash, created_at);
create index if not exists letters_due      on letters (flag, stat, send_date);

-- 브라우저용 공개 키(anon)로는 아무것도 못 읽게 RLS만 켜 두고 정책은 만들지 않는다.
-- 서버는 DB 연결 문자열(postgres 역할)로 접속하므로 RLS 영향을 받지 않는다.
alter table letters enable row level security;
