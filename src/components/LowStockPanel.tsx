import { useMemo, useState, type FormEvent } from 'react';
import type { StockItem } from '../types';
import { isLowStock, lowStockItems, sortStock, type StockConfidence } from '../lib/stock';
import { UNIT_CHOICES } from '../data/templates';
import type { NewStockInput } from '../lib/useStore';

interface Props {
  stock: StockItem[];
  confidence: StockConfidence;
  onAdd: (input: NewStockInput) => void;
  onAdjust: (itemId: string, delta: number) => void;
  onRemove: (itemId: string) => void;
}

export function LowStockPanel({ stock, confidence, onAdd, onAdjust, onRemove }: Props) {
  const [formOpen, setFormOpen] = useState(false);
  const [showAll, setShowAll] = useState(true);
  const [form, setForm] = useState({ name: '', unit: 'pcs', qty: '', threshold: '' });
  const [error, setError] = useState('');

  const low = useMemo(() => lowStockItems(stock), [stock]);
  const rows = useMemo(() => (showAll ? sortStock(stock) : low), [showAll, stock, low]);

  const handleAdd = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = form.name.trim();
    const qty = Number(form.qty);
    const threshold = Number(form.threshold);
    if (!name) {
      setError('Item name is required.');
      return;
    }
    if (!Number.isFinite(qty) || qty < 0) {
      setError('Enter the quantity in stock.');
      return;
    }
    if (!Number.isFinite(threshold) || threshold < 0) {
      setError('Enter a reorder level.');
      return;
    }
    onAdd({ name, unit: form.unit.trim() || 'pcs', qty, threshold });
    setForm({ name: '', unit: form.unit, qty: '', threshold: '' });
    setError('');
    setFormOpen(false);
  };

  return (
    <section className="card panel" aria-labelledby="stock-heading">
      <header className="panel__head">
        <div>
          <h2 className="panel__title" id="stock-heading">
            Low stock
          </h2>
          <p className="panel__sub">
            <strong>{low.length}</strong> of {stock.length}{' '}
            {stock.length === 1 ? 'item' : 'items'} at or below the reorder level
          </p>
        </div>
        <button
          type="button"
          className="btn btn--soft"
          onClick={() => {
            setFormOpen((open) => !open);
            setError('');
          }}
          aria-expanded={formOpen}
        >
          {formOpen ? 'Close' : '+ Add item'}
        </button>
      </header>

      <div className="panel__tools panel__tools--split">
        <span
          className="tag tag--confidence"
          data-level={confidence.label.toLowerCase()}
          title={confidence.reasons.join(' · ')}
        >
          Low-stock confidence {confidence.score}% · {confidence.label}
        </span>
        <div className="segmented" role="group" aria-label="Stock filter">
          <button type="button" aria-pressed={showAll} onClick={() => setShowAll(true)}>
            All
          </button>
          <button type="button" aria-pressed={!showAll} onClick={() => setShowAll(false)}>
            Low only
          </button>
        </div>
      </div>

      {formOpen ? (
        <form className="inline-form" onSubmit={handleAdd} noValidate>
          <div className="inline-form__grid">
            <div className="field">
              <label htmlFor="stock-name">Item</label>
              <input
                id="stock-name"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Paneer"
              />
            </div>
            <div className="field">
              <label htmlFor="stock-unit">Unit</label>
              <input
                id="stock-unit"
                list="unit-choices"
                value={form.unit}
                onChange={(event) => setForm({ ...form, unit: event.target.value })}
              />
              <datalist id="unit-choices">
                {UNIT_CHOICES.map((unit) => (
                  <option key={unit} value={unit} />
                ))}
              </datalist>
            </div>
            <div className="field">
              <label htmlFor="stock-qty">In stock</label>
              <input
                id="stock-qty"
                value={form.qty}
                onChange={(event) => setForm({ ...form, qty: event.target.value })}
                placeholder="0"
                inputMode="decimal"
              />
            </div>
            <div className="field">
              <label htmlFor="stock-threshold">Reorder at</label>
              <input
                id="stock-threshold"
                value={form.threshold}
                onChange={(event) => setForm({ ...form, threshold: event.target.value })}
                placeholder="0"
                inputMode="decimal"
              />
            </div>
          </div>
          {error ? (
            <p className="field__error" role="alert">
              {error}
            </p>
          ) : null}
          <div className="inline-form__actions">
            <button type="submit" className="btn btn--primary btn--sm">
              Save item
            </button>
          </div>
        </form>
      ) : null}

      {stock.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No stock items tracked</p>
          <p className="empty__text">
            Add what you sell with a reorder level to get low-stock alerts and a confidence score.
          </p>
        </div>
      ) : rows.length === 0 ? (
        <div className="empty">
          <p className="empty__title">Everything is stocked</p>
          <p className="empty__text">No item is at or below its reorder level.</p>
        </div>
      ) : (
        <ul className="stock">
          {rows.map((item) => {
            const lowItem = isLowStock(item);
            const pct = Math.min(100, Math.round((item.qty / Math.max(item.threshold * 2, 1)) * 100));
            return (
              <li className="stock__row" key={item.id} data-low={lowItem}>
                <div className="stock__info">
                  <p className="stock__name">
                    {item.name}
                    <span className={lowItem ? 'tag tag--warn' : 'tag tag--ok'}>
                      {lowItem ? 'Low' : 'OK'}
                    </span>
                  </p>
                  <p className="stock__meta">
                    {item.qty} {item.unit} in stock · reorder at {item.threshold} {item.unit}
                  </p>
                  <div className="meter" aria-hidden="true">
                    <span className="meter__fill" style={{ width: `${pct}%` }} />
                    <span className="meter__mark" />
                  </div>
                </div>
                <div className="stock__actions">
                  <button
                    type="button"
                    className="step-btn"
                    aria-label={`Reduce ${item.name} by one`}
                    onClick={() => onAdjust(item.id, -1)}
                  >
                    −
                  </button>
                  <button
                    type="button"
                    className="step-btn"
                    aria-label={`Increase ${item.name} by one`}
                    onClick={() => onAdjust(item.id, 1)}
                  >
                    +
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => {
                      if (window.confirm(`Delete ${item.name} from stock?`)) onRemove(item.id);
                    }}
                  >
                    ✕
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
