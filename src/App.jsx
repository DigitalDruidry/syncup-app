import { useCallback, useEffect, useState } from 'react';
import { Calendar, Database, Plus, Users, X } from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import CatchupCard from './components/CatchupCard';
import CatchupForm from './components/CatchupForm';
import JoinScreen from './components/JoinScreen';
import Modal from './components/Modal';
import RecapForm from './components/RecapForm';
import { STATUS, groupEvents, shiftEnd, suggestNewDate, toLocalInput } from './events';
import { auth, createCatchup, createCatchups, deleteCatchup, joinGroup, signIn, updateCatchup, watchCatchups } from './firebase';
import { buildSamples } from './sampleData';

// Firestore only confirms a write once it reaches the server, so with no
// connection it would wait forever. After this long we stop waiting; the change
// stays queued and is sent when the connection returns.
const SLOW_WRITE = 6000;

const SLOW_NOTICE = "You seem to be offline. Your change will be sent when you're back online, so keep this page open.";

const emptyForm = { title: '', date: '', endDate: '', location: '', description: '', photoUrl: '', recap: '', status: null };

const toForm = (catchup) => ({
  title: catchup.title || '',
  date: toLocalInput(catchup.date),
  endDate: toLocalInput(catchup.endDate),
  location: catchup.location || '',
  description: catchup.description || '',
  photoUrl: catchup.photoUrl || '',
  recap: catchup.recap || '',
  status: catchup.status || null,
});

/** The current time, refreshed so events change section while the page is open. */
const useNow = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const update = () => setNow(new Date());
    const timer = setInterval(update, 30000);
    document.addEventListener('visibilitychange', update);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', update);
    };
  }, []);
  return now;
};

