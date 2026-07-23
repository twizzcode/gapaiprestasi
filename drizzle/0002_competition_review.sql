ALTER TABLE "competition" ADD COLUMN "submitter_id" text;
--> statement-breakpoint
ALTER TABLE "competition" ADD COLUMN "review_status" text DEFAULT 'pending' NOT NULL;
--> statement-breakpoint
ALTER TABLE "competition" ADD COLUMN "reviewed_at" timestamp;
--> statement-breakpoint
ALTER TABLE "competition" DROP COLUMN "is_published";
