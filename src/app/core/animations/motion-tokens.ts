/**
 * Constantes de movimento (base: docs/clone-analysis.md §2, com as entradas encurtadas).
 * Mantenha em sincronia com as custom properties de src/styles/_tokens.scss.
 */

/** Durações de interações (hover, troca de estado). As entradas usam `ENTER`. */
export const DUR = { s: 0.4, m: 0.8, l: 1.2 } as const;
/** Stagger de interações de hover (text roll). */
export const STAGGER = 0.1;

/**
 * Entradas (reveals) curtas e fluidas. Nenhum texto espera mais de ~0,3 s para começar a aparecer.
 * - `dur` 0,6 s para blocos e linhas; `durShort` 0,45 s para fades; `durMax` 0,7 s para máscaras de imagem.
 * - `stagger` 0,06 s entre itens. Em splits por letra, o espalhamento total fica em `charsSpread`.
 * - `y`/`yMobile`: deslocamento vertical (px).
 * - `maxDelay`: teto do delay acumulado (delay + índice × stagger).
 * - `start`: o reveal começa quando o topo do elemento passa de 88% da altura da tela.
 */
export const ENTER = {
  dur: 0.6,
  durShort: 0.45,
  durMax: 0.7,
  stagger: 0.06,
  charsSpread: 0.35,
  y: 24,
  yMobile: 16,
  ease: 'power3.out',
  maxDelay: 0.3,
  start: 'top 88%',
} as const;

/** Suavização (s) dos scrubs: parallax e sequências seguem o scroll com leve atraso, sem pesar. */
export const SCRUB = 0.6;

/** Delay padrão dos reveals: começam assim que entram na tela. */
export const DELAY_REVEAL = 0;

/** Soma delay + índice × stagger, limitada a `ENTER.maxDelay`. */
export function enterDelay(delay: number, index = 0): number {
  return Math.min(ENTER.maxDelay, Math.max(0, delay + index * ENTER.stagger));
}

/** Breakpoints (px). `desktop` é o breakpoint do clone (992); `tablet` é o limite do AGENTS.md (768). */
export const BREAKPOINT = { tablet: 768, desktop: 992 } as const;

/**
 * Condições usadas em gsap.matchMedia(): as animações são recriadas quando qualquer uma muda.
 * `any` é sempre verdadeira. O GSAP só chama o setup quando ao menos uma condição bate, e sem ela
 * um celular comum (toque, < 768px, sem movimento reduzido) não bateria nenhuma e nada seria iniciado.
 */
export const MEDIA = {
  any: 'all',
  desktop: `(min-width: ${BREAKPOINT.desktop}px)`,
  tablet: `(min-width: ${BREAKPOINT.tablet}px)`,
  reduce: '(prefers-reduced-motion: reduce)',
  finePointer: '(hover: hover) and (pointer: fine)',
} as const;

export type MediaKey = keyof typeof MEDIA;

/** Celulares e tablets de toque: rolagem nativa, sem smooth scroll. */
export const TOUCH_MEDIA = '(hover: none) and (pointer: coarse)';

/** Easings do clone, registrados no GSAP via CustomEase com estes nomes. */
export const EASES = {
  InOut: '0.75,0,0.25,1',
  Out: '0.25,1,0.5,1',
  In: '0.5,0,0.75,0',
  Ease: '0.25,0.1,0.25,1',
  Write: '0.333,0,0.667,1',
  diveIn: '0.6,0,0,1',
  horScroll: '0.25,0,0.75,1',
} as const;

export type EaseName = keyof typeof EASES;

/**
 * Smooth scroll (Lenis) só para roda do mouse e trackpad. `lerp` 0,1 deixa a rolagem leve, sem o
 * "arrasto" da duração de 1,2 s do clone. Em telas de toque o Lenis nem é criado.
 */
export const LENIS_OPTIONS = {
  lerp: 0.1,
  smoothWheel: true,
} as const;

/** Duração (s) da rolagem programática até uma âncora com o Lenis. */
export const SCROLL_TO_DURATION = 1;
