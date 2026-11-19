import { AlertOctagon, AlertTriangle, Info } from 'lucide-react';

import { Badge } from '../ui/badge';

export type Severity = 'low' | 'medium' | 'high';

const STYLE = {
  high: { variant: 'error', label: 'High', Icon: AlertOctagon },
  medium: { variant: 'warning', label: 'Medium', Icon: AlertTriangle },
  low: { variant: 'info', label: 'Low', Icon: Info },
} as const;

export function SeverityBadge({ severity }: { severity: Severity }) {
  const { variant, label, Icon } = STYLE[severity];
  return (
    <Badge variant={variant}>
      <Icon aria-hidden />
      {label}
    </Badge>
  );
}
