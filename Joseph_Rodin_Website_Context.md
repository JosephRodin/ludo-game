# Joseph Rodin — Website Project Context
*Consolidated from: Website Brief Form (client responses) + Brand Guideline document*

> **Note for next chat:** This document consolidates the client's website brief and full brand guideline into one reference. Use it to build/continue the implementation plan for the Joseph Rodin website (joseph@josephrodin.com).

---

## 1. Project Snapshot

| Field | Detail |
|---|---|
| Client email | joseph@josephrodin.com |
| Domain | josephrodin.com (already owned) |
| Preferred platform | WordPress |
| Site type | Informational + appointment booking + event/seminar ticket purchasing (client explicitly selected "Other" over plain Informational/E-commerce) |
| New build or redesign | Not explicitly stated, but several answers reference an *existing* josephrodin.com with content, images, and plugin-based navigation already in place — **treat as a redesign/rebuild of an existing site, confirm scope with client** |

---

## 2. Business Overview

Joseph Rodin operates three connected practice areas under one personal brand:

1. **Psychotherapy Practice**
2. **Manual Therapy Practice**
3. **Workshops & Certifications for Manual Therapists** — primarily in the **Trager Approach**

**Main purpose of the website:** A place for potential patients (healthcare side) and students (events side) to learn about his work, **book appointments**, and **register for events/workshops**.

---

## 3. Target Audience

| Service Line | Audience | Income Bracket |
|---|---|---|
| Psychotherapy | Couples and individuals seeking counseling | $100k+ annual income |
| Manual Therapy | People seeking help with chronic pain, headaches, TMJ disorder | $100k+ annual income |
| Events/Workshops | Licensed massage therapists seeking continuing education | $50k–$150k annual income |

---

## 4. Competitor / Reference Sites

| Site | Client's Notes |
|---|---|
| **bodymindcentering.com** | ⭐ Most interesting to client — happy people in community learning somatic therapies |
| **somaticmindfulness.co** | ⭐ Most interesting to client — very successful Trager-based workshop provider, updated for today's massage therapists; combines workshops + appointments in one "umbrella model" (closest to what Joseph wants) |
| pnwschool.com | Not very stylish, but inexpensive, minimal, and efficient |
| bodymechanics-school.com | Not a fit (strictly a year-long massage school program), but possibly useful reference for the events section |
| stores.theratraining.com | NW continuing-education clearinghouse for manual therapists — informative, but much bigger in scope than Joseph's site |
| franklinmethod.com | More movement-focused than his work, but informative |
| anatomytrains.com | Big player in manual therapy continuing ed; client isn't fond of the site design but considers it relevant to review |

**Takeaway:** Lean heavily on **bodymindcentering.com** and **somaticmindfulness.co** as primary inspiration — especially the "umbrella model" combining workshops + 1:1 appointments in a single site.

---

## 5. Content & Assets Status

- Content should be **similar to what's currently live on josephrodin.com**.
- Images: same as currently used on josephrodin.com.
- Video and other images exist but client **needs to review/select them before sending**.
- Logo and brand guide: provided (see Brand Guideline section below).
- **Action item:** Request the existing site's current content/copy and media library access (or files.fm links) before drafting new pages.

---

## 6. Functional Requirements

- **Appointment booking** (for psychotherapy and manual therapy clients)
- **Event/workshop registration + ticket purchasing** (for seminars/CE workshops)
- **Forms** — confirmed required (client noted these are "already determined," likely referring to booking/contact forms currently built via plugins on the existing site)
- Navigation/page structure: not explicitly detailed by the client — current site's nav is plugin-driven. **Needs to be defined from scratch based on the three service lines** (suggested structure below).

