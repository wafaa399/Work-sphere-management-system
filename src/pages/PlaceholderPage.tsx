import { Construction } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';

interface PlaceholderPageProps {
  title: string;
  owner: string;
}

/**
 * Temporary stand-in for modules owned by other team members.
 * Replace the route element in App.tsx with the real page when it is merged.
 */
export default function PlaceholderPage({ title, owner }: PlaceholderPageProps) {
  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader eyebrow="Coming soon" title={title} />
      <div className="ws-card flex flex-col items-center justify-center gap-3 px-6 py-20 text-center">
        <span className="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-600">
          <Construction className="size-6" />
        </span>
        <p className="font-semibold text-slate-900">This module is being built by {owner}.</p>
        <p className="max-w-sm text-sm text-slate-500">
          It will be plugged into this route once merged into the shared project.
        </p>
      </div>
    </div>
  );
}
