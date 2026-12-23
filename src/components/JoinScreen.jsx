import { useState } from 'react';
import { Users } from 'lucide-react';
import { Field, FormError } from './fields';

export default function JoinScreen({ onJoin }) {
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (busy || !code.trim()) return;
    setBusy(true);
    setError('');
    const message = await onJoin(code.trim());
    if (message) {
      setError(message);
      setBusy(false);
    }
  };

  return (
    <div className="min-h-dvh bg-gray-50 flex items-center justify-center p-4">
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-gray-100 w-full max-w-sm p-6 space-y-5">
        <div className="bg-rose-500 w-fit p-2 rounded-lg text-white"><Users size={20} /></div>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Join KorumKlub</h1>
          <p className="text-gray-600 text-sm mt-1">Enter the group code. You only need to do this once on each device.</p>
        </div>
        <Field label="Group code" autoFocus required autoComplete="off" autoCapitalize="none" spellCheck={false} value={code} onChange={(e) => setCode(e.target.value)} />
        <FormError>{error}</FormError>
        <button type="submit" disabled={busy} className="w-full px-6 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium disabled:opacity-60">
          {busy ? 'Checking…' : 'Join'}
        </button>
      </form>
    </div>
  );
}
