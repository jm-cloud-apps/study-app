# Questions for a native Ilocano speaker

Six things in the Ilocano topic couldn't be settled from the written sources. They wait under
__Needs a native speaker__ in [`ilocano-backlog.md`](ilocano-backlog.md): a source gave the word
but it looks doubtful, or no source confirmed it at all. Until someone who grew up speaking Ilocano
checks them, nothing new is built on them and the glossary leaves them out.

This sheet turns each one into a question you can ask a relative on the phone, and says what
changes in the content for each answer. It adds no Ilocano: every word on it is already in the
backlog entry or the lessons.

## On the call

- It takes about ten minutes, and each question can be answered in under a minute.
- For each entry: say the word aloud, ask the question as written, and write down the answer in
  their own words.
- Read the options in the same tone, and don't hint at the one the lesson expects. "I'm not sure"
  or "it depends" is a real answer, so note it.
- Not sure how to say a word? Lesson 1 has the sounds, and spelling it out letter by letter works too.
- If they offer a different word, write it down as they spell it. It's a good lead, but it's still
  new Ilocano, so it goes through the accuracy rule (a source, or onto the Needs a native speaker
  list) before it reaches the content.
- Words can differ between families and towns, so one person's answer is a strong lead rather than
  the last word. Put where they grew up in the __Who__ column.
