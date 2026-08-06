UPDATE "competition"
SET "poster_urls" = jsonb_build_array("poster_url")
WHERE "poster_url" IS NOT NULL
  AND ("poster_urls" IS NULL OR jsonb_array_length("poster_urls") = 0);

ALTER TABLE "competition" DROP COLUMN "poster_url";
