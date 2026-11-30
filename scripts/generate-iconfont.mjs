import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildIconNameModule, buildSprite, readIconfontArchive } from './iconfont-tools.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const iconfontArchiveName = 'design-assets/iconfont/ssx-design-5242145-2026-11-19-226.zip';

function buildLocalSvgCatalog() {
  const paths = readdirSync(resolve(root, 'public'), { recursive: true })
    .map(path => path.split(sep).join('/'))
    .filter(path => path.endsWith('.svg') && !path.startsWith('iconfont/'))
    .sort();
  const lines = paths.map(path => `  ${JSON.stringify(path)},`);
  return [
    '/* 此文件由 scripts/generate-iconfont.mjs 自动生成，请勿手工修改。 */',
    'export const localSvgPaths = [',
    ...lines,
    '] as const;',
    '',
  ].join('\n');
}

export function createIconfontOutputs() {
  const archive = resolve(root, iconfontArchiveName);
  const { metadata, symbolSource } = readIconfontArchive(archive);
  return {
    'public/iconfont/ssx-design.symbol.svg': buildSprite(symbolSource, metadata),
    'public/iconfont/iconfont.json': `${JSON.stringify(metadata, null, 2)}\n`,
    'src/components/ui/Icon/icon-names.generated.ts': buildIconNameModule(metadata),
    'src/handoff/local-svg-catalog.generated.ts': buildLocalSvgCatalog(),
    'public/downloads/ssx-design-5242145.zip': readFileSync(archive),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [name, content] of Object.entries(createIconfontOutputs())) {
    const path = resolve(root, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
    console.log(`已生成 ${name}`);
  }
}
