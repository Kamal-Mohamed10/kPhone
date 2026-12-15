import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PROJECTS } from '@/data/projects';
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
    <div className="relative h-full w-full overflow-y-auto">
      {/* Compact kPhone switcher bar */}
      <div className="sticky top-0 z-50 flex items-center justify-between gap-3 border-b border-white/10 bg-slate-950/95 px-4 py-2 text-xs text-slate-200 backdrop-blur-md">
        <div className="flex items-center gap-3 min-w-0">
          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-bold text-white hover:bg-white/20 transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            kPhone
          </Link>
          <span className="truncate font-semibold text-slate-300">
            {project.title}
          </span>
        </div>

        <a
          href={project.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-semibold text-slate-300 hover:bg-white/15 hover:text-white transition-colors"
        >
          <GithubIcon className="h-3.5 w-3.5" />
          <span>Source</span>
        </a>
      </div>

      {workspace ?? (
        <main className="mx-auto max-w-4xl px-4 py-10 text-slate-100 space-y-4">
          <h1 className="text-xl font-bold">{project.title}</h1>
          <p className="text-sm text-slate-300">{project.problem}</p>
          {isExternal && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#007AFF] px-4 py-2 text-xs font-bold text-white"
            >
              Launch Live App <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </main>
      )}
    </div>
  );
}
