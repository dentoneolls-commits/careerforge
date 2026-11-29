import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Sparkles,
} from 'lucide-react';
import { getRoleBySlug, ROLE_PROFILES, type RoleSeoProfile } from '../data/roles';

interface RoleSeoPageProps {
  onLaunchRoleScanner: (role: RoleSeoProfile) => void;
}

export function RoleSeoPage({ onLaunchRoleScanner }: RoleSeoPageProps) {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const role = getRoleBySlug(slug);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });

    if (!role) {
      document.title = 'Role Guide Not Found | CareerForge AI';
      return;
    }

    document.title = role.seoTitle;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };

    setMeta('meta[name="description"]', role.metaDescription);
    setMeta('meta[property="og:title"]', role.seoTitle);
    setMeta('meta[property="og:description"]', role.metaDescription);
    setMeta('meta[name="twitter:title"]', role.seoTitle);
    setMeta('meta[name="twitter:description"]', role.metaDescription);

    // Inject FAQPage JSON-LD for Google Rich Snippets
    const scriptId = 'role-faq-jsonld';
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: role.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });

    return () => {
      document.getElementById(scriptId)?.remove();
    };
  }, [role]);

  if (!role) {
    return (
      <main className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#0F172A]">
          Career Role Guide Not Found
        </h1>
        <p className="text-slate-600 mt-2">
          Explore our 12 specialized ATS resume guides or run a free custom scan on the homepage.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 mt-6 px-5 py-3 rounded-xl bg-[#2563EB] text-white font-semibold text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to ATS Scanner</span>
        </Link>
      </main>
    );
  }

  const handleStartScan = () => {
    onLaunchRoleScanner(role);
    navigate('/');
  };

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0F172A] transition-colors mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to CareerForge AI Scanner</span>
      </Link>

      {/* Role Hero */}
      <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-10 shadow-sm">
        <p className="text-xs font-medium text-slate-500">
          <span>{role.category}</span>
          <span aria-hidden="true" className="mx-2 text-slate-300">·</span>
          <span className="text-emerald-700 font-semibold">{role.avgAtsPassRate}</span>
        </p>

        <h1
          className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mt-2"
          style={{ textWrap: 'balance' }}
        >
          {role.title} Resume &amp; ATS Optimization Guide
        </h1>

        <p className="text-base text-slate-600 mt-3 max-w-3xl leading-relaxed">
          {role.heroSummary}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleStartScan}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#2563EB] hover:bg-blue-700 text-white font-display text-sm sm:text-base font-semibold transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>Scan My CV for {role.shortLabel}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <span className="text-xs text-slate-500">
            Pre-loads a real {role.shortLabel} job description into the free scanner
          </span>
        </div>
      </section>

      {/* Top 12 ATS Keywords */}
      <section className="mt-10 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-[#0F172A] flex items-center gap-2">
          <FileCheck2 className="w-5 h-5 text-blue-600" />
          <span>12 High-Impact Keywords Recruiters Screen For</span>
        </h2>
        <p className="text-sm text-slate-600 mt-1">
          Ensure these terms appear naturally inside your Professional Summary and Experience bullets when applicable.
        </p>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {role.topKeywords.map((kw, idx) => (
            <div
              key={kw}
              className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/60 text-sm font-medium text-[#0F172A]"
            >
              <span className="font-mono-tabular text-xs font-semibold text-blue-600">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span>{kw}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Weak vs Strong Bullet Transformation */}
      <section className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="p-6 rounded-2xl border border-red-200 bg-red-50/40">
          <p className="text-xs font-bold uppercase tracking-wider text-red-700 mb-2">
            Rejected by ATS (Passive &amp; Vague)
          </p>
          <p className="text-sm text-slate-800 leading-relaxed">
            &ldquo;{role.weakVsStrong.weak}&rdquo;
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-emerald-200 bg-emerald-50/50">
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2 flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            <span>Shortlisted by Recruiters (Action + Metric)</span>
          </p>
          <p className="text-sm text-slate-900 font-medium leading-relaxed">
            &ldquo;{role.weakVsStrong.strong}&rdquo;
          </p>
        </div>
      </section>

      {/* Career FAQs */}
      <section className="mt-10 bg-white border border-slate-200 rounded-2xl p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-[#0F172A] mb-5">
          Frequently Asked Questions — {role.shortLabel}
        </h2>
        <div className="divide-y divide-slate-200">
          {role.faqs.map((faq, idx) => (
            <div key={idx} className="py-4 first:pt-0 last:pb-0">
              <h3 className="font-display text-base font-semibold text-[#0F172A]">
                {faq.question}
              </h3>
              <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Other Roles Links for Internal SEO Navigation */}
      <section className="mt-10 pt-8 border-t border-slate-200">
        <h2 className="font-display text-sm font-bold text-slate-500 mb-4">
          Explore Other Career ATS Guides
        </h2>
        <div className="flex flex-wrap gap-x-5 gap-y-2.5 text-sm">
          {ROLE_PROFILES.filter((r) => r.slug !== role.slug).map((other) => (
            <Link
              key={other.slug}
              to={`/roles/${other.slug}`}
              className="text-slate-700 hover:text-blue-600 hover:underline underline-offset-4 font-medium"
            >
              {other.shortLabel}
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
