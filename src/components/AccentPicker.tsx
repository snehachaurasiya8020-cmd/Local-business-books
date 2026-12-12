import type { AccentKey } from '../types';
import { ACCENT_CHOICES } from '../data/templates';

interface Props {
  value: AccentKey;
  onChange: (accent: AccentKey) => void;
}

export function AccentPicker({ value, onChange }: Props) {
  return (
    <div className="accent-picker" role="radiogroup" aria-label="Accent colour">
      {ACCENT_CHOICES.map((accent) => (
        <button
          key={accent}
          type="button"
          role="radio"
          aria-checked={value === accent}
          aria-label={accent}
          className="accent-swatch"
          data-accent-swatch={accent}
          data-selected={value === accent}
          onClick={() => onChange(accent)}
        />
      ))}
    </div>
  );
}
