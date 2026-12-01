import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { BgShiftDirective, MagneticDirective, PinSectionDirective } from '../../core/animations';
import { HERO, PROFILE } from '../../core/data/site-content';
import { SectionNavService } from '../../core/navigation/section-nav.service';
import { IconComponent } from '../../shared/icon/icon.component';

/**
 * Hero. Animações (docs/clone-analysis.md §4):
 * - entrada 100% CSS (hero.component.scss, `[data-hero-in]`): começa na primeira pintura, sem esperar o
 *   bundle, em 0,6 s com escalonamento de 0,06 s. O conteúdo nunca fica oculto à espera do JS, e a
 *   animação não atrasa o LCP. Só roda com `html.js-anim` (ou seja, sem movimento reduzido);
 * - foto: "assenta" (scale 1.04 → 1) na mesma entrada CSS. Sem clip-path, para pintar logo e servir de LCP;
 * - scroll: S-HERO (`heroDive`), em que o texto sobe e a foto dá zoom, só desktop.
 */
@Component({
  selector: 'app-hero',
  imports: [NgOptimizedImage, IconComponent, BgShiftDirective, MagneticDirective, PinSectionDirective],
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroComponent {
  protected readonly nav = inject(SectionNavService);
  protected readonly hero = HERO;
  protected readonly profile = PROFILE;
  protected readonly title = `${HERO.titleLead} ${HERO.titleAccent}`;
}
