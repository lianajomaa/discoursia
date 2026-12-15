/**
 * LESSON TEXT — the written lesson, from a tiny plain-text format the admin
 * can type without any tools:
 *
 *   ## A sub-heading
 *   A paragraph. A blank line starts the next one.
 *   - a bullet point
 *   > a highlighted box (for the worked example or a sample)
 *
 * Only these four are understood; everything else is plain text. Nothing is
 * read as HTML, so whatever is typed is shown exactly as written.
 */

/** Splits the text into blocks: heading, paragraph, list, box. */
function parseLessonText(text) {
  const blocks = []
  let para = []
  let list = null
  let box = null

  const flush = () => {
    if (para.length) blocks.push({ kind: 'p', text: para.join(' ') })
    if (list) blocks.push({ kind: 'list', items: list })
    if (box) blocks.push({ kind: 'box', lines: box })
    para = []
    list = null
    box = null
  }

  for (const raw of String(text || '').replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim()
    if (!line) {
      // a blank line ends a paragraph or a list; inside a box it keeps a gap
      if (box) box.push('')
      else flush()
      continue
    }
    if (line.startsWith('## ')) {
      flush()
      blocks.push({ kind: 'h', text: line.slice(3).trim() })
    } else if (line.startsWith('>')) {
      if (!box) {
        flush()
        box = []
      }
      box.push(line.replace(/^>\s?/, ''))
    } else if (/^[-•]\s+/.test(line)) {
      if (!list) {
        flush()
        list = []
      }
      list.push(line.replace(/^[-•]\s+/, ''))
    } else {
      if (list || box) flush()
      para.push(line)
    }
  }
  flush()
  // trailing blank lines inside a box are not shown
  for (const block of blocks) {
    if (block.kind === 'box') {
      while (block.lines.length && !block.lines[block.lines.length - 1]) block.lines.pop()
    }
  }
  return blocks
}

/** Groups a box's lines into paragraphs (a blank line between them). */
function boxParagraphs(lines) {
  const out = [[]]
  for (const line of lines) {
    if (line) out[out.length - 1].push(line)
    else if (out[out.length - 1].length) out.push([])
  }
  return out.filter((group) => group.length)
}

function LessonText({ text, id }) {
  const blocks = parseLessonText(text)
  if (!blocks.length) return null
  return (
    <div className="ltext" id={id}>
      {blocks.map((block, i) => {
        if (block.kind === 'h') return <h3 key={i}>{block.text}</h3>
        if (block.kind === 'list') {
          return (
            <ul key={i}>
              {block.items.map((item, j) => (
                <li key={j}>{item}</li>
              ))}
            </ul>
          )
        }
        if (block.kind === 'box') {
          return (
            <div key={i} className="ltext-box">
              {boxParagraphs(block.lines).map((group, j) => (
                <p key={j}>
                  {group.map((line, k) => (
                    <span key={k}>
                      {k ? <br /> : null}
                      {line}
                    </span>
                  ))}
                </p>
              ))}
            </div>
          )
        }
        return <p key={i}>{block.text}</p>
      })}
    </div>
  )
}

export default LessonText
