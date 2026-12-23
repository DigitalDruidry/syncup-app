import { useState } from 'react';
import { Save, Trash2 } from 'lucide-react';
import { Field, FormError, PhotoField } from './fields';
import { STATUS, hasEnded, shiftEnd } from '../events';

/** Add, edit and reschedule form. onSave and onDelete return an error message or nothing. */
export default function CatchupForm({ initial, isNew, onSave, onDelete, onCancel }) {
  const [form, setForm] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const setStart = (e) => {
    const date = e.target.value;
    setForm((f) => ({ ...f, date, endDate: date && f.date ? shiftEnd(f, date) : f.endDate }));
  };
  const ended = Boolean(form.date) && hasEnded(form, new Date());

  const run = async (action) => {
    setBusy(true);
    setError('');
    const message = await action();
    // On success the parent has already closed this form.
    if (message) {
      setError(message);
      setBusy(false);
    }
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this catchup?')) run(onDelete);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (busy) return;
    const title = form.title.trim();
    if (!title) return setError('Give it a title first.');
    if (form.endDate && form.endDate <= form.date) return setError('The end time needs to be after the start.');
    // An event that is now ahead of us can't already have happened.
    run(() => onSave({ ...form, title, location: form.location.trim(), status: ended ? form.status || null : null }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <Field label="Title" required autoFocus maxLength={200} placeholder="e.g., Birthday Dinner, Beach Day" value={form.title} onChange={set('title')} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Starts" type="datetime-local" required value={form.date} onChange={setStart} />
        <Field label="Ends (optional)" type="datetime-local" min={form.date} value={form.endDate} onChange={set('endDate')} />
      </div>

      <Field label="Location" maxLength={500} placeholder="e.g. Mario's Pizza" value={form.location} onChange={set('location')} />
      <PhotoField value={form.photoUrl} onChange={(photoUrl) => setForm((f) => ({ ...f, photoUrl }))} />
      <Field label="Description" as="textarea" rows={3} maxLength={5000} className="resize-none" placeholder="What's the plan? Who is bringing what?" value={form.description} onChange={set('description')} />

      {!isNew && ended && (
        <>
          <Field label="Did this happen?" as="select" value={form.status || ''} onChange={set('status')}>
            <option value="">Not answered yet</option>
            <option value={STATUS.HAPPENED}>Yes, it happened</option>
            <option value={STATUS.CANCELLED}>No, it didn&apos;t happen</option>
          </Field>
          <Field label="How it went (optional)" as="textarea" rows={3} maxLength={5000} className="resize-none" value={form.recap} onChange={set('recap')} />
        </>
      )}

      <FormError>{error}</FormError>

      <div className="flex items-center justify-between gap-2 pt-4 border-t border-gray-100">
        {isNew ? <span /> : (
          <button type="button" disabled={busy} onClick={handleDelete} className="flex items-center gap-2 px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium disabled:opacity-50">
            <Trash2 size={16} /> Delete
          </button>
        )}
        <div className="flex gap-2">
          <button type="button" onClick={onCancel} className="px-3 sm:px-5 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium">
            Cancel
          </button>
          <button type="submit" disabled={busy} className="px-4 sm:px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium flex items-center gap-2 disabled:opacity-60">
            <Save size={16} /> {busy ? 'Saving…' : 'Save'}
          </button>
        </div>
      </div>
    </form>
  );
}
