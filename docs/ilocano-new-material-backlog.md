# Ilocano new-material backlog

The first backlog (`docs/ilocano-backlog.md`) filled gaps in the content, the second
(`docs/ilocano-retention-backlog.md`) made it easier to remember, and the third
(`docs/ilocano-practice-backlog.md`) added practice that checks itself. This fourth one is
about **learning more Ilocano**. Lessons 1–14 teach about a third of Wikivoyage's *Ilocano
phrasebook* (98 of its 292 entries, counted [below](#coverage-of-the-phrasebook)), and most of
what's missing is what a visit to family calls for: food and the family table, numbers past ten
and the calendar, the market, and signs, directions and a bed for the night. Six items add four
lessons (15–18) and their cards. The other four close gaps the last loop found: CI still lets a
Check-yourself line vouch for a dialogue, cards aren't checked at all, two drills and two cards
render wrongly, and some docs have fallen behind. One item per PR. Tick an item when its PR is
merged.

**Run order (two lanes, one item from each per round).** The lanes never edit the same file in
the same round. Lane A owns the **Needs a native speaker** list in `docs/ilocano-backlog.md`: a
lane B item that finds a doubt puts it in its PR body, and lane A adds it. In rounds 1 and 2 lane
B owns `content/ilocano/accuracy.json`, so lessons 15 and 16 declare no swaps.

| Round | Lane A: content (`content/ilocano/`) | Lane B: app and docs (`src/`, `scripts/`, `docs/`) |
|---|---|---|
| 1 | 1. Lesson 15: food, drink and the family table | 7. Close the CI corpus gap (also declares one swap in `accuracy.json`) |
| 2 | 2. Lesson 16: numbers past ten, the clock and the calendar (new file only) | 8. The 16 flagged cards, then a card check (also edits `flashcards.json`, `accuracy.json`, lesson 12 and the grammar page) |
| 3 | 3. Cards for lessons 15–16 (after 8, so the check covers them) | 9. Rendering leftovers (also edits both `interview.json` files and Tagalog's cards) |
| 4 | 4. Lesson 17: at the market | — |
| 5 | 5. Lesson 18: signs, directions and staying over | — |
| 6 | 6. Cards for lessons 17–18 | 10. Docs that have fallen behind (**needs your OK** for `CLAUDE.md` and `AGENTS.md`) |

**Accuracy rule for a new lesson:** new Ilocano comes only from Wikivoyage's *Ilocano phrasebook*,
Wikipedia's Ilocano pages (*Ilocano language*, *Ilocano grammar*, *Ilocano verbs*, *Ilocano
particles*, *Ilocano numbers*) or Wiktionary, written as the source writes it. Never use an entry
under [Phrasebook problems](#phrasebook-problems), or anything on **Needs a native speaker**. A
lesson may fill a phrasebook frame's blank (`___`) with a place, name or noun the lessons already
teach (*Laoag*, *Vigan*, *tiendaan*), and lists every fill in its PR. Anything doubtful goes on
the Needs a native speaker list instead.

**Accuracy rule for what's built on a lesson:** a dialogue, card or drill uses only lines its
lesson or an earlier one teaches, word for word, outside the Dialogue and Check-yourself sections.
The only allowed change is swapping in a name, number or noun the lessons teach, declared in
`content/ilocano/accuracy.json` with its source. `npm run validate:content` checks dialogues and
drills today, and cards from item 8 on.

**Card rule:** progress is keyed by a card's question text, so never reword an existing card's
`q`; its `a`, `hint`, `tags` and `lesson` can change. A new card needs a unique `q` and a `lesson`
(the lesson that teaches it). The Ilocano deck is all or nothing, so one card without a `lesson`
hides the Lessons 1–N picker. Match the neighbouring "Say…" production cards.

**Lesson shape** (CONTENT_GUIDE section 3): a hook, Why it matters, `Ilocano | Meaning` tables (so
the glossary picks them up), a `## Dialogue` table (`| Speaker | Ilocano | English |`), three
Check-yourself questions with no answers, and `## Key takeaways`, in 600–1,300 words. Ask only for
lines the lesson teaches in Check yourself, so the cards item can answer every question word for
word. Five questions in lessons 6–11 needed a composed sentence and are still unanswered.

## Backlog

- [ ] 1. **Lesson 15: food, drink and the family table.** Lesson 13 says food is how Ilocanos show love, but the lessons teach little more than *Mangantayon!*, *Naimas!*, *kape*, *tinapay* and a few dish names. Eating is the phrasebook's biggest gap: 27 of its 31 entries are new.
  - **Source:** Eating (27 new) and Bars (10 new, for the drinks). The tastes come from Wikipedia and Wiktionary instead (see below).
  - **From the phrasebook:** *Maysa man a baso ti danom.* (May I have a glass of water please.) · *Diak mangan ti karne ti baboy.* (I don't eat pork.) · *Vegetarianak.* (I am vegetarian.) · *pamigat*, *pangaldaw*, *mirienda*, *pangrabii* (breakfast, lunch, snack, supper) · *innapoy*, *ikan*, *itlog*, *nateng*, *prutas* (rice, fish, egg, vegetables, fruits) · *karne ti manok* (chicken).
  - **Tastes:** use the sourced *na-* forms, which follow lesson 6's pattern: *naapgad* (salty, Wikipedia), *nasam-it* (sweet, Wiktionary), *nagasang* (spicy, Wikipedia and Wiktionary) and *naalsem* (sour, Wikipedia's grammar page and Wiktionary).
  - **Where:** new `lessons/15-food-drink-and-the-family-table.md`. Point back to the grammar each phrase uses: *Diak* + verb (lesson 9), *man* (lesson 10), *ti* in *karne ti baboy* (lesson 4), and *Vegetarianak*, an English root with *-ak* (lessons 3 and 13).
  - **Then:** a Dialogue at a family meal: Lola offers food, you ask for water, say what you don't eat, praise it and say you're done (*Bassit laeng, apo.*, *Nalpasakon.* and *Manganka.* are already taught). Three Check-yourself questions: ask for a glass of water, say you don't eat beef, name the four meals. Its cards are item 3.
  - **Leave out:** the phrasebook's *Nagapgad*, *Nagsam-it*, *Naggasang* and *Nagalsem*; add them to Needs a native speaker. Also skip the restaurant-only lines (*Ania ti specialty-yo?*) and English used as is (*ham*, *salad*).
  - **Lane A.** A new lesson file, plus the Needs a native speaker list.
- [ ] 2. **Lesson 16: numbers past ten, the clock and the calendar.** Lesson 12 stops at 11, 20, 30, 50, 100 and 1,000, and tells the time with *alas …* but never with the part of the day. Numbers and Time hold 53 new entries between them, and 16 of them use only words the lessons already teach.
  - **Source:** Numbers (24 new) and Time (29 new). Wikipedia's *Ilocano numbers* page backs the tens and the hundreds. Its *Ilocano language* page gives clock time, units of time and the months.
  - **From the phrasebook:** *sangapulo ket dua* to *sangapulo ket siam* (12–19) · *duapulo ket maysa* (21) · *uppat a pulo*, *innem a pulo*, *pitopulo*, *siam a pulo* (40, 60, 70, 90) · *duagasut*, *duaribu* (200, 2,000) · *gudua* (half) · *tengnga ti aldaw* (noon), *kaltaang rabii* (midnight) · *tatta* (now), *madamdama* (later) · *maika-7 iti Marso* (7 March) and the months *Enero* to *Disiembre*.
  - **Clock time with the part of the day:** write it as lesson 12 and Wikipedia do (*Ala una iti bigat*, *Alas dos y media iti malem*), not as the phrasebook's *a la una* / *a las dos*.
  - **The bus lines:** the bus-terminal speaking drill already uses *Kaano nga agrubuat ti bus a mapan ___?* and *Sagmamano ti tiket a mapan ___?*, but no lesson teaches them. Teach them here, beside the times and prices. Wikipedia's numbers page explains *sagmamano* as "how many/much each" (*sag-* forms say "so many each").
  - **Where:** new `lessons/16-numbers-past-ten-and-the-calendar.md`. Lesson 12 is about 925 words, so this would push it past 1,300. Don't edit lesson 12 this round: item 8 does.
  - **Then:** a Dialogue at the bus terminal: when the bus leaves, what the ticket costs. To quote a frame there, give it a filled-in example in the lesson's own text (*Laoag*, from lesson 2) and list the fill in the PR. Three Check-yourself questions that ask only for numbers and times the lesson lists: count from 11 to 20, say 40 and 200, say noon and midnight. Cards: item 3.
  - **Spelling:** Thursday stays lesson 12's *Huebes*; Wikipedia agrees, and the phrasebook writes *Juebes*. Write the months from one source and name the other's spellings once. 80 is *walo a pulo* in the phrasebook and *walopulo* on Wikipedia, so give both (details under [Phrasebook problems](#phrasebook-problems)).
  - **Leave out:** *maudi a lawas* / *ita a lawas* (Needs a native speaker). *intono umay a lawas* goes into lesson 12 in item 8, so don't repeat it here.
  - **Lane A.** A new lesson file only, plus the Needs a native speaker list.
- [ ] 3. **Cards for lessons 15 and 16.** About ten cards per lesson, in line with lessons 1–14 (9 to 16 each), placed after lesson 14's cards with `lesson: 15` or `16`.
  - "Say…" production cards for the phrases worth recalling alone, and one card for each Check-yourself question.
  - Every bold segment is word for word in its lesson. From item 8 on, the card check enforces that.
  - Reuse the deck's tags where they fit (`numbers`, `time`, `travel`), and add `food`. A Focus chip needs a tag on three or more cards.
  - **Lane A,** `flashcards.json` only. Runs after items 1, 2 and 8.
- [ ] 4. **Lesson 17: at the market: colours, sizes, toiletries and money.** Lessons 12 and 14 teach prices and *Alaekon*, but not what you buy or how you pay. Shopping, Colors and Money hold 34 new entries.
  - **Source:** Shopping (21 new), Colors (9 new), Money (4 new), and the phrasebook's grammar note: *bado a duyaw* or *duyaw a bado* ("yellow dress").
  - **From the phrasebook:** *Masapulko ti ___.* (I need ___.) with *sabon* (soap), *sepilyo* (toothbrush), *siampo* (shampoo) or *payong* (umbrella) · *agas ti panateng* (cold medicine), *agas ti gurigor* (fever medicine), *pangep-ep iti ut-ot* (pain reliever) · *asul*, *baga*, *duyaw*, *berde*, *nangisit*, *puraw*, *kayumanggi* (blue, red, yellow, green, black, white, brown) · *Adda ti ATM idtoy?* (Is there an ATM here?) · *Ag-alakayo ti credit card?* (Do you accept credit cards?)
  - **Where:** new `lessons/17-at-the-market.md`. Build on lesson 14's shopping table and lesson 12's prices. Grammar ties: *Masapulko ti ___* (lesson 9), colours with the linker and its word-order flip (lesson 6), *-kayo* in *Ag-alakayo* (lessons 3 and 13). The Money lines say *idtoy* for "here", and lesson 5 teaches *ditoy*. Quote both as written, and don't call them one word unless a source does.
  - **Colours:** Wiktionary confirms *baga* (red), *duyaw*, *puraw*, *nangisit* and *kayumanggi*. It glosses *dapo* (the phrasebook's grey) as "ash", and has only Tagalog entries for *asul*, *berde* and *kahel*, so the phrasebook is the source for those three.
  - **Then:** a Dialogue at a stall: buying soap and a toothbrush, asking for another colour, paying. Three Check-yourself questions: ask for cold medicine, say "a yellow dress" both ways, ask whether they take credit cards. Cards: item 6.
  - **Leave out:** English used as is (*toothpaste*, *post card*).
  - **Lane A.** It may declare swaps in `accuracy.json` (lane B has no item this round).
- [ ] 5. **Lesson 18: signs, directions and staying over.** Lesson 14 gives left, right and straight, but no compass points, signs or streets, and nothing about staying the night. Signs, Directions, Lodging and Problems hold 46 new entries.
  - **Source:** Basics: common signs (8 new), Directions (20 new), Lodging (16 new) and Problems (2 new).
  - **From the phrasebook:** *nakalukat* / *nakarikep* (open / closed), *pagunegan* / *pagruaran* (entrance / exit), *babbai* (women; lesson 4 has *lallaki*) · *amianan*, *abagatan*, *daya*, *laud* (north, south, east, west), *dalan* (street), *pasang-at* / *pasalog* (uphill / downhill), *kalpasan iti ___* (past the ___) · *Agyanak ti maysa/dua nga rabii.* (I'll stay for one/two nights.), *Mabalin nga riingen nak ti ___?* (Can you wake me up at ___?), *ules* (blanket) · *Napukaw diay pitakak.* (My wallet got lost.)
  - **Where:** new `lessons/18-signs-directions-and-staying-over.md`. The lodging lines work in a relative's house too: how many nights, a blanket, a wake-up time (lesson 16's clock).
  - **Then:** a Dialogue, such as arriving to stay with a relative and asking to be woken. Three Check-yourself questions. Cards: item 6.
  - **Leave out:** *Adda ti natalged?* (see [Phrasebook problems](#phrasebook-problems)); add it to Needs a native speaker. The phrasebook writes both *kuarto* and *kwarto*, so pick one and mention the other. It writes *riingen nak* apart where the lessons join the ending; quote it as written and say so.
  - **Lane A.** It may declare swaps.
- [ ] 6. **Cards for lessons 17 and 18.** The same as item 3, for lessons 17 and 18 (`lesson: 17` or `18`). Reuse `shopping`, `travel` and `emergency`. A tag on two cards (`shopping` has two today) becomes a Focus chip at three.
  - **Lane A,** `flashcards.json` only. It adds nothing to Needs a native speaker, so item 10 can edit `docs/ilocano-backlog.md` this round.
- [ ] 7. **Close the CI corpus gap.** `scripts/lib/accuracy.mjs` takes the `## Dialogue` sections out of the corpus but leaves `## Check yourself` in, so a line that only a Check-yourself question uses still passes. PR #43 met this with *Kumannigidka, sa dumiretsoka*, and CI doesn't read the Needs a native speaker list at all.
  - **Strip `## Check yourself` too.** CONTENT_GUIDE says those questions carry no answers, so they never teach a line.
  - **Block the Needs a native speaker words.** Fail any dialogue sentence, drill phrase or reference-page segment that contains a listed word as a whole word, even when a lesson has it. Reusing `glossaryExclude` in `topic.json` keeps one list (its 11 entries are the Needs list's words today). A separate `blocked` field in `accuracy.json` keeps the glossary's list single-purpose. Say which you chose in the PR.
  - **What it changes today** (a patched copy run on `main` at `3de4456`): with Check yourself stripped, exactly one line fails. Lesson 10's Dialogue has *Umay kano ni Lola.*, which only Check yourself Q2 contains; the lesson teaches *Umay kano ni Ben.* Declare it as a swap (Ben → Lola; lesson 4 has *Immay ni Lola.*). Blocking finds nothing in today's dialogues, Mixed Review drills or grammar page. The directions speaking drill does use *sa*, but CI reads only Mixed Review drills, so it waits for the native speaker's answer (question sheet entry 6).
  - **Tests:** a line found only in Check yourself fails, a blocked word fails even when a lesson has it, and the new swap passes. Update CONTENT_GUIDE section 7.
  - **Lane B.** It also edits `content/ilocano/accuracy.json` and `content/CONTENT_GUIDE.md`.
- [ ] 8. **The 16 flagged cards, then a card check.** PR #38 left cards out of the check because 16 cards have bold segments no lesson contains. A re-run on today's 180 cards finds the same 16 (20 segments). The count stays the same when each card is checked only against the lessons up to its own `lesson`, with Check yourself stripped. Cards are named by `q` below, because their positions move.
  - **English in bold (5):** 'Is Ilocano a dialect of Tagalog?', 'How do you pronounce doubled consonants like the pp in **uppat** (four)?', "What's the default word order of an Ilocano sentence?", 'How is the future shown in Ilocano?' and 'Where do particles go in the sentence?'. One fix: mark English the way reference pages do (`__like this__`) and teach the card renderer (`src/lib/inline.js`) that `__` is bold too. No card in any topic uses `__` outside code today. Or keep `**` and have the check skip English some other way, and say which.
  - **Patterns not quoted from the lesson (3):** 'How do you form the completed form of an **-en** verb?' (**gatangen → ginatang**, **aramiden → inaramid**; lesson 8 writes *gatang* → **g-in-atang** and *aramid* → **inaramid**). 'What does **maka-** do to a verb?' and 'Say "I can't speak Ilocano" and "I managed to buy a ticket."' (**naka-**; lesson 9's table has **nakaturog**, **nakagatang** and **nakasao**, and Wikipedia's verbs page lists *naka-*). Quote the lesson's forms in the `a`, or add *naka-* to lesson 9's text with Wikipedia as its source.
  - **From the phrasebook, but in no lesson (1):** 'Say "last Monday", "on Saturday" (coming) and "next week". …' (**intono umay a lawas**, added in PR #15). Add it to lesson 12's "Past, now, and future" table and to the grammar page's copy of that table.
  - **A lesson's frame with a taught place (2):** 'Ask "How much is the fare to Vigan?"' (**Manu ti plete inggana idiay Vigan?**) and 'Ask "How do I get to the market?"' (**Kasano ti mapan idiay tiendaan?**, with *tiendaan* from lesson 11). Declare them as swaps. The check then has to count card uses, or the swaps warn as unused.
  - **Built from lesson parts (5):** 'Say "Ben's dog is big."' (**Dakkel ti aso ni Ben.**), 'Say "week", "month" and "year", then "three weeks".' (**tallo a lawas**, **dua a bulan**), 'Say "mother", "father", "child" and "spouse".' (**nanangko**, **tatangko**, **anakko**), 'What do **lakay** and **baket** mean? How do you say "my husband"?' (**ni baketko**) and 'Say "I'll go home on Saturday".' (**Agawidakto intono Sabado.**). Each follows a rule the lessons teach, but no source writes it out. Decide card by card:
    - a declared swap, if a lesson line differs only by a name, number or noun (lesson 12's *dua a balay* for *dua a bulan*);
    - a sourced example added to the lesson;
    - or a listed exception in `accuracy.json` that names the rule it follows. Put any that stay doubtful in the PR body for the Needs list.
  - **Then turn the check on.** Every `**bold**` segment in an Ilocano card's `q`, `a` and `hint` must appear in lessons 1 up to the card's `lesson` (Dialogue and Check yourself stripped), split into alternatives and patterns as on reference pages, and no card may use a blocked word (item 7). The three cards that use *annak* (question sheet entry 5) are the known exceptions until the native speaker answers: list them, don't hide them.
  - Change `a` and `hint` only, never a `q`. Add tests (a planted card fails), and update CONTENT_GUIDE section 7.
  - **Lane B.** It also edits `content/ilocano/flashcards.json`, `accuracy.json`, lesson 12, the grammar page and maybe lesson 9, so lane A only adds a new lesson file that round.
- [ ] 9. **Rendering leftovers.** A script that parses every lesson, reference page and drill answer the way the app does (micromark with GFM) finds two lines that lose their blanks. Two Tagalog cards also show raw markup.
  - **Blanks read as bold-italic.** In Ilocano's 'Introduce yourself out loud…' drill, the model line **Naimbag a bigat! Siak ni ___. Taga-___ ak. Agad-adalak iti Ilokano.** renders as "Siak ni . Taga- ak": Markdown reads the two `___` as bold-italic markers around ". Taga-". Tagalog's first drill has the same line (**Ako si ___. Taga-___ ako.**). Escape the blanks (`\_\_\_`). Speaking drills keep no progress, so their answers can change.
  - **Raw `*~~…~~*` on two Tagalog cards:** 'How do you say 'I don't have money' — and what's the classic mistake?' (`*~~Hindi ako may pera~~*`) and 'Which two pseudo-verbs take the ANG set instead of the NG set?' (`*~~puwede ko~~*`). Card text understands only `code`, `**bold**` and `*italic*` (`src/lib/inline.js`), and an italic can't start with `~`. Rewrite the `a` in plain italics with "is wrong" (progress is keyed by `q`).
  - **While there:** CONTENT_GUIDE section 4 says cards honour three marks (code, bold, `\n`), but `inline.js` renders `*italic*` too, so add it.
  - Check both drills and both cards headlessly at 375 px and 1280 px, in light and dark.
  - **Lane B.** It also edits both `interview.json` files, `content/tagalog/flashcards.json` and `content/CONTENT_GUIDE.md`.
- [ ] 10. **Docs that have fallen behind. Needs your OK: it edits `CLAUDE.md` and `AGENTS.md`.**
  - **The test suite.** `CLAUDE.md` says "No test suite or linter is configured." and `AGENTS.md` says "There is no test suite or linter configured." Both predate `npm run test:content`: 12 `node:test` cases for the content checks in `scripts/validate-content.test.mjs`, which the deploy workflow runs after the validator. Say there's a content test suite but no linter or app-code tests, and add `npm run test:content` to CLAUDE.md's Commands block.
  - **The question sheet.** Bring `docs/ilocano-native-speaker-questions.md` up to date (see [Needs a native speaker](#needs-a-native-speaker)):
    - add questions for the two entries added after it was written, and for any entries items 1, 2, 4, 5 and 8 add;
    - put the written leads below into the entries they touch;
    - fix "Six things", and "cards are checked by hand" (item 8 changes that);
    - refresh the line numbers (they're as of `626fd4a`);
    - then drop the two "(Added after the question sheet was written.)" notes from `docs/ilocano-backlog.md`.
  - If you'd rather not change the root files, do the sheet alone.
  - **Lane B.** Lane A's item this round doesn't touch `docs/ilocano-backlog.md`.

## Coverage of the phrasebook

Counted with a script on 2026-11-29 against `main` at `3de4456`. It read the phrasebook's
wikitext (`action=raw`) as 292 entries in 15 sections; the pronunciation and grammar notes aren't
phrases.

- An entry counts as **taught** when its Ilocano appears word for word in lessons 1–14, with the
  Dialogue and Check-yourself sections taken out. The comparison uses the CI check's normalisation:
  capitals, `*` and punctuation are ignored, and only whole words match.
- A frame with a blank (*Kasano ti mapan idiay ___?*) counts when every piece is taught, and an
  alternative (*tren/bus*) counts when either one is.
- Four entries the phrasebook writes with a space where the lessons join the ending
  (*Kumusta ka?* / *Kumustaka?*) count as taught.
- **New** includes the English words used as is and the entries not to build on, which have their
  own columns.

| Section | In phrasebook | Already taught | New | New, but every word is taught | English used as is | Don't build on |
|---|---|---|---|---|---|---|
| Basics: common signs | 10 | 2 | 8 | 0 | 0 | 0 |
| Basics | 28 | 24 (3 spaced differently) | 4 | 2 | 0 | 0 |
| Problems | 11 | 9 (1 spaced differently) | 2 | 0 | 0 | 0 |
| Numbers | 42 | 18 | 24 | 11 | 0 | 0 |
| Time | 45 | 16 | 29 | 5 | 0 | 2 |
| Colors | 9 | 0 | 9 | 0 | 0 | 0 |
| Transportation | 10 | 4 | 6 | 0 | 0 | 0 |
| Directions | 28 | 8 | 20 | 1 | 2 | 0 |
| Lodging | 20 | 4 | 16 | 0 | 0 | 1 |
| Money | 4 | 0 | 4 | 0 | 0 | 0 |
| Eating | 31 | 4 | 27 | 0 | 2 | 4 |
| Bars | 12 | 2 | 10 | 1 | 2 | 0 |
| Shopping | 27 | 6 | 21 | 2 | 2 | 0 |
| Driving | 6 | 1 | 5 | 0 | 0 | 0 |
| Authority | 9 | 0 | 9 | 0 | 0 | 0 |
| **All** | **292** | **98** (4 spaced differently) | **194** | **22** | **8** | **7** |

Basics and Problems are nearly covered already, mostly by lessons 2 and 14. Lessons 15–18 draw on
the sections that hold 170 of the 194 new entries. What's left is in [Not in this backlog](#not-in-this-backlog).

## Phrasebook problems

**Don't build on these (7 entries).** They conflict with the lessons or with Wikipedia, or their
gloss doesn't fit.

| Phrasebook | Glossed as | The problem |
|---|---|---|
| *maudi a lawas* / *ita a lawas* (Time) | "this week" / "last week" | Swapped against lesson 12's *maudi* = last. Already on Needs a native speaker. |
| *Nagapgad*, *Nagsam-it*, *Naggasang*, *Nagalsem* (Eating) | salty, so sweet, spicy, sour | Lesson 6 makes a plain adjective with *na-* + root (*naimas*) and "so ___!" with *nag-* + root + *-en* (*nagimasen*); these are neither. Wikipedia gives *naapgad*, *nagasang* and *naalsem*, and Wiktionary *nasam-it*, *nagasang* and *naalsem*. Use those (item 1). |
| *Adda ti natalged?* (Lodging) | Do you have a safe? | The line has no noun: by lesson 6's pattern *natalged* is a *na-* adjective, so it isn't clear it means a strongbox. |

**Spelled differently from the lessons or Wikipedia.** These are usable. Where a source backs the
lessons' spelling, use it and mention the phrasebook's once.

- *Juebes* (Thursday): lesson 12 and Wikipedia write *Huebes*.
- *a la una*, *a las dos* (clock time): lesson 12 writes *alas tres* and *alas dos*, and Wikipedia
  *Ala una iti bigat* and *Alas dos y media iti malem*.
- *walo a pulo* (80): Wikipedia's numbers page writes *walopulo*. It agrees with the phrasebook on
  *uppat a pulo*, *innem a pulo*, *pitopulo* and *siam a pulo*.
- *sangaribu*, *duaribu* (1,000 and 2,000): lesson 12 writes *sangaribu* too, while Wikipedia writes
  *sangaribo* and *duaribo* (lesson 1 notes that o and u blur). *gudua* (half) is *kagudua* in Wikipedia's
  numbers table.
- Months:
  - The phrasebook writes *Febrero* and *Setiembre*, and Wikipedia *Pebrero* and *Septiembre*.
  - Both write *Hulio*, while lesson 12's date example and Wikipedia's grammar page write *Julio*.
- Endings written apart: *Kumusta ka?*, *Dispensaren nak*, *Agsasao ka iti Inggles?*,
  *Naaksidente ak!* and *riingen nak*. The lessons join them (*Kumustaka?*, *Dispensarennak*,
  *Agsasaoka iti Inggles?*, *Naaksidenteak*).
- *Adda ammum nga sabali nga lugar?* (Lodging): lesson 3's rule gives *ammom* (*ammo* + *-m*), as
  Wikipedia's particles page writes it. *ammum* is probably the o/u blur.
- *kuarto* / *kwarto* and *dolar* / *dollar*: the phrasebook uses both spellings within one
  section, so pick one per lesson.
- The phrasebook's Grammar note gives "-ak or -k: I or my", which runs lesson 3's two sets
  together (*-ak* is "I"; *-k* / *-ko* is "my"). Don't quote it.

## Needs a native speaker

- **The list in `docs/ilocano-backlog.md` holds 8 entries** (on `main` at `3de4456`):
  - The six the question sheet covers: *betis*, *ngiwat*, *saka*, *ita a lawas* / *maudi a
    lawas*, the five family words, and *sa*.
  - Two added in rounds 3 and 4, after the sheet was written: lesson 6's Check yourself Q2, and
    four Check-yourself questions from lessons 7–11.
  - **The sheet covers 6 of the 8.** It has no questions for the last two (five questions in all),
    and item 10 adds them. Lane A's current item (the lesson 1 drill) may add more; item 10 takes
    whatever the list holds by then.
- **This backlog will add:**
  - the phrasebook's four taste forms (item 1);
  - *Adda ti natalged?* (item 5);
  - any card item 8 can't source.
- **Written leads found while checking.** Nothing has changed because of them, and whether they're
  enough is your call.
  - Wikipedia's *Ilocano language* page glosses *ngiwat* as "mouth", in its spelling table and in
    its pronunciation section.
  - Its word list gives *ina* / *inang* / *nanang* = mother, *apong baket* = grandmother and
    *apong lakay* = grandfather. The accuracy rule counts Wikipedia's Ilocano pages as a source,
    so these four could come off the list without a phone call.
  - Wikipedia's *Ilocano particles* page lists *-(n)sa* as an ending of speculation ("I think",
    "might"), not "then". That's one more reason to ask about *sa*.
  - *amang*, *annak*, *betis*, *saka* and *ita* / *maudi a lawas* still have no written source.

## Not in this backlog

- **Weather:** the phrasebook has no weather section.
  - Lesson 6 already has *Napudot ita*, *nalam-ek* and *nagpudoten*.
  - Wikipedia's word list adds *tudo* (rain), *kimat* (lightning) and *gur-ruod* (thunder).
  - That isn't enough for a lesson yet.
- **Driving** (5 new) and **Authority** (9 new) are of little use on a family visit.
- **The rest of Transportation:** lesson 16 takes the two bus lines, and what's left is the
  train version of the same frames.
- **The other Basics lines:** *Mayat met, pagyamanan* and *Dispensar.* are minor variants of what
  lesson 2 teaches, and *Diak makapagsao iti Ilocano.* is lesson 9's line with the spelling
  *Ilokano*.
- **A Mixed Review drill for lessons 15–18:** next loop, after item 6.

## Done
