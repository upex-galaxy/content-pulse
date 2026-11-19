'use client';

import type { PlatformId } from '@platform/platforms';
import type { RangePreset, ThemeSetting } from '@platform/settings';

import { downloadFile } from '@platform/download';
import { PageHeader } from '@platform/kit/page-header';
import { toast } from '@platform/kit/toast-store';
import { PLATFORM_IDS, PLATFORM_LABELS } from '@platform/platforms';
import { ALERT_CONDITIONS, ALERT_WINDOW_LIMITS, NUMBER_LOCALES, RANGE_PRESETS, THEME_SETTINGS, updateSettings, useSettings } from '@platform/settings';
import { clearAllLocalData } from '@platform/storage';
import { Button } from '@platform/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@platform/ui/card';
import { Input } from '@platform/ui/input';
import { Select } from '@platform/ui/select';
import { Download, Trash2 } from 'lucide-react';
import { useState } from 'react';

import { parseWindowDays, serializeExport, SETTINGS_EXPORT_FILE, togglePlatform } from '../settings-model';
import { ChoiceGroup } from './choice-group';
import { ResetModal } from './reset-modal';
import { SettingRow } from './setting-row';

const THEME_LABELS: Record<ThemeSetting, string> = { light: 'Light', dark: 'Dark', system: 'System' };

const RANGE_LABELS: Record<RangePreset, string> = { '7d': 'Last 7 days', '30d': 'Last 30 days', '90d': 'Last 90 days', '365d': 'Last 365 days' };

const LOCALE_LABELS: Record<typeof NUMBER_LOCALES[number], string> = {
  'en-US': 'English (US): 1,234.5',
  'de-DE': 'German: 1.234,5',
  'fr-FR': 'French: 1 234,5',
};

const CONDITION_LABELS: Record<typeof ALERT_CONDITIONS[number], string> = { above: 'Above a value', below: 'Below a value', change: 'Change in percent' };

const WEEK_OPTIONS = [{ value: 'monday', label: 'Monday' }, { value: 'sunday', label: 'Sunday' }] as const;

const COMPACT_OPTIONS = [{ value: 'on', label: 'On' }, { value: 'off', label: 'Off' }] as const;

const THEME_OPTIONS = THEME_SETTINGS.map(value => ({ value, label: THEME_LABELS[value] }));

