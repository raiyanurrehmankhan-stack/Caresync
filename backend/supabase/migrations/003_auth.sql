begin;
-- Auth gateway functions require an independent server secret. Configure its SHA-256 digest manually.
create function public.care_login_gate(p_secret text,p_bucket text,p_success boolean default false)
returns boolean language plpgsql security definer set search_path='' as $$
declare a public.login_attempts;
begin
  perform app.require_gateway(p_secret);
  if p_bucket !~ '^[a-f0-9]{64}$' then raise sqlstate 'PT400'; end if;
  insert into public.login_attempts(bucket) values(p_bucket) on conflict do nothing;
  select * into a from public.login_attempts where bucket=p_bucket for update;
  if p_success then
    update public.login_attempts set failures=0,locked_until=null,last_attempt=now() where bucket=p_bucket;
    return true;
  end if;
  if a.locked_until>now() then return false; end if;
  if a.locked_until is not null or a.last_attempt<now()-interval '15 minutes' then a.failures:=0; end if;
  update public.login_attempts set failures=a.failures+1,last_attempt=now(),
    locked_until=case when a.failures+1>=5 then now()+interval '15 minutes' else null end where bucket=p_bucket;
  return true;
end $$;
create function public.care_start_session(p_secret text,p_slug text default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles; sid uuid := (auth.jwt()->>'session_id')::uuid;
begin
  perform app.require_gateway(p_secret);
  select * into p from public.profiles where user_id=auth.uid() and active;
  if p.user_id is null or sid is null or (p.hospital_id is not null and not exists(
    select 1 from public.hospitals where id=p.hospital_id and status='active' and not is_demo)) then
    raise sqlstate 'PT403' using message='Access denied.';
  end if;
  if p_slug is not null and not exists(select 1 from public.hospitals where id=p.hospital_id and slug=p_slug) then
    raise sqlstate 'PT404' using message='Not found.'; end if;
  insert into public.app_sessions(id,user_id,hospital_id) values(sid,p.user_id,p.hospital_id)
    on conflict(id) do nothing;
  if (app.actor(false)).user_id is null then raise sqlstate 'PT401' using message='Session expired.'; end if;
  return jsonb_build_object('userId',p.user_id,'hospitalId',p.hospital_id,'role',p.role,
    'displayName',p.display_name,'verified',(app.actor()).user_id is not null);
end $$;
create function public.care_session(p_secret text,p_touch boolean default false) returns jsonb
language plpgsql security definer set search_path='' as $$
declare p public.profiles := app.actor(false); v boolean;
begin
  perform app.require_gateway(p_secret);
  if p.user_id is null then raise sqlstate 'PT401' using message='Session expired.'; end if;
  v := (app.actor()).user_id is not null;
  if p_touch and v then update public.app_sessions set last_activity=now()
    where id=(auth.jwt()->>'session_id')::uuid and revoked_at is null; end if;
  return jsonb_build_object('userId',p.user_id,'hospitalId',p.hospital_id,'role',p.role,
    'displayName',p.display_name,'verified',v);
end $$;
create function public.care_end_session(p_secret text) returns void language plpgsql security definer
set search_path='' as $$
begin
  perform app.require_gateway(p_secret);
  update public.app_sessions set revoked_at=now() where id=(auth.jwt()->>'session_id')::uuid and user_id=auth.uid();
end $$;
create function public.care_patient_challenge(p_secret text,p_id uuid,p_digest text) returns void
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.actor(false); sid uuid := (auth.jwt()->>'session_id')::uuid;
begin
  perform app.require_gateway(p_secret);
  if p.role is distinct from 'patient'::app.role then raise sqlstate 'PT403'; end if;
  perform 1 from public.app_sessions where id=sid for update;
  if exists(select 1 from public.auth_challenges where session_id=sid and created_at>now()-interval '60 sec') then
    raise sqlstate 'PT429' using message='Please wait before requesting another code.';
  end if;
  if (select count(*) from public.auth_challenges where session_id=sid and created_at>now()-interval '15 min')>=5 then
    raise sqlstate 'PT429' using message='Too many attempts. Try again in 15 minutes.';
  end if;
  update public.auth_challenges set consumed_at=now() where session_id=sid and consumed_at is null;
  insert into public.auth_challenges(id,session_id,user_id,digest,expires_at)
    values(p_id,sid,p.user_id,p_digest,now()+interval '5 min');
end $$;
create function public.care_patient_verify(p_secret text,p_id uuid,p_digest text) returns boolean
language plpgsql security definer set search_path='' as $$
declare p public.profiles:=app.actor(false); c public.auth_challenges;
begin
  perform app.require_gateway(p_secret);
  if p.role is distinct from 'patient'::app.role then raise sqlstate 'PT403'; end if;
  select * into c from public.auth_challenges where id=p_id and user_id=p.user_id
    and session_id=(auth.jwt()->>'session_id')::uuid for update;
  if c.id is null or c.consumed_at is not null or c.expires_at<=now() or c.attempts>=5 then return false; end if;
  update public.auth_challenges set attempts=attempts+1 where id=c.id;
  if c.digest<>p_digest then return false; end if;
  update public.auth_challenges set consumed_at=now() where id=c.id;
  update public.app_sessions set patient_verified_at=now(),last_activity=now() where id=c.session_id;
  return true;
end $$;
revoke execute on function public.care_login_gate(text,text,boolean) from public;
grant execute on function public.care_login_gate(text,text,boolean) to anon,authenticated;
revoke execute on function public.care_start_session(text,text),public.care_session(text,boolean),
  public.care_end_session(text),public.care_patient_challenge(text,uuid,text),
  public.care_patient_verify(text,uuid,text) from public,anon;
grant execute on function public.care_start_session(text,text),public.care_session(text,boolean),
  public.care_end_session(text),public.care_patient_challenge(text,uuid,text),
  public.care_patient_verify(text,uuid,text) to authenticated;
commit;
