// data/mesajlar.json → migrations/011b_mesajlar.sql (yazışma kenarları + ödüller). Kullanım: node araclar/mesaj-sql.mjs
import fs from 'node:fs';
const q = s => (s == null ? 'null' : "'" + String(s).replace(/'/g, "''") + "'");
const M = JSON.parse(fs.readFileSync(new URL('../data/mesajlar.json', import.meta.url)));
const kenar = [], son = [];
for (const k of M.konular) for (const [id, d] of Object.entries(k.dugum)) {
  (d.s || []).forEach(([h]) => { if (!k.dugum[h]) throw new Error(k.id + ': ' + h + ' düğümü yok'); kenar.push([k.id, id, h]); });
  if (d.son) son.push([k.id, id]);
}
const sql = `-- 011b · Gelen mesajlar: kısa yazışmalar, seçenekli cevaplar, konu başına bir kez ödül
-- Üretildi: node araclar/mesaj-sql.mjs (kaynak data/mesajlar.json). Elle düzenleme.
create table if not exists public.mesaj_konu (
  id text primary key, kart text references public.kartlar(id), odul jsonb not null default '[]'::jsonb, sira int not null default 0, aktif boolean not null default true
);
alter table public.mesaj_konu enable row level security;
drop policy if exists mesaj_konu_oku on public.mesaj_konu;
create policy mesaj_konu_oku on public.mesaj_konu for select using (true);
grant select on public.mesaj_konu to anon, authenticated;

create table if not exists public.mesaj_kenar (konu text not null references public.mesaj_konu(id) on delete cascade, den text not null, hedef text not null, primary key (konu, den, hedef));
alter table public.mesaj_kenar enable row level security;   -- politika yok: yalnız fonksiyonlar
create table if not exists public.mesaj_son (konu text not null references public.mesaj_konu(id) on delete cascade, dugum text not null, primary key (konu, dugum));
alter table public.mesaj_son enable row level security;
create table if not exists public.mesaj_kayit (
  user_id uuid not null references auth.users(id) on delete cascade, konu text not null references public.mesaj_konu(id) on delete cascade,
  son text not null, created_at timestamptz not null default now(), primary key (user_id, konu)
);
alter table public.mesaj_kayit enable row level security;
drop policy if exists mesaj_kayit_kendi on public.mesaj_kayit;
create policy mesaj_kayit_kendi on public.mesaj_kayit for select using (user_id = (select auth.uid()));
grant select on public.mesaj_kayit to authenticated;

create or replace function public.mesaj_durum() returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid();
begin
  if u is null then raise exception 'auth'; end if;
  return jsonb_build_object(
    'acik', coalesce((select jsonb_agg(m.id order by m.sira) from mesaj_konu m where m.aktif
        and (m.kart is null or exists (select 1 from kart_sahip s where s.user_id = u and s.kart_id = m.kart))), '[]'::jsonb),
    'biten', coalesce((select jsonb_object_agg(konu, son) from mesaj_kayit where user_id = u), '{}'::jsonb));
end $$;

-- Yol sunucuda doğrulanır; konu açık olmalı; ödül konu başına bir kez (aynı anda iki istek gelse de)
create or replace function public.mesaj_bitir(p_konu text, p_yol text[]) returns jsonb
language plpgsql security definer set search_path = public as $$
declare u uuid := auth.uid(); m mesaj_konu%rowtype; d text := 'a'; x text; od jsonb := '[]'::jsonb; e jsonb;
begin
  if u is null then raise exception 'auth'; end if;
  select * into m from mesaj_konu where id = p_konu and aktif;
  if not found then raise exception 'invalid'; end if;
  if m.kart is not null and not exists (select 1 from kart_sahip where user_id = u and kart_id = m.kart) then raise exception 'not_found'; end if;
  if p_yol is null or cardinality(p_yol) < 1 or cardinality(p_yol) > 12 then raise exception 'invalid'; end if;
  foreach x in array p_yol loop
    if not exists (select 1 from mesaj_kenar where konu = p_konu and den = d and hedef = x) then raise exception 'invalid'; end if;
    d := x;
  end loop;
  if not exists (select 1 from mesaj_son where konu = p_konu and dugum = d) then raise exception 'invalid'; end if;
  insert into mesaj_kayit (user_id, konu, son) values (u, p_konu, d) on conflict do nothing;
  if found then
    for e in select * from jsonb_array_elements(m.odul) loop od := od || _odul_ver(u, e, 'Mesaj: ' || p_konu); end loop;
  end if;
  return jsonb_build_object('konu', p_konu, 'son', d, 'yeni', jsonb_array_length(od) > 0, 'odul', od);
end $$;
revoke all on function public.mesaj_bitir(text, text[]), public.mesaj_durum() from public, anon;
grant execute on function public.mesaj_bitir(text, text[]), public.mesaj_durum() to authenticated;

${M.konular.map((k, i) => `insert into public.mesaj_konu (id, kart, odul, sira) values (${q(k.id)}, ${q(k.kart)}, ${q(JSON.stringify(k.odul))}::jsonb, ${i + 1}) on conflict (id) do update set kart = excluded.kart, odul = excluded.odul, sira = excluded.sira;`).join('\n')}
${kenar.map(([k, d, h]) => `insert into public.mesaj_kenar (konu, den, hedef) values (${q(k)}, ${q(d)}, ${q(h)}) on conflict do nothing;`).join('\n')}
${son.map(([k, d]) => `insert into public.mesaj_son (konu, dugum) values (${q(k)}, ${q(d)}) on conflict do nothing;`).join('\n')}
`;
fs.writeFileSync(new URL('../migrations/011b_mesajlar.sql', import.meta.url), sql);
console.log('011b_mesajlar.sql:', M.konular.length, 'konu,', kenar.length, 'kenar,', son.length, 'son');
