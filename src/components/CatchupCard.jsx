import { Calendar, CalendarClock, Check, Clock, Edit2, MapPin, X } from 'lucide-react';
import CoverImage from './CoverImage';
import { STATUS, formatDate, getRelativeTime, hasEnded } from '../events';

const answerButton = 'flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors';

export default function CatchupCard({ catchup, now, onEdit, asking = false, onHappened, onReschedule, onCancelled }) {
  const cancelled = catchup.status === STATUS.CANCELLED;
  const isPast = Boolean(catchup.status) || hasEnded(catchup, now);

  return (
    <article className="relative pl-8 pb-12 last:pb-0 group">
      {/* Timeline line and dot */}
      <div className="absolute left-[11px] top-8 bottom-0 w-0.5 bg-gray-200 group-last:bg-transparent"></div>
      <div className={`absolute left-0 top-8 w-6 h-6 rounded-full border-4 border-white shadow-sm z-10 ${asking ? 'bg-amber-500' : isPast ? 'bg-gray-400' : 'bg-rose-500'}`}></div>

      <div className={`bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-md transition-shadow duration-300 ${asking ? 'border-amber-300' : 'border-gray-100'}`}>
        <div className="relative h-48 overflow-hidden">
          <CoverImage
            url={catchup.photoUrl}
            alt=""
            className={`w-full h-full object-cover ${cancelled ? 'grayscale' : isPast && !asking ? 'grayscale-[50%]' : ''}`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>

          <button
            type="button"
            onClick={() => onEdit(catchup)}
            aria-label={`Edit ${catchup.title}`}
            className="absolute top-3 right-3 p-2.5 bg-white/90 hover:bg-white text-gray-700 rounded-full shadow-lg transition-colors"
          >
            <Edit2 size={16} />
          </button>

          <div className="absolute bottom-4 left-4 right-4 text-white">
            <h3 className={`text-xl font-bold leading-tight mb-1 break-words ${cancelled ? 'line-through' : ''}`}>{catchup.title}</h3>
            <div className="flex items-center text-white/90 text-sm font-medium">
              <Calendar size={14} className="mr-1.5" />
              {formatDate(catchup.date)}
            </div>
          </div>
        </div>

        <div className="p-5 space-y-3">
          <div className={`inline-flex items-center font-medium px-3 py-1 rounded-full text-xs ${isPast ? 'text-gray-600 bg-gray-100' : 'text-rose-600 bg-rose-50'}`}>
            <Clock size={12} className="mr-1.5" />
            {cancelled ? "Didn't happen" : getRelativeTime(catchup, now)}
          </div>

          {catchup.location && (
            <div className="flex items-start text-gray-600 text-sm">
              <MapPin size={16} className="mr-2 mt-0.5 shrink-0 text-gray-400" />
              <span className="min-w-0 break-words">{catchup.location}</span>
            </div>
          )}

          {catchup.description && (
            <p className="text-gray-600 text-sm leading-relaxed pl-6 whitespace-pre-line break-words">{catchup.description}</p>
          )}

          {catchup.recap && (
            <div className="bg-gray-50 rounded-lg px-4 py-3 text-sm text-gray-700">
              <p className="font-medium text-gray-500 text-xs mb-1">How it went</p>
              <p className="whitespace-pre-line break-words">{catchup.recap}</p>
            </div>
          )}

          {asking && (
            <div className="border-t border-gray-100 pt-4">
              <p className="font-semibold text-gray-800 mb-3">Did this happen?</p>
              <div className="flex flex-col sm:flex-row gap-2">
                <button type="button" onClick={() => onHappened(catchup)} className={`${answerButton} bg-gray-900 text-white hover:bg-gray-800`}>
                  <Check size={16} /> Yes, mark as past
                </button>
                <button type="button" onClick={() => onReschedule(catchup)} className={`${answerButton} bg-gray-100 text-gray-700 hover:bg-gray-200`}>
                  <CalendarClock size={16} /> Reschedule
                </button>
                <button type="button" onClick={() => onCancelled(catchup)} className={`${answerButton} bg-gray-100 text-gray-700 hover:bg-gray-200`}>
                  <X size={16} /> Didn&apos;t happen
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
