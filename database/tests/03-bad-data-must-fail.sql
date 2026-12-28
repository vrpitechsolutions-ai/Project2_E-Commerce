-- =====================================================================
-- TEST 3 of 3: the database must REJECT bad data
--
-- Run each block ONE AT A TIME (select its lines, press F5).
-- Every block should end with an ERROR. An error here = the test PASSED.
-- If a block says "INSERT 0 1" (success), that rule is NOT working.
-- Nothing is saved when a statement errors. If the tab says the transaction
-- is aborted, run  ROLLBACK;  and continue.
-- =====================================================================

-- 1. A status that is not allowed
--    expect: violates check constraint "users_status_check"
INSERT INTO users (public_id, role_id, full_name, email, status)
VALUES ('BAD-1', 1, 'Bad Status', 'bad1@example.com', 'banana');

-- 2. A role that does not exist
--    expect: violates foreign key constraint
INSERT INTO users (public_id, role_id, full_name, email)
VALUES ('BAD-2', 99, 'Bad Role', 'bad2@example.com');

-- 3. No email and no phone
--    expect: violates check constraint "users_check"
INSERT INTO users (public_id, role_id, full_name)
VALUES ('BAD-3', 1, 'No Contact');

-- 4. The same public_id twice in one statement
--    expect: duplicate key value violates unique constraint
INSERT INTO users (public_id, role_id, full_name, email)
VALUES ('BAD-4', 1, 'First', 'bad4a@example.com'),
       ('BAD-4', 1, 'Second', 'bad4b@example.com');

-- 5. A negative wallet balance
--    expect: violates check constraint "accounts_balance_paise_check"
INSERT INTO accounts (user_id, type, name, balance_paise)
VALUES (1, 'wallet', 'Bad Wallet', -500);

-- 6. A required column left out
--    expect: null value in column "full_name" violates not-null constraint
INSERT INTO users (public_id, role_id, email)
VALUES ('BAD-6', 1, 'bad6@example.com');
