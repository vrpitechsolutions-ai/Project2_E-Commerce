-- =====================================================================
-- ESSENTIAL DATA (always loaded)  01 REFERENCE  >  01-access-roles  (Access roles)
-- Schema: m01_reference
-- =====================================================================

-- roles (4)
INSERT INTO m01_reference.roles (id, name, description) VALUES (1, 'member', 'Customer using the Private Tier dashboard');
INSERT INTO m01_reference.roles (id, name, description) VALUES (2, 'support_agent', 'Concierge / banker handling tickets and chat');
INSERT INTO m01_reference.roles (id, name, description) VALUES (3, 'admin', 'Operations admin');
INSERT INTO m01_reference.roles (id, name, description) VALUES (4, 'super_admin', 'Master admin (Master Admin #001)');

SELECT setval(pg_get_serial_sequence('m01_reference.roles', 'id'), COALESCE((SELECT MAX(id) FROM m01_reference.roles), 0) + 1, false);
