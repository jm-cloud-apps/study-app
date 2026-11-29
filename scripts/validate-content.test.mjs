// Tests for the accuracy check in scripts/lib/accuracy.mjs, which
// `npm run validate:content` runs on every topic with an accuracy.json.
//
//   npm run test:content
//
// Each test loads the real Ilocano topic into memory, plants one change, and
// checks that the validator catches it (or, for a declared swap, lets it
// through). The last two tests run the validator itself on a temporary copy
// of content/, so the wiring into CI is covered too; the very last one checks
// the cards' `lesson` field. Node's built-in test runner; no dependencies.

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
import { checkAccuracy, normalise, readAccuracyConfig, stripDialogue } from './lib/accuracy.mjs'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const ILOCANO = join(ROOT, 'content', 'ilocano')
const L4 = '04-ti-ni-iti-the-markers.md'

// A line no lesson teaches, planted to see it caught.
const UNSOURCED = 'Kayatko ti tsokolate.'

/** The Ilocano topic as checkAccuracy takes it, fresh for each test. */
function ilocano() {
  const lessonsDir = join(ILOCANO, 'lessons')
  const refDir = join(ILOCANO, 'reference')
  const raw = readFileSync(join(ILOCANO, 'interview.json'), 'utf8')
  const md = (dir) =>
    readdirSync(dir)
      .filter((f) => f.endsWith('.md'))
      .sort()
      .map((file) => ({ file, markdown: readFileSync(join(dir, file), 'utf8') }))
  return {
    topicId: 'ilocano',
    languages: ['Ilocano', 'ilocano'],
    lessons: md(lessonsDir),
    interview: { items: JSON.parse(raw), raw },
    references: existsSync(refDir) ? md(refDir) : [],
    swaps: JSON.parse(readFileSync(join(ILOCANO, 'accuracy.json'), 'utf8')).swaps,
  }
}

const lesson = (topic, file) => topic.lessons.find((l) => l.file === file)
const lessonNumbered = (topic, n) => topic.lessons.find((l) => parseInt(l.file, 10) === n)

/** Add a row to the end of a lesson's Dialogue table. Returns its line number. */
function plantRow(l, row) {
  const lines = l.markdown.split('\n')
  const head = lines.findIndex((x) => x.startsWith('## Dialogue'))
  assert.ok(head >= 0, `fixture: ${l.file} has no Dialogue`)
  let i = lines.findIndex((x, k) => k > head && x.startsWith('|'))
  while (lines[i + 1]?.startsWith('|')) i++
  lines.splice(i + 1, 0, row)
  l.markdown = lines.join('\n')
  return i + 2
}

/** Change one Mixed Review answer, keeping `raw` in step so lines resolve. */
function editDrill(topic, range, edit) {
  const item = topic.interview.items.find((x) => x.category === 'Mixed Review' && x.q.includes(range))
  assert.ok(item, `fixture: no Mixed Review drill for ${range}`)
  item.a = edit(item.a)
  topic.interview.raw = JSON.stringify(topic.interview.items, null, 2)
}

const corpusOf = (topic, upTo = Infinity) =>
  topic.lessons
    .filter((l) => parseInt(l.file, 10) <= upTo)
    .map((l) => normalise(stripDialogue(l.markdown)))
    .join('')

test('the Ilocano content as it stands passes, using both declared swaps', () => {
  const { problems, warnings, stats } = checkAccuracy(ilocano())
  assert.deepEqual(problems, [])
  assert.deepEqual(warnings, [])
  assert.ok(stats.sentences >= 82, `${stats.sentences} dialogue sentences`)
  assert.ok(stats.drills >= 3, `${stats.drills} drills`)
  assert.equal(stats.swapsUsed, 2)
})

