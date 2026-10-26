-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN "homeVideoLayout" TEXT NOT NULL DEFAULT 'grid',
ADD COLUMN "workshopsVideoLayout" TEXT NOT NULL DEFAULT 'grid';

-- CreateTable
CREATE TABLE "VideoTestimonial" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "videoUrl" TEXT NOT NULL,
    "posterUrl" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "showOnHome" BOOLEAN NOT NULL DEFAULT true,
    "showOnWorkshops" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VideoTestimonial_pkey" PRIMARY KEY ("id")
);

-- Seed: the videos that were previously hardcoded on the Home and Workshops pages
INSERT INTO "VideoTestimonial" ("id","title","videoUrl","posterUrl","showOnHome","showOnWorkshops","sortOrder","updatedAt") VALUES
  ('vt_seed_ws1', 'Benefits of Trager® Certification', 'https://dpebvqfyr2z1tfoz.public.blob.vercel-storage.com/testimonials/benefits-of-trager-certification.mp4', '/videos/testimonials/posters/benefits-of-trager-certification.jpg', false, true, 0, now()),
  ('vt_seed_ws2', 'How Trager® Transformed My Massage', 'https://dpebvqfyr2z1tfoz.public.blob.vercel-storage.com/testimonials/how-trager-transformed-my-massage.mp4', '/videos/testimonials/posters/how-trager-transformed-my-massage.jpg', false, true, 1, now()),
  ('vt_seed_ws3', 'What Inspired Me to Take Trager® Certification Training', 'https://dpebvqfyr2z1tfoz.public.blob.vercel-storage.com/testimonials/what-inspired-me-to-take-trager-certification-training.mp4', '/videos/testimonials/posters/what-inspired-me-to-take-trager-certification-training.jpg', false, true, 2, now()),
  ('vt_seed_h1', 'Value of the Format?', 'https://dpebvqfyr2z1tfoz.public.blob.vercel-storage.com/testimonials/testimonial-04.mp4', '/videos/testimonials/posters/testimonial-04.jpg', true, false, 3, now()),
  ('vt_seed_h2', 'Beyond Career Longevity', 'https://dpebvqfyr2z1tfoz.public.blob.vercel-storage.com/testimonials/testimonial-05.mp4', '/videos/testimonials/posters/testimonial-05.jpg', true, false, 4, now()),
  ('vt_seed_h3', 'Is the Training Supportive?', 'https://dpebvqfyr2z1tfoz.public.blob.vercel-storage.com/testimonials/testimonial-06.mp4', '/videos/testimonials/posters/testimonial-06.jpg', true, false, 5, now());
