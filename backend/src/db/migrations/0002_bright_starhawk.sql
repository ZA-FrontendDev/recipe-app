CREATE TABLE IF NOT EXISTS "user_recipes" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"image" text NOT NULL,
	"cook_time" text,
	"servings" text,
	"category" text,
	"area" text,
	"ingredients" jsonb NOT NULL,
	"instructions" jsonb NOT NULL,
	"created_at" timestamp DEFAULT now()
);
