/** Read-only query for header/navigation geometry (specs/102-e2e-wiring T208, CQS). */
import type { SiteHeaderCapability } from '@capabilities/ui/site-header';
import type { Box, Viewport } from '@domain/geometry';

export type LayoutView = {
  readonly viewport: Viewport;
  readonly bookLink: Box | null;
  readonly logo: Box | null;
  readonly reportLink: Box | null;
};

export class LayoutQuery {
  private readonly header: SiteHeaderCapability;

  constructor(header: SiteHeaderCapability) {
    this.header = header;
  }

  async read(): Promise<LayoutView> {
    return this.header.readLayout();
  }
}
