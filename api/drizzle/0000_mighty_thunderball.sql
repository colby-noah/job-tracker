CREATE TYPE "public"."experience_level" AS ENUM('entry', 'mid', 'senior');--> statement-breakpoint
CREATE TYPE "public"."work_model" AS ENUM('onsite', 'hybrid', 'remote');--> statement-breakpoint
CREATE TABLE "jobs" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "jobs_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"title" text NOT NULL,
	"company_name" text NOT NULL,
	"work_model" "work_model" NOT NULL,
	"experience_level" "experience_level",
	"location" text,
	"posting_url" text,
	"salary_min" integer,
	"salary_max" integer,
	"posted_at" date,
	"applied_at" date
);
