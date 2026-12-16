import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white py-10 dark:border-slate-800 dark:bg-slate-950">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Compass className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              Recoverly — Lost &amp; Found Platform
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Smart matching and privacy-first item recovery.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-slate-500 dark:text-slate-400">
          <Link to="/lost" className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Lost Items
          </Link>
          <Link to="/found" className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Found Items
          </Link>
          <Link to="/post" className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Report an Item
          </Link>
          <Link to="/dashboard" className="hover:text-indigo-600 dark:hover:text-indigo-400">
            Dashboard
          </Link>
        </div>
      </div>
    </footer>
  );
}
