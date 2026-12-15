'use client';

import React, { useState } from 'react';

type Tab = 'home' | 'analyze' | 'history' | 'dashboard';

interface Signal {
  id: string;
  label: string;
  weight: number;
}

interface TriageResult {
  message: string;
  category: string;
  categoryLabel: string;
  secondaryCategory: string | null;
  secondaryLabel: string | null;
  summary: string;
  reasoning: string;
  confidence: number;
  requiresHumanReview: boolean;
  source: 'rule-based';
  score: number;
  level: 'P0' | 'P1' | 'P2' | 'P3';
  urgency: string;
  sla: string;
  signals: Signal[];
  suppressed: Signal[];
  priorityExplanation: string;
  recommendedAction: string;
  queue: string;
  queueIcon: string;
  escalate: boolean;
  timestamp: string;
}

const PRIORITY_THRESHOLDS = { P0: 78, P1: 58, P2: 35 } as const;

const PRIORITY_LEVELS = [
  {
    level: 'P0' as const,
    label: 'Critical',
    sla: 'Respond within 15 minutes, 24/7',
    badgeClass: 'bg-red-600 text-white',
  },
  {
    level: 'P1' as const,
    label: 'High',
    sla: 'Respond within 1 hour',
    badgeClass: 'bg-orange-500 text-white',
  },
  {
    level: 'P2' as const,
    label: 'Medium',
    sla: 'Respond within 4 business hours',
    badgeClass: 'bg-yellow-400 text-yellow-900',
  },
  {
    level: 'P3' as const,
    label: 'Low',
    sla: 'Respond within 1 business day',
    badgeClass: 'bg-green-500 text-white',
  },
];

const LEVEL_BY_ID = Object.fromEntries(PRIORITY_LEVELS.map((tier) => [tier.level, tier]));

const CATEGORIES: Record<
  string,
  { id: string; label: string; queue: string; queueIcon: string }
> = {
  SERVICE_OUTAGE: { id: 'SERVICE_OUTAGE', label: 'Service Outage', queue: 'Incident Response', queueIcon: '🚨' },
  TECHNICAL_PROBLEM: { id: 'TECHNICAL_PROBLEM', label: 'Technical Problem', queue: 'Technical Support', queueIcon: '🐛' },
  BILLING_PAYMENTS: { id: 'BILLING_PAYMENTS', label: 'Billing & Payments', queue: 'Billing Support', queueIcon: '💳' },
  ACCOUNT_ACCESS: { id: 'ACCOUNT_ACCESS', label: 'Account & Access', queue: 'Account & Identity', queueIcon: '🔐' },
  FEATURE_REQUEST: { id: 'FEATURE_REQUEST', label: 'Feature Request', queue: 'Product', queueIcon: '💡' },
  HOW_TO: { id: 'HOW_TO', label: 'How-To / General Inquiry', queue: 'Support - Tier 1', queueIcon: '📘' },
  POSITIVE_FEEDBACK: { id: 'POSITIVE_FEEDBACK', label: 'Positive Feedback', queue: 'Support - Tier 1', queueIcon: '🎉' },
  OTHER: { id: 'OTHER', label: 'Other / Needs Human Review', queue: 'Triage Desk (human)', queueIcon: '🔍' },
};

