'use client';

import { PagePlaceholder } from '@features/shell';

export function PostDetailView({ id }: { id: string }) {
  return <PagePlaceholder title={`Post ${id}`} description="Lifetime metrics, the first 30 days and how it compares with the account median." story="CP-7" showFilter={false} />;
}
