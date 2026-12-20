-- Persist hot fields so list and count queries can avoid parsing the full snapshots.
ALTER TABLE `Content`
  ADD COLUMN bookCard JSON NULL,
  ADD COLUMN pubTitle LONGTEXT AS (JSON_VALUE(publishedData,'$.title')) PERSISTENT,
  ADD COLUMN pubAuthor LONGTEXT AS (IF(kind='BOOK',JSON_VALUE(publishedData,'$.author'),NULL)) PERSISTENT,
  ADD COLUMN pubSubject VARCHAR(256) AS (IF(kind='ARTICLE',JSON_VALUE(publishedData,'$.subject'),NULL)) PERSISTENT,
  ADD COLUMN pubListed TINYINT AS (IF(JSON_EXTRACT(publishedData,'$.listed') <=> 'false',0,1)) PERSISTENT,
  ADD COLUMN pubSlot INT AS (IF(kind='ARTWORK' AND status='PUBLISHED',JSON_VALUE(publishedData,'$.gallerySlot'),NULL)) PERSISTENT,
  ADD COLUMN pubMode VARCHAR(32) AS (IF(kind='GAME',JSON_VALUE(publishedData,'$.mode'),NULL)) PERSISTENT,
  ADD COLUMN pubDifficulty VARCHAR(32) AS (IF(kind='GAME',JSON_VALUE(publishedData,'$.difficulty'),NULL)) PERSISTENT,
  ADD COLUMN pubBank INT AS (IF(kind='GAME',JSON_VALUE(publishedData,'$.slot'),NULL)) PERSISTENT,
  ADD COLUMN pubArea VARCHAR(64) AS (IF(kind IN ('GEO_ENTRY','GEO_CATEGORY'),JSON_VALUE(publishedData,'$.area'),NULL)) PERSISTENT,
  ADD COLUMN pubArmenian TINYINT AS (IF(kind='PERSON' AND JSON_EXTRACT(publishedData,'$.isArmenian') = 'true',1,0)) PERSISTENT,
  ADD COLUMN searchText LONGTEXT COLLATE utf8mb4_unicode_520_ci NULL,
  ADD UNIQUE INDEX artworkSlot (pubSlot),
  ADD INDEX gameSample (kind,pubMode,pubDifficulty,sampleKey),
  ADD INDEX bankSample (kind,pubMode,pubDifficulty,pubBank,sampleKey,id),
  ADD INDEX kindSample (kind,sampleKey),
  ADD INDEX subjects (kind,pubSubject,pubListed,`key`),
  ADD INDEX people (kind,pubArmenian,`key`),
  ADD INDEX areas (kind,pubArea),
  ADD INDEX updated (kind,updatedAt),
  ADD FULLTEXT INDEX publishedSearch (searchText);

ALTER TABLE `ConfirmedDonation` ADD CONSTRAINT positiveAmount CHECK (amountAmd > 0);

CREATE TABLE `GalleryMutex` (id INT NOT NULL PRIMARY KEY) ENGINE=InnoDB;
INSERT INTO `GalleryMutex` (id) VALUES (1);

-- Preserve the old deployment history separately from any new MariaDB migrations.
CREATE TABLE `PostgresMigrationHistory` (
  id VARCHAR(64) NOT NULL PRIMARY KEY, checksum VARCHAR(64) NOT NULL, finished_at DATETIME(6),
  migration_name VARCHAR(255) NOT NULL, logs LONGTEXT, rolled_back_at DATETIME(6),
  started_at DATETIME(6) NOT NULL, applied_steps_count INT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_bin;
