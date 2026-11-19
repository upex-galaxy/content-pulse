import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';

import { ChoiceGroup } from './choice-group';

describe('ChoiceGroup', () => {
  it('keeps a solid focus outline after class merging', () => {
    const html = renderToStaticMarkup(
      <ChoiceGroup name="theme" label="Theme" value="light" options={[{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} onChange={() => {}} testId="theme" />,
    );
    expect(html).toContain('has-[:focus-visible]:[outline-style:solid]');
    expect(html).toContain('has-[:focus-visible]:outline-2');
    expect(html).toContain('role="radiogroup"');
  });
});
