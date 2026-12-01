import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';

import { useMotion } from '../../core/animations';
import { whatsappUrl } from '../../core/data/links';
import { SectionNavService } from '../../core/navigation/section-nav.service';
import { WhatsappIconComponent } from '../icon/whatsapp-icon.component';

/**
 * Botão flutuante de WhatsApp. Aparece só depois que a hero sai da tela, para não cobrir o CTA dela.
 * Enquanto o número não for informado (TODO), leva para a seção de contato.
 *
 * Nitidez: posição e tamanhos em px inteiros, ícone em SVG preenchido, sombra curta e nenhum
 * `transform` em repouso. O efeito magnético foi retirado: deixava o botão em posições fracionadas.
 * Microinterações: elevação de 2 px no hover; no desktop, um rótulo desliza ao lado do círculo.
 * Na primeira aparição, um anel discreto se expande uma única vez (desligado com movimento reduzido).
 */
@Component({
  selector: 'app-whatsapp-fab',
  imports: [WhatsappIconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.is-visible]': 'visible()', '[class.is-first]': 'first()' },
  template: `
    @if (url; as href) {
      <a
        class="fab"
        [href]="href"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Conversar com a advogada pelo WhatsApp (abre em nova aba)"
        [attr.tabindex]="visible() ? null : -1"
      >
        <span class="fab__label" aria-hidden="true">{{ label }}</span>
        <span class="fab__circle"><app-whatsapp-icon [size]="24" /></span>
      </a>
    } @else {
      <a
        class="fab"
        [href]="nav.href('contato')"
        (click)="nav.go('contato', $event)"
        aria-label="Ir para o contato"
        [attr.tabindex]="visible() ? null : -1"
      >
        <span class="fab__label" aria-hidden="true">{{ label }}</span>
        <span class="fab__circle"><app-whatsapp-icon [size]="24" /></span>
      </a>
    }
  `,
  styles: `
    @use 'mixins' as *;

    :host {
      --fab-size: 56px;
      --fab-bg: var(--c-ink);
      --fab-shadow: 0 4px 14px rgb(0 0 0 / 15%);
      --fab-shadow-hover: 0 8px 20px rgb(0 0 0 / 18%);

      position: fixed;
      right: calc(20px + env(safe-area-inset-right));
      bottom: calc(20px + env(safe-area-inset-bottom));
      z-index: var(--z-fab);
      opacity: 0;
      visibility: hidden;
      transform: translateY(12px);
      pointer-events: none;
      transition:
        opacity 0.3s var(--ease-out),
        transform 0.3s var(--ease-out),
        visibility 0s linear 0.3s;

      @include up(lg) {
        --fab-size: 60px;
        right: calc(28px + env(safe-area-inset-right));
        bottom: calc(28px + env(safe-area-inset-bottom));
      }
    }

    // Em repouso, sem transform: o botão fica alinhado ao pixel.
    :host(.is-visible) {
      opacity: 1;
      visibility: visible;
      transform: none;
      pointer-events: auto;
      transition:
        opacity 0.3s var(--ease-out),
        transform 0.3s var(--ease-out),
        visibility 0s;
    }

    .fab {
      position: relative;
      display: block;
      color: #fff;
      text-decoration: none;
      border-radius: var(--radius-pill);
      transition: transform 0.2s var(--ease-out);

      &:focus-visible {
        outline: 2px solid var(--c-wine);
        outline-offset: 4px;
      }
    }

    .fab__circle {
      position: relative;
      display: grid;
      place-items: center;
      width: var(--fab-size);
      height: var(--fab-size);
      border-radius: 50%;
      background: var(--fab-bg);
      border: 1px solid rgb(246 241 234 / 22%);
      box-shadow: var(--fab-shadow);
      transition: box-shadow 0.2s var(--ease-out);
    }

    // Anel único da primeira aparição.
    .fab__circle::after {
      content: '';
      position: absolute;
      inset: -1px;
      border-radius: 50%;
      border: 2px solid var(--fab-bg);
      opacity: 0;
      pointer-events: none;
    }

    :host(.is-first) .fab__circle::after {
      animation: fab-ring 1.1s var(--ease-out) 0.35s 1 both;
    }

    // Rótulo que desliza ao lado do círculo (só desktop com mouse). No toque, fica oculto.
    .fab__label {
      display: none;
    }

    @media (min-width: 992px) and (hover: hover) and (pointer: fine) {
      .fab__label {
        display: block;
        position: absolute;
        top: 50%;
        right: calc(100% + 12px);
        padding: 10px 16px;
        border-radius: var(--radius-pill);
        background: var(--fab-bg);
        box-shadow: var(--fab-shadow);
        font-family: var(--font-sans);
        font-size: 14px;
        font-weight: 600;
        line-height: 20px;
        letter-spacing: 0.02em;
        white-space: nowrap;
        opacity: 0;
        transform: translate(8px, -50%); // altura 40px: -50% = -20px, inteiro
        pointer-events: none;
        transition:
          opacity 0.2s var(--ease-out),
          transform 0.2s var(--ease-out);
      }

      .fab:hover,
      .fab:focus-visible {
        .fab__label {
          opacity: 1;
          transform: translate(0, -50%);
        }
      }
    }

    @media (hover: hover) and (pointer: fine) {
      .fab:hover .fab__circle {
        box-shadow: var(--fab-shadow-hover);
      }

      .fab:hover {
        transform: translateY(-2px);
      }
    }

    .fab:focus-visible .fab__circle {
      box-shadow: var(--fab-shadow-hover);
    }

    @keyframes fab-ring {
      0% {
        opacity: 0.5;
        transform: scale(1);
      }
      100% {
        opacity: 0;
        transform: scale(1.35);
      }
    }

    @include reduced-motion {
      :host,
      :host(.is-visible),
      .fab,
      .fab__label {
        transition: none;
      }

      :host(.is-first) .fab__circle::after {
        animation: none;
      }

      .fab:hover {
        transform: none;
      }
    }
  `,
})
export class WhatsappFabComponent {
  protected readonly nav = inject(SectionNavService);
  protected readonly url = whatsappUrl();
  protected readonly label = 'Conversar pelo WhatsApp';
  protected readonly visible = signal(false);
  /** true só durante a primeira aparição (anel único). */
  protected readonly first = signal(false);

  constructor() {
    let shown = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const setVisible = (active: boolean): void => {
      this.visible.set(active);
      if (!active || shown) return;
      shown = true;
      this.first.set(true);
      timer = setTimeout(() => this.first.set(false), 1600);
    };

    useMotion(({ ScrollTrigger }) => {
      const hero = document.getElementById('inicio');
      // Só depois que a hero (e o CTA dela) praticamente saiu da tela.
      ScrollTrigger.create({
        trigger: hero ?? document.body,
        start: hero ? 'bottom 25%' : 600,
        end: 'max',
        onToggle: (self) => setVisible(self.isActive),
        onRefresh: (self) => setVisible(self.isActive),
      });
      return () => clearTimeout(timer);
    });
  }
}
