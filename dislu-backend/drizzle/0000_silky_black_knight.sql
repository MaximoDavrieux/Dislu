CREATE TABLE "users" (
	"userid" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "users_userid_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"email" varchar(100) NOT NULL,
	"pass" varchar(100) NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
