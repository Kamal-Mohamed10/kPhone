'use client';

import React, { useState } from 'react';
import { Compass, RotateCcw, Backpack, GitBranch } from 'lucide-react';

interface Choice {
  label: string;
  nextNodeId: string;
  requiresItem?: string;
  grantsItem?: string;
}

interface StoryNode {
  id: string;
  title: string;
  scene: string;
  prose: string;
  isEnding?: boolean;
  choices: Choice[];
}

const STORY_NODES: Record<string, StoryNode> = {
  opening: {
    id: 'opening',
    title: 'story.txt — Opening Passage',
    scene: 'Heart of the Ancient Pines',
    prose:
      'The wind whispered through the ancient pines, carrying a scent of pine sap and distant rain. In the heart of the forest, a lone lantern flickered, casting trembling shadows on the moss-covered stones. A traveler, cloaked in midnight blue, paused to listen to the echo of forgotten footsteps.',
    choices: [
      { label: 'Approach the flickering lantern among the moss-covered stones', nextNodeId: 'lantern', grantsItem: 'Iron Lantern' },
      { label: 'Follow the echo of forgotten footsteps deeper into the pines', nextNodeId: 'trail' },
    ],
  },
  lantern: {
    id: 'lantern',
    title: 'The Moss-Covered Shrine',
    scene: 'Stone Clearing',
    prose:
      'Beside the warm iron lantern sits a weathered cedar chest engraved with a crescent moon. Beneath the moss, a narrow slate key gleams in the amber light.',
    choices: [
      { label: 'Take the slate key and inspect the pine ridge', nextNodeId: 'ridge', grantsItem: 'Slate Rune Key' },
      { label: 'Turn back toward the echoing footsteps', nextNodeId: 'trail' },
    ],
  },
  trail: {
    id: 'trail',
    title: 'The Whispering Pine Ridge',
    scene: 'Forest Ravine',
    prose:
      'Distant rain begins to tap against the canopy. Where the footsteps fade, a hollow oak conceals a carved wooden archway sealed by an ancient slate lock.',
    choices: [
      { label: 'Unlock the carved archway with the Slate Rune Key', nextNodeId: 'sanctuary', requiresItem: 'Slate Rune Key' },
      { label: 'Illuminate the hollow oak markings with the Iron Lantern', nextNodeId: 'hidden_path', requiresItem: 'Iron Lantern' },
      { label: 'Listen quietly until dawn breaks over the pines', nextNodeId: 'dawn_ending' },
    ],
  },
  ridge: {
    id: 'ridge',
    title: 'Overlook Above the Pines',
    scene: 'Misty Ridge',
    prose:
      'From the ridge you spot the carved oak archway nestled below in the ravine—and a faint lantern reflection answering yours from across the valley.',
    choices: [
      { label: 'Descend to the carved archway in the ravine', nextNodeId: 'trail' },
    ],
  },
  sanctuary: {
    id: 'sanctuary',
    title: 'Ending — The Lantern Keeper’s Sanctuary',
    scene: 'Beneath the Ancient Pines',
    prose:
      'The Slate Rune Key clicks into place. Beyond the oak archway lies a dry stone library filled with traveler journals, warm embers, and maps of every forgotten trail.',
    isEnding: true,
    choices: [],
  },
  hidden_path: {
    id: 'hidden_path',
    title: 'Ending — The Phosphorescent Trail',
    scene: 'North Pine Valley',
    prose:
      'Held close to the bark, the Iron Lantern reveals painted trail markers guiding the midnight-blue traveler safely out of the storm to the valley overlook.',
    isEnding: true,
    choices: [],
  },
  dawn_ending: {
    id: 'dawn_ending',
    title: 'Ending — First Light Through the Pines',
    scene: 'Forest Clearing',
    prose:
      'As the rain clears at dawn, golden light pierces the mist and the echo of footsteps fades into morning birdsong.',
    isEnding: true,
    choices: [],
  },
};

export default function AdventureEngineApp() {
  const [nodeId, setNodeId] = useState('opening');
  const [inventory, setInventory] = useState<string[]>([]);
  const [path, setPath] = useState<string[]>(['opening']);

  const node = STORY_NODES[nodeId];

  const choose = (c: Choice) => {
    if (c.requiresItem && !inventory.includes(c.requiresItem)) return;
    if (c.grantsItem && !inventory.includes(c.grantsItem)) {
      setInventory((prev) => [...prev, c.grantsItem!]);
    }
    setNodeId(c.nextNodeId);
    setPath((prev) => [...prev, c.nextNodeId]);
  };

  const restart = () => {
    setNodeId('opening');
    setInventory([]);
    setPath(['opening']);
  };

  return (
    <div className="min-h-full bg-[#071019] text-slate-100 py-8 px-4">
      <div className="mx-auto max-w-5xl grid gap-6 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-2xl border border-amber-500/20 bg-[#0b1928] p-6 space-y-5 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                {node.scene}
              </p>
              <h1 className="mt-0.5 font-serif text-xl font-bold text-white">{node.title}</h1>
            </div>
            <button
              type="button"
              onClick={restart}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-slate-300 hover:bg-white/10"
            >
              <RotateCcw className="h-3 w-3" /> Restart
            </button>
          </div>

          <p className="font-serif text-base leading-relaxed text-slate-200">{node.prose}</p>

          {node.isEnding ? (
            <button
              type="button"
              onClick={restart}
              className="rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-amber-400"
            >
              Begin Journey Again
            </button>
          ) : (
            <div className="space-y-2.5 pt-2">
              {node.choices.map((c) => {
                const locked = Boolean(c.requiresItem && !inventory.includes(c.requiresItem));
                return (
                  <button
                    key={c.label}
                    type="button"
                    disabled={locked}
                    onClick={() => choose(c)}
                    className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-xs font-semibold transition-colors ${
                      locked
                        ? 'cursor-not-allowed border-white/5 bg-white/5 text-slate-500'
                        : 'border-amber-500/30 bg-amber-500/10 text-amber-100 hover:bg-amber-500/20'
                    }`}
                  >
                    <span>{c.label}</span>
                    {c.requiresItem && (
                      <span className="rounded bg-black/40 px-2 py-0.5 text-[10px] text-amber-300">
                        Needs {c.requiresItem}
                      </span>
                    )}
                    {c.grantsItem && !inventory.includes(c.grantsItem) && (
                      <span className="rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">
                        +{c.grantsItem}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-white/10 bg-[#0b1928] p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <Backpack className="h-3.5 w-3.5 text-amber-400" />
              Traveler Satchel
            </h2>
            {inventory.length === 0 ? (
              <p className="text-xs text-slate-500">Empty (Cloak of Midnight Blue)</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {inventory.map((item) => (
                  <span
                    key={item}
                    className="rounded-lg border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 text-xs font-bold text-amber-200"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#0b1928] p-5 space-y-2.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <GitBranch className="h-3.5 w-3.5 text-sky-400" />
              Story State Graph
            </h2>
            {path.map((id, i) => (
              <div key={`${id}-${i}`} className="flex items-center gap-2 text-xs text-slate-300">
                <Compass className="h-3 w-3 text-amber-400 shrink-0" />
                <span className="font-mono text-[11px] text-slate-500">#{i + 1}</span>
                <span className="truncate">{STORY_NODES[id]?.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
