import type { AppState, Business } from '../types';
import { totalOutstanding } from '../lib/dues';
import { formatINR } from '../lib/format';
import { lowStockItems } from '../lib/stock';

interface Props {
  state: AppState;
  onSelect: (id: string) => void;
  onAdd: () => void;
  onSettings: () => void;
}

interface RowProps {
  business: Business;
  active: boolean;
  outstanding: number;
  lowCount: number;
  onSelect: (id: string) => void;
}

function BusinessRow({ business, active, outstanding, lowCount, onSelect }: RowProps) {
  return (
    <li>
      <button
        type="button"
        className="biz-row"
        data-active={active}
        aria-current={active ? 'page' : undefined}
        onClick={() => onSelect(business.id)}
      >
        <span className="biz-row__emoji" data-accent={business.accent} aria-hidden="true">
          {business.emoji}
        </span>
        <span className="biz-row__text">
          <span className="biz-row__name">{business.name}</span>
          <span className="biz-row__type">{business.typeLabel}</span>
        </span>
        <span className="biz-row__meta">
          {outstanding > 0 ? <span className="biz-row__due">{formatINR(outstanding)}</span> : null}
          {lowCount > 0 ? (
            <span className="biz-row__low" title={`${lowCount} items low on stock`}>
              {lowCount}
            </span>
          ) : null}
        </span>
      </button>
    </li>
  );
}

export function Sidebar({ state, onSelect, onAdd, onSettings }: Props) {
  const builtin = state.businesses.filter((business) => business.kind === 'builtin');
  const custom = state.businesses.filter((business) => business.kind === 'custom');

  const renderGroup = (title: string, businesses: Business[], hint?: string) => (
    <section className="biz-group">
      <h2 className="biz-group__title">
        {title}
        <span className="biz-group__count">{businesses.length}</span>
      </h2>
      {businesses.length === 0 ? (
        <p className="biz-group__hint">{hint}</p>
      ) : (
        <ul className="biz-list">
          {businesses.map((business) => (
            <BusinessRow
              key={business.id}
              business={business}
              active={business.id === state.activeId}
              outstanding={totalOutstanding(state.data[business.id]?.dues ?? [])}
              lowCount={lowStockItems(state.data[business.id]?.stock ?? []).length}
              onSelect={onSelect}
            />
          ))}
        </ul>
      )}
    </section>
  );

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand__mark" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M5.5 4.5h10A2.5 2.5 0 0 1 18 7v12.5H8A2.5 2.5 0 0 1 5.5 17V4.5Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
            <path d="M9 9.5h5.5M9 13h4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
        <span>
          <span className="brand__name">Bahi Khata</span>
          <span className="brand__tag">Local business books</span>
        </span>
      </div>

      <nav className="biz-groups" aria-label="Business types">
        {renderGroup('Built-in types', builtin)}
        {renderGroup(
          'Custom types',
          custom,
          'Nothing here yet — add Dairy, Sweet Shop, Hardware or any type of your own.',
        )}
      </nav>

      <div className="sidebar__foot">
        <button type="button" className="btn btn--add" onClick={onAdd}>
          <span aria-hidden="true">+</span> Add Business
        </button>
        <button type="button" className="btn btn--ghost-dark" onClick={onSettings}>
          Settings
        </button>
        <p className="sidebar__note">
          <span className="dot-live" aria-hidden="true" /> Saved on this device
        </p>
      </div>
    </aside>
  );
}
