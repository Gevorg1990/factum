BEGIN;

ALTER TABLE "Media" ADD COLUMN "sections" "ContentKind"[] NOT NULL DEFAULT ARRAY[]::"ContentKind"[];
CREATE INDEX "Media_url_idx" ON "Media"("url");

-- Classify images already attached to a draft or a published snapshot.
CREATE TEMP TABLE cms_media_refs ON COMMIT DROP AS
SELECT DISTINCT ON (content.kind, ref.url)
  content.kind AS section, ref.url, content.title,
  COALESCE(NULLIF(ref.alt, ''), content.title) AS alt,
  COALESCE(ref.credit, '') AS credit,
  COALESCE(ref.license, '') AS license,
  COALESCE(ref.source_url, '') AS source_url
FROM "Content" AS content
CROSS JOIN LATERAL (VALUES (content.data), (content."publishedData")) AS snapshot(doc)
CROSS JOIN LATERAL (
  SELECT * FROM (VALUES
    (snapshot.doc->>'cover', NULL, snapshot.doc->>'coverCredit', snapshot.doc->>'coverLicense', snapshot.doc->>'coverSource'),
    (snapshot.doc->>'portrait', NULL, NULL, NULL, NULL),
    (snapshot.doc->>'creatorPortrait', NULL, snapshot.doc->>'creatorPortraitCredit', NULL, snapshot.doc->>'creatorPortraitSource'),
    (snapshot.doc->>'image', NULL, snapshot.doc->>'imageCredit', snapshot.doc->>'imageLicense', snapshot.doc->>'imageSource'),
    (snapshot.doc#>>'{image,src}', snapshot.doc#>>'{image,alt}', snapshot.doc#>>'{image,credit}', snapshot.doc#>>'{image,license}', snapshot.doc#>>'{image,sourceUrl}'),
    (snapshot.doc->>'img', NULL, NULL, NULL, NULL),
    (snapshot.doc->>'preview', NULL, NULL, NULL, NULL),
    (snapshot.doc->>'cardVideoPoster', NULL, NULL, NULL, NULL)
  ) AS top_level(url, alt, credit, license, source_url)
  UNION ALL
  SELECT item #>> '{}', NULL, NULL, NULL, NULL
  FROM jsonb_path_query(snapshot.doc, '$.sections[*].image') AS item
  UNION ALL
  SELECT item #>> '{}', NULL, NULL, NULL, NULL
  FROM jsonb_path_query(snapshot.doc, '$.details.sections[*].image') AS item
) AS ref
WHERE ref.url ~ '^(/[^/]|https://[^/])' AND length(ref.url) <= 2000
  AND ref.url !~* '\.(mp4|webm|mp3|pdf)([?#]|$)'
ORDER BY content.kind, ref.url, (NULLIF(ref.credit, '') IS NOT NULL) DESC, content.id;

WITH used AS (
  SELECT url, array_agg(section ORDER BY section) AS sections FROM cms_media_refs GROUP BY url
)
UPDATE "Media" AS media SET sections = used.sections FROM used WHERE media.url = used.url;

INSERT INTO "Media" (id, url, alt, credit, license, "sourceUrl", sections)
SELECT 'media_' || md5(ref.url), ref.url, left(ref.alt, 500), left(ref.credit, 500),
  left(ref.license, 500), left(ref.source_url, 2000), used.sections
FROM (SELECT DISTINCT ON (url) * FROM cms_media_refs ORDER BY url, (credit <> '') DESC, section) AS ref
JOIN (SELECT url, array_agg(section ORDER BY section) AS sections FROM cms_media_refs GROUP BY url) AS used USING (url)
WHERE NOT EXISTS (SELECT FROM "Media" WHERE "Media".url = ref.url);

UPDATE "Media" SET sections = CASE
  WHEN url LIKE '/images/art/%' THEN ARRAY['ARTWORK'::"ContentKind"]
  WHEN url LIKE '/images/library/%' THEN ARRAY['BOOK'::"ContentKind"]
  WHEN url LIKE '/images/armenian-people/%' OR url LIKE '/images/people/%' THEN ARRAY['PERSON'::"ContentKind"]
  WHEN url LIKE '/images/monuments/%' THEN ARRAY['MONUMENT'::"ContentKind"]
  WHEN url LIKE '/images/history/%' THEN ARRAY['EVENT'::"ContentKind"]
  ELSE sections
END
WHERE cardinality(sections) = 0;

CREATE INDEX "Media_sections_idx" ON "Media" USING GIN ("sections");

COMMIT;