export default function App() {
  const now = useNow();
  const [user, setUser] = useState(null);
  const [catchups, setCatchups] = useState([]);
  const [phase, setPhase] = useState('loading'); // loading | ready | join | error
  const [joinCount, setJoinCount] = useState(0);
  const [modal, setModal] = useState(null); // { type: 'form' | 'recap', ... }
  const [notice, setNotice] = useState('');
  const [seeding, setSeeding] = useState(false);

  const closeModal = useCallback(() => setModal(null), []);

  useEffect(() => {
    signIn().catch((err) => {
      console.error('Auth failed:', err);
      setPhase('error');
    });
    return onAuthStateChanged(auth, setUser);
  }, []);

  useEffect(() => {
    if (!user) return;
    return watchCatchups(
      (data) => {
        setCatchups(data);
        setPhase('ready');
      },
      (error) => {
        console.error('Firestore error:', error);
        setPhase(error.code === 'permission-denied' ? 'join' : 'error');
      },
    );
  }, [user, joinCount]);

  /** Runs a write and returns an error message, or nothing if it worked. */
  const write = async (promise, failure) => {
    let slow = false;
    let timer;
    const settled = promise.then(
      () => {
        if (slow) setNotice((n) => (n === SLOW_NOTICE ? '' : n));
      },
      (error) => {
        console.error(failure, error);
        // Whoever started this write has stopped waiting, so tell the user here.
        if (slow) setNotice(failure);
        return failure;
      },
    );
    const timeout = new Promise((resolve) => {
      timer = setTimeout(() => {
        slow = true;
        setNotice(SLOW_NOTICE);
        resolve();
      }, SLOW_WRITE);
    });
    const message = await Promise.race([settled, timeout]);
    clearTimeout(timer);
    return message;
  };

  const handleJoin = async (code) => {
    try {
      await joinGroup(user.uid, code);
      setPhase('loading');
      setJoinCount((n) => n + 1);
    } catch (error) {
      console.error('Join failed:', error);
      return error.code === 'permission-denied'
        ? "That code didn't work. Check it with whoever runs the group."
        : "Couldn't check the code. Check your connection and try again.";
    }
  };

  const openNew = () => {
    const start = new Date();
    start.setHours(19, 0, 0, 0);
    if (start <= new Date()) start.setDate(start.getDate() + 1);
    setModal({ type: 'form', title: 'New Catchup', initial: { ...emptyForm, date: toLocalInput(start) } });
  };

  const openEdit = (catchup) =>
    setModal({ type: 'form', title: 'Edit Details', id: catchup.id, initial: toForm(catchup) });

  const openReschedule = (catchup) => {
    const date = suggestNewDate(catchup, new Date());
    setModal({
      type: 'form',
      title: 'Reschedule',
      id: catchup.id,
      initial: { ...toForm(catchup), date, endDate: shiftEnd(catchup, date) },
    });
  };

  // By the time a slow write finishes, a different window may be open.
  const closeIfCurrent = () => setModal((current) => (current === modal ? null : current));

  const handleSave = async (data) => {
    const promise = modal.id ? updateCatchup(modal.id, data) : createCatchup(user.uid, data);
    const message = await write(promise, "Couldn't save your changes. Please try again.");
    if (!message) closeIfCurrent();
    return message;
  };

  const handleDelete = async () => {
    const message = await write(deleteCatchup(modal.id), "Couldn't delete this catchup. Please try again.");
    if (!message) closeIfCurrent();
    return message;
  };

  const answer = async (catchup, status) => {
    setNotice('');
    const message = await write(updateCatchup(catchup.id, { status }), `Couldn't update "${catchup.title}". Please try again.`);
    if (message) setNotice(message);
    return message;
  };

  const handleHappened = async (catchup) => {
    const message = await answer(catchup, STATUS.HAPPENED);
    if (!message) setModal((current) => current ?? { type: 'recap', title: 'Marked as past', catchup });
  };

  const handleRecap = async (data) => {
    const message = await write(updateCatchup(modal.catchup.id, data), "Couldn't save your note. Please try again.");
    if (!message) closeIfCurrent();
    return message;
  };

  const handleSeedData = async () => {
    setSeeding(true);
    const message = await write(createCatchups(user.uid, buildSamples()), "Couldn't load the sample data. Please try again.");
    if (message) setNotice(message);
    setSeeding(false);
  };

  if (phase === 'loading') {
    return (
      <div role="status" aria-label="Loading" className="min-h-dvh bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-rose-500 border-t-transparent"></div>
      </div>
    );
  }

  if (phase === 'join') return <JoinScreen onJoin={handleJoin} />;

  if (phase === 'error') {
    return (
      <div className="min-h-dvh bg-gray-50 flex items-center justify-center p-6 text-center">
        <div role="alert">
          <h1 className="text-xl font-bold text-gray-800 mb-2">Couldn&apos;t load your catchups</h1>
          <p className="text-gray-600 mb-6">Nothing has been lost. Check your connection and try again.</p>
          <button type="button" onClick={() => window.location.reload()} className="bg-gray-900 text-white px-5 py-2.5 rounded-full font-medium text-sm hover:bg-gray-800">
            Try again
          </button>
        </div>
      </div>
    );
  }

  const { upcoming, needsAnswer, history } = groupEvents(catchups, now);
  const sections = [
    { title: 'Did these happen?', items: needsAnswer, asking: true },
    { title: 'Upcoming', items: upcoming },
    { title: 'History', items: history },
  ].filter((section) => section.items.length > 0);

  return (
    <div className="min-h-dvh bg-gray-50 text-gray-900 font-sans pb-20">
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-rose-500 p-2 rounded-lg text-white">
              <Users size={20} />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-600 to-purple-600">
              KorumKlub
            </h1>
          </div>
          <button
            type="button"
            onClick={openNew}
            className="flex items-center gap-2 bg-gray-900 text-white px-4 py-2 rounded-full font-medium text-sm hover:bg-gray-800 transition-all shadow-lg hover:shadow-xl active:scale-95"
          >
            <Plus size={16} />
            <span>Add<span className="hidden sm:inline"> Catchup</span></span>
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        {notice && (
          <div role="alert" className="flex items-start justify-between gap-3 mb-8 px-4 py-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-xl text-sm">
            <p>{notice}</p>
            <button type="button" onClick={() => setNotice('')} aria-label="Dismiss"><X size={18} /></button>
          </div>
        )}

        {catchups.length === 0 && (
          <div className="text-center py-20 px-6">
            <div className="w-20 h-20 bg-rose-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar size={32} className="text-rose-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">No catchups yet</h2>
            <p className="text-gray-500 mb-8 max-w-sm mx-auto">Start planning your next adventure! Add your first catchup to start the timeline.</p>

            <div className="flex flex-col items-center gap-4">
              <button type="button" onClick={openNew} className="text-rose-600 font-medium hover:text-rose-700 underline text-lg">
                Plan something now
              </button>
              <div className="text-gray-400 text-sm">or</div>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedData}
                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 shadow-sm rounded-full text-sm text-gray-600 hover:bg-gray-50 hover:text-gray-900 transition-all disabled:opacity-60"
              >
                <Database size={14} />
                Load Sample Data
              </button>
            </div>
          </div>
        )}

        <div className="space-y-12">
          {sections.map(({ title, items, asking }) => (
            <section key={title}>
              <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-6 ml-8">{title}</h2>
              {items.map((catchup) => (
                <CatchupCard
                  key={catchup.id}
                  catchup={catchup}
                  now={now}
                  asking={asking}
                  onEdit={openEdit}
                  onHappened={handleHappened}
                  onReschedule={openReschedule}
                  onCancelled={(c) => answer(c, STATUS.CANCELLED)}
                />
              ))}
            </section>
          ))}
        </div>
      </main>

      {modal && (
        <Modal title={modal.title} onClose={closeModal}>
          {modal.type === 'form' ? (
            <CatchupForm initial={modal.initial} isNew={!modal.id} onSave={handleSave} onDelete={handleDelete} onCancel={closeModal} />
          ) : (
            <RecapForm catchup={modal.catchup} onSave={handleRecap} onSkip={closeModal} />
          )}
        </Modal>
      )}
    </div>
  );
}