test('normalise and stripDialogue match the original checkers', () => {
  assert.equal(normalise('**Kumusta’ka**, apo!  Wen.'), " kumusta'ka apo wen ")
  assert.equal(normalise('nag-…-en'), ' nag- -en ')
  const md = '# T\n\n## Words\n\n**balay**\n\n## Dialogue\n\n| Speaker | Ilocano |\n|---|---|\n| A | **Sige.** |\n\n## Check yourself\n\n1. ?\n'
  const left = stripDialogue(md)
  assert.ok(left.includes('**balay**') && left.includes('## Check yourself'))
  assert.ok(!left.includes('Sige') && !left.includes('## Dialogue'))
})

test('a planted unsourced dialogue line fails, naming the file, lesson and line', () => {
  const topic = ilocano()
  assert.ok(!corpusOf(topic).includes(normalise(UNSOURCED)), 'fixture: the planted line must be new')
  const line = plantRow(lesson(topic, L4), `| Ana | **${UNSOURCED}** | I'd like the chocolate. |`)
  const { problems } = checkAccuracy(topic)
  assert.equal(problems.length, 1)
  assert.equal(problems[0].where, `ilocano/lessons/${L4}:${line} (lesson 4, Dialogue)`)
  assert.match(problems[0].msg, /"Kayatko ti tsokolate\." isn't in lesson 4 or an earlier one/)
  assert.match(problems[0].msg, /declare it with its source in ilocano\/accuracy\.json/)
})

test('a line from a later lesson fails in an earlier dialogue and passes in a later one', () => {
  // "Manang, mano daytoy?" is taught in lesson 12, outside any dialogue.
  const row = '| Ana | **Manang, mano daytoy?** | How much is this? |'
  const early = ilocano()
  plantRow(lessonNumbered(early, 3), row)
  const failed = checkAccuracy(early).problems
  assert.equal(failed.length, 1)
  assert.match(failed[0].msg, /"Manang, mano daytoy\?" isn't in lesson 3 or an earlier one/)

  const late = ilocano()
  plantRow(lessonNumbered(late, 14), row)
  assert.deepEqual(checkAccuracy(late).problems, [])
})

test("a dialogue can't vouch for itself, or for another dialogue", () => {
  const topic = ilocano()
  const l5 = lessonNumbered(topic, 5)
  plantRow(lesson(topic, L4), `| Ana | **${UNSOURCED}** | I'd like the chocolate. |`)
  plantRow(l5, `| Ben | **${UNSOURCED}** | I'd like the chocolate. |`)
  const { problems } = checkAccuracy(topic)
  assert.deepEqual(
    problems.map((p) => p.where.replace(/:\d+ /, ' ')),
    [`ilocano/lessons/${L4} (lesson 4, Dialogue)`, `ilocano/lessons/${l5.file} (lesson 5, Dialogue)`],
  )
})

test('a drill phrase cited to the wrong lesson fails', () => {
  const topic = ilocano()
  // Mabisinak. is taught in lessons 1 and 3, not 2.
  assert.ok(!normalise(stripDialogue(lessonNumbered(topic, 2).markdown)).includes(normalise('Mabisinak.')))
  editDrill(topic, 'lessons 1–4', (a) => a.replace("| **Mabisinak.** | I'm hungry. | L1 |", "| **Mabisinak.** | I'm hungry. | L2 |"))
  const { problems } = checkAccuracy(topic)
  assert.equal(problems.length, 1)
  assert.match(problems[0].where, /^ilocano\/interview\.json:\d+ \(Mixed Review, lessons 1–4, step "Say you're hungry"\)$/)
  assert.match(problems[0].msg, /"Mabisinak\." isn't in lesson 2/)
})

test('a drill must cite lessons inside its range, and at least three of them', () => {
  const outside = ilocano()
  editDrill(outside, 'lessons 1–4', (a) => a.replace("| **Mabisinak.** | I'm hungry. | L1 |", "| **Mabisinak.** | I'm hungry. | L7 |"))
  const [p] = checkAccuracy(outside).problems
  assert.match(p.msg, /cites L7, outside lessons 1–4/)

  const narrow = ilocano()
  editDrill(narrow, 'lessons 1–4', (a) =>
    a
      .split('\n')
      .filter((row) => !/\| L[13] \|$/.test(row))
      .join('\n'),
  )
  const problems = checkAccuracy(narrow).problems
  assert.equal(problems.length, 1)
  assert.match(problems[0].msg, /cites only L2, L4; a Mixed Review drill mixes at least 3 different lessons/)
})

test('an unsourced bold word on a reference page fails; quoted lesson text and __English__ pass', () => {
  const topic = ilocano()
  const page = [
    '# Test page', //                                        1
    '', //                                                   2
    'From lesson 4: **ti / dagiti** and **ken ni**.', //      3  alternatives, each in the lessons
    '', //                                                   4
    'Plurals double a sound: **ubing → ubbing**.', //         5  a pattern, both words in the lessons
    '', //                                                   6
    '__Read each row across__, then cover the right side.', // 7  English, marked: skipped
    '', //                                                   8
    '**Read each row across**, then cover it.', //           9  English bold, not in the lessons: fails
    '', //                                                  10
    'Say **tsokolate** at the store.', //                   11  unsourced Ilocano: fails
    '', //                                                  12
    '| Ilocano | English |', //                             13
    '|---|---|', //                                         14
    '| **Naimas ti pagnan.** | The food is delicious. |', // 15
    '| Dakkel ti balay. | The house is big. |', //          16  unbolded cell, in the lessons
    '| Nalamiis ti tsokolate. | The chocolate is cold. |', // 17  unbolded cell, unsourced: fails
    '', //                                                  18
    '```text', //                                           19
    '**anything** in a code block is not checked', //       20
    '```', //                                               21
  ].join('\n')
  topic.references = [{ file: 'test.md', markdown: page }]
  const { problems, stats } = checkAccuracy(topic)
  assert.deepEqual(
    problems.map((p) => p.where),
    ['ilocano/reference/test.md:9', 'ilocano/reference/test.md:11', 'ilocano/reference/test.md:17'],
  )
  assert.match(problems[0].msg, /bold it with underscores \(__like this__\)/)
  assert.match(problems[1].msg, /^\*\*tsokolate\*\* isn't in any lesson/)
  assert.match(problems[2].msg, /^the Ilocano cell "Nalamiis ti tsokolate\." isn't in any lesson/)
  assert.equal(stats.refPages, 1)
})

test('a declared swap passes, and only because it is declared', () => {
  const swapped = 'Itedmo ken ni Lola.'
  const topic = ilocano()
  assert.ok(!corpusOf(topic, 4).includes(normalise(swapped)), 'fixture: the swap must not be verbatim in lessons 1–4')
  assert.ok(topic.swaps[swapped], 'fixture: accuracy.json declares the swap')
  assert.deepEqual(checkAccuracy(topic).problems, [])

  delete topic.swaps[swapped]
  const { problems } = checkAccuracy(topic)
  assert.equal(problems.length, 1)
  assert.match(problems[0].where, new RegExp(`^ilocano/lessons/${L4}:\\d+ \\(lesson 4, Dialogue\\)$`))
  assert.match(problems[0].msg, /"Itedmo ken ni Lola\." isn't in lesson 4/)
})

test('an unused swap is a warning, and accuracy.json must hold sources', () => {
  const topic = ilocano()
  topic.swaps['Dakkel ti balay.'] = 'not a swap: lesson 4 teaches it word for word'
  const { problems, warnings } = checkAccuracy(topic)
  assert.deepEqual(problems, [])
  assert.equal(warnings.length, 1)
  assert.match(warnings[0].msg, /the swap "Dakkel ti balay\." isn't used/)

  assert.deepEqual(readAccuracyConfig({ swaps: { 'Itedmo ken ni Lola.': 'L4' } }).problems, [])
  assert.match(readAccuracyConfig({ swaps: { 'Itedmo ken ni Lola.': '' } }).problems[0], /needs its source/)
  assert.match(readAccuracyConfig({ swap: {} }).problems[0], /unknown field "swap"/)
  assert.match(readAccuracyConfig([]).problems[0], /must be a JSON object/)
})

test('validate:content fails on a planted line, and leaves topics without accuracy.json alone', () => {
  const tmp = mkdtempSync(join(tmpdir(), 'studyforge-content-'))
  try {
    cpSync(join(ROOT, 'content'), tmp, { recursive: true })
    const l4 = join(tmp, 'ilocano', 'lessons', L4)
    writeFileSync(l4, readFileSync(l4, 'utf8').replace('| Ben | **Sige.** | OK. |', `| Ben | **Sige.** | OK. |\n| Ana | **${UNSOURCED}** | I'd like the chocolate. |`))
    // Tagalog has no accuracy.json, so an unchecked dialogue there is fine.
    const tl = join(tmp, 'tagalog', 'lessons', readdirSync(join(tmp, 'tagalog', 'lessons')).sort()[3])
    writeFileSync(tl, readFileSync(tl, 'utf8').replace('## Check yourself', `## Dialogue\n\n| Speaker | Tagalog | English |\n|---|---|---|\n| A | **${UNSOURCED}** | ? |\n\n## Check yourself`))
    assert.match(readFileSync(tl, 'utf8'), /## Dialogue[\s\S]*Kayatko/, 'fixture: the Tagalog dialogue was planted')

    const run = spawnSync(process.execPath, [join(ROOT, 'scripts', 'validate-content.mjs'), tmp], { encoding: 'utf8' })
    assert.equal(run.status, 1, run.stdout + run.stderr)
    assert.match(run.stdout, /accuracy ilocano: .*; 1 problem\b/)
    assert.match(run.stdout, /ilocano\/lessons\/04-ti-ni-iti-the-markers\.md:\d+ \(lesson 4, Dialogue\): "Kayatko ti tsokolate\." isn't in lesson 4/)
    assert.doesNotMatch(run.stdout, /tagalog\/lessons\/[^\n]*Kayatko/)
    assert.doesNotMatch(run.stdout, /accuracy tagalog/)
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})

test("a card's lesson must name one of the topic's lessons, and a partly-tagged deck warns", () => {
  const tmp = mkdtempSync(join(tmpdir(), 'studyforge-content-'))
  const run = () => spawnSync(process.execPath, [join(ROOT, 'scripts', 'validate-content.mjs'), tmp], { encoding: 'utf8' })
  try {
    cpSync(join(ROOT, 'content'), tmp, { recursive: true })
    const deck = join(tmp, 'ilocano', 'flashcards.json')
    const cards = JSON.parse(readFileSync(deck, 'utf8'))
    assert.ok(cards.every((c) => Number.isInteger(c.lesson)), 'fixture: every Ilocano card has a lesson')
    const lessons = readdirSync(join(tmp, 'ilocano', 'lessons')).filter((f) => f.endsWith('.md')).length

    // One past the last lesson, and a lesson written as a string: both errors.
    cards[0].lesson = lessons + 1
    cards[1].lesson = '2'
    writeFileSync(deck, JSON.stringify(cards, null, 2))
    let out = run()
    assert.equal(out.status, 1, out.stdout + out.stderr)
    assert.match(out.stdout, new RegExp(`ilocano/flashcards\\.json\\[0\\]: \`lesson\` must be a whole number from 1 to ${lessons}`))
    assert.match(out.stdout, /ilocano\/flashcards\.json\[1\]: `lesson` must be a whole number/)

    // Valid lessons, but one card without: a warning, not an error.
    cards[0].lesson = 1
    cards[1].lesson = 1
    delete cards[2].lesson
    writeFileSync(deck, JSON.stringify(cards, null, 2))
    out = run()
    assert.equal(out.status, 0, out.stdout + out.stderr)
    assert.match(out.stdout, new RegExp(`ilocano/flashcards\\.json: ${cards.length - 1} of ${cards.length} cards have \`lesson\``))
  } finally {
    rmSync(tmp, { recursive: true, force: true })
  }
})
