-- AlterTable
ALTER TABLE "Seminar" ADD COLUMN     "classCategories" TEXT,
ADD COLUMN     "organizer" TEXT;
ALTER TABLE "Seminar" ADD COLUMN     "customSectionsJson" TEXT NOT NULL DEFAULT '[]';
