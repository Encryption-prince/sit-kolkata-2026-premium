import React, { useState } from 'react';
import { ArrowLeft, Award, Download, Search } from 'lucide-react';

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
    <main className="min-h-screen bg-[#FAF8F5] text-slate-950 px-5 pb-16">
      <header className="mx-auto flex max-w-5xl items-center justify-between py-6">
        <a href="/" className="flex items-center gap-2 font-extrabold tracking-tight">
          <img src="/sap-logo-org.jpg" alt="" className="size-9 rounded-xl" />
          <span><span className="text-[#0070F2]">SIT</span> Kolkata 2026</span>
        </a>
        <a href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700">
          <ArrowLeft size={16} /> Home
        </a>
      </header>

      <section className="mx-auto max-w-[600px] pt-[clamp(3rem,12vh,9rem)]">
        <div aria-hidden="true" className="relative mx-auto mb-8 h-14 w-20 -rotate-6 rounded-lg border-2 border-blue-600 bg-white shadow-[5px_5px_0_#dbeafe]">
          <div className="mx-auto mt-3 h-1 w-8 rounded bg-blue-600" />
          <div className="mx-auto mt-2 h-0.5 w-12 bg-blue-200" />
          <div className="mx-auto mt-1 h-0.5 w-9 bg-blue-200" />
          <Award className="absolute -bottom-3 -right-2 size-9 rotate-12 fill-amber-300 text-amber-700" strokeWidth={1.6} />
        </div>
        <h1 className="text-center text-[clamp(2rem,5vw,3.25rem)] font-extrabold leading-tight tracking-[-0.05em]">
          Find your certificate
        </h1>
        <form onSubmit={search} className="mt-3">
          <label htmlFor="participant" className="block text-center text-[15px] text-slate-600 sm:text-lg">
            Enter the name you used at registration.
          </label>
          <div className="mt-8 flex items-center gap-2 rounded-2xl border border-stone-200 bg-white p-2 pl-4 shadow-[0_6px_24px_rgba(15,23,42,0.06)] focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-100">
            <Search aria-hidden="true" size={20} className="shrink-0 text-slate-400" />
            <input type="search" id="participant" name="participant" disabled={busy}
              placeholder="Full name" autoComplete="name"
              onChange={() => { setResults([]); setMessage(''); }}
              className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none" />
            <button disabled={busy} className="rounded-xl bg-[#0064db] px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-800 disabled:opacity-60 sm:px-7 sm:text-base">
              Search
            </button>
          </div>
        </form>
        <p role="status" className="my-5 text-center text-sm text-slate-600">{message}</p>
        <div className="divide-y divide-stone-200">
          {results.map(row => (
            <button key={row.name} disabled={busy} onClick={() => download(row)}
              className="group flex w-full items-center justify-between gap-4 px-2 py-4 text-left disabled:opacity-60">
              <span className="min-w-0 break-words">
                <strong className="group-hover:text-blue-700">{row.name}</strong>
                <span className="mt-1 block text-xs leading-relaxed text-slate-600">{row.organization.toUpperCase()}</span>
              </span>
              <span className="flex shrink-0 items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-sm font-semibold text-blue-700 group-hover:bg-blue-100">
                <Download size={17} /> <span className="hidden sm:inline">Download</span> PDF
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
