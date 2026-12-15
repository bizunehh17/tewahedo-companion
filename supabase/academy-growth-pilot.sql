create table public.hibre_partner_applications (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 kind text not null check (kind in ('church','community','creator')),
 organization text not null check (char_length(btrim(organization)) between 2 and 140),
 contact_name text not null check (char_length(btrim(contact_name)) between 2 and 100),
 location text not null check (char_length(btrim(location)) between 2 and 140),
 website text check (char_length(website) <= 250),
 message text check (char_length(message) <= 800),
 status text not null default 'pending' check (status in ('pending','approved','declined')),
 created_at timestamptz not null default now(),
 unique(owner_id,kind)
);
alter table public.hibre_partner_applications enable row level security;
revoke all on public.hibre_partner_applications from anon, authenticated;
grant select on public.hibre_partner_applications to authenticated;
grant insert(kind,organization,contact_name,location,website,message) on public.hibre_partner_applications to authenticated;
create policy partner_own_read on public.hibre_partner_applications for select to authenticated using ((select auth.uid())=owner_id);
create policy partner_own_insert on public.hibre_partner_applications for insert to authenticated with check ((select auth.uid())=owner_id and status='pending');

create table public.hibre_referral_invites (
 owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 code uuid unique not null default gen_random_uuid(),
 created_at timestamptz not null default now()
);
alter table public.hibre_referral_invites enable row level security;
revoke all on public.hibre_referral_invites from anon, authenticated;
grant select on public.hibre_referral_invites to authenticated;
grant insert(owner_id) on public.hibre_referral_invites to authenticated;
create policy invites_own_read on public.hibre_referral_invites for select to authenticated using ((select auth.uid())=owner_id);
create policy invites_own_insert on public.hibre_referral_invites for insert to authenticated with check ((select auth.uid())=owner_id);

create table public.hibre_referral_claims (
 owner_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
 invite_code uuid not null references public.hibre_referral_invites(code) on delete cascade,
 status text not null default 'pending' check (status in ('pending','qualified','rejected','rewarded')),
 created_at timestamptz not null default now()
);
create index hibre_referral_claims_invite_idx on public.hibre_referral_claims(invite_code);
alter table public.hibre_referral_claims enable row level security;
revoke all on public.hibre_referral_claims from anon, authenticated;
grant select on public.hibre_referral_claims to authenticated;
grant insert(invite_code) on public.hibre_referral_claims to authenticated;
create policy claims_own_read on public.hibre_referral_claims for select to authenticated using ((select auth.uid())=owner_id);
create policy claims_own_insert on public.hibre_referral_claims for insert to authenticated with check (
 (select auth.uid())=owner_id and status='pending' and not exists (
 select 1 from public.hibre_referral_invites i where i.owner_id=(select auth.uid()) and i.code=invite_code
 ));
