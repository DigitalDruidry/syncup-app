import { useState } from 'react';
import { Field, FormError, PhotoField } from './fields';

/** Optional note and photo, offered once an event has been marked as past. */
export default function RecapForm({ catchup, onSave, onSkip }) {
  const [recap, setRecap] = useState(catchup.recap || '');
  const [photoUrl, setPhotoUrl] = useState(catchup.photoUrl || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const message = await onSave({ recap: recap.trim(), photoUrl });
    if (message) {
      setError(message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <p className="text-gray-600 text-sm"><strong>{catchup.title}</strong> is now in History. Want to add anything?</p>
      <Field label="How did it go?" as="textarea" rows={3} autoFocus maxLength={5000} className="resize-none" value={recap} onChange={(e) => setRecap(e.target.value)} />
      <PhotoField value={photoUrl} onChange={setPhotoUrl} />
      <FormError>{error}</FormError>
      <div className="flex justify-end gap-2 pt-4 border-t border-gray-100">
        <button type="button" onClick={onSkip} className="px-5 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors font-medium">Skip</button>
        <button type="submit" disabled={busy} className="px-6 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium disabled:opacity-60">
          {busy ? 'Saving…' : 'Save'}
        </button>
      </div>
    </form>
  );
}
