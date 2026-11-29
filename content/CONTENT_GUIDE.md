# Content Authoring Guide

This is the contract and quality bar for StudyForge study material. Whether you're a human or an AI assistant, follow it so new content renders correctly *and* teaches well. The seeded **PKI** and **Nginx** topics are the reference standard — when in doubt, imitate them.

> 🎙️ All learner-facing text uses the StudyForge tutor voice: warm, encouraging, never shaming, and **always accurate**. See [`../ai/TUTOR_PROMPT.md`](../ai/TUTOR_PROMPT.md).

---

## 1. Folder layout

A **topic** is one folder under `content/`:

```
content/<topic-id>/
├── topic.json          (required)  metadata
├── lessons/            (required)  ordered Markdown lessons
│   ├── 01-intro.md
│   ├── 02-….md
│   └── …
├── flashcards.json     (optional)  array of cards
├── interview.json      (optional)  array of mock-interview Q&A
└── reference/          (optional)  extra pages, e.g. a grammar summary (section 6)
```

- `<topic-id>` is the folder name — lowercase, kebab-case (e.g. `linux-networking`). It becomes the URL slug.
- The app **auto-discovers** topics via `import.meta.glob` in `src/content/loadContent.js`. There's no registry to edit.
- ⚠️ **Restart `npm run dev` after adding/removing files** — Vite resolves the globs at startup.

---

## 2. `topic.json`

```json
{
  "id": "linux-networking",
  "title": "Linux Networking",
  "emoji": "🐧",
  "blurb": "One or two sentences shown on the topic card and header.",
  "accent": "#6ea8fe",
  "order": 3
}
```

| Field | Required | Notes |
|---|---|---|
| `id` | yes | Must equal the folder name. |
| `title` | yes | Display name. |
| `emoji` | recommended | One emoji shown on cards. Defaults to 📘. |
| `blurb` | recommended | Short description (keep under ~140 chars). |
| `accent` | optional | Hex color for the topic's progress bar/badge. Defaults to brand blue. |
| `order` | optional | Sort position on the home page (lower = earlier). Defaults to 100. |
| `interviewTitle` | optional | Header for the read-and-reveal segment. Defaults to `"Interview prep"`; an exam topic sets `"Practice tasks"`. |
| `interviewNoun` | optional | What the topic-page button counts. Defaults to `"interview Q&A"` (e.g. `"practice tasks"`). |
| `interviewEmoji` | optional | Icon for that segment. Defaults to 🎤. |
| `interviewIntro` | optional | The paragraph under the header. Defaults to the mock-interview instructions. A language topic relabels the segment as `"Speaking practice"` (see **Tagalog** and **Ilocano**). |
| `related` | optional | Array of sibling topic ids shown as **Related topics** chips on the topic page (e.g. Tagalog ↔ Ilocano). The validator errors on an unknown id or the topic itself. |
| `glossaryExclude` | optional | Array of headwords to keep out of the topic's glossary, such as words still waiting on a native speaker's check (see section 6). The validator errors unless it's an array of non-empty strings. |

Must be valid JSON (no comments, no trailing commas).

---

## 3. Lessons (`lessons/*.md`)

- **Filename = `NN-slug.md`** — the leading number sets the order (`01`, `02`, …). The slug becomes the URL.
- **The first `# H1` is the lesson title** shown in nav. Put exactly one H1 at the top.
- Standard **GitHub-Flavored Markdown** is supported: headings, lists, tables, blockquotes, fenced code blocks (with language for highlighting), links, bold/italic.
- Reading time is estimated automatically (~200 wpm).

### The lesson shape (follow this)

Every lesson should include, roughly in order:

1. **Title (`#`)** and a one-sentence summary or a `> **The one-sentence version:**` blockquote hook.
2. **Why it matters** — motivate before mechanics.
3. **Core content**, built progressively. Use:
   - **Analogies** for hard/abstract ideas (mark with 🔑 for the key insight).
   - **Tables** to compare options.
   - **Runnable code/command examples** in fenced blocks with a language tag.
   - **Callouts**: `> ⚠️` for gotchas, `> 💡` for tips, `> 🔑` for the central idea.
4. **## Check yourself** — 2–3 questions that test understanding (no answers; they prompt reflection).
5. **## Key takeaways** — a short bullet recap. Keep this exact heading: the topic's **review sheet** page is built from these sections.

