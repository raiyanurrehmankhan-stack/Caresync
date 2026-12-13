begin;
-- Required, non-fictional reference rules only. No accounts, hospitals or inventory.
insert into public.interaction_rules(kind,left_name,right_name) values
 ('allergy','penicillin','amoxicillin'),('allergy','penicillin','ampicillin'),
 ('allergy','penicillin','co-amoxiclav'),('interaction','warfarin','aspirin'),
 ('interaction','warfarin','ibuprofen'),('interaction','clarithromycin','atorvastatin')
on conflict do nothing;
commit;
