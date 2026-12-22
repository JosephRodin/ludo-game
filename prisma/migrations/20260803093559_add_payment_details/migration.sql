-- AlterTable
ALTER TABLE "Registration" ADD COLUMN     "paymentAmount" DOUBLE PRECISION,
ADD COLUMN     "paymentDate" TIMESTAMP(3),
ADD COLUMN     "paymentMethod" TEXT;
