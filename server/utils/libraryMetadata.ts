import { Prisma } from '@prisma/client'

// Publishing validates the MP3 URLs and checks the blobs. Keep both URLs and
// chapter lists out of the catalogue. Poem titles are only needed for verse.
const hasMp3 = '$ ? (@.male like_regex "[.]mp3$" || @.female like_regex "[.]mp3$")'
const recordedChapters = '$[*] ? (@.recordings.male like_regex "[.]mp3$" || @.recordings.female like_regex "[.]mp3$")'

export const hallBookMetadata = Prisma.sql`
  ("publishedData" - 'text' - 'audioRecordings' - 'audioChapters') ||
  jsonb_build_object('hasAudio', "publishedData" ? 'text' AND (
    COALESCE(jsonb_path_exists("publishedData"->'audioRecordings', ${hasMp3}::jsonpath), false) OR
    COALESCE(jsonb_path_exists("publishedData"->'audioChapters', ${recordedChapters}::jsonpath), false)
  )) ||
  CASE WHEN "publishedData"->>'topic' = 'verse' AND "publishedData" ? 'audioChapters'
    THEN jsonb_build_object('recordedPoems', jsonb_path_query_array(
      "publishedData"->'audioChapters', ${recordedChapters + '.title'}::jsonpath))
    ELSE '{}'::jsonb END
`

// Saved lists and individual cards do not need the hall texture.
export const bookMetadata = Prisma.sql`(${hallBookMetadata}) - 'shelfPreview'`
