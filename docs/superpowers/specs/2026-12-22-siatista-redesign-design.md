# Siatista redesign: design

Status: design and mockups approved 2026-12-22; built locally.
Stack, hosting, data and URL decisions are in `docs/REDESIGN_PLAN.md` and are not repeated here.

## Intent

Recreate the Siatista heritage site as a modern, read-only, four-language site that visitors recognise as the old one.
Purpose (assumed, not stated by the owner): help visitors discover the town's monuments through its photos.

## Goals, non-goals, anti-goals

- Goals: keep the old identity, work on phones, meet WCAG 2.2 AA, give photos more room.
- Non-goals: admin panel, accounts, search, maps.
- Anti-goals: a generic template that loses the old look; photos enlarged until blurry; copying text or photos from other sites.

## Constraints

- Photos are at most 532 px on the long side. Never render one larger (at 1x). No full-width hero photo.
- Name the site "Siatista", without "Municipality" (part of the Municipality of Voio since 2011).
- Colours from the old artwork: olive `#BDB671`, sage `#C6CA9E`, dark olive `#5F5B39`.
- Contrast: white text only on dark olive. On olive or sage use ink `#2B2A17`. The old white-on-olive lettering fails AA.
- Font: Commissioner (Greek and Latin), self-hosted in the real site.

## Approaches

1. **Evolved old style (chosen).** Old identity, responsive, more room for photos, short introduction.
2. **Faithful copy.** Same screens made sharp and responsive. Most nostalgic, but photos stay small.
3. **Build on `siatista-modern/`.** Quickest, but its cream and gold look drops the old identity.

## Screens

- **Home:** header with language switch; four tall photo strips beside an olive "Get to know Siatista" band; six categories with icons; introduction.
- **Category:** vertical category title (horizontal on phones); grid of monuments with one photo each.
- **Monument:** breadcrumb, title, photo grid with captions, full-screen viewer (arrow keys, Escape, focus returns).
- **All:** category navigation in the header area, one column on phones.

The old start screen (language selection only) is replaced by the language switch.

## Introduction text (draft, to be checked by the owner)

- **el:** Η Σιάτιστα είναι χτισμένη στα 920 μέτρα, στους πρόποδες του Ασκίου. Το εμπόριο με την Κεντρική Ευρώπη τής έδωσε τον 17ο και τον 18ο αιώνα πλούτο που φαίνεται ακόμη στα αρχοντικά και τις εκκλησίες της.
- **en:** Siatista stands at 920 metres, at the foot of Mount Askio. Trade with Central Europe brought it wealth in the 17th and 18th centuries, still visible in its mansions and churches.
- **de:** Siatista liegt auf 920 Metern Höhe am Fuß des Askio-Gebirges. Der Handel mit Mitteleuropa brachte im 17. und 18. Jahrhundert Wohlstand, den Herrenhäuser und Kirchen bis heute zeigen.
- **fr:** Siatista est bâtie à 920 mètres d'altitude, au pied du mont Askio. Le commerce avec l'Europe centrale l'a enrichie aux XVIIe et XVIIIe siècles, comme en témoignent ses maisons de maître et ses églises.

## Left to the builder

Component split, exact spacing, which photos appear on the home page, image optimisation.
