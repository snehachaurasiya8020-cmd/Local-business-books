import { useState, type FormEvent } from 'react';
import type { LanguageMode, Settings } from '../types';
import { Modal } from './Modal';

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onReset: () => void;
  onClose: () => void;
}

const LANGUAGES: Array<{ value: LanguageMode; label: string }> = [
  { value: 'both', label: 'Both' },
  { value: 'hi', label: 'हिंदी' },
  { value: 'en', label: 'English' },
];

export function SettingsModal({ settings, onChange, onReset, onClose }: Props) {
  const [key, setKey] = useState(settings.adaptionKey);
  const [endpoint, setEndpoint] = useState(settings.adaptionEndpoint);
  const [reveal, setReveal] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onChange({
      adaptionKey: key.trim(),
      adaptionEndpoint: endpoint.trim() || 'https://api.adaption.ai/v1/summarise',
    });
    setSaved(true);
  };

  return (
    <Modal
      title="Settings"
      subtitle="Applies to every business on this device."
      onClose={onClose}
    >
      <form className="form" onSubmit={handleSave}>
        <div className="field">
          <label htmlFor="adaption-key">Adaption API key</label>
          <div className="field__inline">
            <input
              id="adaption-key"
              type={reveal ? 'text' : 'password'}
              value={key}
              onChange={(event) => {
                setKey(event.target.value);
                setSaved(false);
              }}
              placeholder="Paste your key"
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => setReveal((value) => !value)}
            >
              {reveal ? 'Hide' : 'Show'}
            </button>
          </div>
          <p className="field__hint">
            Leave empty to keep using the local summary. The key is stored only in this browser.
          </p>
        </div>

        <div className="field">
          <label htmlFor="adaption-endpoint">Adaption endpoint</label>
          <input
            id="adaption-endpoint"
            value={endpoint}
            onChange={(event) => {
              setEndpoint(event.target.value);
              setSaved(false);
            }}
            spellCheck={false}
          />
        </div>

        <div className="field">
          <span className="field__label">Summary languages</span>
          <div className="segmented" role="group" aria-label="Summary languages">
            {LANGUAGES.map((option) => (
              <button
                key={option.value}
                type="button"
                aria-pressed={settings.language === option.value}
                onClick={() => onChange({ language: option.value })}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form__actions form__actions--between">
          <button
            type="button"
            className="btn btn--danger-ghost btn--sm"
            onClick={() => {
              if (window.confirm('Reset every business, due and stock item on this device?')) {
                onReset();
                onClose();
              }
            }}
          >
            Reset all data
          </button>
          <div className="form__actions-right">
            {saved ? <span className="saved-note">Saved</span> : null}
            <button type="submit" className="btn btn--primary">
              Save
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
