import { useId } from 'react';
import { DEFAULT_IMAGES } from '../sampleData';

const inputClass = 'w-full min-w-0 px-4 py-2 rounded-lg border border-gray-200 bg-white focus:border-rose-500 focus:ring-2 focus:ring-rose-200 outline-none transition-all';

/** A labelled input, textarea or select. */
export function Field({ label, as = 'input', className = '', ...props }) {
  const Tag = as;
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <Tag id={id} className={`${inputClass} ${className}`} {...props} />
    </div>
  );
}

export function PhotoField({ value, onChange }) {
  return (
    <div>
      <Field label="Photo link" type="url" maxLength={2000} placeholder="https://..." value={value} onChange={(e) => onChange(e.target.value)} />
      <div className="flex flex-wrap gap-2 mt-2">
        {DEFAULT_IMAGES.map((img) => (
          <button
            key={img.name}
            type="button"
            aria-pressed={value === img.url}
            onClick={() => onChange(img.url)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${value === img.url ? 'border-rose-500 bg-rose-50 text-rose-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}
          >
            {img.name}
          </button>
        ))}
      </div>
    </div>
  );
}

export function FormError({ children }) {
  return children ? <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-lg px-4 py-2">{children}</p> : null;
}
