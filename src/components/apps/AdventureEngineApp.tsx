'use client';

import React, { useState } from 'react';
import { Compass, RotateCcw, Backpack, GitBranch, Sparkles } from 'lucide-react';

interface Choice {
  label: string;
  nextNodeId: string;
  requiresItem?: string;
  grantsItem?: string;
}

interface StoryNode {
  id: string;
  title: string;
  location: string;
  narrative: string;
  isEnding?: boolean;
  endingType?: 'victory' | 'mystery';
  choices: Choice[];
}

const STORY_GRAPH: Record<string, StoryNode> = {
  start: {
    id: 'start',
    title: 'Node 01 — The Rain-Slicked Pier',
    location: 'Red Hook Harbor, Midnight',
    narrative:
      'Fog rolls off Upper New York Bay as your lantern catches a rusted bulkhead door and an abandoned harbor master booth. Somewhere inside the old signal tower, an encrypted archive still hums.',
    choices: [
      { label: 'Inspect the harbor master booth', nextNodeId: 'booth', grantsItem: 'Brass Master Key' },
      { label: 'Pry open the rusted bulkhead door', nextNodeId: 'tunnel' },
    ],
  },
  booth: {
    id: 'booth',
    title: 'Node 02 — Harbor Master’s Desk',
    location: 'Watchman’s Booth',
    narrative:
      'Behind a salt-warped logbook you discover a heavy Brass Master Key and a weatherproof schematic showing a dry service passage straight beneath the signal tower.',
    choices: [
      { label: 'Follow the schematic to the tower door', nextNodeId: 'tower_gate' },
      { label: 'Head down to the flooded bulkhead', nextNodeId: 'tunnel' },
    ],
  },
  tunnel: {
    id: 'tunnel',
    title: 'Node 03 — Sub-Level Cable Conduit',
    location: 'Underground Conduit',
    narrative:
      'Fiber-optic lines from the 1990s snake along the stone walls toward an auxiliary junction box. A maintenance locker sits ajar beside an emergency ladder.',
    choices: [
      { label: 'Search the maintenance locker', nextNodeId: 'locker', grantsItem: 'Signal Flare' },
      { label: 'Climb the ladder to the tower courtyard', nextNodeId: 'tower_gate' },
    ],
  },
  locker: {
    id: 'locker',
    title: 'Node 04 — Emergency Locker',
    location: 'Junction Alcove',
    narrative:
      'You pocket a waterproof Signal Flare and hear the automated tower relay click into standby mode overhead. Time is running out before the backup battery drains.',
    choices: [{ label: 'Ascend directly to the tower gate', nextNodeId: 'tower_gate' }],
  },
  tower_gate: {
    id: 'tower_gate',
    title: 'Node 05 — Signal Tower Airlock',
    location: 'Tower Base',
    narrative:
      'A reinforced brass lock guards the spiral stairs up to the archive terminal. On the dockside balcony, a searchlight sweep approaches.',
    choices: [
      {
        label: 'Unlock the airlock with the Brass Master Key',
        nextNodeId: 'archive_victory',
        requiresItem: 'Brass Master Key',
      },
      {
        label: 'Fire the Signal Flare to divert the harbor patrol',
        nextNodeId: 'patrol_escape',
        requiresItem: 'Signal Flare',
      },
      {
        label: 'Scale the exterior iron ladder in the fog',
        nextNodeId: 'rooftop_mystery',
      },
    ],
  },
  archive_victory: {
    id: 'archive_victory',
    title: 'Ending A — Archive Recovered',
    location: 'Signal Tower Core',
    narrative:
      'The Brass Master Key turns cleanly. Inside the quiet server vault you extract the encrypted harbor ledger and transmit a clean snapshot before dawn.',
    isEnding: true,
    endingType: 'victory',
    choices: [],
  },
  patrol_escape: {
    id: 'patrol_escape',
    title: 'Ending B — Ghost of the Bay',
    location: 'Pier 41 Ferry Slip',
    narrative:
      'The crimson flare draws the patrol skiff toward the outer breakwater, letting you slip across the service catwalk with the schematic intact.',
    isEnding: true,
    endingType: 'victory',
    choices: [],
  },
  rooftop_mystery: {
    id: 'rooftop_mystery',
    title: 'Ending C — Beacon on the Roof',
    location: 'Tower Observation Deck',
    narrative:
      'From the highest catwalk you spot a second offshore relay blinking in Morse code across the Narrows—a whole new network waiting to be mapped.',
    isEnding: true,
    endingType: 'mystery',
    choices: [],
  },
};

