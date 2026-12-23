import { useState } from 'react';
import { DEFAULT_IMAGES } from '../sampleData';

/** Tries the event's photo, then the default one, then shows plain colour. */
export default function CoverImage({ url, alt, className }) {
  const [failed, setFailed] = useState([]);
  const src = [url, DEFAULT_IMAGES[0].url].find((u) => u && !failed.includes(u));

  if (!src) return <div className="w-full h-full bg-gradient-to-br from-rose-400 to-purple-500" />;
  return <img src={src} alt={alt} className={className} onError={() => setFailed((f) => [...f, src])} />;
}
