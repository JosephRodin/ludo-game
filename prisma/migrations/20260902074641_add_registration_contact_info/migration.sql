-- AlterTable: add as nullable first so existing rows can be backfilled
ALTER TABLE "Registration" ADD COLUMN     "address" TEXT,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "state" TEXT,
ADD COLUMN     "zip" TEXT;

-- Backfill known seed rows with their seed mock address data
UPDATE "Registration" SET "address" = '1420 Fremont Ave N', "city" = 'Seattle', "state" = 'WA', "zip" = '98103' WHERE "email" = 'amanda.reyes@example.com';
UPDATE "Registration" SET "address" = '882 6th Ave', "city" = 'Tacoma', "state" = 'WA', "zip" = '98402' WHERE "email" = 'devon.kessler@example.com';
UPDATE "Registration" SET "address" = '204 108th Ave NE', "city" = 'Bellevue', "state" = 'WA', "zip" = '98004' WHERE "email" = 'priya.n@example.com';
UPDATE "Registration" SET "address" = '1140 N Monroe St', "city" = 'Spokane', "state" = 'WA', "zip" = '99201' WHERE "email" = 'marcus.whitfield@example.com';
UPDATE "Registration" SET "address" = '316 W Yakima Ave', "city" = 'Yakima', "state" = 'WA', "zip" = '98902' WHERE "email" = 'elena.voss@example.com';
UPDATE "Registration" SET "address" = '77 Grand Ave', "city" = 'Bellingham', "state" = 'WA', "zip" = '98225' WHERE "email" = 'jordan.blake@example.com';
UPDATE "Registration" SET "address" = '512 15th Ave E', "city" = 'Seattle', "state" = 'WA', "zip" = '98112' WHERE "email" = 'sofia.marchetti@example.com';
UPDATE "Registration" SET "address" = '900 University St', "city" = 'Seattle', "state" = 'WA', "zip" = '98101' WHERE "email" = 'owen.park@example.com';

-- Backfill any other pre-existing rows (e.g. ad-hoc test registrations) with a placeholder
UPDATE "Registration" SET "address" = 'Not on file', "city" = 'Not on file', "state" = 'N/A', "zip" = '00000' WHERE "address" IS NULL;

-- Now enforce NOT NULL going forward
ALTER TABLE "Registration" ALTER COLUMN "address" SET NOT NULL,
ALTER COLUMN "city" SET NOT NULL,
ALTER COLUMN "state" SET NOT NULL,
ALTER COLUMN "zip" SET NOT NULL;
