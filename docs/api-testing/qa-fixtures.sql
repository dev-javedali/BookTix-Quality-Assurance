-- ONLY for a fresh, disposable booktix_api_qa database.
\set ON_ERROR_STOP on
BEGIN;
DO $$ BEGIN
  IF current_database() <> 'booktix_api_qa' THEN
    RAISE EXCEPTION 'Refusing to seed a non-QA database';
  END IF;
END $$;
INSERT INTO city(city_id,name) VALUES (900001,'QA North'),(900002,'QA South');
INSERT INTO cinema_branch(branch_id,city_id,name,address) VALUES
 (900001,900001,'QA Cinema North','Synthetic address'),
 (900002,900002,'QA Cinema South','Synthetic address');
INSERT INTO screen(screen_id,branch_id,name) VALUES (900001,900001,'QA Hall A'),(900002,900002,'QA Hall B'),(900003,900001,'QA Transfer Hall');
INSERT INTO movie(movie_id,title,duration_min,language,genre,description)
 VALUES (900001,'QA Regression Film',90,'English','Drama','Synthetic movie');
INSERT INTO seat(seat_id,screen_id,label,seat_type)
 SELECT 900000+n,900001,'A'||lpad(n::text,2,'0'),CASE n WHEN 2 THEN 'VIP' WHEN 3 THEN 'PREMIUM' ELSE 'STANDARD' END
 FROM generate_series(1,16) AS n;
INSERT INTO seat(seat_id,screen_id,label,seat_type) VALUES (900101,900002,'B01','STANDARD'),(900201,900003,'C01','STANDARD');
INSERT INTO screening(screening_id,movie_id,screen_id,starts_at,ends_at,price,premium_price,vip_price)
 VALUES (900001,900001,900001,now()+interval '2 days',now()+interval '2 days 90 minutes',800,1200,1600),
 (900002,900001,900002,now()+interval '3 days',now()+interval '3 days 90 minutes',800,1200,1600),
 (900003,900001,900001,now()-interval '3 hours',now()-interval '90 minutes',800,1200,1600),
 (900004,900001,900001,now()+interval '5 minutes',now()+interval '95 minutes',800,1200,1600),
 (900005,900001,900003,now()+interval '30 minutes',now()+interval '120 minutes',800,1200,1600);
INSERT INTO screening_seat(screening_id,screen_id,seat_id,state)
 SELECT s.screening_id,s.screen_id,a.seat_id,
 CASE WHEN a.seat_id=900016 THEN 'BLOCKED' WHEN a.seat_id=900015 THEN 'BOOKED' ELSE 'AVAILABLE' END
 FROM screening s JOIN seat a USING(screen_id) WHERE s.screening_id BETWEEN 900001 AND 900005;
INSERT INTO policy(policy_id,branch_id,policy_type,version,cutoff_minutes,decision,effective_at,approved_by)
 SELECT p.id,p.branch,p.kind,1,p.cutoff,'APPROVED',now()-interval '1 day',a.account_id
 FROM (VALUES (900001,900001,'CANCELLATION',60),(900002,900001,'TRANSFER',15),
              (900003,900002,'CANCELLATION',60),(900004,900002,'TRANSFER',15)) p(id,branch,kind,cutoff)
 CROSS JOIN account a WHERE a.email_key='qa-super@booktix.test';
-- Clone only the runner-created synthetic admin's password and encrypted TOTP fixture.
INSERT INTO account(email,email_key,password_hash,role,status)
 SELECT 'qa-staff@booktix.test','qa-staff@booktix.test',password_hash,'BRANCH_ADMIN','ACTIVE'
 FROM account WHERE email_key='qa-super@booktix.test';
INSERT INTO admin(account_id,admin_type,display_name)
 SELECT account_id,'BRANCH_ADMIN','QA Branch Staff' FROM account WHERE email_key='qa-staff@booktix.test';
INSERT INTO admin_assignment(admin_id,branch_id)
 SELECT account_id,900001 FROM account WHERE email_key='qa-staff@booktix.test';
INSERT INTO admin_authenticator(admin_id,encrypted_secret,enabled_at)
 SELECT staff.account_id,t.encrypted_secret,now() FROM admin_authenticator t
 JOIN account owner ON owner.account_id=t.admin_id
 CROSS JOIN account staff WHERE owner.email_key='qa-super@booktix.test' AND staff.email_key='qa-staff@booktix.test';
DO $$ BEGIN
 IF (SELECT count(*) FROM admin_authenticator t JOIN account a ON a.account_id=t.admin_id
     WHERE a.email_key IN ('qa-super@booktix.test','qa-staff@booktix.test')) <> 2 THEN
   RAISE EXCEPTION 'Synthetic admin bootstrap missing';
 END IF;
END $$;
COMMIT;
