-- 이미 letters 테이블을 만든 경우에만 한 번 실행 (status 칸 → flag/stat 칸)
alter table letters add column if not exists flag char(1) not null default 'O' check (flag in ('O', 'D'));
alter table letters add column if not exists stat char(1) not null default 'N' check (stat in ('N', 'S', 'F'));
update letters set stat = 'S' where status = 'sent';
update letters set stat = 'F' where status = 'sealed' and error like 'SEND:%';
drop index if exists letters_due;
alter table letters drop column if exists status;
create index if not exists letters_due on letters (flag, stat, send_date);
