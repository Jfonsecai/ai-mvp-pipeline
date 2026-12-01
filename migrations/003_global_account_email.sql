DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM account GROUP BY email HAVING count(*) > 1) THEN
    RAISE EXCEPTION 'Cannot enforce unique account emails while duplicate addresses exist';
  END IF;
END
$$;

ALTER TABLE account DROP CONSTRAINT account_email_type_uq;
ALTER TABLE account ADD CONSTRAINT account_email_uq UNIQUE (email);
