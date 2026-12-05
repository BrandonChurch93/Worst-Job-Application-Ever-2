// Which words do a scene's files read from the scene's switch file that the switch file does not hold?
// Read from the source as text, nothing run. A word read where the file lacks it is `undefined` in the pictures and nothing else says so.
import fs from 'node:fs'
import path from 'node:path'

const files = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(dir, e.name)) : e.name.endsWith('.ts') ? [path.join(dir, e.name)] : []))
const bare = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' ')).replace(/(^|[^:'"`\\])\/\/.*$/gm, (m, a) => a + ' '.repeat(m.length - a.length))

/** `root`: the tree. `scene`: the scene's folder name. Answers the words the switch file holds, the words read and lacking (each with its files and lines)
 *  and the reads whose word the text does not show (a key that is not written out), each with its file and line. */
export function switchWords(root, scene) {
  const dir = path.join(root, 'src', 'scenes', scene)
  const home = path.join(dir, 'switches.ts')
  if (!fs.existsSync(home)) return { home: null, held: [], lacking: [], unread: [] }
  const held = new Set([...bare(fs.readFileSync(home, 'utf8')).matchAll(/^export (?:const|let|var|function) (\w+)/gm)].map((m) => m[1]))
  const lacking = new Map()
  const unread = []
  for (const file of files(dir)) {
    if (file === home) continue
    const text = bare(fs.readFileSync(file, 'utf8'))
    const rel = path.relative(root, file)
    const line = (i) => text.slice(0, i).split('\n').length
    const note = (word, i) => { if (!held.has(word)) lacking.set(word, [...(lacking.get(word) ?? []), `${rel}:${line(i)}`]) }
    for (const m of text.matchAll(/(?:import|export)\s*\{([^}]*)\}\s*from\s*'(?:\.\/|(?:\.\.\/)+)switches'/g)) for (const w of m[1].split(',')) { const word = w.trim().split(/\s+as\s+/)[0]; if (word) note(word, m.index) }
    const names = [...text.matchAll(/import\s*\*\s*as\s+(\w+)\s+from\s*'(?:\.\/|(?:\.\.\/)+)switches'/g)].map((m) => m[1])
    // a second name for the whole switch file: const scene = SWITCH as unknown as Record<string, unknown>
    for (const n of [...names]) for (const m of text.matchAll(new RegExp(`\\b(?:const|let)\\s+(\\w+)\\s*(?::[^=]+)?=\\s*\\(?\\s*${n}\\b[^\\n;.\\[]*$`, 'gm'))) names.push(m[1])
    // the words a table of this file writes out: const RIM = { word: 'fireEndsAtRim', ... } read as [RIM.word]
    const table = new Map([...text.matchAll(/\b(?:const|let)\s+(\w+)\s*(?::[^=]+)?=\s*\{[^{}]*?\bword:\s*'(\w+)'/g)].map((m) => [m[1], m[2]]))
    for (const n of names) {
      const whole = `(?:\\(\\s*${n}\\s+as\\s[^()]*(?:\\([^()]*\\)[^()]*)*\\)|\\b${n}\\b)`
      for (const m of text.matchAll(new RegExp(`${whole}\\s*(?:\\?\\.|\\.)\\s*(\\w+)|${whole}\\s*(?:\\?\\.)?\\[\\s*(?:'(\\w+)'|"(\\w+)"|([^\\]]+))\\s*\\]`, 'g'))) {
        const word = m[1] ?? m[2] ?? m[3]
        if (word) { note(word, m.index); continue }
        const key = m[4].trim()
        const from = /^(\w+)\.word$/.exec(key)
        if (from && table.has(from[1])) note(table.get(from[1]), m.index)
        else unread.push(`${rel}:${line(m.index)} [${key}]`)
      }
    }
  }
  return { home: path.relative(root, home), held: [...held], lacking: [...lacking].sort(([a], [b]) => (a < b ? -1 : 1)).map(([word, at]) => ({ word, at })), unread }
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const r = switchWords(process.argv[2], process.argv[3] ?? 'pinball')
  console.log(`switch file ${r.home}: ${r.held.length} words held; ${r.lacking.length} WORDS READ AND LACKING; ${r.unread.length} reads by a key the text does not show`)
  for (const l of r.lacking) console.log(`  ${l.word}: ${l.at.join(', ')}`)
  for (const u of r.unread) console.log(`  key not shown: ${u}`)
}
