-- Phase A: additive schema changes (new tables, new nullable columns, new FK)

-- CreateTable
CREATE TABLE "Instructor" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "photoUrl" TEXT,
    "bio" TEXT,
    "email" TEXT,
    "credentials" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Instructor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Testimonial" (
    "id" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "title" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Testimonial_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SiteSettings" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "heroVideoUrl" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Instructor_name_key" ON "Instructor"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Testimonial_name_key" ON "Testimonial"("name");

-- AlterTable: Seminar gains new nullable columns (old "instructor" text column kept for now)
ALTER TABLE "Seminar"
  ADD COLUMN "instructorId" TEXT,
  ADD COLUMN "coverImageUrl" TEXT,
  ADD COLUMN "videoUrl" TEXT;

-- AddForeignKey
ALTER TABLE "Seminar" ADD CONSTRAINT "Seminar_instructorId_fkey" FOREIGN KEY ("instructorId") REFERENCES "Instructor"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AlterTable: AppointmentRequest gains new columns.
-- Pre-flight confirmed 0 existing rows, so NOT NULL firstName/lastName is safe with no backfill needed.
ALTER TABLE "AppointmentRequest"
  ADD COLUMN "firstName" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "lastName" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "preferredDate" TEXT,
  ADD COLUMN "status" TEXT NOT NULL DEFAULT 'new';

ALTER TABLE "AppointmentRequest" ALTER COLUMN "firstName" DROP DEFAULT;
ALTER TABLE "AppointmentRequest" ALTER COLUMN "lastName" DROP DEFAULT;

-- Phase B: seed reference data (Instructors, Testimonials, SiteSettings)

INSERT INTO "Instructor" ("id", "name", "photoUrl", "bio", "email", "credentials", "sortOrder", "createdAt", "updatedAt") VALUES
  ('inst_joseph_rodin', 'Joseph Rodin', '/images/site/joseph-headshot.jpeg', 'Seattle-based psychotherapist and bodywork educator with decades of integrative practice experience, combining manual therapy and somatic movement education.', 'Joseph@josephrodin.com', 'LMHC · LMT · Trager® Instructor', 0, now(), now()),
  ('inst_michael_lear', 'Michael Lear', '/images/site/michael-lear.jpeg', 'Internationally-recognized Trager® Practitioner, Tutor and Instructor, and Ashtanga Yoga Instructor with a client base spanning five continents.', NULL, 'Senior Trager® Practitioner & Instructor', 1, now(), now()),
  ('inst_roger_tolle', 'Roger Tolle', NULL, 'Teaches Trager® extensively throughout the US and Europe. Background in theater and movement, fifteen years as a professional dancer, extensive study with Dr. Milton Trager.', NULL, 'Trager® Practitioner since 1985', 2, now(), now());

INSERT INTO "Testimonial" ("id", "quote", "name", "title", "active", "sortOrder", "createdAt", "updatedAt") VALUES
  ('testi_debi_kinsler_cavin', 'Extremely knowledgeable, very intuitive. Great working knowledge, excellent! Loved the hands-on and patience when I wasn''t sure what I was doing.', 'Debi Kinsler Cavin', 'Seminar Participant', true, 0, now(), now()),
  ('testi_joleen_lmp', 'Great flow and speed between information and practice of technique. Appreciated his vast experience in bodywork. Excellent!', 'Joleen, LMP', 'Licensed Massage Practitioner', true, 1, now(), now()),
  ('testi_judy_hammer_lmp', 'Unique, 10 out of 10 — rare to see such an integrative philosophy. I''ll be checking into Joe''s other classes.', 'Judy Hammer, LMP', 'Licensed Massage Practitioner', true, 2, now(), now()),
  ('testi_barbra_helyn_heard', 'I appreciate Joe''s humbleness and his skill and wisdom.', 'Barbra Helyn Heard', 'Lomi Lomi Instructor', true, 3, now(), now()),
  ('testi_caterina_gepina', 'I thought the teacher had great strength in the field in which he was teaching and stuck well to the subject, answering questions without a biased view.', 'Caterina Gepina', 'Massage and Yoga Instructor', true, 4, now(), now()),
  ('testi_vincent_hood', 'Casual and comfortable. Knows his material, understands what he''s teaching.', 'Vincent Hood', 'Owner, Muscle Release Medical Massage Clinic', true, 5, now(), now()),
  ('testi_carolyn_lenham', 'Knowledgeable, funny, helpful. Loved his outlook and vibe.', 'Carolyn Lenham', NULL, true, 6, now(), now());

INSERT INTO "SiteSettings" ("id", "heroVideoUrl", "updatedAt") VALUES
  ('singleton', 'https://dpebvqfyr2z1tfoz.public.blob.vercel-storage.com/videos/hero-lectures.mp4', now());

-- Phase C: backfill Seminar.instructorId + coverImageUrl from the legacy free-text instructor column
UPDATE "Seminar" s
SET "instructorId" = i."id"
FROM "Instructor" i
WHERE s."instructor" = i."name" AND s."instructorId" IS NULL;

UPDATE "Seminar"
SET "coverImageUrl" = '/images/site/seminar-cover-milton-copper.jpeg'
WHERE "coverImageUrl" IS NULL;

-- Phase D: destructive drops, now that backfill above is complete
ALTER TABLE "Seminar" DROP COLUMN "instructor";
ALTER TABLE "AppointmentRequest" DROP COLUMN "name";
