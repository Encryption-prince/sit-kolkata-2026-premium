import React, { useState } from 'react';
import { ArrowLeft, Download, Search } from 'lucide-react';

export default function Certificates() {
  const [results, setResults] = useState([]);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function search(event) {
    event.preventDefault();
    const query = event.currentTarget.elements.participant.value.trim();
    setResults([]);
    if (query.length < 2) return setMessage('Enter at least two characters.');
    setBusy(true);
    setMessage('Searching…');
    try {
      const response = await fetch('/api/certificates?name=' + encodeURIComponent(query));
      if (!response.ok) throw new Error();
      const rows = await response.json();
      setResults(rows);
      setMessage(rows.length ? '' : 'No certificate found. Try the spelling used at registration.');
    } catch {
      setMessage('Search is unavailable. Please try again later.');
    } finally {
      setBusy(false);
    }
  }

  async function download(row) {
    setBusy(true);
    setMessage('Preparing your PDF…');
    try {
      const { saveCertificate } = await import('../certificate.js');
      await saveCertificate(row);
      setMessage('');
    } catch {
      setMessage('Could not prepare the PDF. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#FAF8F5] text-slate-950 px-5 py-8">
      <div className="max-w-2xl mx-auto">
        <a className="inline-flex items-center gap-2 font-bold" href="/"><ArrowLeft size={18}/> SIT Kolkata 2026</a>
        <h1 className="mt-20 text-4xl sm:text-5xl font-black tracking-tight">Download Certificate</h1>
        <form onSubmit={search} className="mt-9">
          <label htmlFor="participant" className="font-semibold">Name used at registration</label>
          <div className="flex gap-2 mt-2">
            <input autoFocus type="search" id="participant" name="participant" disabled={busy}
              onChange={() => { setResults([]); setMessage(''); }}
              className="min-w-0 flex-1 rounded-xl border border-stone-300 p-3 focus:outline-blue-600"/>
            <button disabled={busy} className="flex items-center gap-2 bg-[#0070F2] text-white rounded-xl px-4 font-bold">
              <Search size={18}/> Search
            </button>
          </div>
        </form>
        <p role="status" className="my-5 text-slate-600">{message}</p>
        {results.map(row => (
          <button key={row.name} disabled={busy} onClick={() => download(row)}
            className="w-full flex items-center justify-between gap-4 text-left rounded-xl bg-white border border-stone-200 p-5 mb-3 hover:border-blue-600">
            <span className="min-w-0 break-words"><strong>{row.name}</strong>
              <span className="block text-sm text-slate-600">{row.organization}</span>
            </span>
            <span className="flex gap-2 text-blue-700 font-bold"><Download size={20}/> PDF</span>
          </button>
        ))}
      </div>
    </main>
  );
}
