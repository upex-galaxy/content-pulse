'use client';

import type { AlertRule } from '@adapters/mock-data';

import type { FeedFilter } from '../feed-model';

import { DEFAULT_ALERT_RULES, evaluateAlerts } from '@adapters/mock-data';
import { ConfirmModal } from '@platform/kit/overlays';
import { PageHeader } from '@platform/kit/page-header';
import { toast } from '@platform/kit/toast-store';
import { useSettings } from '@platform/settings';
import { useStoreValue } from '@platform/storage';
import { Button } from '@platform/ui/button';
import { Plus } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';

import { alertReadStore, alertRulesStore, markAllRead, setAlertRead } from '../alert-state';
import { buildFeed, filterFeed, unreadCount } from '../feed-model';
import { draftFromRule, newRuleDraft } from '../rule-model';
import { FeedPanel } from './feed-panel';
import { RuleFormModal } from './rule-form-modal';
import { RulesPanel } from './rules-panel';

type Editor = { kind: 'new', id: string } | { kind: 'edit', rule: AlertRule };

const SERVER_RULES = DEFAULT_ALERT_RULES as AlertRule[];
const SERVER_READ: string[] = [];

function describeCount(count: number): string {
  return count === 1 ? '1 alert matches' : `${count} alerts match`;
}

export function AlertsView() {
  const rules = useStoreValue(alertRulesStore, SERVER_RULES);
  const readIds = useStoreValue(alertReadStore, SERVER_READ);
  const settings = useSettings();
  const [filter, setFilter] = useState<FeedFilter>({ read: 'all', severity: 'all' });
  const [editor, setEditor] = useState<Editor | null>(null);
  const [pendingDelete, setPendingDelete] = useState<AlertRule | null>(null);

  const alerts = useMemo(() => evaluateAlerts(rules), [rules]);
  const feed = useMemo(() => buildFeed({ rules, alerts, readIds }), [rules, alerts, readIds]);
  const visible = useMemo(() => filterFeed(feed, filter), [feed, filter]);
  const unread = unreadCount(feed);

  const openNew = useCallback(() => setEditor({ kind: 'new', id: crypto.randomUUID() }), []);

  const saveRule = (rule: AlertRule) => {
    const current = alertRulesStore.load();
    const exists = current.some(entry => entry.id === rule.id);
    alertRulesStore.save(exists ? current.map(entry => (entry.id === rule.id ? rule : entry)) : [...current, rule]);
    setEditor(null);
    const matches = evaluateAlerts([rule]).length;
    toast(`${exists ? 'Rule updated' : 'Rule added'}. ${rule.enabled ? describeCount(matches) : 'It is disabled'}.`);
  };

  const toggleRule = (id: string, enabled: boolean) => {
    alertRulesStore.save(alertRulesStore.load().map(rule => (rule.id === id ? { ...rule, enabled } : rule)));
  };

  const deleteRule = () => {
    if (pendingDelete) {
      alertRulesStore.save(alertRulesStore.load().filter(rule => rule.id !== pendingDelete.id));
      toast('Rule deleted.');
    }
  };

  const draft = editor?.kind === 'edit' ? draftFromRule(editor.rule) : newRuleDraft(settings.alertDefaults);

  return (
    <section className="flex flex-col gap-4" data-testid="alerts-page">
      <PageHeader
        title="Alerts"
        description="Alerts raised by your rules, and the rules that raise them."
        actions={(
          <Button variant="primary" onClick={openNew} data-testid="rule-new">
            <Plus aria-hidden />
            New rule
          </Button>
        )}
      />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
        <FeedPanel
          items={visible}
          total={feed.length}
          unread={unread}
          filter={filter}
          hasRules={rules.some(rule => rule.enabled)}
          onFilter={setFilter}
          onToggleRead={setAlertRead}
          onMarkAllRead={() => markAllRead(feed.map(item => item.id))}
        />
        <RulesPanel rules={rules} onNew={openNew} onToggle={toggleRule} onEdit={rule => setEditor({ kind: 'edit', rule })} onDelete={setPendingDelete} />
      </div>
      <RuleFormModal
        open={editor !== null}
        title={editor?.kind === 'edit' ? 'Edit rule' : 'New rule'}
        initial={draft}
        ruleId={editor?.kind === 'edit' ? editor.rule.id : (editor?.id ?? 'new')}
        onClose={() => setEditor(null)}
        onSave={saveRule}
      />
      <ConfirmModal
        open={pendingDelete !== null}
        onOpenChange={open => !open && setPendingDelete(null)}
        title="Delete this rule?"
        description="The rule and the alerts it raised are removed from the feed."
        confirmLabel="Delete rule"
        destructive
        onConfirm={deleteRule}
      />
    </section>
  );
}
