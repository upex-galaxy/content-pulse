import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { CardTitle } from '../ui/card';
import { KpiTile } from './kpi-tile';

describe('heading levels under the page h1', () => {
  it('renders CardTitle as h2', () => {
    const html = renderToStaticMarkup(<CardTitle>Top posts</CardTitle>);
    expect(html).toContain('<h2');
    expect(html).toContain('text-h3');
    expect(html).not.toContain('<h3');
  });

  it('renders the KpiTile label as h2 and lets the comparison wrap', () => {
    const html = renderToStaticMarkup(<KpiTile label="Views" value="1" delta={1} deltaText="+1%" comparison="vs previous 30 days" />);
    expect(html).toContain('<h2');
    expect(html).not.toContain('<h3');
    expect(html).not.toMatch(/class="[^"]*truncate[^"]*">vs previous/);
  });
});
