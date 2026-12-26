import { ArrowUpRight } from 'lucide-react';
import { sanitizeExternalUrl } from '../data/defaults';
import { AffiliatePartner } from '../types';

interface AffiliateSectionProps {
  affiliates: AffiliatePartner[];
  onMissingLink: (partnerName: string) => void;
  onEditLinks: () => void;
}

function hasRealLink(link: string): boolean {
  const trimmed = link.trim();
  return trimmed.length > 0 && trimmed !== '#';
}

export function AffiliateSection({
  affiliates,
  onMissingLink,
  onEditLinks,
}: AffiliateSectionProps) {
  if (affiliates.length === 0) return null;

  return (
    <section
      aria-label="Betting partner links"
      className="rounded-xl border border-slate-800/90 bg-[#131c31] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-wide text-slate-100">
            Place Your Bet Here
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Register using our partner links below to claim welcome bonuses.
          </p>
        </div>

        <button
          type="button"
          onClick={onEditLinks}
          className="inline-flex min-h-[34px] items-center rounded-md px-2 text-xs font-medium text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          Edit Links
        </button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-2">
        {affiliates.map((site) => {
          const active = hasRealLink(site.link);
          const href = active ? sanitizeExternalUrl(site.link) : '#';

          return (
            <a
              key={site.id}
              href={href}
              target={active ? '_blank' : undefined}
              rel={active ? 'noopener noreferrer' : undefined}
              onClick={(e) => {
                if (!active) {
                  e.preventDefault();
                  onMissingLink(site.name);
                }
              }}
              style={{
                backgroundColor: site.bgColor,
                color: site.textColor,
              }}
              className="group flex min-h-[68px] flex-col items-center justify-center rounded-lg px-3 py-3 text-center transition-all duration-150 hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
            >
              <span className="inline-flex items-center gap-1 text-sm font-bold tracking-tight sm:text-[15px]">
                <span className="truncate">{site.name}</span>
                {active && (
                  <ArrowUpRight
                    className="h-3.5 w-3.5 shrink-0 opacity-85 transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                )}
              </span>
              <span className="mt-0.5 text-xs font-medium opacity-90">
                {site.bonus}
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}
