'use client';

import type { AlertRule } from '@adapters/mock-data';

import { PlatformChip } from '@platform/kit/platform-chip';
import { EmptyState } from '@platform/kit/states';
import { Button } from '@platform/ui/button';
import { Card, CardDescription, CardHeader } from '@platform/ui/card';
import { Pencil, Trash2 } from 'lucide-react';
import { useId } from 'react';

import { summarizeRule } from '../rule-model';
import { RuleSwitch } from './rule-switch';

export interface RulesPanelProps {
  rules: readonly AlertRule[]
  onToggle: (id: string, enabled: boolean) => void
  onEdit: (rule: AlertRule) => void
  onDelete: (rule: AlertRule) => void
  onNew: () => void
}

function RuleRow({ rule, onToggle, onEdit, onDelete }: Omit<RulesPanelProps, 'rules' | 'onNew'> & { rule: AlertRule }) {
  const summary = summarizeRule(rule);
  return (
    <li data-testid="rule-row" data-rule-id={rule.id} data-enabled={rule.enabled} className="flex items-start gap-3 border-t border-border px-4 py-3 first:border-t-0">
      <div className="pt-0.5">
        <RuleSwitch checked={rule.enabled} onChange={enabled => onToggle(rule.id, enabled)} label={`Enable rule: ${summary}`} testId="rule-enabled-switch" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <p className={rule.enabled ? 'text-body-sm text-foreground' : 'text-body-sm text-muted-foreground'}>{summary}</p>
        <div className="flex flex-wrap items-center gap-2">
          {rule.platform !== 'all' && <PlatformChip platform={rule.platform} />}
          <span data-testid="rule-status" className="text-caption text-muted-foreground">{rule.enabled ? 'Enabled' : 'Disabled'}</span>
        </div>
      </div>
      <div className="flex shrink-0 items-center">
        <Button variant="quiet" size="icon" aria-label={`Edit rule: ${summary}`} data-testid="rule-edit" onClick={() => onEdit(rule)}>
          <Pencil aria-hidden />
        </Button>
        <Button variant="quiet" size="icon" aria-label={`Delete rule: ${summary}`} data-testid="rule-delete" onClick={() => onDelete(rule)}>
          <Trash2 aria-hidden />
        </Button>
      </div>
    </li>
  );
}

export function RulesPanel({ rules, onNew, ...handlers }: RulesPanelProps) {
  const titleId = useId();
  return (
    <Card data-testid="alerts-rules" aria-labelledby={titleId} className="min-w-0">
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className="text-h2 text-foreground">Rules</h2>
          <CardDescription>{rules.length === 1 ? '1 rule' : `${rules.length} rules`}</CardDescription>
        </div>
      </CardHeader>
      {rules.length === 0
        ? <div className="px-4 pb-4"><EmptyState title="No rules yet" description="A rule watches one metric and raises an alert when it crosses your threshold." action={<Button variant="primary" onClick={onNew}>New rule</Button>} className="bg-neutral" /></div>
        : <ul data-testid="rules-list" className="border-t border-border">{rules.map(rule => <RuleRow key={rule.id} rule={rule} {...handlers} />)}</ul>}
    </Card>
  );
}
