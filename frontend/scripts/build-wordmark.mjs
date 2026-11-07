// Turns a word into one SVG path per letter, for the hero wordmark that draws itself in.
//
// Usage (opentype.js is only needed while generating, so it isn't a project dependency):
//   mkdir -p /tmp/wordmark && cd /tmp/wordmark && npm i opentype.js@1.3.4
//   node <repo>/frontend/scripts/build-wordmark.mjs BarlowCondensed-ExtraBold.ttf REVIVALS > <repo>/frontend/components/iylc/wordmark-glyphs.ts
// Run it from the folder where opentype.js is installed. The font is Barlow Condensed ExtraBold from
// https://github.com/google/fonts/tree/main/ofl/barlowcondensed (SIL Open Font License).
//
// Each letter's outline is re-started at a different point and some run backwards, so when the
// strokes are traced in, every letter begins somewhere new instead of all starting top-left.
import { createRequire } from 'node:module';

const require = createRequire(`${process.cwd()}/`);
const opentype = require('opentype.js');

const [fontPath, text = 'REVIVALS'] = process.argv.slice(2);
if (!fontPath) {
  console.error('Usage: node build-wordmark.mjs <font.ttf> <TEXT>');
  process.exit(1);
}

const font = opentype.loadSync(fontPath);
const unitsPerEm = font.unitsPerEm;
const tracking = -0.02 * unitsPerEm; // matches tracking-[-0.02em] on the old HTML wordmark
// Where on its outline each letter starts (0–1) and whether it runs backwards. Varied on purpose.
// Where each letter starts tracing, as a spot in its own box (x, y from the top-left, 0–1), and whether it
// runs backwards. For REVIVALS: R from the foot of its leg, E from its middle arm, V from its point, I from
// the bottom-left, the second V from the top-right, A from its apex, L from the end of its foot, S from its left side.
const starts = [[[1, 1], false], [[1, 0.5], true], [[0.5, 1], false], [[0, 1], true], [[1, 0], true], [[0.5, 0], false], [[1, 1], true], [[0, 0.5], false], [[0.5, 0.5], true]];

const round = (value) => Math.round(value * 10) / 10;

function contoursOf(commands) {
  const contours = [];
  let current = null;
  for (const command of commands) {
    if (command.type === 'M') {
      current = { start: [command.x, command.y], segments: [] };
      contours.push(current);
    } else if (command.type === 'Z') {
      const last = current.segments.at(-1);
      const end = last ? last.to : current.start;
      // Make the closing line explicit so the contour can be re-started anywhere.
      if (Math.hypot(end[0] - current.start[0], end[1] - current.start[1]) > 0.01) current.segments.push({ type: 'L', to: current.start, controls: [] });
    } else {
      const controls = command.type === 'Q' ? [[command.x1, command.y1]] : command.type === 'C' ? [[command.x1, command.y1], [command.x2, command.y2]] : [];
      const from = current.segments.at(-1)?.to ?? current.start;
      // Skip zero-length lines: they add nothing to the outline.
      if (command.type === 'L' && Math.hypot(command.x - from[0], command.y - from[1]) < 0.01) continue;
      current.segments.push({ type: command.type, to: [command.x, command.y], controls });
    }
  }
  return contours;
}

function restart({ start, segments }, target, reverse) {
  // Point i is where segment i-1 ends; point 0 is the contour's start.
  const points = [start, ...segments.map((segment) => segment.to)];
  let ordered = segments.map((segment, index) => ({ ...segment, from: points[index] }));
  if (reverse) {
    ordered = ordered.reverse().map((segment) => ({ type: segment.type, from: segment.to, to: segment.from, controls: [...segment.controls].reverse() }));
  }
  // Start from the point on this contour nearest the target spot.
  const distances = ordered.map(({ from }) => Math.hypot(from[0] - target[0], from[1] - target[1]));
  const offset = distances.indexOf(Math.min(...distances));
  ordered = [...ordered.slice(offset), ...ordered.slice(0, offset)];
  const parts = [`M${round(ordered[0].from[0])} ${round(ordered[0].from[1])}`];
  for (const segment of ordered) {
    const coordinates = [...segment.controls, segment.to].map(([x, y]) => `${round(x)} ${round(y)}`).join(' ');
    parts.push(`${segment.type}${coordinates}`);
  }
  return `${parts.join('')}Z`;
}

const glyphs = font.stringToGlyphs(text);
let x = 0;
let minX = Infinity;
let minY = Infinity;
let maxX = -Infinity;
let maxY = -Infinity;
const letters = glyphs.map((glyph, index) => {
  const path = glyph.getPath(x, 0, unitsPerEm);
  const box = path.getBoundingBox();
  minX = Math.min(minX, box.x1);
  minY = Math.min(minY, box.y1);
  maxX = Math.max(maxX, box.x2);
  maxY = Math.max(maxY, box.y2);
  const [[spotX, spotY], reverse] = starts[index % starts.length];
  const target = [box.x1 + (box.x2 - box.x1) * spotX, box.y1 + (box.y2 - box.y1) * spotY];
  const d = contoursOf(path.commands).map((contour) => restart(contour, target, reverse)).join('');
  const next = glyphs[index + 1];
  x += glyph.advanceWidth + (next ? font.getKerningValue(glyph, next) : 0) + tracking;
  return { char: text[index], d };
});

const pad = 8; // room for the tracing stroke
const viewBox = [minX - pad, minY - pad, maxX - minX + pad * 2, maxY - minY + pad * 2].map(round);

console.log(`// Generated by scripts/build-wordmark.mjs from Barlow Condensed ExtraBold (SIL Open Font License). Don't edit by hand.
export const wordmark = {
  text: ${JSON.stringify(text)},
  viewBox: '${viewBox.join(' ')}',
  // Width and height in em of the font size the wordmark replaces, so it can be sized like the text was.
  widthEm: ${round((viewBox[2] / unitsPerEm) * 1000) / 1000},
  heightEm: ${round((viewBox[3] / unitsPerEm) * 1000) / 1000},
  letters: ${JSON.stringify(letters, null, 2).replace(/\n/g, '\n  ')},
};`);
