/**
 * The allow-list for logo markup: plain shapes with their geometry and paint, nothing else. One rule for
 * scripts/export-stack-icons.mjs, before it writes content/stack-icons.ts, and for TC-135, which checks
 * the generated file (docs/DECISIONS.md 2026-12-31).
 */
const ELEMENTS = new Set(['path', 'g', 'rect', 'circle', 'ellipse', 'line', 'polygon', 'polyline'])

const ATTRIBUTES = new Set([
  // Geometry
  ...['d', 'x', 'y', 'width', 'height', 'rx', 'ry', 'cx', 'cy', 'r'],
  ...['x1', 'y1', 'x2', 'y2', 'points', 'transform'],
  // Presentation
  ...['fill', 'fill-rule', 'clip-rule', 'opacity', 'fill-opacity'],
  ...['stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'],
  ...['stroke-dasharray', 'stroke-miterlimit'],
])

/** `&` and `\` too: an XML entity or a CSS escape could spell the other three. */
const FORBIDDEN_IN_VALUE = /[<&\\]|url\(|javascript:/i

/** One tag, `<name a="b">`, `<name a="b"/>` or `</name>`: double quotes only, no space around `=`. */
const TAG = /<(\/?)([^\s<>/="']+)((?:\s+[^\s<>/="']+="[^"]*")*)\s*(\/?)>/y
const ATTRIBUTE = /([^\s<>/="']+)="([^"]*)"/g

/**
 * @param {string} markup inner SVG markup of one logo
 * @returns {string | null} why it is refused, or null if every part of it is on the list
 */
export function svgMarkupProblem(markup) {
  if (!markup) return 'no markup'
  const open = []
  let at = 0
  while (at < markup.length) {
    TAG.lastIndex = at
    const tag = TAG.exec(markup)
    if (!tag) return `unexpected markup at ${JSON.stringify(markup.slice(at, at + 40))}`
    at = TAG.lastIndex
    const [, closing, element, attributes, selfClosing] = tag
    if (!ELEMENTS.has(element)) return `element "${element}" is not on the list`
    if (closing) {
      if (attributes || selfClosing || open.pop() !== element) return `unexpected </${element}>`
      continue
    }
    for (const [, name, value] of attributes.matchAll(ATTRIBUTE)) {
      if (!ATTRIBUTES.has(name)) return `attribute "${name}" is not on the list`
      if (FORBIDDEN_IN_VALUE.test(value)) return `attribute "${name}" has a forbidden value`
    }
    if (!selfClosing) open.push(element)
  }
  return open.length ? `<${open.at(-1)}> is not closed` : null
}
