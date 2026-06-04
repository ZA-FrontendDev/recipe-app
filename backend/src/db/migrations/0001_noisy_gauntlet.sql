CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"first_name" text,
	"last_name" text,
	"email" text NOT NULL,
	"phone" text,
	"image" text,
	"bio" text,
	"date_of_birth" date,
	"created_at" timestamp DEFAULT now()
);