export function SettingsView() {
  const settings = useSettings();
  const [platformHint, setPlatformHint] = useState(false);
  const [windowDraft, setWindowDraft] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);

  const windowValue = windowDraft ?? String(settings.alertDefaults.windowDays);
  const windowInvalid = parseWindowDays(windowValue) === null;

  const save = (patch: Parameters<typeof updateSettings>[0], message: string) => {
    updateSettings(patch);
    toast(message);
  };

  const onPlatform = (platform: PlatformId) => {
    const result = togglePlatform(settings.enabledPlatforms, platform);
    setPlatformHint(result.blocked);
    if (!result.blocked) {
      save({ enabledPlatforms: result.enabled }, 'Enabled platforms saved');
    }
  };

  const onWindow = (raw: string) => {
    setWindowDraft(raw);
    const days = parseWindowDays(raw);
    if (days !== null) {
      save({ alertDefaults: { ...settings.alertDefaults, windowDays: days } }, 'Alert window saved');
    }
  };

  const onExport = () => {
    downloadFile({ name: SETTINGS_EXPORT_FILE, content: serializeExport(settings), type: 'application/json' });
    toast('Settings exported');
  };

  const onReset = () => {
    clearAllLocalData();
    setWindowDraft(null);
    setPlatformHint(false);
    setResetOpen(false);
    toast('All local data was reset');
  };

  return (
    <>
      <PageHeader title="Settings" description="Theme, defaults, number display and your local data. Every change saves at once." />
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
        <Card data-testid="settings-appearance">
          <CardHeader>
            <div className="flex flex-col gap-1">
              <CardTitle>Appearance</CardTitle>
              <CardDescription>System follows your device.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <SettingRow label="Theme">
              <ChoiceGroup
                name="theme"
                label="Theme"
                testId="settings-theme"
                value={settings.theme}
                options={THEME_OPTIONS}
                onChange={theme => save({ theme }, `Theme set to ${THEME_LABELS[theme].toLowerCase()}`)}
              />
            </SettingRow>
          </CardContent>
        </Card>

        <Card data-testid="settings-data-defaults">
          <CardHeader>
            <div className="flex flex-col gap-1">
              <CardTitle>Data defaults</CardTitle>
              <CardDescription>Used when a page opens with no filter in the link.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <SettingRow label="Default date range" htmlFor="settings-default-range">
              <Select
                className="w-56"
                id="settings-default-range"
                data-testid="settings-default-range"
                value={settings.defaultRange}
                onChange={event => save({ defaultRange: event.target.value as RangePreset }, 'Default range saved')}
              >
                {RANGE_PRESETS.map(preset => <option key={preset} value={preset}>{RANGE_LABELS[preset]}</option>)}
              </Select>
            </SettingRow>
            <SettingRow label="Enabled platforms" hint="At least one platform stays on.">
              <fieldset className="flex flex-col gap-1" aria-describedby="settings-platform-hint">
                <legend className="sr-only">Enabled platforms</legend>
                {PLATFORM_IDS.map(platform => (
                  <label key={platform} className="flex items-center gap-2 text-body-sm text-foreground">
                    <input
                      type="checkbox"
                      checked={settings.enabledPlatforms.includes(platform)}
                      onChange={() => onPlatform(platform)}
                      data-testid={`settings-platform-${platform}`}
                      className="size-4 accent-primary"
                    />
                    {PLATFORM_LABELS[platform]}
                  </label>
                ))}
              </fieldset>
              <p id="settings-platform-hint" role="status" data-testid="settings-platform-hint" className="text-caption text-error">
                {platformHint ? 'One platform is required. Turn on another one before turning this one off.' : ''}
              </p>
            </SettingRow>
          </CardContent>
        </Card>

        <Card data-testid="settings-display">
          <CardHeader>
            <div className="flex flex-col gap-1">
              <CardTitle>Display</CardTitle>
              <CardDescription>How numbers and weeks look across the product.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <SettingRow label="Number format" htmlFor="settings-number-format">
              <Select
                className="w-56"
                id="settings-number-format"
                data-testid="settings-number-format"
                value={settings.numberFormat}
                onChange={event => save({ numberFormat: event.target.value as typeof settings.numberFormat }, `Number format set to ${event.target.value}`)}
              >
                {NUMBER_LOCALES.map(locale => <option key={locale} value={locale}>{LOCALE_LABELS[locale]}</option>)}
              </Select>
            </SettingRow>
            <SettingRow label="Week starts on">
              <ChoiceGroup
                name="week-start"
                label="Week starts on"
                testId="settings-week-start"
                value={settings.weekStart}
                options={WEEK_OPTIONS}
                onChange={weekStart => save({ weekStart }, `Week now starts on ${weekStart}`)}
              />
            </SettingRow>
            <SettingRow label="Compact numbers" hint="Show 1.2M instead of 1,234,567.">
              <ChoiceGroup
                name="compact-numbers"
                label="Compact numbers"
                testId="settings-compact-numbers"
                value={settings.compactNumbers ? 'on' : 'off'}
                options={COMPACT_OPTIONS}
                onChange={value => save({ compactNumbers: value === 'on' }, `Compact numbers ${value}`)}
              />
            </SettingRow>
          </CardContent>
        </Card>

        <Card data-testid="settings-alerts">
          <CardHeader>
            <div className="flex flex-col gap-1">
              <CardTitle>Alerts</CardTitle>
              <CardDescription>Starting values for a new alert rule.</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <SettingRow label="Default window in days" htmlFor="settings-alert-window" hint={`Whole days from ${ALERT_WINDOW_LIMITS.min} to ${ALERT_WINDOW_LIMITS.max}.`}>
              <Input
                id="settings-alert-window"
                data-testid="settings-alert-window"
                type="text"
                inputMode="numeric"
                className="w-24"
                value={windowValue}
                aria-invalid={windowInvalid}
                onChange={event => onWindow(event.target.value)}
                onBlur={() => setWindowDraft(null)}
              />
            </SettingRow>
            <SettingRow label="Default condition" htmlFor="settings-alert-condition">
              <Select
                className="w-56"
                id="settings-alert-condition"
                data-testid="settings-alert-condition"
                value={settings.alertDefaults.condition}
                onChange={event => save({ alertDefaults: { ...settings.alertDefaults, condition: event.target.value as typeof settings.alertDefaults.condition } }, 'Alert condition saved')}
              >
                {ALERT_CONDITIONS.map(condition => <option key={condition} value={condition}>{CONDITION_LABELS[condition]}</option>)}
              </Select>
            </SettingRow>
          </CardContent>
        </Card>

        <Card data-testid="settings-your-data" className="lg:col-span-2">
          <CardHeader>
            <div className="flex flex-col gap-1">
              <CardTitle>Your data</CardTitle>
              <CardDescription>Everything lives in this browser. Nothing leaves your device.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={onExport} data-testid="settings-export">
              <Download aria-hidden />
              Export settings
            </Button>
            <Button variant="destructive" onClick={() => setResetOpen(true)} data-testid="settings-reset">
              <Trash2 aria-hidden />
              Reset all local data
            </Button>
          </CardContent>
        </Card>
      </div>
      <ResetModal open={resetOpen} onOpenChange={setResetOpen} onConfirm={onReset} />
    </>
  );
}
