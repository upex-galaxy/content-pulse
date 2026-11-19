import { findPost } from '@adapters/mock-data';

export function hasPost(id: string): boolean {
  return findPost(id) !== null;
}
