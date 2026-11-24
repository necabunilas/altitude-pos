"use client";

import { useEffect, useState } from "react";

// Low stock list: type what's running low, tick it off once bought. No counts.
// Recently bought items sit below as one-tap chips to put back on the list.
export default function RestockView() {
  const [needed, setNeeded] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [version, setVersion] = useState(0); // bump to refetch after a change
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const reload = () => setVersion((v) => v + 1);

  useEffect(() => {
    let alive = true;
    fetch("/api/restock")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!alive || !d) return;
        setNeeded(d.needed || []);
        setRecent(d.recent || []);
        setLoaded(true);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [version]);

  async function send(url, method, body) {
    if (busy) return false;
    setBusy(true);
    setError("");
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Could not save.");
        return false;
      }
      reload();
      return true;
    } finally {
      setBusy(false);
    }
  }

  async function add(e) {
    e.preventDefault();
    if (!name.trim()) return;
    if (await send("/api/restock", "POST", { name })) setName("");
  }
  const bought = (item) => send(`/api/restock/${item.id}`, "PATCH", { bought: true });
  const readd = (item) => send(`/api/restock/${item.id}`, "PATCH", { bought: false });
  const remove = (item) => send(`/api/restock/${item.id}`, "DELETE");

  // Plain text list to paste into a chat for whoever is doing the buying.
  async function copyList() {
    const text = "Low stock:\n" + needed.map((i) => `• ${i.name}`).join("\n");
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Couldn't copy on this device.");
    }
  }

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-4">
      <div className="flex items-center gap-3">
        <h1 className="font-display text-3xl text-espresso mr-auto">Low stock</h1>
        {needed.length > 0 && (
          <button
            onClick={copyList}
            className="text-xs font-black uppercase tracking-wide px-3 py-1.5 border border-ink bg-white hover:bg-ink hover:text-white transition-colors"
          >
            {copied ? "✓ Copied" : "Copy list"}
          </button>
        )}
      </div>

      <form onSubmit={add} className="flex gap-2">
        <input
          value={name}
          onChange={(e) => setName(e.target.value.slice(0, 80))}
          placeholder="What's running low?"
          className="flex-1 min-w-0 border border-ink px-3 py-3 text-base bg-white focus:outline-none focus:border-brass"
        />
        <button
          type="submit"
          disabled={busy || !name.trim()}
          className="px-5 bg-ink text-white text-sm font-black uppercase tracking-wide hover:bg-espresso-light transition-colors disabled:opacity-40"
        >
          Add
        </button>
      </form>

      {error && (
        <p className="text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">{error}</p>
      )}

      <div className="bg-white border border-ink">
        <div className="px-4 py-2 flex justify-between text-xs font-black uppercase tracking-wide bg-sand/40 border-b border-sand">
          <span>To buy</span>
          <span>{needed.length}</span>
        </div>
        {loaded && needed.length === 0 && (
          <p className="text-mocha/70 py-8 text-center text-sm">Nothing running low. 🎉</p>
        )}
        <div className="divide-y divide-sand">
          {needed.map((item) => (
            <div key={item.id} className="px-4 py-2.5 flex items-center gap-3">
              <span className="flex-1 min-w-0 break-words text-base">{item.name}</span>
              <button
                onClick={() => bought(item)}
                disabled={busy}
                className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-black uppercase tracking-wide disabled:opacity-50"
              >
                ✓ Bought
              </button>
              <button
                onClick={() => remove(item)}
                disabled={busy}
                title="Remove"
                aria-label={`Remove ${item.name}`}
                className="w-7 h-7 grid place-items-center text-mocha/40 hover:text-red-600 text-lg leading-none disabled:opacity-30"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </div>

      {recent.length > 0 && (
        <div>
          <div className="text-xs uppercase tracking-[0.15em] text-brass-dark mb-2">
            Recently bought · tap to add again
          </div>
          <div className="flex flex-wrap gap-2">
            {recent.map((item) => (
              <button
                key={item.id}
                onClick={() => readd(item)}
                disabled={busy}
                className="px-3 py-1.5 border border-ink bg-white text-sm hover:bg-ink hover:text-white transition-colors disabled:opacity-50"
              >
                + {item.name}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
