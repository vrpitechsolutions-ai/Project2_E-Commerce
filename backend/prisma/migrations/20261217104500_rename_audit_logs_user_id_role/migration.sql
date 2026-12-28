-- DropForeignKey & DropIndex
ALTER TABLE "audit_logs" DROP CONSTRAINT IF EXISTS "audit_logs_actor_id_fkey";
DROP INDEX IF EXISTS "audit_logs_actor_id_created_at_idx";

-- RenameColumns (preserves existing audit_logs data)
ALTER TABLE "audit_logs" RENAME COLUMN "actor_id" TO "user_id";
ALTER TABLE "audit_logs" RENAME COLUMN "actor_role" TO "user_role";

-- CreateIndex & AddForeignKey
CREATE INDEX "audit_logs_user_id_created_at_idx" ON "audit_logs"("user_id", "created_at");
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user_accounts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
