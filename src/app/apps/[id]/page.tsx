import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PROJECTS } from '@/data/projects';
import SquircleIcon from '@/components/SquircleIcon';
import GithubIcon from '@/components/GithubIcon';
import L2TriageApp from '@/components/apps/L2TriageApp';
import SylviaRestaurantApp from '@/components/apps/SylviaRestaurantApp';
import RealEstateMarketplaceApp from '@/components/apps/RealEstateMarketplaceApp';
import SalesAnalyticsApp from '@/components/apps/SalesAnalyticsApp';
import HelpdeskAnalyticsApp from '@/components/apps/HelpdeskAnalyticsApp';
import ZainoubiaCafeApp from '@/components/apps/ZainoubiaCafeApp';
import AdventureEngineApp from '@/components/apps/AdventureEngineApp';
import { ArrowLeft, ExternalLink } from 'lucide-react';

const INTERNAL_APP_IDS = [
  'l2-triage',
  'clone-project-sylvia',
  'real-estate-project',
  'sales-analysis',
  'helpdesk-analysis',
  'zainoubia',
  'adventure-engine',
] as const;

export function generateStaticParams() {
  return INTERNAL_APP_IDS.map((id) => ({ id }));
}

function renderAppWorkspace(id: string) {
  switch (id) {
    case 'l2-triage':
      return <L2TriageApp />;
    case 'clone-project-sylvia':
      return <SylviaRestaurantApp />;
    case 'real-estate-project':
      return <RealEstateMarketplaceApp />;
    case 'sales-analysis':
      return <SalesAnalyticsApp />;
    case 'helpdesk-analysis':
      return <HelpdeskAnalyticsApp />;
    case 'zainoubia':
      return <ZainoubiaCafeApp />;
    case 'adventure-engine':
      return <AdventureEngineApp />;
    default:
      return null;
  }
}

export default async function HostedAppPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = PROJECTS.find((p) => p.id === id);

  if (!project) {
    notFound();
  }

  const workspace = renderAppWorkspace(project.id);
  const isExternal = project.liveUrl.startsWith('http');

  return (
    <div className="h-full w-full overflow-y-auto bg-[#050811] text-slate-100">
      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to kPhone
            </Link>
            <SquircleIcon
              iconName={project.iconName}
              gradient={project.iconGradient}
              size="sm"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-black text-white truncate">{project.title}</h1>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  {project.status}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 truncate">{project.subtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isExternal && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 rounded-full bg-[#007AFF] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#0062cc]"
              >
                <span>Open Standalone</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-slate-200 hover:bg-white/10"
            >
              <GithubIcon className="h-3.5 w-3.5" />
              <span>Source Code</span>
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 space-y-6">
        {workspace ?? (
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">{project.title}</h2>
            <p className="text-sm text-slate-300">{project.problem}</p>
            {isExternal && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#007AFF] px-4 py-2 text-xs font-bold text-white"
              >
                Launch Live Application <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
