# Student testimonial videos

These files are gitignored (32MB–565MB each — too large for a normal git push).
They're referenced locally by `app/(public)/seminars/page.tsx` for the "What
Students Are Saying" section (`STUDENT_VIDEOS` and `MORE_STUDENT_VIDEOS`).

Before deploying, these need to be uploaded somewhere with a public URL (e.g.
Vercel Blob, matching how the homepage hero video is hosted) and the `src`
paths in `seminars/page.tsx` updated to point at that URL instead of
`/videos/testimonials/...`. The poster images below the videos would need to
move to the same host and have their paths updated the same way.

- benefits-of-trager-certification.mp4
- how-trager-transformed-my-massage.mp4
- what-inspired-me-to-take-trager-certification-training.mp4
- testimonial-04.mp4 through testimonial-07.mp4

## Poster thumbnails

Each video has a matching poster JPG in `posters/<name>.jpg`, used as the
`poster` attribute so the card shows a real frame from the video instead of a
blank/black box before playback. `posterFor()` in `seminars/page.tsx` derives
the poster path from the video's `src` automatically — no need to list it
separately.

To (re)generate posters for any new or updated video dropped into this
folder, run:

```
node scripts/generate-video-posters.mjs
```

It grabs a representative, non-black frame from early in each clip (skipping
past a possible black intro, retrying further in if the first attempt is too
dark) via `ffmpeg-static`. Pass `--force` to regenerate existing posters too.
