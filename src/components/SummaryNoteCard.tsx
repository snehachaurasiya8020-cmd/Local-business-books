import type { LanguageMode, SummaryNote } from '../types';
import type { StockConfidence } from '../lib/stock';
import { formatDateTime } from '../lib/format';

interface Props {
  summary: SummaryNote | null;
  confidence: StockConfidence;
  language: LanguageMode;
  visible: boolean;
  generating: boolean;
  hasKey: boolean;
  onToggleVisible: () => void;
  onRegenerate: () => void;
  onOpenSettings: () => void;
}

export function SummaryNoteCard({
  summary,
  confidence,
  language,
  visible,
  generating,
  hasKey,
  onToggleVisible,
  onRegenerate,
  onOpenSettings,
}: Props) {
  const showHindi = language !== 'en';
  const showEnglish = language !== 'hi';

  return (
    <section className="card summary" aria-labelledby="summary-heading">
      <header className="summary__head">
        <div className="summary__heading">
          <h2 className="summary__title" id="summary-heading">
            Summary note
          </h2>
          <span className="source-badge" data-source={summary?.source ?? 'local'}>
            {summary?.source === 'adaption' ? 'Adaption' : 'Local fallback'}
          </span>
        </div>
        <div className="summary__actions">
          <button
            type="button"
            className="btn btn--dark btn--sm"
            onClick={onRegenerate}
            disabled={generating}
          >
            {generating ? 'Writing…' : 'Regenerate'}
          </button>
          <button
            type="button"
            className="btn btn--dark-ghost btn--sm"
            onClick={onToggleVisible}
            aria-expanded={visible}
          >
            {visible ? 'Hide note' : 'Show note'}
          </button>
        </div>
      </header>

      {visible ? (
        summary ? (
          <div className="summary__body">
            {showHindi ? (
              <article className="summary__block">
                <h3 className="summary__label">
                  हिंदी <span>Hindi</span>
                </h3>
                {summary.hindi.split('\n').map((line, index) => (
                  <p key={`hi-${index}`} className="summary__line summary__line--hi">
                    {line}
                  </p>
                ))}
              </article>
            ) : null}

            {showEnglish ? (
              <article className="summary__block">
                <h3 className="summary__label">
                  English <span>Summary</span>
                </h3>
                {summary.english.split('\n').map((line, index) => (
                  <p key={`en-${index}`} className="summary__line">
                    {line}
                  </p>
                ))}
              </article>
            ) : null}
          </div>
        ) : (
          <p className="summary__pending">Preparing today’s note from your dues and stock…</p>
        )
      ) : (
        <p className="summary__hidden">
          Note hidden for this business. Your Hindi and English summary is still saved —{' '}
          <button type="button" className="link-btn" onClick={onToggleVisible}>
            show it again
          </button>
          .
        </p>
      )}

      <div className="confidence">
        <div className="confidence__head">
          <span className="confidence__label">Low-stock confidence</span>
          <span className="confidence__score" data-level={confidence.label.toLowerCase()}>
            {confidence.score}% · {confidence.label}
          </span>
        </div>
        <div
          className="confidence__track"
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={confidence.score}
          aria-label="Low-stock confidence"
        >
          <span className="confidence__fill" style={{ width: `${confidence.score}%` }} />
        </div>
        <p className="confidence__reasons">{confidence.reasons.join(' · ')}</p>
      </div>

      <footer className="summary__foot">
        <span>
          {summary
            ? `Updated ${formatDateTime(summary.generatedAt)}`
            : 'Not generated yet'}
        </span>
        {!hasKey ? (
          <span className="summary__hint">
            No Adaption key set — using the on-device summary.{' '}
            <button type="button" className="link-btn" onClick={onOpenSettings}>
              Add key
            </button>
          </span>
        ) : summary?.fallbackReason ? (
          <span className="summary__hint summary__hint--warn">
            Adaption unavailable ({summary.fallbackReason}) — showing the local summary.
          </span>
        ) : (
          <span className="summary__hint">Written by Adaption for this business.</span>
        )}
      </footer>
    </section>
  );
}