const IMPACT_SIGNALS = [
  {
    id: 'outage',
    label: 'Service outage or total unavailability',
    weight: 45,
    patterns: [
      /\boutage\b/,
      /\b(down|offline) for (everyone|all|every)\b/,
      /\b(everyone|all users|whole (team|company|org|organization))\b/,
      /\b(service|site|app|platform|server|api|production) (is|are|'s)? ?(fully |completely |totally )?down\b/,
      /\bnobody can\b/,
      /\b(database|db) (connection )?(lost|dropped|down|failing|unreachable|timed out)\b/,
    ],
  },
  {
    id: 'security',
    label: 'Security or privacy incident',
    weight: 50,
    patterns: [
      /\b(hacked|breach|breached|compromised)\b/,
      /\b(security|privacy) (incident|issue|breach|risk)\b/,
      /\bdata (leaked|leaking|exposed|stolen)\b/,
      /\b(unauthorized|unauthorised|suspicious) (access|charge|login|activity)\b/,
    ],
  },
  {
    id: 'money_at_risk',
    label: 'Customer is losing money or being overcharged',
    weight: 26,
    patterns: [
      /\b(double|doubled|duplicate|twice|multiple) charg/,
      /\bovercharg/,
      /\bcharged (wrongly|incorrectly|twice|in error)\b/,
      /\bpayment failed\b/,
    ],
  },
  {
    id: 'blocked',
    label: 'Customer is blocked from completing a core task',
    weight: 22,
    patterns: [
      /\b(locked out|can'?t log ?in|cannot log ?in|unable to log ?in)\b/,
      /\b(can'?t|cannot|unable to) (access|open|load|reach|use|complete|submit|export)\b/,
      /\b(500 error|internal server error|isn'?t working|not working)\b/,
    ],
  },
  {
    id: 'repeat_contact',
    label: 'Repeat contact - already chasing us',
    weight: 22,
    patterns: [
      /\b(nobody has replied|no reply|no response|again|still waiting)\b/,
      /\b(third|second|2nd|3rd) time\b/,
    ],
  },
  {
    id: 'explicit_urgency',
    label: 'Customer explicitly marked it urgent',
    weight: 14,
    patterns: [/\burgent\b/, /\basap\b/, /\bimmediately\b/, /\bcritical\b/, /\bnow\b/],
  },
];

const DEPRIORITISING_SIGNALS = [
  {
    id: 'praise',
    label: 'Praise / gratitude - no support action needed',
    weight: 40,
    patterns: [
      /\bthank(s| you)?\b/,
      /\bappreciat\w+\b/,
      /\bpositive feedback\b/,
      /\blooks so professional\b/,
    ],
  },
  {
    id: 'feature_request',
    label: 'Feature suggestion - belongs in the backlog',
    weight: 30,
    patterns: [
      /\b(feature request|could you add|add an? .* feature|would be really useful)\b/,
    ],
  },
];

const RULES = [
  {
    category: 'POSITIVE_FEEDBACK',
    patterns: [/\bthank(s| you)?\b/, /\bappreciat\w+\b/, /\bpositive feedback\b/],
    summary: 'Customer is expressing thanks or praise.',
    reasoning: 'The message contains gratitude or positive sentiment and does not describe a problem or a request.',
  },
  {
    category: 'FEATURE_REQUEST',
    patterns: [/\bcould you add\b/, /\bfeature\b/, /\buseful for\b/],
    summary: 'Customer is suggesting new or changed functionality.',
    reasoning: 'The message asks for functionality that does not exist yet, which is a product request rather than a support issue.',
  },
  {
    category: 'SERVICE_OUTAGE',
    patterns: [/\b(database|db) (connection )?(lost|down|unreachable)\b/, /\bserver down\b/, /\bproduction (server )?is down\b/, /\boutage\b/],
    summary: 'Customer reports the product is unavailable.',
    reasoning: 'The message describes the product being down or unusable, which affects more than this one request.',
  },
  {
    category: 'BILLING_PAYMENTS',
    patterns: [/\b(bill|billing|invoice|payment|charge|charged|credit card|refund)\b/],
    summary: 'Customer has a billing or payment question or problem.',
    reasoning: 'The message references charges, invoices, subscriptions or payment methods, so it belongs with billing.',
  },
  {
    category: 'ACCOUNT_ACCESS',
    patterns: [/\b(log ?in|access|locked out|password|hacked|breach)\b/],
    summary: 'Customer cannot access their account, or has a security question.',
    reasoning: 'The message is about signing in, permissions or account security.',
  },
  {
    category: 'TECHNICAL_PROBLEM',
    patterns: [/\b(error|bug|broken|crash|not working|can't access)\b/],
    summary: 'Customer is reporting something broken or erroring.',
    reasoning: 'The message describes product behaviour that is failing or erroring.',
  },
  {
    category: 'HOW_TO',
    patterns: [/\b(how|what|where|when)\b/, /\?/],
    summary: 'Customer is asking a question about the product or service.',
    reasoning: 'The message is an informational question and does not report a fault or request a change.',
  },
];

const CATEGORY_ACTIONS: Record<string, string> = {
  SERVICE_OUTAGE: 'Page Incident Response now. Open an incident, check the status page for blast radius and post an update to the affected customers.',
  TECHNICAL_PROBLEM: 'Send to Technical Support. Ask for the browser console output and the exact steps to reproduce, then link the matching known issues.',
  BILLING_PAYMENTS: 'Send to Billing Support. Ask which invoice and card are affected and confirm the subscription plan before adjusting anything.',
  ACCOUNT_ACCESS: 'Send to Account & Identity. Verify the customer, then check for lockout, MFA enrolment or an active session before resetting access.',
  FEATURE_REQUEST: 'Log against the Product backlog and thank the customer. No support action is required - reply with a link to the public roadmap.',
  HOW_TO: 'Reply from the knowledge base with the matching help article. If no article exists, flag it as a docs gap for the support team.',
  POSITIVE_FEEDBACK: 'Send a short thank-you reply. Optional: tag the message for a customer advocate or case study.',
  OTHER: 'Route to the triage desk for a human to classify. Do not auto-reply until someone has read it.',
};

function runTriage(rawMessage: string, timestamp?: string): TriageResult {
  const cleaned = rawMessage.trim();
  const text = cleaned.toLowerCase();

  const matched = RULES.filter((rule) => rule.patterns.some((p) => p.test(text)));
  const primary = matched[0];
  const category = primary ? primary.category : 'OTHER';
  const secondaryCategory = matched[1] ? matched[1].category : null;

  const signals = IMPACT_SIGNALS.filter((s) => s.patterns.some((p) => p.test(text))).map(
    ({ id, label, weight }) => ({ id, label, weight })
  );
  const suppressed = DEPRIORITISING_SIGNALS.filter((s) => s.patterns.some((p) => p.test(text))).map(
    ({ id, label, weight }) => ({ id, label, weight })
  );

  let score = 50 + signals.reduce((sum, s) => sum + s.weight, 0) - suppressed.reduce((sum, s) => sum + s.weight, 0);
  score = Math.max(5, Math.min(100, score));

  let tier = PRIORITY_LEVELS[3];
  if (score >= PRIORITY_THRESHOLDS.P0) tier = PRIORITY_LEVELS[0];
  else if (score >= PRIORITY_THRESHOLDS.P1) tier = PRIORITY_LEVELS[1];
  else if (score >= PRIORITY_THRESHOLDS.P2) tier = PRIORITY_LEVELS[2];

  const config = CATEGORIES[category] || CATEGORIES.OTHER;
  const baseAction = CATEGORY_ACTIONS[category] || CATEGORY_ACTIONS.OTHER;
  const override =
    tier.level === 'P0'
      ? 'Treat as an incident: acknowledge within 15 minutes and give the customer a next update time.'
      : tier.level === 'P1'
      ? 'Acknowledge within the hour with a concrete next step and a time estimate.'
      : tier.level === 'P3'
      ? 'No individual response needed - batch these with other low-priority messages.'
      : '';

  const escalate =
    tier.level === 'P0' ||
    signals.some((s) => ['security', 'outage', 'money_at_risk'].includes(s.id));

  return {
    message: cleaned,
    category,
    categoryLabel: config.label,
    secondaryCategory,
    secondaryLabel: secondaryCategory ? CATEGORIES[secondaryCategory].label : null,
    summary: primary?.summary || 'Message does not match a known support pattern.',
    reasoning:
      primary?.reasoning || 'No category pattern matched the text, so this needs a human to classify it correctly.',
    confidence: matched.length === 1 ? 0.65 : matched.length > 1 ? 0.55 : 0.3,
    requiresHumanReview: matched.length !== 1,
    source: 'rule-based',
    score,
    level: tier.level,
    urgency: tier.label,
    sla: tier.sla,
    signals,
    suppressed,
    priorityExplanation:
      signals.length > 0
        ? `Base 50 adjusted by ${signals.map((s) => `${s.label} (+${s.weight})`).join(', ')}.`
        : suppressed.length > 0
        ? `Base 50 deprioritised by ${suppressed.map((s) => `${s.label} (-${s.weight})`).join(', ')}.`
        : 'Base 50 score with no critical impact signals detected.',
    recommendedAction: override ? `${baseAction} ${override}` : baseAction,
    queue: config.queue,
    queueIcon: config.queueIcon,
    escalate,
    timestamp: timestamp || new Date().toISOString(),
  };
}

const SAMPLE_MESSAGES = [
  { label: 'Database Lost (4 words)', text: 'Database connection lost' },
  { label: 'Double Charged', text: 'I have been charged twice this month and nobody has replied' },
  { label: 'Feature Request', text: 'Could you add an export to CSV feature? Would be really useful for my monthly reports.' },
  { label: 'Friendly Praise', text: 'Thank you so much! Your team has been incredibly helpful and I really appreciate the fast response!' },
];

const INITIAL_HISTORY: TriageResult[] = [
  runTriage('Our production server is down and nobody can log in', '2026-12-15T14:20:00Z'),
  runTriage('My payment failed and now I cannot access the dashboard.', '2026-12-15T13:10:00Z'),
  runTriage('Could you add an export to CSV feature? Would be really useful for my monthly reports.', '2026-12-15T11:05:00Z'),
];

export default function L2TriageApp() {
  const [tab, setTab] = useState<Tab>('home');
  const [message, setMessage] = useState('');
  const [results, setResults] = useState<TriageResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState<TriageResult[]>(INITIAL_HISTORY);
  const [historyFilter, setHistoryFilter] = useState('all');
  const [expandedTimestamp, setExpandedTimestamp] = useState<string | null>(null);

  const handleAnalyze = () => {
    if (message.trim().length < 5) {
      setError('Message must be at least 5 characters so the triage engine has enough context.');
      return;
    }
    setError(null);
    const res = runTriage(message);
    setResults(res);
    setHistory((prev) => [res, ...prev]);
  };

  const todayStr = new Date().toDateString();
  const todayCount = history.filter((h) => new Date(h.timestamp).toDateString() === todayStr).length;
  const criticalCount = history.filter((h) => h.level === 'P0' || h.level === 'P1').length;
  const criticalPercent = history.length ? Math.round((criticalCount / history.length) * 100) : 0;

  const categoriesCount = history.reduce<Record<string, number>>((acc, item) => {
    acc[item.categoryLabel] = (acc[item.categoryLabel] || 0) + 1;
    return acc;
  }, {});
  const queueCounts = history.reduce<Record<string, number>>((acc, item) => {
    acc[item.queue] = (acc[item.queue] || 0) + 1;
    return acc;
  }, {});
  const levelCounts = history.reduce<Record<'P0' | 'P1' | 'P2' | 'P3', number>>(
    (acc, item) => {
      acc[item.level] += 1;
      return acc;
    },
    { P0: 0, P1: 0, P2: 0, P3: 0 }
  );

  const filteredHistory =
    historyFilter === 'all' ? history : history.filter((h) => h.category === historyFilter);

  return (
    <div className="min-h-full bg-gray-50 text-gray-900">
      {/* Relay AI Blue Header (exact Navigation.jsx) */}
      <nav className="bg-blue-600 text-white shadow-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-wrap items-center justify-between gap-3 py-3 sm:h-16 sm:py-0">
            <button
              type="button"
              onClick={() => setTab('home')}
              className="flex items-center space-x-2 hover:opacity-85 text-left"
            >
              <div className="bg-white rounded-full w-10 h-10 flex items-center justify-center text-2xl">
                📧
              </div>
              <div>
                <div className="font-bold text-lg leading-tight">Relay AI</div>
                <div className="text-xs text-blue-200">Customer Triage</div>
              </div>
            </button>

            <div className="flex space-x-1 text-sm">
              {(['home', 'analyze', 'history', 'dashboard'] as Tab[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`px-4 py-2 rounded capitalize transition-colors ${
                    tab === t ? 'bg-blue-700 font-semibold' : 'hover:bg-blue-500'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* HOME TAB */}
      {tab === 'home' && (
        <div className="py-8">
          <div className="max-w-6xl mx-auto px-4">
            <div className="bg-white rounded-lg shadow-md p-8 mb-6">
              <h1 className="text-3xl font-bold text-gray-900 mb-3">
                Welcome to Relay AI Customer Triage
              </h1>
              <p className="text-lg text-gray-600 mb-4">
                AI-powered message categorization and routing for customer support teams
              </p>
              <p className="text-gray-700">
                Relay AI is a subscription-based customer operations platform that uses AI to categorize,
                prioritize, and route incoming customer messages for small businesses. Our SaaS model is
                built around boosting team efficiency and enabling companies to handle more customer
                volume without hiring additional support staff.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <div className="text-3xl font-bold text-blue-600">{history.length}</div>
                <div className="text-sm text-gray-600">Total Messages Analyzed</div>
              </div>
              <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                <div className="text-3xl font-bold text-green-600">{todayCount}</div>
                <div className="text-sm text-gray-600">Analyzed Today</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <button
                type="button"
                onClick={() => setTab('analyze')}
                className="bg-blue-600 text-white rounded-lg p-6 hover:bg-blue-700 transition text-left"
              >
                <div className="text-2xl mb-2">📝</div>
                <div className="font-semibold mb-1">Analyze Message</div>
                <div className="text-sm text-blue-100">Triage a new customer message</div>
              </button>

              <button
                type="button"
                onClick={() => setTab('history')}
                className="bg-purple-600 text-white rounded-lg p-6 hover:bg-purple-700 transition text-left"
              >
                <div className="text-2xl mb-2">📊</div>
                <div className="font-semibold mb-1">View History</div>
                <div className="text-sm text-purple-100">See past analyses</div>
              </button>

              <button
                type="button"
                onClick={() => {
                  const pick = SAMPLE_MESSAGES[Math.floor(Math.random() * SAMPLE_MESSAGES.length)];
                  setMessage(pick.text);
                  setResults(null);
                  setTab('analyze');
                }}
                className="bg-orange-600 text-white rounded-lg p-6 hover:bg-orange-700 transition text-left"
              >
                <div className="text-2xl mb-2">🎯</div>
                <div className="font-semibold mb-1">Try Example</div>
                <div className="text-sm text-orange-100">Use a sample message</div>
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>
              <div className="space-y-3">
                {history.slice(0, 3).map((item) => (
                  <div key={item.timestamp + item.message} className="border-l-4 border-blue-500 pl-4 py-2">
                    <div className="text-sm text-gray-500">
                      {new Date(item.timestamp).toLocaleString()}
                    </div>
                    <div className="text-gray-700 truncate">&ldquo;{item.message}&rdquo;</div>
                    <div className="flex items-center space-x-2 mt-1 flex-wrap">
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {item.categoryLabel}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded font-semibold ${LEVEL_BY_ID[item.level].badgeClass}`}>
                        {item.level}
                      </span>
                      <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded">
                        {item.queue}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ANALYZE TAB */}
      {tab === 'analyze' && (
        <div className="py-8">
          <div className="max-w-4xl mx-auto px-4">
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">Analyze Customer Message</h1>
              <p className="text-gray-600 mb-4">
                Paste a customer support message below to automatically categorize and prioritize.
              </p>

              <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 text-sm text-amber-900">
                <strong>Rule-based mode.</strong> Priority is computed locally from deterministic
                impact signals so prompt injection cannot reorder the queue.
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {SAMPLE_MESSAGES.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    onClick={() => setMessage(s.text)}
                    className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg font-medium"
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Customer Message
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Paste customer message here..."
                  className="w-full border border-gray-300 rounded-lg p-3 h-40 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900"
                />
                <div className="text-sm mt-1 text-gray-500">{message.length} characters</div>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4 text-sm text-red-800">
                  {error}
                </div>
              )}

              <div className="flex space-x-3">
                <button
                  type="button"
                  onClick={handleAnalyze}
                  disabled={message.trim().length < 5}
                  className={`flex-1 py-3 rounded-lg font-semibold ${
                    message.trim().length < 5
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  Analyze Message
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMessage('');
                    setResults(null);
                    setError(null);
                    setCopied(false);
                  }}
                  className="px-6 py-3 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Clear
                </button>
              </div>
            </div>

            {results && (
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-start justify-between mb-4">
                  <h2 className="text-xl font-bold text-gray-900">Analysis Results</h2>
                  <span className="text-xs font-semibold px-3 py-1 rounded-full bg-amber-100 text-amber-800">
                    Rule-based classified
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="text-sm font-semibold text-gray-600 mb-1">Priority</div>
                      <div className={`inline-block px-4 py-2 rounded-lg font-semibold ${LEVEL_BY_ID[results.level].badgeClass}`}>
                        {results.level} &middot; {results.urgency}
                      </div>
                      <div className="text-xs text-gray-500 mt-1">{results.sla}</div>
                    </div>

                    <div>
                      <div className="text-sm font-semibold text-gray-600 mb-1">Route To</div>
                      <div className="inline-block bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-semibold">
                        {results.queueIcon} {results.queue}
                      </div>
                      {results.escalate && (
                        <div className="text-xs text-red-600 mt-1 font-semibold">
                          Escalate to a human
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-gray-600 mb-1">
                      Priority Score <span className="font-normal text-gray-400">({results.score}/100)</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full ${LEVEL_BY_ID[results.level].badgeClass}`}
                        style={{ width: `${results.score}%` }}
                      />
                    </div>
                    <p className="text-xs text-gray-600 mt-2">{results.priorityExplanation}</p>
                  </div>

                  {results.signals.length > 0 && (
                    <div>
                      <div className="text-sm font-semibold text-gray-600 mb-2">Impact Signals</div>
                      <div className="flex flex-wrap gap-2">
                        {results.signals.map((sig) => (
                          <span
                            key={sig.id}
                            className="text-xs bg-orange-100 text-orange-900 px-3 py-1 rounded-full font-medium"
                          >
                            {sig.label} <span className="font-bold">+{sig.weight}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {results.suppressed.length > 0 && (
                    <div>
                      <div className="text-sm font-semibold text-gray-600 mb-2">Deprioritised By</div>
                      <div className="flex flex-wrap gap-2">
                        {results.suppressed.map((sig) => (
                          <span
                            key={sig.id}
                            className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-medium"
                          >
                            {sig.label} <span className="font-bold">-{sig.weight}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <div className="text-sm font-semibold text-gray-600 mb-1">Category</div>
                    <div className="inline-block bg-blue-100 text-blue-800 px-4 py-2 rounded-lg font-semibold">
                      {results.categoryLabel}
                    </div>
                    {results.secondaryLabel && (
                      <div className="text-sm text-gray-600 mt-2">
                        Also mentions: <span className="font-medium">{results.secondaryLabel}</span>
                      </div>
                    )}
                    <div className="text-xs text-gray-500 mt-1">
                      Confidence {(results.confidence * 100).toFixed(0)}%
                      {results.requiresHumanReview && ' · flagged for human review'}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-gray-600 mb-1">Summary</div>
                    <p className="text-gray-800">{results.summary}</p>
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-gray-600 mb-1">Recommended Action</div>
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <p className="text-gray-800">{results.recommendedAction}</p>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-semibold text-gray-600 mb-1">Rule Reasoning</div>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <p className="text-gray-700 text-sm">{results.reasoning}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-200">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(
                        `Priority: ${results.level} (${results.urgency}) - ${results.score}/100\nCategory: ${results.categoryLabel}\nRoute to: ${results.queue}\nAction: ${results.recommendedAction}`
                      );
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 font-semibold"
                  >
                    {copied ? '✓ Copied' : '📋 Copy Results'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* HISTORY TAB */}
      {tab === 'history' && (
        <div className="py-8">
          <div className="max-w-6xl mx-auto px-4">
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">Analysis History</h1>
                  <p className="text-gray-600">View and manage past message analyses</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setHistoryFilter('all')}
                  className={`px-4 py-2 rounded-lg font-semibold ${
                    historyFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  All ({history.length})
                </button>
                {Array.from(new Set(history.map((h) => h.category))).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setHistoryFilter(cat)}
                    className={`px-4 py-2 rounded-lg font-semibold ${
                      historyFilter === cat ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {CATEGORIES[cat]?.label || cat} ({history.filter((h) => h.category === cat).length})
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {filteredHistory.map((item) => {
                const key = item.timestamp + item.message;
                const open = expandedTimestamp === key;
                return (
                  <div key={key} className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div
                      className="p-4 cursor-pointer hover:bg-gray-50 flex items-start justify-between"
                      onClick={() => setExpandedTimestamp(open ? null : key)}
                    >
                      <div className="flex-1">
                        <div className="text-sm text-gray-500 mb-1">
                          {new Date(item.timestamp).toLocaleString()}
                        </div>
                        <div className="text-gray-800 font-medium mb-2">&ldquo;{item.message}&rdquo;</div>
                        <div className="flex items-center space-x-2 flex-wrap">
                          <span className="text-xs bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-semibold">
                            {item.categoryLabel}
                          </span>
                          <span className={`text-xs px-3 py-1 rounded-full font-semibold ${LEVEL_BY_ID[item.level].badgeClass}`}>
                            {item.level} &middot; {item.urgency}
                          </span>
                          <span className="text-xs bg-slate-100 text-slate-700 px-3 py-1 rounded-full font-medium">
                            {item.queueIcon} {item.queue}
                          </span>
                        </div>
                      </div>
                      <span className="text-gray-400 ml-4">{open ? '▲' : '▼'}</span>
                    </div>
                    {open && (
                      <div className="border-t border-gray-200 p-4 bg-gray-50 space-y-3 text-sm">
                        <div>
                          <div className="text-xs font-semibold text-gray-600 mb-1">Why this priority</div>
                          <div className="text-gray-700">{item.priorityExplanation}</div>
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-gray-600 mb-1">Recommended Action</div>
                          <div className="text-gray-800 bg-purple-50 p-3 rounded border border-purple-200">
                            {item.recommendedAction}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* DASHBOARD TAB */}
      {tab === 'dashboard' && (
        <div className="py-8">
          <div className="max-w-7xl mx-auto px-4">
            <div className="mb-6">
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Overview of message triage analytics</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-sm text-gray-600 mb-1">Total Messages</div>
                <div className="text-3xl font-bold text-blue-600">{history.length}</div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-sm text-gray-600 mb-1">Today</div>
                <div className="text-3xl font-bold text-green-600">{todayCount}</div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-sm text-gray-600 mb-1">P0 + P1</div>
                <div className="text-3xl font-bold text-red-600">{criticalPercent}%</div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-sm text-gray-600 mb-1">Escalated</div>
                <div className="text-3xl font-bold text-orange-600">
                  {history.filter((h) => h.escalate).length}
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-6">
                <div className="text-sm text-gray-600 mb-1">Avg Per Day</div>
                <div className="text-3xl font-bold text-purple-600">{history.length}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Category Distribution</h2>
                <div className="space-y-3">
                  {Object.entries(categoriesCount).map(([name, count]) => {
                    const pct = (count / Math.max(history.length, 1)) * 100;
                    return (
                      <div key={name}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-gray-700">{name}</span>
                          <span className="text-gray-600">
                            {count} ({pct.toFixed(0)}%)
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div className="bg-blue-500 h-2 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Priority Breakdown</h2>
                <div className="space-y-4">
                  {PRIORITY_LEVELS.map((tier) => (
                    <div key={tier.level} className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className={`w-4 h-4 rounded mr-2 ${tier.badgeClass}`} />
                        <div>
                          <span className="text-gray-700 font-medium">
                            {tier.level} &middot; {tier.label}
                          </span>
                          <div className="text-xs text-gray-500">{tier.sla}</div>
                        </div>
                      </div>
                      <span className="text-2xl font-bold text-gray-700">{levelCounts[tier.level]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6 mt-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Routing Breakdown</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(queueCounts).map(([queue, count]) => (
                  <div key={queue} className="flex items-center justify-between border border-gray-200 rounded-lg px-4 py-3">
                    <span className="text-gray-700">{queue}</span>
                    <span className="font-bold text-blue-600">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