export default function AdventureEngineApp() {
  const [currentNodeId, setCurrentNodeId] = useState<string>('start');
  const [inventory, setInventory] = useState<string[]>([]);
  const [history, setHistory] = useState<string[]>(['start']);

  const node = STORY_GRAPH[currentNodeId];

  const handleChoice = (choice: Choice) => {
    if (choice.requiresItem && !inventory.includes(choice.requiresItem)) return;
    if (choice.grantsItem && !inventory.includes(choice.grantsItem)) {
      setInventory((prev) => [...prev, choice.grantsItem!]);
    }
    setCurrentNodeId(choice.nextNodeId);
    setHistory((prev) => [...prev, choice.nextNodeId]);
  };

  const resetGame = () => {
    setCurrentNodeId('start');
    setInventory([]);
    setHistory(['start']);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Main Story Node Card */}
      <div className="lg:col-span-3 rounded-2xl border border-purple-500/25 bg-slate-900/80 p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
              {node.location}
            </p>
            <h2 className="text-lg font-black text-white">{node.title}</h2>
          </div>
          <button
            type="button"
            onClick={resetGame}
            className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-bold text-slate-300 hover:bg-white/10"
          >
            <RotateCcw className="h-3 w-3" /> Restart
          </button>
        </div>

        <p className="text-sm leading-relaxed text-slate-200">{node.narrative}</p>

        {node.isEnding ? (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
              <Sparkles className="h-4 w-4" />
              Branch Complete ({history.length} nodes traversed)
            </div>
            <button
              type="button"
              onClick={resetGame}
              className="rounded-xl bg-purple-600 px-4 py-2 text-xs font-bold text-white hover:bg-purple-500"
            >
              Play Another Branch
            </button>
          </div>
        ) : (
          <div className="space-y-2.5 pt-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Available Transitions
            </p>
            {node.choices.map((choice) => {
              const locked = Boolean(choice.requiresItem && !inventory.includes(choice.requiresItem));
              return (
                <button
                  key={choice.label}
                  type="button"
                  disabled={locked}
                  onClick={() => handleChoice(choice)}
                  className={`flex w-full items-center justify-between rounded-xl border p-3.5 text-left text-xs font-semibold transition-all ${
                    locked
                      ? 'cursor-not-allowed border-white/5 bg-white/5 text-slate-500'
                      : 'border-purple-500/30 bg-purple-950/30 text-white hover:border-purple-400 hover:bg-purple-900/40'
                  }`}
                >
                  <span>{choice.label}</span>
                  {choice.requiresItem && (
                    <span className="rounded-full bg-black/40 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                      Requires: {choice.requiresItem}
                    </span>
                  )}
                  {choice.grantsItem && !inventory.includes(choice.grantsItem) && (
                    <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      +{choice.grantsItem}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* State Machine Inspector */}
      <div className="lg:col-span-2 space-y-4">
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Backpack className="h-3.5 w-3.5 text-purple-400" />
            Player Inventory State
          </h3>
          {inventory.length === 0 ? (
            <p className="text-xs text-slate-500">No items collected yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {inventory.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-purple-500/30 bg-purple-500/15 px-2.5 py-1 text-xs font-bold text-purple-200"
                >
                  {item}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <GitBranch className="h-3.5 w-3.5 text-sky-400" />
            DAG Traversal Path
          </h3>
          <div className="space-y-1.5 text-xs">
            {history.map((id, idx) => (
              <div key={`${id}-${idx}`} className="flex items-center gap-2 text-slate-300">
                <Compass className="h-3 w-3 text-purple-400 shrink-0" />
                <span className="font-mono text-[11px] text-slate-500">#{idx + 1}</span>
                <span className="truncate">{STORY_GRAPH[id]?.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
