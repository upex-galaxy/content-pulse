import { buttonVariants } from '@platform/ui/button-variants';
import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="flex flex-col items-start gap-3 py-12">
      <h1 className="text-h1 text-foreground">Page not found</h1>
      <p className="max-w-prose text-body-md text-muted-foreground">There is no page at this address. It may have moved, or the link has a typo.</p>
      <Link href="/" className={buttonVariants({ variant: 'primary' })}>Go to the overview</Link>
    </section>
  );
}
