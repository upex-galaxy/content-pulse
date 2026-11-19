import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { DisabledNotice } from './disabled-notice';

describe('DisabledNotice', () => {
  it('says the platform is disabled and links to settings', () => {
    const html = renderToStaticMarkup(<DisabledNotice label="LinkedIn" />);
    expect(html).toContain('LinkedIn is disabled');
    expect(html).toContain('href="/settings"');
    expect(html).toContain('data-testid="platform-disabled-notice"');
  });
});
