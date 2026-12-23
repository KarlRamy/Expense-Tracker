CREATE TYPE "transaction_type" AS ENUM ('INCOME', 'EXPENSE');

CREATE TABLE "users" (
  "id" UUID NOT NULL,
  "name" VARCHAR(80) NOT NULL,
  "email" VARCHAR(254) NOT NULL,
  "password_hash" TEXT NOT NULL,
  "token_version" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "users_name_length_check" CHECK (char_length(trim("name")) BETWEEN 2 AND 80),
  CONSTRAINT "users_token_version_check" CHECK ("token_version" >= 0)
);

CREATE TABLE "categories" (
  "id" UUID NOT NULL,
  "user_id" UUID,
  "name" VARCHAR(40) NOT NULL,
  "name_key" VARCHAR(40) NOT NULL,
  "type" "transaction_type" NOT NULL,
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "categories_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "categories_name_length_check" CHECK (char_length(trim("name")) BETWEEN 1 AND 40)
);

CREATE TABLE "transactions" (
  "id" UUID NOT NULL,
  "user_id" UUID NOT NULL,
  "category_id" UUID NOT NULL,
  "type" "transaction_type" NOT NULL,
  "amount" DECIMAL(14,2) NOT NULL,
  "transaction_date" DATE NOT NULL,
  "description" VARCHAR(160) NOT NULL DEFAULT '',
  "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "transactions_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "transactions_amount_positive_check" CHECK ("amount" > 0)
);

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "categories_user_id_name_key_type_key"
  ON "categories"("user_id", "name_key", "type");
CREATE INDEX "categories_user_id_type_name_idx" ON "categories"("user_id", "type", "name");
CREATE UNIQUE INDEX "categories_default_name_key_type_key"
  ON "categories"("name_key", "type")
  WHERE "user_id" IS NULL;
CREATE INDEX "transactions_user_id_transaction_date_created_at_idx"
  ON "transactions"("user_id", "transaction_date" DESC, "created_at" DESC);
CREATE INDEX "transactions_user_id_type_idx" ON "transactions"("user_id", "type");
CREATE INDEX "transactions_user_id_category_id_idx" ON "transactions"("user_id", "category_id");

ALTER TABLE "categories"
  ADD CONSTRAINT "categories_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "users"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "transactions"
  ADD CONSTRAINT "transactions_user_id_fkey"
  FOREIGN KEY ("user_id") REFERENCES "users"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "transactions"
  ADD CONSTRAINT "transactions_category_id_fkey"
  FOREIGN KEY ("category_id") REFERENCES "categories"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;
