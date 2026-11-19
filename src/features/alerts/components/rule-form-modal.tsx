'use client';

import type { AlertRule } from '@adapters/mock-data';
import type { AlertCondition } from '@platform/settings';
import type { FormEvent } from 'react';

import type { RuleDraft, RuleDraftErrors } from '../rule-model';

import { METRICS } from '@adapters/mock-data';
import { Modal } from '@platform/kit/overlays';
import { PLATFORM_IDS, PLATFORM_LABELS } from '@platform/platforms';
import { Button } from '@platform/ui/button';
import { Input } from '@platform/ui/input';
import { Label } from '@platform/ui/label';
import { Select } from '@platform/ui/select';
import { useId, useState } from 'react';

import { thresholdUnit, validateRuleDraft } from '../rule-model';

const CONDITION_LABELS: Record<AlertCondition, string> = {
  above: 'Above a value',
  below: 'Below a value',
  change: 'Changes by a percent',
};

export interface RuleFormModalProps {
  open: boolean
  title: string
  initial: RuleDraft
  ruleId: string
  onClose: () => void
  onSave: (rule: AlertRule) => void
}

function FieldError({ id, message, testId }: { id: string, message?: string, testId: string }) {
  if (!message) {
    return null;
  }
  return <p id={id} data-testid={testId} className="text-caption text-error-strong">{message}</p>;
}

function RuleForm({ initial, ruleId, formId, onSave }: Pick<RuleFormModalProps, 'initial' | 'ruleId' | 'onSave'> & { formId: string }) {
  const [draft, setDraft] = useState<RuleDraft>(initial);
  const [errors, setErrors] = useState<RuleDraftErrors>({});
  const baseId = useId();
  const unit = thresholdUnit(draft.metric, draft.condition);
  const patch = (next: Partial<RuleDraft>) => setDraft(current => ({ ...current, ...next }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateRuleDraft(draft, ruleId);
    setErrors(result.errors);
    if (result.rule) {
      onSave(result.rule);
    }
  };

  return (
    <form id={formId} noValidate onSubmit={submit} data-testid="rule-form" className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${baseId}-metric`}>Metric</Label>
        <Select id={`${baseId}-metric`} data-testid="rule-metric" value={draft.metric} onChange={event => patch({ metric: event.target.value as RuleDraft['metric'] })}>
          {METRICS.map(metric => <option key={metric.id} value={metric.id}>{metric.label}</option>)}
        </Select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${baseId}-platform`}>Platform</Label>
        <Select id={`${baseId}-platform`} data-testid="rule-platform" value={draft.platform} onChange={event => patch({ platform: event.target.value as RuleDraft['platform'] })}>
          <option value="all">All platforms</option>
          {PLATFORM_IDS.map(id => <option key={id} value={id}>{PLATFORM_LABELS[id]}</option>)}
        </Select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${baseId}-condition`}>Condition</Label>
          <Select id={`${baseId}-condition`} data-testid="rule-condition" value={draft.condition} onChange={event => patch({ condition: event.target.value as AlertCondition })}>
            {(Object.keys(CONDITION_LABELS) as AlertCondition[]).map(id => <option key={id} value={id}>{CONDITION_LABELS[id]}</option>)}
          </Select>
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={`${baseId}-threshold`}>{unit ? `Threshold (${unit})` : 'Threshold'}</Label>
          <Input
            id={`${baseId}-threshold`}
            data-testid="rule-threshold"
            inputMode="decimal"
            autoComplete="off"
            value={draft.threshold}
            aria-invalid={errors.threshold ? true : undefined}
            aria-describedby={errors.threshold ? `${baseId}-threshold-error` : undefined}
            onChange={event => patch({ threshold: event.target.value })}
          />
          <FieldError id={`${baseId}-threshold-error`} message={errors.threshold} testId="rule-threshold-error" />
        </div>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${baseId}-window`}>Window (days)</Label>
        <Input
          id={`${baseId}-window`}
          data-testid="rule-window"
          inputMode="numeric"
          autoComplete="off"
          value={draft.windowDays}
          aria-invalid={errors.windowDays ? true : undefined}
          aria-describedby={errors.windowDays ? `${baseId}-window-error` : `${baseId}-window-hint`}
          onChange={event => patch({ windowDays: event.target.value })}
        />
        <p id={`${baseId}-window-hint`} className="text-caption text-muted-foreground">The metric is measured over this many days, from 1 to 90.</p>
        <FieldError id={`${baseId}-window-error`} message={errors.windowDays} testId="rule-window-error" />
      </div>
      <label className="flex items-center gap-2 text-body-sm text-foreground">
        <input
          type="checkbox"
          data-testid="rule-enabled"
          checked={draft.enabled}
          onChange={event => patch({ enabled: event.target.checked })}
          className="size-4 accent-primary"
        />
        Rule is enabled
      </label>
    </form>
  );
}

export function RuleFormModal({ open, title, initial, ruleId, onClose, onSave }: RuleFormModalProps) {
  const formId = useId();
  return (
    <Modal
      open={open}
      onOpenChange={next => !next && onClose()}
      title={title}
      description="Alerts appear when the metric crosses your threshold within the window."
      footer={(
        <>
          <Button variant="secondary" onClick={onClose} data-testid="rule-cancel">Cancel</Button>
          <Button variant="primary" type="submit" form={formId} data-testid="rule-save">Save rule</Button>
        </>
      )}
    >
      {open && <RuleForm key={ruleId} formId={formId} initial={initial} ruleId={ruleId} onSave={onSave} />}
    </Modal>
  );
}
