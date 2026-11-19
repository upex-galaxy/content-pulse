import { describe, expect, it } from 'bun:test';

import { draftFromRule, newRuleDraft, summarizeRule, validateRuleDraft } from './rule-model';

const defaults = { windowDays: 14, condition: 'above' as const };

function draft(patch: Partial<ReturnType<typeof newRuleDraft>>) {
  return { ...newRuleDraft(defaults), metric: 'completionRate' as const, platform: 'tiktok' as const, threshold: '10', ...patch };
}

describe('newRuleDraft', () => {
  it('starts from the alert defaults in settings', () => {
    const value = newRuleDraft(defaults);
    expect(value.windowDays).toBe('14');
    expect(value.condition).toBe('above');
    expect(value.enabled).toBe(true);
    expect(value.threshold).toBe('');
  });
});

describe('validateRuleDraft', () => {
  it('accepts the change rule from the story', () => {
    const result = validateRuleDraft(draft({ condition: 'change', threshold: '-20', windowDays: '7' }), 'r1');
    expect(result.errors).toEqual({});
    expect(result.rule).toEqual({ id: 'r1', metric: 'completionRate', platform: 'tiktok', condition: 'change', threshold: -20, windowDays: 7, enabled: true });
  });

  it('refuses an empty threshold', () => {
    const result = validateRuleDraft(draft({ threshold: '' }), 'r1');
    expect(result.rule).toBeNull();
    expect(result.errors.threshold).toBe('Enter a number');
  });

  it('refuses a threshold that is not a number', () => {
    expect(validateRuleDraft(draft({ threshold: 'abc' }), 'r1').errors.threshold).toBe('Enter a number');
    expect(validateRuleDraft(draft({ threshold: 'Infinity' }), 'r1').errors.threshold).toBe('Enter a number');
  });

  it('refuses windows outside 1 to 90 days', () => {
    expect(validateRuleDraft(draft({ windowDays: '0' }), 'r1').errors.windowDays).toBe('Use a window from 1 to 90 days');
    expect(validateRuleDraft(draft({ windowDays: '120' }), 'r1').errors.windowDays).toBe('Use a window from 1 to 90 days');
    expect(validateRuleDraft(draft({ windowDays: '2.5' }), 'r1').errors.windowDays).toBe('Use a window from 1 to 90 days');
    expect(validateRuleDraft(draft({ windowDays: '' }), 'r1').errors.windowDays).toBe('Use a window from 1 to 90 days');
  });

  it('accepts the window limits', () => {
    expect(validateRuleDraft(draft({ windowDays: '1' }), 'r1').rule?.windowDays).toBe(1);
    expect(validateRuleDraft(draft({ windowDays: '90' }), 'r1').rule?.windowDays).toBe(90);
  });

  it('requires a positive threshold for above and below', () => {
    expect(validateRuleDraft(draft({ condition: 'above', threshold: '-5' }), 'r1').errors.threshold).toBe('Threshold must be greater than 0');
    expect(validateRuleDraft(draft({ condition: 'below', threshold: '0' }), 'r1').errors.threshold).toBe('Threshold must be greater than 0');
  });

  it('allows negative and positive change thresholds but not zero', () => {
    expect(validateRuleDraft(draft({ condition: 'change', threshold: '35' }), 'r1').errors).toEqual({});
    expect(validateRuleDraft(draft({ condition: 'change', threshold: '0' }), 'r1').errors.threshold).toBe('Use a change other than 0');
  });

  it('stores percent metrics as a ratio for above and below', () => {
    const result = validateRuleDraft(draft({ metric: 'engagementRate', condition: 'below', threshold: '4' }), 'r1');
    expect(result.rule?.threshold).toBeCloseTo(0.04, 10);
  });

  it('keeps the percent as typed for change rules on percent metrics', () => {
    const result = validateRuleDraft(draft({ metric: 'engagementRate', condition: 'change', threshold: '-20' }), 'r1');
    expect(result.rule?.threshold).toBe(-20);
  });

  it('reports every invalid field at once', () => {
    const result = validateRuleDraft(draft({ threshold: 'x', windowDays: '0' }), 'r1');
    expect(Object.keys(result.errors).sort()).toEqual(['threshold', 'windowDays']);
  });
});

describe('draftFromRule', () => {
  it('round-trips a percent rule without float noise', () => {
    const rule = { id: 'r1', metric: 'engagementRate' as const, platform: 'instagram' as const, condition: 'below' as const, threshold: 0.04, windowDays: 7, enabled: false };
    const value = draftFromRule(rule);
    expect(value.threshold).toBe('4');
    expect(validateRuleDraft(value, 'r1').rule?.threshold).toBeCloseTo(0.04, 10);
    expect(value.enabled).toBe(false);
  });
});

describe('summarizeRule', () => {
  it('describes a falling change', () => {
    const text = summarizeRule({ id: 'r', metric: 'reach', platform: 'all', condition: 'change', threshold: -20, windowDays: 7, enabled: true });
    expect(text).toBe('Reach on all platforms falls 20% or more over 7 days');
  });

  it('describes a rising change on one platform', () => {
    const text = summarizeRule({ id: 'r', metric: 'views', platform: 'tiktok', condition: 'change', threshold: 80, windowDays: 1, enabled: true });
    expect(text).toBe('Views on TikTok rises 80% or more over 1 day');
  });

  it('describes a percent threshold', () => {
    const text = summarizeRule({ id: 'r', metric: 'engagementRate', platform: 'instagram', condition: 'below', threshold: 0.04, windowDays: 7, enabled: true });
    expect(text).toBe('Engagement rate on Instagram is below 4% over 7 days');
  });
});
