'use client';

import { toast } from '@platform/kit/toast-store';
import { takeStorageUnavailableNotice } from '@platform/storage';
import { useEffect } from 'react';

export function StorageNotice() {
  useEffect(() => {
    if (takeStorageUnavailableNotice()) {
      toast('This browser blocks local storage, so your preferences will not be saved after you close the tab.');
    }
  }, []);
  return null;
}
