CREATE TABLE "starred_prestigious_competition" (
	"user_id" text NOT NULL,
	"competition_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "starred_prestigious_competition_user_id_competition_id_pk" PRIMARY KEY("user_id","competition_id")
);
--> statement-breakpoint
ALTER TABLE "starred_prestigious_competition" ADD CONSTRAINT "starred_prestigious_competition_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "starred_prestigious_competition" ADD CONSTRAINT "starred_prestigious_competition_competition_id_prestigious_competition_id_fk" FOREIGN KEY ("competition_id") REFERENCES "public"."prestigious_competition"("id") ON DELETE cascade ON UPDATE no action;