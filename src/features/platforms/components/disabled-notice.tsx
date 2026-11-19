import { buttonVariants } from '@platform/ui/button-variants';
import { Card, CardContent } from '@platform/ui/card';
import { PowerOff } from 'lucide-react';
import Link from 'next/link';

export function DisabledNotice({ label }: { label: string }) {
  return (
    <Card data-testid="platform-disabled-notice" role="status">
      <CardContent className="flex flex-col items-start gap-3 pt-6">
        <p className="flex items-center gap-2 text-body-md font-medium text-foreground">
          <PowerOff aria-hidden className="size-4 text-muted-foreground" />
          {`${label} is disabled`}
        </p>
        <p className="text-body-sm text-muted-foreground">{`${label} is turned off in settings, so no data is shown here.`}</p>
        <Link href="/settings" data-testid="platform-disabled-settings-link" className={buttonVariants({ variant: 'secondary' })}>Open settings</Link>
      </CardContent>
    </Card>
  );
}
