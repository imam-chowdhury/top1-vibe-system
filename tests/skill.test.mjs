import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { resolve, relative, isAbsolute } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = file => readFileSync(resolve(root, file), 'utf8').replaceAll('\r\n', '\n')
const guides = ['SKILL.md', 'METHODS.md', 'DESIGN_RULES.md', 'QA_CHECKLIST.md', 'PRD.md']

test('explicit invocation and learning opt-outs remain configured', () => {
  const skill = read('SKILL.md')
  const header = skill.split('\n---\n')[0]
  assert.match(header, /^---\nname: top1-vibe-system\ndescription: Explicit invocation only\./)
  assert.match(header, /^disable-model-invocation: true$/m)
  assert.equal(read('agents/openai.yaml').trim(), 'policy:\n  allow_implicit_invocation: false')
  assert.match(skill, /Without activation, stop here and skip learning/)
  assert.match(skill, /learning opt-outs/)
})

test('relative guide links and section anchors resolve inside the repository', () => {
  for (const file of [...guides, 'README.md', 'MAINTAINING.md', 'benchmarks/README.md']) {
    for (const [, link] of read(file).matchAll(/\]\(([^)]+)\)/g)) {
      if (/^https?:\/\//i.test(link)) continue
      const [target, anchor] = link.split('#')
      const path = relative(root, target ? resolve(root, file, '..', target) : resolve(root, file))
      const reason = file + ' -> ' + link
      assert.ok(!isAbsolute(path) && !path.startsWith('..'), reason)
      assert.ok(existsSync(resolve(root, path)), reason)
      if (!anchor) continue
      const headings = [...read(path).matchAll(/^#+ (.+)$/gm)]
      const ids = headings.map(([, title]) => title.toLowerCase()
        .replace(/[^\p{L}\p{N}\p{M}_ -]/gu, '').replaceAll(' ', '-'))
      assert.ok(ids.includes(anchor), reason)
    }
  }
})

test('major UI reviews require evidence and leave unobserved outcomes open', () => {
  const design = read('DESIGN_RULES.md').split('## Design review\n')[1].split('\n## ')[0]
  const rows = [...design.matchAll(/^\| (\d+)\. /gm)].map(match => Number(match[1]))
  assert.deepEqual(rows, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  assert.match(design, /actual representative-user evidence/)
  assert.match(design, /Do not rescale partial evidence/)
  assert.match(design, /critical defect blocks readiness/)
  assert.match(read('SKILL.md'), /Skip visual work for non-UI tasks/)
  assert.match(read('QA_CHECKLIST.md'), /missing participant evidence as unknown/)
})
