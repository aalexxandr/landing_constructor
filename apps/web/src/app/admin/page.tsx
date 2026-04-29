'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { useLandings } from '@/lib/queries';
import { LandingsTable } from '@/components/admin/LandingsTable';
import { Button } from '@/components/ui/button';

export default function AdminPage() {
  const { data: landings, isLoading, isError } = useLandings();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-lg font-bold text-gray-900">Landing Builder</h1>
        <Button asChild>
          <Link href="/admin/new">
            <Plus className="h-4 w-4 mr-2" />
            New Landing
          </Link>
        </Button>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8">
        {isLoading && <div className="text-center py-16 text-gray-400">Loading…</div>}
        {isError && (
          <div className="text-center py-16 text-red-500">
            Failed to load landings. Is the API running?
          </div>
        )}
        {landings && <LandingsTable landings={landings} />}
      </div>
    </div>
  );
}
