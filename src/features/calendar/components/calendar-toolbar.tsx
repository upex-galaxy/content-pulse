import type { CalendarView, StatusFilter } from '../calendar-model';

import { Button } from '@platform/ui/button';
import { Select } from '@platform/ui/select';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { CALENDAR_VIEWS, STATUS_FILTERS } from '../calendar-model';

export interface CalendarToolbarProps {
  view: CalendarView
  status: StatusFilter
  label: string
  onView: (view: CalendarView) => void
  onShift: (direction: 1 | -1) => void
  onReference: () => void
  onStatus: (status: StatusFilter) => void
}

const VIEW_TEXT: Record<CalendarView, string> = { month: 'Month', week: 'Week', agenda: 'Agenda' };
const SHIFT_UNIT: Record<CalendarView, string> = { month: 'month', week: 'week', agenda: 'period' };
const STATUS_TEXT: Record<StatusFilter, string> = { all: 'All statuses', published: 'Published', scheduled: 'Scheduled', draft: 'Draft' };

export function CalendarToolbar({ view, status, label, onView, onShift, onReference, onStatus }: CalendarToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-2" data-testid="calendar-toolbar">
      <div role="group" aria-label="View" className="inline-flex gap-1 rounded-md border border-border p-0.5">
        {CALENDAR_VIEWS.map(option => (
          <Button
            key={option}
            size="sm"
            variant={option === view ? 'primary' : 'quiet'}
            aria-pressed={option === view}
            data-testid={`calendar-view-${option}`}
            onClick={() => onView(option)}
          >
            {VIEW_TEXT[option]}
          </Button>
        ))}
      </div>
      <div className="inline-flex items-center gap-1">
        <Button size="icon" variant="secondary" aria-label={`Previous ${SHIFT_UNIT[view]}`} data-testid="calendar-prev" onClick={() => onShift(-1)}><ChevronLeft aria-hidden /></Button>
        <Button size="icon" variant="secondary" aria-label={`Next ${SHIFT_UNIT[view]}`} data-testid="calendar-next" onClick={() => onShift(1)}><ChevronRight aria-hidden /></Button>
        <Button variant="secondary" data-testid="calendar-reference-date" onClick={onReference}>Reference date</Button>
      </div>
      <h2 className="text-h2" aria-live="polite" data-testid="calendar-period">{label}</h2>
      <label className="ml-auto inline-flex items-center gap-2 text-body-sm text-muted-foreground">
        Status
        <Select
          value={status}
          data-testid="calendar-status-filter"
          onChange={event => onStatus(STATUS_FILTERS.find(option => option === event.target.value) ?? 'all')}
        >
          {STATUS_FILTERS.map(option => <option key={option} value={option}>{STATUS_TEXT[option]}</option>)}
        </Select>
      </label>
    </div>
  );
}
