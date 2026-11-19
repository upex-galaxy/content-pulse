import { buttonVariants } from '@platform/ui/button-variants';
import Link from 'next/link';

export default function PostNotFound() {
  return (
    <section className="flex flex-col items-start gap-3 py-12">
      <h1 className="text-h1 text-foreground">Post not found</h1>
      <p className="max-w-prose text-body-md text-muted-foreground">No post has this id. It may have been removed from the data, or the link has a typo.</p>
      <div className="flex flex-wrap gap-2">
        <Link href="/posts" className={buttonVariants({ variant: 'primary' })}>Go to the posts table</Link>
        <Link href="/" className={buttonVariants({ variant: 'secondary' })}>Go to the overview</Link>
      </div>
    </section>
  );
}
