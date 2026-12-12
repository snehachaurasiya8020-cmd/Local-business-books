import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AddBusinessModal } from './components/AddBusinessModal';
import { DuesPanel } from './components/DuesPanel';
import { LowStockPanel } from './components/LowStockPanel';
import { SettingsModal } from './components/SettingsModal';
import { Sidebar } from './components/Sidebar';
import { SummaryNoteCard } from './components/SummaryNoteCard';
import { collectedSince, outstandingDues, totalOutstanding } from './lib/dues';
import { formatINR } from './lib/format';
import { lowStockItems, stockConfidence } from './lib/stock';
import { generateSummary, hasAdaptionKey } from './lib/summary';
import { useStore } from './lib/useStore';

export default function App() {
  const store = useStore();
  const { active, activeData, state } = store;
  const [addOpen, setAddOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const pendingSummary = useRef<string | null>(null);

  const setSummary = store.setSummary;

  useEffect(() => {
    document.documentElement.dataset.accent = active.accent;
  }, [active.accent]);

  const regenerate = useCallback(async () => {
    setGenerating(true);
    try {
      const note = await generateSummary({ business: active, data: activeData }, state.settings);
      setSummary(active.id, note);
    } finally {
      setGenerating(false);
    }
  }, [active, activeData, state.settings, setSummary]);

  // Every business type gets a note on first view, with no key required.
  useEffect(() => {
    if (activeData.summary) {
      pendingSummary.current = null;
      return;
    }
    if (pendingSummary.current === active.id) return;
    pendingSummary.current = active.id;
    void regenerate().finally(() => {
      pendingSummary.current = null;
    });
  }, [active.id, activeData.summary, regenerate]);

  const outstanding = totalOutstanding(activeData.dues);
  const openCount = outstandingDues(activeData.dues).length;
  const low = lowStockItems(activeData.stock);
  const confidence = useMemo(() => stockConfidence(activeData.stock), [activeData.stock]);
  const collected = collectedSince(activeData.dues, new Date(Date.now() - 7 * 86_400_000));

  const handleRemove = () => {
    if (!window.confirm(`Remove "${active.name}" and its books from this device?`)) return;
    store.removeBusiness(active.id);
  };

  return (
    <div className="app">
      <Sidebar
        state={state}
        onSelect={store.setActive}
        onAdd={() => setAddOpen(true)}
        onSettings={() => setSettingsOpen(true)}
      />

      <main className="main">
        <header className="topbar">
          <div className="topbar__id">
            <span className="topbar__emoji" aria-hidden="true">
              {active.emoji}
            </span>
            <div>
              <p className="topbar__eyebrow">
                <span>{active.typeLabel}</span>
                <span className="kind-pill" data-kind={active.kind}>
                  {active.kind === 'builtin' ? 'Built-in type' : 'Custom type'}
                </span>
              </p>
              <h1 className="topbar__name">{active.name}</h1>
            </div>
          </div>

          <dl className="stats">
            <div className="stat">
              <dt>Outstanding</dt>
              <dd className="stat__value stat__value--due">{formatINR(outstanding)}</dd>
            </div>
            <div className="stat">
              <dt>Open customers</dt>
              <dd className="stat__value">{openCount}</dd>
            </div>
            <div className="stat">
              <dt>Collected · 7d</dt>
              <dd className="stat__value stat__value--ok">{formatINR(collected)}</dd>
            </div>
            <div className="stat">
              <dt>Low stock</dt>
              <dd className="stat__value stat__value--warn">{low.length}</dd>
            </div>
          </dl>

          <div className="topbar__actions">
            <button type="button" className="btn btn--primary" onClick={() => setAddOpen(true)}>
              + Add Business
            </button>
            {active.kind === 'custom' ? (
              <button type="button" className="btn btn--ghost btn--sm" onClick={handleRemove}>
                Remove
              </button>
            ) : null}
          </div>
        </header>

        <div className="panels">
          <SummaryNoteCard
            summary={activeData.summary}
            confidence={confidence}
            language={state.settings.language}
            visible={active.noteVisible}
            generating={generating}
            hasKey={hasAdaptionKey(state.settings)}
            onToggleVisible={() => store.toggleNoteVisible(active.id)}
            onRegenerate={() => {
              void regenerate();
            }}
            onOpenSettings={() => setSettingsOpen(true)}
          />

          <DuesPanel
            dues={activeData.dues}
            onAdd={(input) => store.addDue(active.id, input)}
            onEntry={(dueId, kind, amount, note) =>
              store.addEntry(active.id, dueId, kind, amount, note)
            }
            onRemove={(dueId) => store.removeDue(active.id, dueId)}
          />

          <LowStockPanel
            stock={activeData.stock}
            confidence={confidence}
            onAdd={(input) => store.addStockItem(active.id, input)}
            onAdjust={(itemId, delta) => store.adjustStock(active.id, itemId, delta)}
            onRemove={(itemId) => store.removeStockItem(active.id, itemId)}
          />
        </div>

        <p className="footnote">
          Every business type keeps its own dues, stock and summary on this device — switching
          between built-in and custom types never mixes the books.
        </p>
      </main>

      {addOpen ? (
        <AddBusinessModal
          existingNames={state.businesses.map((business) => business.name)}
          onClose={() => setAddOpen(false)}
          onCreate={(input) => {
            store.addBusiness(input);
            setAddOpen(false);
          }}
        />
      ) : null}

      {settingsOpen ? (
        <SettingsModal
          settings={state.settings}
          onChange={store.updateSettings}
          onReset={store.resetAll}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}
    </div>
  );
}
