BEGIN;

ALTER TABLE "UserPresence"
  ADD COLUMN "activityTab" TEXT,
  ADD COLUMN "activityAt" TIMESTAMP(3);

CREATE TABLE "UserSectionTime" (
  "userId" TEXT NOT NULL REFERENCES "User" (id) ON DELETE CASCADE ON UPDATE CASCADE,
  section TEXT NOT NULL,
  milliseconds BIGINT NOT NULL DEFAULT 0,
  PRIMARY KEY ("userId", section)
);

CREATE FUNCTION record_site_presence(account_id TEXT, next_section TEXT, tab_id TEXT, is_active BOOLEAN)
RETURNS VOID LANGUAGE plpgsql AS $$
DECLARE
  previous "UserPresence"%ROWTYPE;
  observed_at TIMESTAMP(3);
  elapsed BIGINT;
BEGIN
  IF is_active THEN
    INSERT INTO "UserPresence" ("userId", section, "seenAt")
    VALUES (account_id, next_section, clock_timestamp() AT TIME ZONE 'UTC')
    ON CONFLICT ("userId") DO NOTHING;
  END IF;

  SELECT * INTO previous FROM "UserPresence" WHERE "userId" = account_id FOR UPDATE;
  IF NOT FOUND THEN RETURN; END IF;
  observed_at := clock_timestamp() AT TIME ZONE 'UTC';

  -- Older cached clients still report current presence without claiming a tab.
  IF tab_id IS NULL THEN
    IF previous."activityAt" IS NULL OR observed_at - previous."activityAt" > INTERVAL '45 seconds' THEN
      UPDATE "UserPresence"
      SET section = next_section, "seenAt" = observed_at, "activityTab" = NULL, "activityAt" = NULL
      WHERE "userId" = account_id;
    END IF;
    RETURN;
  END IF;

  IF NOT is_active AND previous."activityTab" IS DISTINCT FROM tab_id THEN RETURN; END IF;
  IF previous."activityTab" = tab_id AND previous."activityAt" IS NOT NULL THEN
    elapsed := FLOOR(EXTRACT(EPOCH FROM observed_at - previous."activityAt") * 1000)::BIGINT;
    IF elapsed > 0 AND elapsed <= 45000 THEN
      INSERT INTO "UserSectionTime" ("userId", section, milliseconds)
      VALUES (account_id, previous.section, elapsed)
      ON CONFLICT ("userId", section) DO UPDATE
      SET milliseconds = "UserSectionTime".milliseconds + EXCLUDED.milliseconds;
    END IF;
  END IF;

  -- A different focused tab starts a new interval instead of adding overlapping time.
  UPDATE "UserPresence"
  SET section = CASE WHEN is_active THEN next_section ELSE previous.section END,
      "seenAt" = observed_at,
      "activityTab" = CASE WHEN is_active THEN tab_id END,
      "activityAt" = CASE WHEN is_active THEN observed_at END
  WHERE "userId" = account_id;
END;
$$;

COMMIT;
