'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface PopoverProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

function Popover({ open, onOpenChange, children }: PopoverProps) {
  return (
    <div className="relative inline-block">
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          return React.cloneElement(
            child as React.ReactElement<{ open?: boolean; onOpenChange?: (v: boolean) => void }>,
            {
              open,
              onOpenChange,
            },
          );
        }
        return child;
      })}
    </div>
  );
}

function PopoverTrigger({
  children,
  open: _open,
  onOpenChange,
  asChild,
}: {
  children: React.ReactNode;
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  asChild?: boolean;
}) {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children as React.ReactElement<{ onClick?: () => void }>, {
      onClick: () => onOpenChange?.(!_open),
    });
  }
  return (
    <button onClick={() => onOpenChange?.(!_open)} type="button">
      {children}
    </button>
  );
}

function PopoverContent({
  className,
  children,
  open,
  onOpenChange: _onOpenChange,
  align = 'start',
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  align?: 'start' | 'end' | 'center';
}) {
  if (!open) return null;
  return (
    <div
      className={cn(
        'absolute z-50 mt-1 w-64 rounded-md border border-gray-200 bg-white p-4 shadow-md',
        align === 'end' && 'right-0',
        align === 'center' && 'left-1/2 -translate-x-1/2',
        align === 'start' && 'left-0',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export { Popover, PopoverTrigger, PopoverContent };