Cross-link sibling topics where it helps learning (e.g. Nginx's HTTPS lesson references the PKI topic). Use plain prose references; there's no special link syntax needed between topics.

### Length & depth

Aim for **~600–1,300 words per lesson** — substantial enough to teach a real concept, short enough to finish in one sitting. Split big subjects into multiple lessons rather than one giant page.

**Topic size follows the subject, not a quota.** Most topics settle at **6–8 lessons**, which is the right shape for a subject you want a working grasp of. A topic you're going deep on — studying for a role or an exam — legitimately grows past that: **OpenShift** is currently 24 lessons and 114 cards, organized as a fundamentals track, a networking track, and a Day-2 operations track. Don't trim a deep topic back toward the median; do keep each individual lesson to one concept.

---

## 4. Flashcards (`flashcards.json`)

An array of card objects:

```json
[
  {
    "q": "What problem does X solve?",
    "a": "A self-contained answer an examiner would accept.",
    "hint": "Optional nudge shown on the question side.",
    "tags": ["fundamentals"]
  }
]
```

| Field | Required | Notes |
|---|---|---|
| `q` | yes | The question (front). One idea per card. **Unique within the deck**: a learner's progress on a card is keyed by its question text, so the validator rejects duplicates. |
| `a` | yes | The answer (back). Complete but concise; `\n` renders as a line break. |
| `hint` | optional | Shown under the question to scaffold recall. |
| `tags` | optional | Labels that power the flashcards page's **Focus** filter: a tag on 3+ cards (but not on every card) becomes a chip learners can study by. Use a few consistent tags per topic (e.g. an exam or sub-area), not a unique tag per card. |
| `lesson` | optional | The number of the lesson that **teaches** the card: a whole number from 1 to the topic's lesson count. When every card in a deck has one, the deck's setup page offers a **Lessons 1–N** range (see below). |

### Adding, reordering and editing cards

Progress is tied to the **question text**, not the card's position, so you can add cards anywhere in the deck and reorder freely without touching anyone's progress. Changing a card's `q` makes it a new card (its progress starts again), while edits to `a`, `hint`, `tags` and `lesson` keep it. Capitalisation and whitespace changes to `q` don't count.

### `lesson`: reviewing up to the lesson you're on

A deck whose cards all carry `lesson` gets a **Lessons 1–N** picker in the setup page's Options, so a learner can review everything up to the lesson they've reached. It narrows the deck before the Focus filter, the counts and the tricky cards, and it's remembered per topic on that device. **Ilocano** has it on every card.

- **The lesson that teaches it, not the first lesson it touches.** A card belongs to the latest lesson whose material it needs, so "up to lesson 5" never deals a word from lesson 9. If a lesson 7 card's answer also shows a form lesson 10 teaches, it's a lesson 10 card.
- **All or nothing per deck.** The picker appears only when every card has a `lesson`, so a new card in such a deck needs one too. The validator errors on a `lesson` that isn't a whole number in range, and warns when some cards have one and others don't.
- Changing a card's `lesson` doesn't touch its progress.

### Card text: what renders, and what doesn't

Cards are read at a glance, so their text is **not** parsed as full Markdown — that would reinterpret things authors never meant as markup (`origin/*` as italics, `1)` as a numbered list, `<<<<<<<` as HTML). Exactly three things are honoured in `q`, `a`, and `hint`:

| Write | Renders as |
|---|---|
| `` `oc get pods` `` | inline code — use it for commands, flags, paths, and field names |
| `**the key phrase**` | bold — for the one idea the card turns on |
| `\n` | a line break |

Everything else is shown literally, so don't reach for headings, bullet lists, tables, or fenced code blocks in a card. If an answer needs those, it's really an **interview/practice item** (section 5), where the answer *is* rendered as Markdown.

### Flashcard quality bar

- **One idea per card.** If the answer has three unrelated parts, make three cards.
- **Test understanding, not trivia.** Prefer "why/how" and "what's the difference" over rote facts.
- **Self-contained questions.** A card shown in isolation (cards are shuffled!) must make sense without its neighbors.
- **Answers should stand on their own** — enough that a learner can self-grade honestly.
- Aim for **roughly 4–6 cards per lesson**, covering each lesson's key takeaways — so ~15–30 for a typical topic, and proportionally more for a deep one.

---

## 5. Interview questions (`interview.json`)

A topic can also ship a **mock-interview segment** — questions you'd be asked out loud, each with a model answer. It renders as a calm, grouped accordion (read the question, answer aloud, reveal the model answer and compare), separate from the graded flashcard deck.

The same file also carries **exam practice tasks**: for a hands-on certification topic, each `q` is a task ("Create a 2 GiB logical volume…") and each `a` is a worked solution. Relabel the segment in `topic.json` with `interviewTitle` / `interviewNoun` / `interviewEmoji` / `interviewIntro` so it reads as practice rather than as an interview — the **RHCSA** and **RHCE** topics do exactly this.

An array of question objects:

```json
[
  {
    "category": "Fundamentals & CNI",
    "q": "Walk me through what happens when a pod gets its IP.",
    "a": "A complete spoken-style answer. **Markdown is supported** — use bold, bullet lists, tables, and fenced ```code``` blocks for richer answers.",
    "tags": ["cni"]
  }
]
```

| Field | Required | Notes |
|---|---|---|
| `q` | yes | The interview question. |
| `a` | yes | The model answer. **Rendered as Markdown** (GFM), so lists/tables/code work. |
| `category` | recommended | Groups questions into sections (e.g. "Troubleshooting"). Defaults to "General". |
| `tags` | optional | Free-form labels shown as chips. |

### Interview quality bar

- **Answer like a strong candidate would speak** — structured, complete, and explaining the *why*, not just the *what*. It's fine (encouraged) to end an answer with what makes it a good answer.
- **Longer and richer than a flashcard.** Flashcards test one recall; interview answers demonstrate reasoning. Use Markdown structure to keep them readable.
- **Group with `category`** so the page reads like an interview outline (Fundamentals → Architecture → Troubleshooting…).
- Aim for **~10–18 questions per topic**, covering the concepts a real interviewer would probe.

---

## 6. Glossary and reference pages

### The glossary is built from your word tables

A language topic gets a **glossary** (`/glossary/<topic-id>`, linked from the topic page next to the review sheet) with no extra file to maintain. It's read out of the lessons' own word tables, so it can only hold words the lessons teach, and it changes when a lesson does. Each entry shows the headword, its meaning, and a link to the first lesson that lists it. A topic whose tables don't have this shape (every tech topic, today) gets no glossary and no link.

A table counts when its headers look like this:

| Column | Its header | Examples |
|---|---|---|
| First: the headword | the topic's language (its `title` or `id`), `Word`, a word class (`Verb`, `Adjective`, `Phrase`, `Particle`), or blank | `Ilocano`, `Tagalog`, `Word`, `Verb` |
| A later one: the meaning | contains `Meaning` or `English`, or is `Use`, `Job` or `In <language>`, with no `Example` column before it | `Meaning`, `English`, `Rough meaning`, `Natural English`, `In Ilocano` |

- Tables under a `## Dialogue` heading never count. Their rows are lines of a conversation, not vocabulary.
- A two-up table (`| Tagalog | English | | Tagalog | English |`, with an empty spacer column) is read as two tables side by side.
- Everything else is skipped: number charts (`# | Ilocano`), grammar grids (`| | Near me | Near you |`), tables headed `Pattern`, `Form`, `Ending` or `Stress`, `Body part | Ilocano` (the headword isn't first), and `Word | Example | Meaning` (there the meaning belongs to the example). If you want a table's words in the glossary, give it one of the shapes above.
- Bold and italics come off the headword; the meaning keeps them. A cell with alternatives (`**Saan.** / **Haan.**`) stays one entry, filed under its first word, and the filter box finds either.
- A headword that several lessons list appears once, linked to the first of them, with that lesson's meaning. `Agyamanak.` and `Agyamanak!` are the same headword; `búkas` and `bukás` (Tagalog "open" and "tomorrow") are not.
- `npm run validate:content` prints each topic's glossary count, so a table that stops counting after an edit shows up as a smaller number.

### Leaving words out: `glossaryExclude`

Some words appear in a lesson but are still waiting on a check. Ilocano keeps them under **Needs a native speaker** in `docs/ilocano-backlog.md`. List them in `topic.json` and the glossary leaves them out:

```json
"glossaryExclude": ["inang", "amang", "annak"]
```

- Matching is by whole headword, ignoring capitals and end punctuation. A word inside a longer phrase isn't matched.
- In a cell with alternatives, only the listed word goes: `**nanang** / **inang**` becomes *nanang*. When the meaning pairs its glosses with the words one for one (`**anak** / **annak** | child / children (offspring)`), the matching gloss goes too, so *anak* reads "child".
- Keep it in step with the "Needs a native speaker" list, and take a word off once it's confirmed.

### Reference pages (`reference/*.md`)

A topic can also carry reference pages, such as a one-page grammar summary, in `content/<topic-id>/reference/`:

- **Filename:** `kebab-slug.md`, or `NN-kebab-slug.md` to set the order (otherwise pages sort by title). The slug is the URL: `/reference/<topic-id>/<slug>`.
- **Exactly one `# H1`.** It's the page title and the label of its button on the topic page, beside the review sheet and the glossary.
- It's rendered like a lesson (the same Markdown, reading width and "On this page" contents), but it isn't one: no read mark, no previous / next, and no Check yourself or Key takeaways expected.
- The accuracy rules are the same as for a lesson. A reference page gathers what the lessons teach; it doesn't add to it.
- The validator checks the filename, the H1 and the code fences. In a topic with an `accuracy.json` it also checks that the page's bold text and its `Ilocano`-column cells come from the lessons (section 7). Restart `npm run dev` after adding a page.

---

## 7. Accuracy obligations (read this twice)

This is teaching material, so correctness is paramount:

- **Verify technical claims** — commands, flags, RFC/standard numbers, version-specific behavior, statistics — before stating them as fact.
- **Never fabricate** a source, citation, command flag, or number. If you can't verify it, don't assert it.
- If something is genuinely uncertain or version-dependent, **say so** in the lesson rather than guessing.
- Keep examples **runnable and correct**. A copy-paste command that fails erodes trust.

### The accuracy check for a language topic (`accuracy.json`)

A language topic has a stricter rule: its lessons are the only source of the language. A dialogue, a speaking drill or a reference page may use only lines the lessons teach, word for word. `npm run validate:content` checks this for every topic that has a `content/<topic-id>/accuracy.json` file. Ilocano has one. Tagalog and the tech topics don't, so nothing changes for them until they add one.

The file lists the topic's declared swaps (see below), and it can be empty (`{ "swaps": {} }`):

```json
{
  "swaps": {
    "Itedmo ken ni Lola.": "Lesson 4 teaches \"Itedmo ken ni Ben.\"; the name Ben is swapped for Lola, which lesson 4 also uses (\"Immay ni Lola.\")."
  }
}
```

With the file in place, the validator checks three things:

| What | The rule |
|---|---|
| Dialogues | Every sentence in the language's column of a lesson's `## Dialogue` table (`\| Speaker \| Ilocano \| English \|`) appears in that lesson or an earlier one. |
| Mixed Review drills | Drills are the `interview.json` items in category `Mixed Review`. The question names its range (`Mixed review, lessons 1–8: …`), and the answer has a `\| Step \| Ilocano \| English \| Lesson \|` table with one lesson per row, written `L4`. Every phrase appears in the lesson its row cites, every cited lesson is inside the range, and the drill cites at least three different lessons. |
| Reference pages | Every `**bold**` segment on the page, and every cell in a column headed with the language's name (`Ilocano`), appears somewhere in the lessons. |

How "appears" is decided:

- **Word for word, in the lessons' teaching text.** `## Dialogue` sections are taken out first, so a dialogue can't vouch for itself or for another dialogue.
- **Only the words count.** Both sides are compared with `*` dropped, `’` read as `'`, capitals ignored, and punctuation other than `'` and `-` read as a space. Matches are whole words, so **Agyamanak!** matches *Agyamanak.*, but *ti* doesn't match inside *iti*.
- **Sentence by sentence.** A dialogue or drill cell with two sentences needs both. On a reference page, a segment that isn't found whole can be alternatives or a pattern (`**ako** / **-ak**`, `**ubing → ubbing**`); then each piece must be found on its own.
- **A swap is the one allowed change:** a line that swaps in a name, number or noun the lessons teach. Declare each one under `swaps`. The key is the line exactly as written; the value is its source: the lesson, the original line, and where the new word comes from. List the same swaps in the PR. A swap that nothing uses is a warning, so the list only holds real swaps.
- **English on a reference page.** Bold text quoted from a lesson passes whatever its language. New English emphasis takes underscores instead: write `__Read each row across__`, which renders bold too, and the check skips it. Italics aren't checked at all, so put the language's words in bold or in an `Ilocano` column, never only in italics.

Each error names the file, the lesson and the line, and says what to change. `npm run test:content` runs the check's own tests, which plant an unsourced line and expect it to fail. CI runs both before the Pages deploy.

---

## 8. Pre-publish checklist

Start by running the validator — it mechanically checks the structural items below, so you only have to judge the ones about quality:

```bash
npm run validate:content
```

- [ ] `npm run validate:content` passes with no errors.
- [ ] `topic.json` is valid JSON with `id` matching the folder name.
- [ ] Lessons are named `NN-slug.md`, each with a single top `# H1`.
- [ ] Each lesson has a hook, progressive content, **Check yourself**, and **Key takeaways**.
- [ ] Code blocks are fenced with a language and are correct/runnable.
- [ ] `flashcards.json` is valid JSON; cards are one-idea, self-contained, accurate.
- [ ] `interview.json` (if present) is valid JSON; answers are structured, accurate, and grouped by `category`.
- [ ] Tone matches the kind tutor voice; nothing is shaming or snarky.
- [ ] All facts verified; no fabricated sources or commands.
- [ ] For a language topic: new word tables use a glossary shape (section 6), and the validator's glossary count moved the way you expected.
- [ ] For a topic with an `accuracy.json`: the validator's `accuracy` line ends in `0 problems`, and every new swap is declared with its source (section 7).
- [ ] Ran `npm run dev` and confirmed the topic, every lesson, and the cards render.
