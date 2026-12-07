ALTER TABLE "clients" ADD COLUMN "client_code" text;--> statement-breakpoint
ALTER TABLE "clients" ADD COLUMN "imported_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "clients" ADD COLUMN "imported_by_user_id" uuid;--> statement-breakpoint
ALTER TABLE "clients" ADD COLUMN "imported_by_name" text;--> statement-breakpoint
ALTER TABLE "clients" ADD CONSTRAINT "clients_imported_by_user_id_users_id_fk" FOREIGN KEY ("imported_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;