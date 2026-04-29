'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Column {
  key: string;
  label: string;
  placeholder?: string;
}

type Row = Record<string, string>;

interface Props {
  label: string;
  value: Row[];
  onChange: (value: Row[]) => void;
  columns: Column[];
  maxRows?: number;
}

export function FieldArray({ label, value, onChange, columns, maxRows = 10 }: Props) {
  const addRow = () => {
    const empty: Row = {};
    columns.forEach((col) => {
      empty[col.key] = '';
    });
    onChange([...value, empty]);
  };

  const removeRow = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };

  const updateCell = (rowIndex: number, key: string, val: string) => {
    const updated = value.map((row, i) => (i === rowIndex ? { ...row, [key]: val } : row));
    onChange(updated);
  };

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-gray-700">{label}</span>
      <div className="flex flex-col gap-1">
        {value.map((row, rowIndex) => (
          <div key={rowIndex} className="flex gap-1 items-center">
            {columns.map((col) => (
              <Input
                key={col.key}
                value={row[col.key] ?? ''}
                onChange={(e) => {
                  updateCell(rowIndex, col.key, e.target.value);
                }}
                placeholder={col.placeholder ?? col.label}
                className="text-xs h-7 flex-1"
              />
            ))}
            <button
              type="button"
              onClick={() => {
                removeRow(rowIndex);
              }}
              className="text-gray-400 hover:text-red-500 flex-shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
      {value.length < maxRows && (
        <Button type="button" variant="outline" size="sm" onClick={addRow} className="text-xs h-7">
          <Plus className="h-3 w-3 mr-1" />
          Add row
        </Button>
      )}
    </div>
  );
}
