-- Vakit — şema

create table if not exists users (
  id            serial primary key,
  username      text unique not null,
  name          text not null,
  password_hash text not null,
  created_at    timestamptz not null default now()
);

create table if not exists prayer_logs (
  user_id int not null references users(id) on delete cascade,
  day     date not null,
  sabah   boolean not null default false,
  ogle    boolean not null default false,
  ikindi  boolean not null default false,
  aksam   boolean not null default false,
  yatsi   boolean not null default false,
  primary key (user_id, day)
);

create table if not exists kaza (
  user_id     int primary key references users(id) on delete cascade,
  sabah       int not null default 0,
  ogle        int not null default 0,
  ikindi      int not null default 0,
  aksam       int not null default 0,
  yatsi       int not null default 0,
  vitir       int not null default 0,
  total_start int not null default 0,
  config      jsonb,
  updated_at  timestamptz not null default now()
);
