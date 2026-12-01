import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { normalizePath } from 'vite';

const require = createRequire(import.meta.url);
const notoStylesheet = normalizePath(require.resolve('@fontsource-variable/noto-sans-tc'));
const sourceDirectory = new URL('../src/', import.meta.url);

function classroomCodePoints() {
  const files = [new URL('../index.html', import.meta.url)];
  for (const name of readdirSync(sourceDirectory)) {
    if (/\.(js|css)$/.test(name)) files.push(new URL(name, sourceDirectory));
  }

  const codePoints = new Set();
  for (const file of files) {
    for (const character of readFileSync(file, 'utf8')) codePoints.add(character.codePointAt(0));
  }
  return [...codePoints];
}

function intersects(value, codePoints) {
  const [, lower, upper] = /^U\+([\da-f?]+)(?:-([\da-f]+))?$/i.exec(value.trim()) ?? [];
  if (!lower) return true;
  const start = Number.parseInt(lower.replaceAll('?', '0'), 16);
  const end = Number.parseInt(upper ?? lower.replaceAll('?', 'f'), 16);
  return codePoints.some((codePoint) => codePoint >= start && codePoint <= end);
}

export function classroomFonts() {
  return {
    name: 'classroom-fonts',
    apply: 'build',
    enforce: 'pre',
    transform(css, id) {
      if (normalizePath(id.split('?')[0]) !== notoStylesheet) return;

      const codePoints = classroomCodePoints();
      return css.replace(/@font-face\s*\{[^}]*\}/g, (face) => {
        const ranges = /unicode-range:\s*([^;]+);/.exec(face)?.[1];
        if (!ranges) return face;
        return ranges.split(',').some((range) => intersects(range, codePoints)) ? face : '';
      });
    },
  };
}
