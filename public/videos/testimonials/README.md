# Student testimonial videos

These 3 files are gitignored (263MB–565MB each — too large for a normal git push).
They're referenced locally by `app/(public)/seminars/page.tsx` for the "What
Students Are Saying" section.

Before deploying, these need to be uploaded somewhere with a public URL (e.g.
Vercel Blob, matching how the homepage hero video is hosted) and the `src`
paths in `STUDENT_VIDEOS` in `seminars/page.tsx` updated to point at that URL
instead of `/videos/testimonials/...`.

- benefits-of-trager-certification.mp4
- how-trager-transformed-my-massage.mp4
- what-inspired-me-to-take-trager-certification-training.mp4
