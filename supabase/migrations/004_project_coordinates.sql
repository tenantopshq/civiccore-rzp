begin;
alter table public.projects add column if not exists latitude double precision, add column if not exists longitude double precision;
alter table public.projects add constraint projects_valid_coordinates check ((latitude is null and longitude is null) or (latitude is not null and longitude is not null and latitude between -90 and 90 and longitude between -180 and 180));
create or replace function public.update_project_coordinates(p_project_id uuid,p_latitude double precision,p_longitude double precision)
returns void language plpgsql security definer set search_path=public as $$
declare old_lat double precision; old_lon double precision;
begin
 if not coalesce(public.is_admin(),false) then raise exception 'Not authorized'; end if;
 select latitude,longitude into old_lat,old_lon from public.projects where id=p_project_id for update;
 if not found then raise exception 'Project not found'; end if;
 update public.projects set latitude=p_latitude,longitude=p_longitude where id=p_project_id;
 insert into public.activity_logs(entity_type,entity_id,action,description,user_id,metadata)
 values ('PROJECT',p_project_id,'PROJECT_LOCATION_UPDATED','Project coordinates updated',auth.uid(),jsonb_build_object('previous_latitude',old_lat,'previous_longitude',old_lon,'latitude',p_latitude,'longitude',p_longitude));
end; $$;
revoke all on function public.update_project_coordinates(uuid,double precision,double precision) from public;
grant execute on function public.update_project_coordinates(uuid,double precision,double precision) to authenticated;
commit;
