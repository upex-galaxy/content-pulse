'use client';

import { Button } from '@platform/ui/button';
import { Dialog, DialogDescription, DialogTitle, DialogTrigger, SheetContent } from '@platform/ui/dialog';
import { Menu } from 'lucide-react';
import { Suspense, useState } from 'react';

import { Brand } from './brand';
import { NavList, NavListWithFilter } from './nav-list';

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="quiet" size="icon" className="md:hidden">
          <Menu aria-hidden />
          <span className="sr-only">Open navigation</span>
        </Button>
      </DialogTrigger>
      <SheetContent side="left" className="p-4">
        <DialogTitle className="text-h3"><Brand /></DialogTitle>
        <DialogDescription className="sr-only">Main navigation</DialogDescription>
        <nav aria-label="Main">
          <Suspense fallback={<NavList query="" onNavigate={close} />}>
            <NavListWithFilter onNavigate={close} />
          </Suspense>
        </nav>
      </SheetContent>
    </Dialog>
  );
}
