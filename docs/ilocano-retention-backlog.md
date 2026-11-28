# Ilocano retention backlog

The first backlog (`docs/ilocano-backlog.md`) filled gaps in the content. This one is
about **remembering** it: safe progress, longer spacing, a daily nudge, more
English→Ilocano recall, words in context, and mixed review. One item per PR,
top-down. Tick an item when its PR is merged.

**Accuracy rule:** no new Ilocano word or phrase unless it comes from Wikivoyage's
*Ilocano phrasebook*, Wikipedia's Ilocano pages or Wiktionary, or follows a pattern
the lessons already teach. Anything else goes under **Needs a native speaker** in
`docs/ilocano-backlog.md`. Dialogues and review drills recombine phrases the lessons
already teach; they don't introduce new ones.

**Card rule:** progress is keyed by a card's question text (item 1), so cards can go
anywhere in `flashcards.json`, but rewording a card's `q` resets its progress: reword
only to fix a mistake.

## Backlog

- [x] 1. **Stable flashcard ids.** Progress is keyed by array position (`ilocano:12`), so inserting a card moves every later card's progress onto the wrong card. Key it by the question text instead, and migrate existing progress once (every topic, local cache and server snapshot). Cards are now `<topic>:c:<hash of q>`; old positional keys move to the card at that position today, once, in the browser cache and the server snapshot. The validator now rejects duplicate questions. — PR #22
- [x] 2. **Longer Leitner spacing.** The top box comes back every 16 days; a language you want to keep for years needs steps beyond that (e.g. 30 and 60 days). Add boxes without demoting anyone's existing cards. Added box 6 (30 days) and box 7 (60 days); the server's clamp went from 5 to 7, or it would have quietly knocked them back to box 5. — PR #23
- [x] 3. **"Due today" on Home.** Home doesn't say how many cards are waiting. Show a total and the topics with due cards, each linking to its review. Home already had a "Due today" number, but it counted never-seen cards as due (1,065 on a fresh install), so the real reviews were invisible. Now: due = seen cards whose date has come, new cards are counted apart, Home lists the decks with reviews waiting, and a due session deals reviews before new cards (with a 25-card cap, a box-3 review used to sort behind every unseen card). — PR #24
- [x] 4. **Production cards, lessons 1–5.** Add English→Ilocano ("Say…") cards where these lessons only have recognition or grammar cards. Lesson 2 already had nine; added 16 for lessons 1, 3, 4 and 5 (1 + 4 + 5 + 6), each placed with its lesson's cards. Every phrase is quoted from the lesson; the one built sentence, *Dakkel ti aso ni Ben*, is lesson 4's own Check-yourself question made from *Dakkel ti balay* + *ti balay ni Ana*. — PR #25
- [x] 5. **Production cards, lessons 6–10.** Same, for the middle lessons. Added 20 (L6 3, L7 4, L8 3, L9 4, L10 6); lesson 10 had none. Every Ilocano phrase is quoted verbatim from the lessons (script-checked); no built sentences this round. — PR #26
- [x] 6. **Production cards, lessons 11–14.** Same, for the last lessons. Added 13: lesson 11 (questions) had almost none and got 8; lesson 12 got 3 (time, age, first visit); lesson 14 got 2 (bus/map, help/accident). Lesson 13 already had enough. All verbatim from the lessons. — PR #27
- [x] 7. **Dialogues, lessons 1–5.** A 4–6 line dialogue per lesson, built only from that lesson's (and earlier lessons') phrases. Added a **Dialogue** table (Speaker | Ilocano | English, 6 lines) to lessons 3, 4 and 5, before Check yourself. Lesson 2 already had one ("Your first conversation"); lesson 1 teaches only three sentences, too few for a dialogue without new words, so it has none. Every sentence was script-checked as verbatim from that lesson or an earlier one; the one swap is *Itedmo ken ni Lola* (lesson 4's *Itedmo ken ni Ben*, with the name changed). — PR #28
- [x] 8. **Dialogues, lessons 6–10.** Same. Added a six-line Dialogue table to each of lessons 6–10, each with a 💡 note on what it practises (intensifiers, aspect, focus, negation, particles). All 35 sentences are verbatim from that lesson or an earlier one (script-checked); no swaps this round. — PR #29
- [x] 9. **Dialogues, lessons 11–14.** Same. Added Dialogue tables to lessons 11 (a *Papanam?* street greeting), 13 (visiting Lola: *apo* and *kayo*) and 14 (asking the way to the terminal). Lesson 12 already had one ("At a market stall"). All 22 new sentences are script-checked as verbatim; the one swap is *Manang, sadino ti terminal?* (lesson 13's *Manong, …*). — PR #30
- [x] 10. **Cumulative review drills.** Speaking drills that mix lessons 1–4, 1–8 and 1–12, so recall isn't always cued by the lesson you just read. Added three drills under a new **Mixed Review** category on the Speaking practice page (lessons 1–4: 6 steps from L1–L4; 1–8: 7 steps from L3, L5–L8; 1–12: 8 steps from L9–L12). Each answer is a Step | Ilocano | English | Lesson table; a script checked every phrase against the lesson it cites. No swaps. — PR #31

## Done