### Suggested Page/Nav Structure (to validate with client)
- Home
- About Joseph Rodin
- Psychotherapy (services, who it's for, booking CTA)
- Manual Therapy (services, conditions treated — chronic pain, headaches, TMJ — booking CTA)
- Workshops & Certifications (Trager Approach events, CE info, registration/ticketing)
- Resources/Blog (optional, supports informational goal)
- Contact

---

## 7. Open Questions / Items to Clarify with Client

1. Is this a full rebuild or a redesign of the current josephrodin.com (existing plugins, bookings, content)?
2. Desired color scheme wasn't directly answered in the brief — but the brand guideline supplies a full palette (Section 9 below). Confirm this palette is final/current.
3. **Typography conflict in the brand guideline itself:**
   - The dedicated Typography section specifies **Cormorant Garamond** (display) + **Montserrat** (body).
   - The Do's & Don'ts page instead references **Playfair Display** (headlines) + **Lato** (body).
   - These contradict each other — confirm which pairing is authoritative before building.
4. Minor data inconsistency: Warm Sand is listed as `#D4C4A8` but with RGB `112, 196, 168` — that RGB doesn't convert to that hex (likely a typo; `#D4C4A8` actually converts to RGB `212, 196, 168`). Confirm correct values before use in code/design tokens.
5. Specific booking/ticketing tool preference (e.g., native WordPress plugin like Amelia/Bookly, or third-party like Acuity/Eventbrite) — not specified, needs client input.

---

## 8. Brand Story, Mission & Values

**Master brand tagline:** "Living in Mindfulness" (also used specifically as the Psychotherapy sub-brand tagline — see Section 10)

**Our Origin:** Founded on the principle that true healing happens when mind and body work in harmony, drawing on decades of experience in somatic practices, psychotherapy, and bodywork education — integrating multiple modalities into one cohesive wellness philosophy.

**Our Mission:** Guide individuals toward deeper self-awareness and embodied presence through therapeutic practices that honor the body's wisdom, creating lasting transformation through mindful, compassionate care.

**Our Promise:** "We meet you where you are, guide you toward where you want to be, and support you in discovering the healing that already lives within you."

**Brand Values:**
- **Mindfulness** — present-moment awareness as the foundation for all healing work
- **Excellence** — continuous learning and mastery in respective disciplines
- **Compassion** — meeting each individual with empathy, understanding, non-judgment
- **Connection** — building genuine therapeutic relationships built on trust
- **Integrity** — maintaining the highest ethical standards in therapeutic practice
- **Transformation** — facilitating deep, lasting change through embodied practices

---

## 9. Color Palette

### Primary
| Name | Hex | RGB | Usage |
|---|---|---|---|
| Deep Teal | `#1E5F5F` | 30, 95, 95 | Primary brand color, headers, buttons |
| Forest Sage | `#7A9E7E` | 122, 158, 126 | Secondary elements, icons, accents |

### Secondary
| Name | Hex | RGB | Usage |
|---|---|---|---|
| Warm Sand | `#D4C4A8` | *(listed as 112,196,168 — likely typo, see open question #4)* | Backgrounds, highlights, warmth |
| Soft Charcoal | `#3D4852` | 61, 72, 82 | Body text, subtle elements |

### Extended Palette (tints/shades)
| Family | Light | Base | Dark |
|---|---|---|---|
| Teal | #297a78 | #1e5f5f | #194c46 |
| Sage | #8ab28c | #7a9e7e | #5a755c |
| Sand | #e0d0b6 | #d4c4a8 | #b7a991 |
| Charcoal | #53616b | #3d4852 | #2f383f |

### Brand Gradients
- **Healing Forest:** Deep Teal → Forest Sage
- **Coastal Harmony:** Deep Teal → Warm Sand
- **Midnight Tide:** Deep Teal → Soft Charcoal
- **Earthly Calm:** Forest Sage → Warm Sand
- **Shadowed Green:** Forest Sage → Soft Charcoal
- **Modern Neutral:** Warm Sand → Soft Charcoal

---

## 10. Typography (per dedicated Typography section — see open question #3 for conflict)

**Display font:** Cormorant Garamond — for headlines, display text, elegant emphasis
- Weights: Regular 400, Medium 500, Semibold 600, Italic

**Body font:** Montserrat — for body copy, navigation, buttons, UI elements
- Weights: Light 300, Regular 400, Medium 500, Semibold 600

**Type scale:**
| Element | Size |
|---|---|
| H1 | 48px |
| H2 | 36px |
| H3 | 24px |
| Body | 16px |
| Caption | 14px |

---

## 11. Logo System

- **Wordmark** ("JOSEPH RODIN" in Cormorant Garamond) is the **primary logo**.
- **Flowing figure icon** represents movement, presence, and embodied therapeutic practice — it's a supporting brand mark, **not** the primary logo, and can be used standalone as a decorative/background element.
- Full-color version for light backgrounds; inverted (white) version for dark backgrounds.
- Works on approved background colors: Deep Teal, Forest Sage, Warm Sand, Soft Charcoal, white, black.
- **Minimum size:** 150px (height) × 250px (width) at full scale; do not shrink below ~30% of base size.
- **Logo misuse rules — never:** rotate, stretch/distort, fade/reduce opacity, add strokes, add drop shadows, or change alignment.

---

## 12. Visual Elements

- The **flowing figure** icon is the core decorative graphic — used as a subtle background element for depth/movement, or paired with quotes/banners in brand colors.
- Example decorative banner pairs the icon with the line: *"Healing Through Mindful Presence."*

---

## 13. Taglines & Messaging by Service Line

| Service Line | Tagline | Description |
|---|---|---|
| **Master Brand** | "Living in Mindfulness" | Umbrella message connecting all sub-brands |
| Psychotherapy | "Living in Mindfulness" | Mindfulness-based psychotherapy integrating body awareness with mental wellness |
| Hands-On Seminars (Workshops) | "Bodywork in Motion" | Educational workshops teaching therapeutic movement and hands-on bodywork techniques |
| Somatic/Manual Therapy | "Restore. Align. Heal." | Hands-on therapeutic work addressing the body as a whole system for lasting relief and vitality |

Closing brand line used in materials: *"Healing happens when we bring mindful attention to the wisdom of the body."*

---

## 14. Do's & Don'ts Summary

**Logo:** Use approved files only · maintain clear space · use only on approved backgrounds. Never stretch, add effects, or change colors arbitrarily.

**Color:** Stay within the approved palette · maintain accessible contrast · use gradients sparingly. Never introduce off-palette colors, clash combinations, or overload with accents.

**Typography:** Maintain proper hierarchy/spacing (see conflict noted in open question #3 on which typeface pairing is authoritative). Never mix in unapproved typefaces, use decorative fonts for body copy, or crowd text without proper leading.

---

*End of consolidated context — ready to paste into a new chat for implementation planning.*
