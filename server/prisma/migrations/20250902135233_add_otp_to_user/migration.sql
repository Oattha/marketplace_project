-- AlterTable
ALTER TABLE "User" ADD COLUMN     "otpCode" TEXT,
ADD COLUMN     "otpExpire" TIMESTAMP(3),
ALTER COLUMN "enabled" SET DEFAULT false;
