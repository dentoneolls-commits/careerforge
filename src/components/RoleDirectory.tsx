import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Search, Sparkles } from 'lucide-react';
import { ROLE_PROFILES, type RoleSeoProfile } from '../data/roles';

interface RoleDirectoryProps {
  onPrefillRole: (role: RoleSeoProfile) => void;
}

export function RoleDirectory({ onPrefillRole }: RoleDirectoryProps) {
  const [query, setQuery] = useState('');

  const filteredRoles = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ROLE_PROFILES;
    return ROLE_PROFILES.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.topKeywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [query]);

  return (
    <section id="role-directory" className="mt-16 pt-12 border-t border-slate-200 scroll-mt-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold text-blue-600">
            Role-Specific ATS Benchmarks &amp; Keyword Guides
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A] tracking-tight mt-1">
            Explore 12 High-Demand Career Playbooks
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 max-w-2xl">
            Inspect the exact ATS keywords, weak-vs-strong bullet rewrites, and recruiter FAQs for your field—or load a role directly into the scanner.
          </p>
        </div>

        <div className="relative w-full md:w-80 shrink-0">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search role or skill (e.g. Nurse, SQL, Sales)..."
            aria-label="Search career roles"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {filteredRoles.length === 0 ? (
        <div className="p-8 text-center border border-slate-200 rounded-2xl bg-slate-50 text-sm text-slate-600">
          No roles match &ldquo;{query}&rdquo;. Try searching another title or keyword.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredRoles.map((role) => (
            <article
              key={role.slug}
              className="group bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-5 flex flex-col justify-between transition-colors"
            >
              <div>
                <p className="text-xs text-slate-500 font-medium">
                  {role.category}
                  <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                  <span className="text-emerald-700 font-semibold">
                    {role.topKeywords.length} ATS Keywords
                  </span>
                </p>

                <h3 className="font-display text-lg font-bold text-[#0F172A] mt-1.5 leading-snug">
                  <Link
                    to={`/roles/${role.slug}`}
                    className="hover:text-blue-600 transition-colors"
                  >
                    {role.title}
                  </Link>
                </h3>

                <p className="text-xs text-slate-600 mt-2 leading-relaxed line-clamp-2">
                  {role.heroSummary}
                </p>

                <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">
                  Key terms: {role.topKeywords.slice(0, 4).join(' · ')}
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <Link
                  to={`/roles/${role.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F172A] hover:text-blue-600 transition-colors whitespace-nowrap"
                >
                  <span>View Role Guide</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>

                <button
                  type="button"
                  onClick={() => onPrefillRole(role)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Scan This Role</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
