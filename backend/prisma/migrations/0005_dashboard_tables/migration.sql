-- CreateTable
CREATE TABLE "bank_accounts" (
    "id" SERIAL NOT NULL,
    "account_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "iban" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "balance" DECIMAL(18,2) NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bank_accounts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "issued_cards" (
    "id" SERIAL NOT NULL,
    "card_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "masked_pan" TEXT NOT NULL,
    "card_type" TEXT NOT NULL DEFAULT 'Sovereign Metal',
    "status" TEXT NOT NULL DEFAULT 'active',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "issued_cards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cart_entries" (
    "id" SERIAL NOT NULL,
    "user_id" TEXT NOT NULL,
    "product_sku" TEXT NOT NULL,
    "product_name" TEXT NOT NULL,
    "unit_price" DECIMAL(18,2) NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "cart_entries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "activity_ledger" (
    "id" SERIAL NOT NULL,
    "tx_id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subtitle" TEXT,
    "amount" DECIMAL(18,2) NOT NULL,
    "amount_display" TEXT NOT NULL,
    "is_credit" BOOLEAN NOT NULL DEFAULT false,
    "account_label" TEXT NOT NULL DEFAULT 'Primary Sovereign Vault',
    "category" TEXT NOT NULL DEFAULT 'Transfers',
    "status" TEXT NOT NULL DEFAULT 'Completed',
    "tone" TEXT NOT NULL DEFAULT 'neutral',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "activity_ledger_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "bank_accounts_account_id_key" ON "bank_accounts"("account_id");
CREATE UNIQUE INDEX "bank_accounts_iban_key" ON "bank_accounts"("iban");
CREATE INDEX "bank_accounts_user_id_idx" ON "bank_accounts"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "issued_cards_card_id_key" ON "issued_cards"("card_id");
CREATE INDEX "issued_cards_user_id_status_idx" ON "issued_cards"("user_id", "status");

-- CreateIndex
CREATE INDEX "cart_entries_user_id_idx" ON "cart_entries"("user_id");

-- CreateIndex
CREATE UNIQUE INDEX "activity_ledger_tx_id_key" ON "activity_ledger"("tx_id");
CREATE INDEX "activity_ledger_user_id_category_created_at_idx" ON "activity_ledger"("user_id", "category", "created_at");

-- AddForeignKey
ALTER TABLE "bank_accounts" ADD CONSTRAINT "bank_accounts_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_accounts"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "issued_cards" ADD CONSTRAINT "issued_cards_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_accounts"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "cart_entries" ADD CONSTRAINT "cart_entries_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_accounts"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "activity_ledger" ADD CONSTRAINT "activity_ledger_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_accounts"("user_id") ON DELETE CASCADE ON UPDATE CASCADE;
