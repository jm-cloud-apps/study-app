# Ilocano practice backlog

The first backlog (`docs/ilocano-backlog.md`) filled gaps in the content; the second
(`docs/ilocano-retention-backlog.md`) made it easier to remember. This third one is
about **practice that checks itself**, plus two reference pages: guard the accuracy
rule in CI, add a glossary and a one-page grammar summary, put every dialogue line and
Check-yourself question into the spaced-review deck, mix review across lessons, and
surface the cards you keep missing. One item per PR. Tick an item when its PR is
merged.

**Run order (two lanes, one item from each per round).** The lanes never edit the
same file in the same round.

| Round | Lane A: content (`content/ilocano/`) | Lane B: app and docs (`src/`, `scripts/`, `docs/`) |
|---|---|---|
| 1 | 2. Cards for dialogue lines | 10. Glossary and reference pages |
| 2 | 11. Grammar at a glance (needs 10) | 1. Guard the accuracy rule in CI |
| 3 | 3. Check-yourself cards, L1–6 | 9. Questions for a native speaker |
| 4 | 4. Check-yourself cards, L7–11 | 8. Tricky cards |
| 5 | 5. Mixed Review, L1–14 | 7. "Up to lesson N" review (tags every card, after lane A's cards are in) |
| 6 | 6. A lesson 1 speaking drill | — |

**Accuracy rule:** no new Ilocano word or phrase unless it comes from Wikivoyage's
*Ilocano phrasebook*, Wikipedia's Ilocano pages or Wiktionary, or appears verbatim in
the lessons (the only allowed change is swapping in a name, number or noun the
lessons teach, declared with its source). Anything else goes under **Needs a native
speaker** in `docs/ilocano-backlog.md`, and nothing on that list is used.

**Card rule:** progress is keyed by a card's question text, so cards can go anywhere
in `flashcards.json`, but rewording a card's `q` resets its progress: reword only to
fix a mistake.

## Backlog

- [x] 1. **Guard the accuracy rule in CI.** The verbatim checks for dialogues and Mixed Review drills only ran from scratch scripts. Add them to `npm run validate:content` (which gates the Pages deploy): every sentence in a lesson's `## Dialogue` table must appear in that lesson or an earlier one, every Mixed Review phrase must appear in the lesson its table cites, and the two declared swaps (*Itedmo ken ni Lola*, *Manang, sadino ti terminal?*) live in a small allowlist file with their sources. The same check covers the grammar page (item 11): every Ilocano word on it appears in the lessons. Include a test that a planted unsourced line fails. Ported to `scripts/lib/accuracy.mjs` and run by `validate:content`. A topic opts in with `content/<topic>/accuracy.json`, which holds the declared swaps and their sources. Drill phrases are checked against the lesson they cite; on reference pages every bold segment and Ilocano cell is checked, and English bold is written `__like this__`. `npm run test:content` (11 `node:test` cases, including planted bad lines) now runs in the deploy workflow. A card check is left out because 16 existing cards have bold segments not in the lessons; they're listed in PR #38. — PR #38
- [x] 2. **Cards for dialogue lines.** 18 of the 82 dialogue sentences have no flashcard. Add English→Ilocano cards for the ones worth recalling on their own: *Adda kape?*, *Addadiay.*, *Aginanata bassit.*, *Maawatam?*, *Ala, mangantayon!*, *Umay kano ni Lola.*, *Nasayaat ngarud!*, *Naimbag a malem, apo!*, *Adayo? / Asideg laeng.*, *Agyamanak unay, apo.* Skip fillers (*Sige.*) and the two swapped lines. The gap was 19, not 18 (*Mapanta!* only looked covered because it sits inside the *Mapantayon!* card). Added 10 cards for lessons 3, 5, 7, 9, 10, 13 and 14; skipped *Sige*, the two swaps, *Kape ken tinapay* (an existing card drills *ken*) and *Umay kano ni Lola* (an existing card has the same sentence with *Ben*). — PR #35
- [x] 3. **Check-yourself cards, lessons 1–6.** Every lesson has three Check-yourself questions, but only lessons 12–14 have been checked against the deck (PR #20). Add a card for each question in lessons 1–6 that no card already answers. Of the 18 questions, 14 were already covered by a card testing the same idea. Added 3 (L1 Q1 *Mabisinak*, L2 Q1 *Naimbag a malem! Kumustakayo?*, L2 Q3 *Siak ni ___. Taga-___ ak.*). L6 Q2 ("the food is so delicious!") needs a composed sentence, so it went on Needs a native speaker. — PR #40
- [x] 4. **Check-yourself cards, lessons 7–11.** Same, for lessons 7–11. Of the 15 questions, 10 were already covered and one got a card (L7 Q2: *umay* → **immay**, the *-um-* → *-imm-* change, from lesson 7's table). Four need a composed sentence, so they went on Needs a native speaker. — PR #42
- [ ] 5. **Mixed Review, lessons 1–14.** The three Mixed Review drills stop at lesson 12. Add a fourth that mixes lesson 13 (respect: *apo*, *kayo*) and lesson 14 (directions, shopping, emergencies) with earlier lessons, in the same Step | Ilocano | English | Lesson format.
- [ ] 6. **A lesson 1 speaking drill.** Lesson 1 has no dialogue because it teaches too few phrases. Give it a read-aloud drill instead, built only from lesson 1's words: the doubled consonants (*uppat, dakkel, bassit, adda, tallo, innem*), *anak* vs *annak*, and the glottal stop in *nalam-ek* and *saan*.
- [ ] 7. **"Up to lesson N" review.** Cards carry topic tags but no lesson, so there's no way to review everything up to the lesson you're on. Add an optional `lesson` number to each Ilocano card (validator: 1–14), and a "Lessons 1–N" selector on that deck's setup page. Cards keep their `q`, so progress is untouched; check that in a headless browser.
- [x] 8. **Tricky cards.** Progress already records `seen` and `correct` per card. On the flashcard setup page, show how many cards you've missed four or more times (leeches) and offer "Study tricky cards". This works for every topic; check headlessly that progress survives. A card is tricky once it has been missed 4+ times in all (`seen - correct`, `TRICKY_MISSES`) and isn't mastered yet (box under 4, `MASTERED_BOX`, the same line as the Mastered stat), so it drops off after it climbs to box 4. The setup page shows "N tricky cards" and "Study tricky cards", hardest first within the session cap, after the Focus filter. There's no panel when there are none, and it works for every topic and for all topics. No new progress keys; the headless run confirmed only the graded card's entry changed. — PR #41
- [x] 9. **Questions for a native speaker.** Turn the six "Needs a native speaker" entries into `docs/ilocano-native-speaker-questions.md`: one plain question each that a relative could answer in a minute, plus what would change in the content for each answer. No new Ilocano; this is what you take to a phone call. `docs/ilocano-native-speaker-questions.md` is ready for a call. Each entry has a question that takes under a minute, why it's in doubt, where it appears (file and line, with cards also named by `q`) and the exact change for each answer, including `glossaryExclude`; it ends with a blank Answers table. The sheet found that *annak* is already on three cards, so item 6 drills *anak* without it. — PR #39
- [x] 10. **Glossary and reference pages.** There's no word list: to find what *kitaen* means you have to remember which lesson taught it. Build a glossary at build time from the lessons' own tables (16 of them are `Ilocano | Meaning`; the `Word | …` tables count too), so it can never hold a word the lessons don't teach and it stays in sync. Make it A–Z with a filter box, and have each entry link to its lesson. Leave out words on the Needs a native speaker list. Link it from the topic page next to the review sheet, and make it work for any topic whose tables have that shape (try Tagalog). Also render `content/<topic>/reference/*.md` as reference pages linked from the same place, so item 11 has somewhere to live. Check headlessly at 375 px and on desktop. Built from the lessons' word tables by `src/lib/glossary.js`, shared with the validator: Ilocano has 184 entries and Tagalog 201; tech topics get none, so no link. It also reads `Verb`, `Adjective`, `Phrase` and `Particle` headwords and `Use`, `Job` and `In <language>` meanings, but skips `Word | Example | Meaning` (that meaning glosses the example). Leaves out `glossaryExclude` in topic.json. `/reference/:topic/:slug` renders `content/<topic>/reference/*.md`. — PR #36
- [x] 11. **Grammar at a glance.** `content/ilocano/reference/grammar.md` is one page that gathers the grammar the lessons teach. Each part is a short table quoted from its lesson, with the lesson named: the pronoun sets (L3), markers (L4), demonstratives and *adda* (L5), the linker (L6), *ag-*/*-um-* and aspect (L7), focus (L8), negation and pseudo-verbs (L9), particles (L10), question words (L11), and time words (L12). It adds no new Ilocano and no new rules, and a script checks that every Ilocano word on it appears in the lessons. Now at `content/ilocano/reference/grammar-at-a-glance.md`, linked from the topic page. It has ten sections for lessons 3–12, each linking to its lesson, with 15 tables (78 rows) copied from the lessons' own tables. Lesson 6 has no linker table, so that section quotes its examples and rule lines. The pronoun tables leave out lesson 3's owner column because it uses *annak*. The CI guard from item 1 checks all 222 segments. — PR #37

## Done
