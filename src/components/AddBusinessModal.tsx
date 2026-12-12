import { useState, type FormEvent } from 'react';
import type { AccentKey } from '../types';
import { EMOJI_CHOICES, TEMPLATES, findTemplate } from '../data/templates';
import type { NewBusinessInput } from '../data/seed';
import { Modal } from './Modal';
import { AccentPicker } from './AccentPicker';

interface Props {
  existingNames: string[];
  onClose: () => void;
  onCreate: (input: NewBusinessInput) => void;
}

export function AddBusinessModal({ existingNames, onClose, onCreate }: Props) {
  const [name, setName] = useState('');
  const [typeLabel, setTypeLabel] = useState('');
  const [emoji, setEmoji] = useState('🏪');
  const [accent, setAccent] = useState<AccentKey>('emerald');
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [withSampleData, setWithSampleData] = useState(true);
  const [errors, setErrors] = useState<{ name?: string; type?: string }>({});

  const applyTemplate = (id: string) => {
    const template = findTemplate(id);
    if (!template) return;
    setTemplateId(template.id);
    setTypeLabel(template.label);
    setEmoji(template.emoji);
    setAccent(template.accent);
    setErrors((prev) => ({ ...prev, type: undefined }));
  };

  const handleTypeChange = (value: string) => {
    setTypeLabel(value);
    setErrors((prev) => ({ ...prev, type: undefined }));
    const selected = templateId ? findTemplate(templateId) : undefined;
    if (selected && value.trim() !== selected.label) setTemplateId(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    const trimmedType = typeLabel.trim();
    const nextErrors: { name?: string; type?: string } = {};

    if (!trimmedType) nextErrors.type = 'Name the business type — for example Dairy or Repair Shop.';
    if (!trimmedName) {
      nextErrors.name = 'Give this business a name.';
    } else if (existingNames.some((existing) => existing.toLowerCase() === trimmedName.toLowerCase())) {
      nextErrors.name = 'A business with this name already exists.';
    }

    if (nextErrors.name || nextErrors.type) {
      setErrors(nextErrors);
      return;
    }

    onCreate({
      name: trimmedName,
      typeLabel: trimmedType,
      emoji,
      accent,
      kind: 'custom',
      template: templateId ? findTemplate(templateId) : undefined,
      withSampleData,
    });
  };

  return (
    <Modal
      title="Add business"
      subtitle="Create any business type you run — each one keeps its own dues, stock and summary."
      onClose={onClose}
      wide
    >
      <form className="form" onSubmit={handleSubmit} noValidate>
        <fieldset className="form__section">
          <legend className="form__legend">Start from a type</legend>
          <p className="form__hint">
            Pick a starting point or type your own below — any custom business type works.
          </p>
          <div className="chip-grid">
            {TEMPLATES.map((template) => (
              <button
                key={template.id}
                type="button"
                className="chip"
                aria-pressed={templateId === template.id}
                data-selected={templateId === template.id}
                onClick={() => applyTemplate(template.id)}
              >
                <span aria-hidden="true">{template.emoji}</span>
                {template.label}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="form__row">
          <div className="field">
            <label htmlFor="biz-type">Business type</label>
            <input
              id="biz-type"
              value={typeLabel}
              onChange={(event) => handleTypeChange(event.target.value)}
              placeholder="Dairy, Sweet Shop, Hardware, Repair Shop…"
              aria-invalid={errors.type ? true : undefined}
              aria-describedby={errors.type ? 'biz-type-error' : undefined}
            />
            {errors.type ? (
              <p className="field__error" id="biz-type-error">
                {errors.type}
              </p>
            ) : null}
          </div>

          <div className="field">
            <label htmlFor="biz-name">Business name</label>
            <input
              id="biz-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setErrors((prev) => ({ ...prev, name: undefined }));
              }}
              placeholder="Verma Dairy & Sweets"
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? 'biz-name-error' : undefined}
            />
            {errors.name ? (
              <p className="field__error" id="biz-name-error">
                {errors.name}
              </p>
            ) : null}
          </div>
        </div>

        <div className="form__row">
          <div className="field">
            <span className="field__label">Icon</span>
            <div className="emoji-grid" role="radiogroup" aria-label="Business icon">
              {EMOJI_CHOICES.map((choice) => (
                <button
                  key={choice}
                  type="button"
                  role="radio"
                  aria-checked={emoji === choice}
                  aria-label={`Icon ${choice}`}
                  className="emoji-btn"
                  data-selected={emoji === choice}
                  onClick={() => setEmoji(choice)}
                >
                  {choice}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span className="field__label">Accent</span>
            <AccentPicker value={accent} onChange={setAccent} />
          </div>
        </div>

        <label className="checkbox">
          <input
            type="checkbox"
            checked={withSampleData}
            onChange={(event) => setWithSampleData(event.target.checked)}
          />
          <span>
            Start with sample customers and stock
            <span className="checkbox__hint">
              Gives the summary note something to work with. You can delete the rows any time.
            </span>
          </span>
        </label>

        <div className="form__actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn--primary">
            Create business
          </button>
        </div>
      </form>
    </Modal>
  );
}
