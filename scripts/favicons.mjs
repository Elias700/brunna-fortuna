/**
 * Favicons a partir do monograma "BF" (media-src/fundo-tranparente.png, o maior original disponível).
 * Não há SVG vetorial do monograma: as versões são rasterizadas a partir desse PNG, sem redesenho.
 * O monograma é "chapado" numa cor sólida (a mesma técnica do logo-ink do site) usando o canal alfa
 * do original, porque o dourado metálico vira um borrão em 16 e 32 px.
 *
 * Saídas (public/):
 *  - favicon.ico                 16, 32 e 48 px — monograma azul-marinho sobre quadrado creme arredondado
 *  - favicon.svg                 o mesmo, e no modo escuro troca para dourado claro sobre azul-marinho
 *  - apple-touch-icon.png        180 px, fundo creme com margem interna (o iOS arredonda os cantos)
 *  - icons/icon-192.png, icons/icon-512.png
 *  - icons/icon-maskable-512.png fundo creme sangrando, monograma dentro da área segura (círculo de 80%)
 *
 * Uso: npm run favicons   (também roda dentro de `npm run images`)
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const LOGO = path.join(ROOT, 'media-src', 'fundo-tranparente.png');
const PUBLIC = path.join(ROOT, 'public');

const CREAM = '#f6f1ea'; // --c-paper
const INK = '#0e1a2b'; // --c-ink
const GOLD_LIGHT = '#d4b781'; // --c-gold-light

/** Monograma recortado e chapado em `color` (silhueta pelo alfa do original). */
async function flatMark(color) {
  const trimmed = await sharp(LOGO).trim({ threshold: 1 }).png().toBuffer();
  const { width, height } = await sharp(trimmed).metadata();
  const alpha = await sharp(trimmed).extractChannel('alpha').toBuffer();
  return sharp({ create: { width, height, channels: 3, background: color } }).joinChannel(alpha).png().toBuffer();
}

/** Quadrado `size`×`size` com fundo `bg` (cantos `radius`) e o monograma centralizado com margem `pad`. */
async function tile(mark, size, { bg, pad, radius = 0 }) {
  const inner = Math.round(size * (1 - pad * 2));
  const resized = await sharp(mark).resize({ width: inner, height: inner, fit: 'inside', kernel: 'lanczos3' }).toBuffer();
  const base = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${radius}" fill="${bg}"/></svg>`,
  );
  return sharp(base).composite([{ input: resized, gravity: 'center' }]).png({ compressionLevel: 9 }).toBuffer();
}

/** ICO com PNGs embutidos (aceito por todos os navegadores atuais). */
function toIco(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  let offset = 6 + 16 * pngs.length;
  const dir = pngs.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...dir, ...pngs.map((p) => p.data)]);
}

export async function generateFavicons() {
  const ink = await flatMark(INK);
  const gold = await flatMark(GOLD_LIGHT);
  const icons = path.join(PUBLIC, 'icons');
  await mkdir(icons, { recursive: true });

  // .ico: margem pequena para o monograma ocupar o máximo em 16 px.
  const ico = [];
  for (const size of [16, 32, 48]) {
    ico.push({ size, data: await tile(ink, size, { bg: CREAM, pad: 0.04, radius: Math.round(size * 0.2) }) });
  }
  await writeFile(path.join(PUBLIC, 'favicon.ico'), toIco(ico));

  // .svg: quadrado vetorial + monograma em PNG transparente (96 px, nítido até DPR 3 numa aba de 32 px).
  const markPng = async (m) => (await sharp(m).resize({ width: 92, height: 92, fit: 'inside', kernel: 'lanczos3' }).png({ compressionLevel: 9 }).toBuffer()).toString('base64');
  const { width: mw, height: mh } = await sharp(await sharp(ink).resize({ width: 92, height: 92, fit: 'inside' }).toBuffer()).metadata();
  const x = (96 - mw) / 2;
  const y = (96 - mh) / 2;
  const img = (cls, b64) =>
    `<image class="${cls}" x="${x}" y="${y}" width="${mw}" height="${mh}" href="data:image/png;base64,${b64}"/>`;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">` +
    `<style>.bg{fill:${CREAM}}.dark{display:none}` +
    `@media (prefers-color-scheme:dark){.bg{fill:${INK}}.light{display:none}.dark{display:inline}}</style>` +
    `<rect class="bg" width="96" height="96" rx="19"/>` +
    img('light', await markPng(ink)) +
    img('dark', await markPng(gold)) +
    `</svg>\n`;
  await writeFile(path.join(PUBLIC, 'favicon.svg'), svg);

  // Ícones de tela inicial: fundo creme sólido (o sistema aplica a própria máscara), margem interna.
  await writeFile(path.join(PUBLIC, 'apple-touch-icon.png'), await tile(ink, 180, { bg: CREAM, pad: 0.16 }));
  await writeFile(path.join(icons, 'icon-192.png'), await tile(ink, 192, { bg: CREAM, pad: 0.14 }));
  await writeFile(path.join(icons, 'icon-512.png'), await tile(ink, 512, { bg: CREAM, pad: 0.14 }));
  // Maskable: o conteúdo precisa caber no círculo central de 80%. Monograma com 56% da largura.
  await writeFile(path.join(icons, 'icon-maskable-512.png'), await tile(ink, 512, { bg: CREAM, pad: 0.22 }));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await generateFavicons();
  console.log('favicons gerados em public/');
}
