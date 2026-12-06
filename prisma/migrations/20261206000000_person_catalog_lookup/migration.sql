CREATE INDEX "Content_published_creator_person_idx"
ON "Content" (kind, ("publishedData"->>'creatorPersonId'), key)
WHERE kind IN ('ARTWORK', 'BOOK') AND "publishedData" IS NOT NULL;

CREATE INDEX "Content_published_book_author_idx"
ON "Content" (LEFT("publishedData"->>'author', 200), key)
WHERE kind = 'BOOK' AND "publishedData" IS NOT NULL;
