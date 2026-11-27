import { Directive, input, numberAttribute } from '@angular/core';

import { DELAY_REVEAL, ENTER, enterDelay } from './motion-tokens';
import { revealOnEnter, useMotion } from './use-motion';

export type RevealType = 'up' | 'line' | 'fade';

/**
 * Reveal de bloco ao entrar na viewport. Port de `animateCtn` (R-CTN) e `animateLine` (R-LINE),
 * com entradas encurtadas (ver `ENTER`). Disparo único via IntersectionObserver (ver `revealOnEnter`).
 *
 * @example <div appReveal>…</div>
 * @example <ul appReveal revealChildren="li">…</ul>   (stagger entre os filhos)
 * @example <hr appReveal="line" />
 */
@Directive({
  selector: '[appReveal]',
  host: { 'data-anim': '' },
})
export class RevealDirective {
  readonly type = input<RevealType, RevealType | ''>('up', {
    alias: 'appReveal',
    transform: (v) => v || 'up',
  });
  readonly revealDelay = input(DELAY_REVEAL, { transform: numberAttribute });
  /** Posição no grupo: soma `index × stagger` ao delay (como os grupos `[data-scroll-reveal="w"]` do clone). */
  readonly revealIndex = input(0, { transform: numberAttribute });
  /** Seletor de filhos que recebem o stagger, em vez do próprio host. */
  readonly revealChildren = input<string>();
  readonly revealStart = input<string>(ENTER.start);

  constructor() {
    useMotion((scope) => {
      const { gsap, el, desktop, reduced, show } = scope;
      const selector = this.revealChildren();
      const targets = selector ? Array.from(el.querySelectorAll<HTMLElement>(selector)) : [el];
      if (reduced || targets.length === 0) return show();

      const type = this.type();
      const from =
        type === 'line'
          ? { clipPath: 'inset(0% 0% 100% 0%)' }
          : type === 'fade'
            ? { opacity: 0 }
            : { opacity: 0, y: desktop ? ENTER.y : ENTER.yMobile };
      const to =
        type === 'line'
          ? { clipPath: 'inset(0% 0% 0% 0%)' }
          : type === 'fade'
            ? { opacity: 1 }
            : { opacity: 1, y: 0 };

      return revealOnEnter(scope, { start: this.revealStart() }, () => {
        gsap.fromTo(targets, from, {
          ...to,
          duration: type === 'fade' ? ENTER.durShort : ENTER.dur,
          ease: ENTER.ease,
          delay: enterDelay(this.revealDelay(), this.revealIndex()),
          stagger: ENTER.stagger,
          clearProps: type === 'line' ? 'clipPath' : 'transform',
        });
        show();
      });
    });
  }
}
