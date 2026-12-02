-- Separate overseas physical events from globally accessible online listings.
alter table public.intelligence_items drop constraint intelligence_items_region_check;
alter table public.intelligence_items add constraint intelligence_items_region_check check(region in ('UK','US','UK_US','GLOBAL') or (kind='event' and region='INTERNATIONAL'));
