# Ilocano practice backlog

The first backlog (`docs/ilocano-backlog.md`) filled gaps in the content; the second
(`docs/ilocano-retention-backlog.md`) made it easier to remember. This third one is
about **practice that checks itself**: guard the accuracy rule in CI, put every
dialogue line and Check-yourself question into the spaced-review deck, mix review
across lessons, and surface the cards you keep missing. One item per PR, top-down.
Tick an item when its PR is merged.

**Accuracy rule:** no new Ilocano word or phrase unless it comes from Wikivoyage's
*Ilocano phrasebook*, Wikipedia's Ilocano pages or Wiktionary, or appears verbatim in
the lessons (the only allowed change is swapping in a name, number or noun the
lessons teach, declared with its source). Anything else goes under **Needs a native
speaker** in `docs/ilocano-backlog.md`, and nothing on that list is used.

**Card rule:** progress is keyed by a card's question text, so cards can go anywhere
in `flashcards.json`, but rewording a card's `q` resets its progress: reword only to
fix a mistake.

## Backlog

- [ ] 1. **Guard the accuracy rule in CI.** The verbatim checks for dialogues and Mixed Review drills only ran from scratch scripts. Add them to `npm run validate:content` (which gates the Pages deploy): every sentence in a lesson's `## Dialogue` table must appear in that lesson or an earlier one, every Mixed Review phrase must appear in the lesson its table cites, and the two declared swaps (*Itedmo ken ni Lola*, *Manang, sadino ti terminal?*) live in a small allowlist file with their sources. Include a test that a planted unsourced line fails.
- [ ] 2. **Cards for dialogue lines.** 18 of the 82 dialogue sentences have no flashcard. Add English→Ilocano cards for the ones worth recalling on their own: *Adda kape?*, *Addadiay.*, *Aginanata bassit.*, *Maawatam?*, *Ala, mangantayon!*, *Umay kano ni Lola.*, *Nasayaat ngarud!*, *Naimbag a malem, apo!*, *Adayo? / Asideg laeng.*, *Agyamanak unay, apo.* Skip fillers (*Sige.*) and the two swapped lines.
- [ ] 3. **Check-yourself cards, lessons 1–6.** Every lesson has three Check-yourself questions, but only lessons 12–14 have been checked against the deck (PR #20). Add a card for each question in lessons 1–6 that no card already answers.
- [ ] 4. **Check-yourself cards, lessons 7–11.** Same, for lessons 7–11.
- [ ] 5. **Mixed Review, lessons 1–14.** The three Mixed Review drills stop at lesson 12. Add a fourth that mixes lesson 13 (respect: *apo*, *kayo*) and lesson 14 (directions, shopping, emergencies) with earlier lessons, in the same Step | Ilocano | English | Lesson format.
- [ ] 6. **A lesson 1 speaking drill.** Lesson 1 has no dialogue because it teaches too few phrases. Give it a read-aloud drill instead, built only from lesson 1's words: the doubled consonants (*uppat, dakkel, bassit, adda, tallo, innem*), *anak* vs *annak*, and the glottal stop in *nalam-ek* and *saan*.
- [ ] 7. **"Up to lesson N" review.** Cards carry topic tags but no lesson, so there's no way to review everything up to the lesson you're on. Add an optional `lesson` number to each Ilocano card (validator: 1–14), and a "Lessons 1–N" selector on that deck's setup page. Cards keep their `q`, so progress is untouched; check that in a headless browser.
- [ ] 8. **Tricky cards.** Progress already records `seen` and `correct` per card. On the flashcard setup page, show how many cards you've missed four or more times (leeches) and offer "Study tricky cards". This works for every topic; check headlessly that progress survives.
- [ ] 9. **Questions for a native speaker.** Turn the six "Needs a native speaker" entries into `docs/ilocano-native-speaker-questions.md`: one plain question each that a relative could answer in a minute, plus what would change in the content for each answer. No new Ilocano; this is what you take to a phone call.

## Done
