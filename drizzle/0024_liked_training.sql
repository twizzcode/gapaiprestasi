CREATE TABLE "liked_training" (
	"user_id" text NOT NULL,
	"training_id" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "liked_training_user_id_training_id_pk" PRIMARY KEY("user_id","training_id")
);

ALTER TABLE "liked_training" ADD CONSTRAINT "liked_training_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "liked_training" ADD CONSTRAINT "liked_training_training_id_training_id_fk" FOREIGN KEY ("training_id") REFERENCES "public"."training"("id") ON DELETE cascade ON UPDATE no action;