- Afterwards, fill in the [Answers](#answers) table at the end.

## After the call

For whoever makes the changes:

- Paths are under `content/ilocano/` unless they start from the repo root (`docs/` or
  `content/CONTENT_GUIDE.md`). Line numbers are as of `main` at `626fd4a`. Cards are also named by
  their `q`, which doesn't change, so search for that if a line has moved.
- Put a confirmed word in a lesson first. Cards, drills and reference pages may use only what a
  lesson teaches. `npm run validate:content` checks dialogues, Mixed Review drills and reference
  pages such as the grammar page against the lessons; cards are checked by hand.
- Never reword an existing card's `q`: progress is keyed by it, so a new `q` starts the card over.
  Changing its `a`, `hint` or `tags` is safe.
- When an entry is settled either way, take it off the Needs a native speaker list with the answer,
  the date and who gave it. Remove its words from `glossaryExclude` in `topic.json` once each word is
  either confirmed or gone from the lessons, so the two lists stay in step (CONTENT_GUIDE section 6).
- Finish with `npm run validate:content` and `npm run test:content`.

## 1. *betis*

__Ask:__ "If I say *betis*, do you think of the foot or the calf?"

__Why it's in doubt:__ Wiktionary's English "foot" page lists it, but no Ilocano entry backs it,
and *betis* is "calf" in Tagalog.

__Where it appears now:__ only `topic.json:16`, in `glossaryExclude`. No lesson, card or drill uses it.

__If "foot":__

1. Add a "foot" row to lesson 14's body-part table (`lessons/14-getting-around-and-emergencies.md:99-108`),
   with its "My ___ hurts" sentence. It ends in a consonant, so "my" stays whole as *-ko* (the rule
   on line 97).
2. If *saka* is "foot" too, see entry 3 for which one goes in the table.
3. Optional: a new card beside the body-part cards ('How do you say "My head hurts"?' at
   `flashcards.json:1459` and 'Say "My tooth hurts" and "My stomach hurts". …' at `:1468`), with a
   new `q` of its own.
4. Remove `"betis",` from `glossaryExclude`. The glossary doesn't read the body-part table, so this
   keeps the two lists in step rather than changing the glossary.

__If "calf":__ nothing has to change; a "calf" row in the same table is optional. Remove
`"betis",` from `glossaryExclude` and record the answer.

__If neither, or it isn't a word they use:__ nothing in the content changes. Remove `"betis",`
from `glossaryExclude` and record the answer.

## 2. *ngiwat*

__Ask:__ "If I say *ngiwat*, what part of the body do you think of? Would you use it to tell a
doctor that it hurts?"

__Why it's in doubt:__ Wiktionary marks its own translation as unchecked (`t-check`).

__Where it appears now:__ only `topic.json:17`, in `glossaryExclude`.

__If "mouth", and they'd say it to a doctor:__

1. Add a "mouth" row to lesson 14's body-part table (`lessons/14-getting-around-and-emergencies.md:99-108`).
   It ends in a consonant, so "my" stays whole as *-ko* (line 97).
2. Optional: a new card beside the body-part cards (`flashcards.json:1459` and `:1468`), with a new `q`.
3. Remove `"ngiwat",` from `glossaryExclude`.

__If it means "mouth" but they wouldn't say it to a doctor:__ leave it out of the doctor table and
record their reason. A word they'd use instead is a lead (see "On the call"). Remove `"ngiwat",`
from `glossaryExclude`.

__If it means something else, or isn't a word they use:__ nothing in the content changes. Remove `"ngiwat",` from `glossaryExclude` and record
the answer.

## 3. *saka*

__Ask:__ "If I say *saka*, do you think of the foot, the leg, or both?"

__Then, only if they said "foot" for *betis* too:__ "Which would you say to a doctor, *betis* or *saka*?"

__Why it's in doubt:__ it's widely used, but Wiktionary has no Ilocano entry for it.

__Where it appears now:__ only `topic.json:18`, in `glossaryExclude`.

__If "foot", "leg" or "both":__

1. Add a row to lesson 14's body-part table (`lessons/14-getting-around-and-emergencies.md:99-108`)
   with the meaning they gave: "foot", "leg", or "foot, leg" (like the "belly, stomach" row on
   line 108). It ends in a vowel, so "my" shrinks to *-k* (line 97).
2. If *betis* is "foot" too, put the one they'd say to a doctor in the table, and mention the
   other in a tip under it, the way line 110 mentions *buksit*.
3. Optional: a new card beside the body-part cards (`flashcards.json:1459` and `:1468`), with a new `q`.
4. Remove `"saka",` from `glossaryExclude`.

__If it isn't a word they use:__ nothing in the content changes. Remove `"saka",` from
`glossaryExclude` and record the answer.

## 4. *ita a lawas* / *maudi a lawas*

__Ask:__ "Which do you say for 'this week': *ita a lawas* or *maudi a lawas*? And which one means
'last week'?"

__Then:__ "And *maudi* on its own: does it mean 'last', as in the final one?"

__Why it's in doubt:__ Wikivoyage glosses them the other way round (*maudi a lawas* = "this week"),
which contradicts lesson 12's *maudi* = last.

__Where it appears now:__

- `topic.json:19-20`, in `glossaryExclude`. Neither phrase is in a lesson, card or drill.
- The words they're built from, in `lessons/12-numbers-time-and-money.md`: line 51 (*maudi* = last),
  line 82 (*lawas* = week) and line 92 (*ita* = now; today). The grammar page copies the last two
  (`reference/grammar-at-a-glance.md:228` and `:236`).
- The nearest card: 'Say "last Monday", "on Saturday" (coming) and "next week". …' at
  `flashcards.json:1194`, answered with *intono umay a lawas*.

__If *ita a lawas* is "this week" and *maudi a lawas* is "last week" (the lesson's reading):__

1. Add both as rows in lesson 12's "Past, now, and future" table (`lessons/12-numbers-time-and-money.md:90-98`).
2. Add the same two rows to the grammar page's copy of that table
   (`reference/grammar-at-a-glance.md:234-242`), so it still matches its lesson.
3. In the same change, remove `"ita a lawas",` and `"maudi a lawas",` from `glossaryExclude`. The
   glossary reads that table, so otherwise it would quietly leave them out.
4. Optional: a new card for "this week" and "last week", after the card at `flashcards.json:1194`.

__If *maudi a lawas* is "this week" (Wikivoyage's reading):__

1. Add only the phrases they confirmed, with the meanings they gave, as in steps 1 to 3 above.
2. Look at the answer to the second question. If *maudi* on its own doesn't mean "last" to them,
   lesson 12 line 51 is in doubt too: add it to the Needs a native speaker list and find a second
   source before changing the line.

__If neither sounds right:__ nothing in the content changes. Remove both from `glossaryExclude`
and record the answer. A phrase they'd use instead is a lead.

## 5. Family words: *inang*, *amang*, *apong baket*, *apong lakay*, *annak*

__Ask:__ "I'll say five family words. For each one, tell me what it means to you, or say if it
isn't a word you'd use: *inang*, *amang*, *apong baket*, *apong lakay*, *annak*."

What lesson 13 says, to compare afterwards (don't read this out):

| Word | Lesson 13 says |
|---|---|
| *inang* | mother (beside *nanang*) |
| *amang* | father (beside *tatang*) |
| *apong baket* | grandmother (beside *lola*) |
| *apong lakay* | grandfather (beside *lolo*) |
| *annak* | children (offspring), the plural of *anak* |

__Why it's in doubt:__ they're in lesson 13's family table, but Wiktionary has no Ilocano entry for
any of them (it gives *ama* for "father").

__Where it appears now:__

- Lesson 13's family table, `lessons/13-family-respect-and-real-life.md`: line 25 (*inang*), 26
  (*amang*), 27 (*apong baket*), 28 (*apong lakay*) and 37 (*annak*).
- `topic.json:21-25`, in `glossaryExclude`. Today the glossary shows those rows without them, for example
  *nanang* on its own and *anak* as "child".
- *annak* reaches much further. The backlog entry says these words are kept off the cards, but three
  cards already use *annak*, so its answer matters most:
  - `lessons/01-how-ilocano-works-and-sounds.md:61`: *anak* vs *annak*, the doubled-consonant example.
  - `lessons/03-pronouns-the-ak-and-ko-sets.md:40`: *annakda* ("their children") in the -ko set
    table. The grammar page leaves that table's "As owner" column out because of it
    (`reference/grammar-at-a-glance.md:22-33`).
  - `lessons/04-ti-ni-iti-the-markers.md:45` (*dagiti annak ti kabsatko*) and `:47` (plural by doubling).
  - `lessons/11-asking-questions.md:78`: *Mano ti annakmo?*
  - `flashcards.json:29`, 'How do you pronounce doubled consonants like the pp in *uppat* (four)?':
    its answer contrasts *anak* and *annak*.
  - `flashcards.json:306`, 'How can Ilocano make a noun plural without *dagiti*?': its answer
    lists *anak* → *annak*.
  - `flashcards.json:1125`, 'Ask "How many children do you have?" and answer "Three."': the answer
    is *Mano ti annakmo?*
  - Planned: the lesson 1 read-aloud drill (item 6 in `docs/ilocano-practice-backlog.md`) is to
    practise *anak* vs *annak*.
- Outside the content, `content/CONTENT_GUIDE.md:202` and `:206` and the comments at
  `src/lib/glossary.js:185` and `:199` use these words and lesson 13's rows to show how
  `glossaryExclude` works.

__If a word is confirmed with the lesson's meaning:__

1. Lesson 13 stays as it is.
2. Remove the word from `glossaryExclude` (`topic.json:21-25`), so the glossary shows its full row
   again (*nanang* / *inang*, and *anak* / *annak* as "child / children").
3. Optional: new cards, with new `q`s. No card teaches the words for grandmother and grandfather
   yet, so *apong baket* and *apong lakay* could get one. For *inang* and *amang*, you can instead
   add them to the answer of 'Say "mother", "father", "child" and "spouse".' (`flashcards.json:1300`),
   since changing an `a` keeps progress.
4. For *annak*, nothing needs fixing. The grammar page can get lesson 3's "As owner" column back,
   and the lesson 1 drill can go ahead.
5. `content/CONTENT_GUIDE.md:202` lists *inang*, *amang* and *annak* as its `glossaryExclude`
   example. Once any of them is confirmed, swap in a word that's still on the list.

__If a word isn't one they use, or means something else:__

- *inang*, *amang*, *apong baket* or *apong lakay*: drop that alternative from its lesson 13 row
  (lines 25 to 28), leaving *nanang*, *tatang*, *lola* or *lolo*. Then remove it from
  `glossaryExclude`. A word they use instead is a lead.
- *annak*: remove or replace it everywhere listed above, in one change.
  - In lessons 1, 3, 4, 11 and 13, rewrite or drop each example. A replacement word they gave is a
    lead: check it before it goes in.
  - Fix the answers of the cards at `flashcards.json:29` and `:306` by dropping the *annak* example.
    The card at `:1125` is built on it, so give it a checked answer or remove the card (its
    progress goes with it). Don't reword any of their `q`s.
  - The lesson 1 drill leaves *anak* vs *annak* out.
  - Then remove `"annak",` from `glossaryExclude`.
- If a lesson 13 row changes, update the examples that quote it (`content/CONTENT_GUIDE.md:206`,
  `src/lib/glossary.js:185` and `:199`).

## 6. *sa* ("then")

__Ask:__ "If someone giving directions says *Kumannigidka, sa dumiretsoka.*, what are they telling
me to do? And what does *sa* mean there?"

__Why it's in doubt:__ it's used in lesson 14's Check yourself and the directions drill, but
neither Wiktionary, Wikipedia's grammar page nor the phrasebook confirms it.

__Where it appears now:__

- `lessons/14-getting-around-and-emergencies.md:135`: Check yourself question 2. Lesson 14 doesn't
  teach *sa* anywhere else; this question is the only place it appears.
- `interview.json:48`: the directions drill's question, which asks you to understand "turn left,
  then straight".
- `interview.json:49`: its answer, with the line *Kumannigidka, sa dumiretsoka.* in the model
  answer and the note that *sa* = "then".
- `topic.json:26`, in `glossaryExclude`.
- No card: PR #20 left question 2 without one because of *sa*.

__If *sa* means "then":__

1. Teach it before the question asks for it: add a short line to lesson 14's "Asking the way"
   section, after the tip on line 28, saying *sa* = "then", with *Kumannigidka, sa dumiretsoka.*
   as the example.
2. Add the Check-yourself card PR #20 left out, for question 2, with lesson 14's cards after
   'What do *Dumiretsoka*, *Kumannigidka* and *Kumannawanka* mean?' (`flashcards.json:1388`).
3. The directions drill stays as it is.
4. Remove `"sa"` from `glossaryExclude`. It's the last entry, so also remove the comma at the end
   of the line above it, or the JSON won't parse.

__If it doesn't, or they'd say it another way:__

1. Rewrite Check yourself question 2 (line 135) around a line the lesson teaches, such as
   *Kumannigidka.* (line 23) or *Kumannawanka.* (line 24).
2. In the directions drill, drop "then straight" from the question (`interview.json:48`), cut the
   model answer's line to *Kumannigidka.* and *Asideg laeng.*, and trim the note to match
   (`interview.json:49`). Speaking drills keep no progress, so their `q` can change.
3. Remove `"sa"` from `glossaryExclude` (mind the comma, as above) and record the answer. A word
   they'd use for "then" is a lead.

## Answers

Fill this in by hand. For __Who__, add where they grew up.

| Entry | Answer | Date | Who |
|---|---|---|---|
| 1. *betis* | | | |
| 2. *ngiwat* | | | |
| 3. *saka* | | | |
| 4. *ita a lawas* / *maudi a lawas* | | | |
| 4. *maudi* on its own | | | |
| 5. *inang* | | | |
| 5. *amang* | | | |
| 5. *apong baket* | | | |
| 5. *apong lakay* | | | |
| 5. *annak* | | | |
| 6. *sa* | | | |
