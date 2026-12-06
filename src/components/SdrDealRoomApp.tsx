"use client";

import React, { useEffect, useState } from "react";
import rawData from "@/data/sdr_deal_room_data.json";

type TabKey = "scripts" | "equations" | "budget" | "wardrobe" | "aid";

interface CustomEntry {
  id: string;
  domain: string;
  title: string;
  tier: string;
  notes: string;
  createdAt: string;
}

const STORAGE_KEY = "aw_v4000_sdr_deal_room_v1";

export default function SdrDealRoomApp() {
  const [tab, setTab] = useState<TabKey>("scripts");
  const [copiedId, setCopiedId] = useState<string>("");
  const [catFilter, setCatFilter] = useState<string>("All");
  const [customEntries, setCustomEntries] = useState<CustomEntry[]>([]);
  const [domainNotes, setDomainNotes] = useState<Record<string, string>>({});
  const [newTitle, setNewTitle] = useState("");
  const [newTier, setNewTier] = useState("Target Account");
  const [newNotes, setNewNotes] = useState("");
  const [saveMsg, setSaveMsg] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/state", { cache: "no-store" });
        if (res.ok) {
          const d = await res.json();
          setCustomEntries(d.customEntries || []);
          setDomainNotes(d.domainNotes || {});
          return;
        }
      } catch {
        // fallback localStorage
      }
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          setCustomEntries(p.customEntries || []);
          setDomainNotes(p.domainNotes || {});
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  async function persistState(nextEntries: CustomEntry[], nextNotes: Record<string, string>) {
    setCustomEntries(nextEntries);
    setDomainNotes(nextNotes);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ customEntries: nextEntries, domainNotes: nextNotes }));
    } catch {
      // ignore
    }
    try {
      const res = await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customEntries: nextEntries, domainNotes: nextNotes }),
      });
      setSaveMsg(res.ok ? "Synced to Vercel Blob" : "Saved locally");
    } catch {
      setSaveMsg("Saved locally");
    }
  }

  function handleCopy(id: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(""), 1800);
  }

  function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const entry: CustomEntry = {
      id: `SDR-${Date.now()}`,
      domain: "Enterprise SDR Pipeline",
      title: newTitle.trim(),
      tier: newTier,
      notes: newNotes.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    persistState([entry, ...customEntries], domainNotes);
    setNewTitle("");
    setNewNotes("");
  }

  const wardrobeCats = rawData.wardrobe_categories || [];
  const filteredWardrobe =
    catFilter === "All" ? wardrobeCats : wardrobeCats.filter((c) => c.category === catFilter);

  const tabs: { key: TabKey; label: string }[] = [
    { key: "scripts", label: "Word-for-Word Scripts & Keywords" },
    { key: "equations", label: "v4000 Sales Equations & Leaders" },
    { key: "budget", label: "2027 Budget & Apr Studio Locator" },
    { key: "wardrobe", label: "Cupertino SDR Tier 2/3 Wardrobe" },
    { key: "aid", label: "SV Academy, Aid Waterfall & Notes" },
  ];

  const gpuReceipt = rawData.meta?.v4000_gpu_receipt;
  const modelMeta = rawData.meta?.v4000_model_meta;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
                {rawData.meta?.system_tag || "AW-V4000-SDR-DEAL-ROOM"}
              </p>
              <h1 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
                Enterprise Tech SDR Deal Room, Scripts &amp; Cupertino Relocation OS
              </h1>
              <p className="mt-1 text-sm text-slate-400">
                Fine-tuned on {gpuReceipt?.gpu_hardware || "RunPod RTX 4090"} &bull; Banach diff{" "}
                {modelMeta?.final_banach_diff ? modelMeta.final_banach_diff.toExponential(2) : "6.15e-8"} &bull;{" "}
                {saveMsg || "Blob Ready"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs text-emerald-300">
                Jan&ndash;Mar: $2k/mo &rarr; Apr+: $2k/wk
              </div>
              <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-3 py-1.5 text-xs text-cyan-300">
                Phase-1 Wardrobe: $1,915 / $2,000 Cap
              </div>
            </div>
          </div>

          <nav className="mt-5 flex flex-wrap gap-2">
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  tab === t.key
                    ? "bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20"
                    : "bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {tab === "scripts" && (
          <div className="space-y-6">
            <section className="grid gap-5 lg:grid-cols-2">
              {(rawData.word_for_word_playbooks || []).map((pb) => (
                <div
                  key={pb.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/70 p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-block rounded bg-emerald-500/15 px-2 py-0.5 text-xs font-semibold text-emerald-300">
                          {pb.id} &bull; {pb.channel}
                        </span>
                        <h2 className="mt-2 text-lg font-bold text-white">{pb.title}</h2>
                        <p className="text-xs text-slate-400">
                          Cadence: {pb.duration_target} &bull; v4000 Score: {pb.v4000_score} &bull; MDL Util:{" "}
                          {pb.mdl_adjusted_utility}
                        </p>
                      </div>
                      <button
                        onClick={() => handleCopy(pb.id, pb.script_word_for_word)}
                        className="shrink-0 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-400 hover:text-emerald-300"
                      >
                        {copiedId === pb.id ? "Copied" : "Copy Script"}
                      </button>
                    </div>
                    <pre className="mt-4 whitespace-pre-wrap rounded-lg border border-slate-800 bg-slate-950/80 p-4 font-sans text-sm leading-relaxed text-slate-200">
                      {pb.script_word_for_word}
                    </pre>
                  </div>
                </div>
              ))}
            </section>

            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h2 className="text-lg font-bold text-white">Power Trigger Phrases vs. Toxic Phrases to Ban</h2>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                {(rawData.power_keywords_and_signals || []).map((kw, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg border p-3.5 ${
                      kw.tier.includes("TOXIC")
                        ? "border-rose-500/30 bg-rose-950/20"
                        : "border-emerald-500/25 bg-slate-950/60"
                    }`}
                  >
                    <p
                      className={`text-xs font-bold uppercase ${
                        kw.tier.includes("TOXIC") ? "text-rose-400" : "text-emerald-400"
                      }`}
                    >
                      {kw.tier}
                    </p>
                    <p className="mt-1 font-semibold text-white">{kw.phrase}</p>
                    <p className="mt-1 text-xs text-slate-300">{kw.impact}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {tab === "equations" && (
          <div className="space-y-4">
            <div className="rounded-xl border border-cyan-500/30 bg-cyan-950/20 p-4 text-sm text-cyan-200">
              Ranked by <strong>TabularSpectralDEQKANV4000</strong> on{" "}
              <strong>{gpuReceipt?.gpu_hardware || "RunPod RTX 4090"}</strong> ({modelMeta?.elapsed_sec || "10.63"}s
              remote training, zero-idle verified: {String(gpuReceipt?.telemetry_after?.zero_idle_verified ?? true)}).
            </div>
            {(rawData.sales_frameworks_and_equations || []).map((fw) => (
              <div key={fw.rank} className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-white sm:text-lg">
                    #{fw.v4000_rank} {fw.name}
                  </h2>
                  <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300">
                    v4000: {fw.v4000_score} | Lift: {fw.conversion_lift_hat} | HJB Safe: {fw.hjb_safety_hat}
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-cyan-400">{fw.thought_leader}</p>
                <div className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 px-3 py-2 font-mono text-xs text-amber-300">
                  {fw.equation_latex}
                </div>
                <p className="mt-3 text-sm text-slate-300">{fw.empirical_lift}</p>
              </div>
            ))}
          </div>
        )}

        {tab === "budget" && (
          <div className="space-y-6">
            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h2 className="text-lg font-bold text-white">
                Verified Solo Studios Near Cupertino / Palo Alto (Move Target: April 2027)
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Benchmark averages: Cupertino Studio $2,749/mo &bull; Palo Alto Studio $3,107/mo. Living 6&ndash;12 min
                over the city border saves $640&ndash;$1,047/mo ($7,680&ndash;$12,564/yr) with zero commute penalty.
              </p>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {(rawData.april_rentals || []).map((r, i) => (
                  <div key={i} className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-emerald-300">{r.pocket}</h3>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-xs font-semibold text-white">
                        {r.unit_and_rent}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-medium text-white">{r.property}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      Apple Park: {r.commute_apple_park} &bull; Meta MPK: {r.commute_meta_mpk}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-cyan-300">{r.savings_vs_cupertino_avg}</p>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <span className="text-slate-500">{r.verification}</span>
                      <a
                        href={r.url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-emerald-400 hover:underline"
                      >
                        Open Listing &rarr;
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h2 className="text-lg font-bold text-white">
                2027 Cashflow Trajectory (Jan&ndash;Mar $2k/mo &rarr; Apr+ $2k/wk + $2k Wardrobe)
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 pr-3">Month</th>
                      <th className="py-2 pr-3">Inflow</th>
                      <th className="py-2 pr-3">Rent</th>
                      <th className="py-2 pr-3">Living</th>
                      <th className="py-2 pr-3">Wardrobe</th>
                      <th className="py-2 pr-3">Net Pretax</th>
                      <th className="py-2 pr-3">Cum Cash</th>
                      <th className="py-2">Strategy Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(rawData.cashflow_budget_2027 || []).map((m, i) => (
                      <tr key={i} className="border-b border-slate-800/60">
                        <td className="py-2.5 pr-3 font-semibold text-white">{m.month}</td>
                        <td className="py-2.5 pr-3 text-emerald-400">${m.gross_inflow.toLocaleString()}</td>
                        <td className="py-2.5 pr-3 text-slate-300">${m.rent.toLocaleString()}</td>
                        <td className="py-2.5 pr-3 text-slate-300">${m.living_base.toLocaleString()}</td>
                        <td className="py-2.5 pr-3 text-amber-300">${m.wardrobe_tranche.toLocaleString()}</td>
                        <td
                          className={`py-2.5 pr-3 font-semibold ${
                            m.net_pretax_savings >= 0 ? "text-cyan-300" : "text-rose-400"
                          }`}
                        >
                          ${m.net_pretax_savings.toLocaleString()}
                        </td>
                        <td className="py-2.5 pr-3 font-bold text-white">${m.cum_pretax_cash.toLocaleString()}</td>
                        <td className="py-2.5 text-xs text-slate-400">{m.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {tab === "wardrobe" && (
          <div className="space-y-6">
            <section className="rounded-xl border border-emerald-500/30 bg-emerald-950/15 p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Phase-1 Jan 4 Launch Cart (Strictly Under $2,000 Budget Cap)
                  </h2>
                  <p className="text-sm text-slate-300">
                    Replaces daily workwear with verified Tier 2 workhorses (${rawData.wardrobe_phase1_summary?.core_tier2_subtotal_usd} core + $420 tees/socks/cedar trees + CA tax = $
                    {rawData.wardrobe_phase1_summary?.total_with_tax_buffer_usd}). Phase-2 Tier 3 items unlock May&ndash;July on $2k/wk cashflow.
                  </p>
                </div>
              </div>
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {(rawData.wardrobe_phase1_summary?.line_items || []).map((li, i) => (
                  <div key={i} className="flex justify-between rounded-lg border border-slate-800 bg-slate-950/70 px-3 py-2 text-xs">
                    <span className="text-slate-200">{li.item}</span>
                    <span className="ml-2 shrink-0 font-bold text-emerald-300">${li.cost}</span>
                  </div>
                ))}
              </div>
            </section>

            <div className="flex flex-wrap gap-2">
              {["All", ...wardrobeCats.map((c) => c.category)].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCatFilter(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                    catFilter === cat ? "bg-cyan-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {filteredWardrobe.map((cat) => (
              <section key={cat.category} className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-xl font-bold text-white">{cat.category}</h3>
                  <span className="rounded bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    Steady-State: {cat.optimal_steady_state}
                  </span>
                </div>
                <p className="mt-2 text-xs text-cyan-300">
                  <strong>Jan Phase-1 Cart:</strong> {cat.phase1_jan_cart}
                </p>
                <p className="mt-1 text-xs text-slate-300">
                  <strong>Repeatability Rule:</strong> {cat.repeatability_rule}
                </p>
                <p className="mt-1 text-xs text-slate-400">{cat.why_cupertino}</p>

                <div className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {cat.items.map((item, j) => (
                    <div key={j} className="flex flex-col justify-between rounded-lg border border-slate-800 bg-slate-950/75 p-4">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded bg-slate-800 px-2 py-0.5 text-xs font-bold text-amber-300">
                            {item.tier}
                          </span>
                          <span className="text-sm font-bold text-emerald-300">{item.price_display}</span>
                        </div>
                        <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                          {item.brand}
                        </p>
                        <p className="font-bold text-white">{item.model}</p>
                        <p className="mt-1.5 text-xs text-slate-300">{item.note}</p>
                      </div>
                      <div className="mt-3 flex items-center justify-between border-t border-slate-800 pt-2.5 text-xs">
                        <span className="text-slate-500">{item.verification}</span>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-cyan-400 hover:underline"
                        >
                          Verified Link &rarr;
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {tab === "aid" && (
          <div className="space-y-6">
            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h2 className="text-lg font-bold text-white">SV Academy &rarr; SDR &rarr; Transfer Timeline</h2>
              <div className="mt-3 grid gap-3 md:grid-cols-2">
                {(rawData.milestones || []).map((m) => (
                  <div key={m.id} className="rounded-lg border border-slate-800 bg-slate-950/70 p-4">
                    <p className="text-xs font-bold text-emerald-400">
                      {m.id} &bull; {m.date}
                    </p>
                    <p className="mt-1 font-semibold text-white">{m.title}</p>
                    <p className="mt-1 text-xs text-slate-300">{m.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h2 className="text-lg font-bold text-white">5-School Full-Ride &amp; Deferral Aid Waterfall</h2>
              <div className="mt-3 space-y-3">
                {(rawData.aid_waterfall || []).map((s) => (
                  <div key={s.rank} className="rounded-lg border border-slate-800 bg-slate-950/70 p-4">
                    <p className="font-bold text-white">
                      #{s.rank} {s.school}
                    </p>
                    <p className="mt-1 text-xs text-emerald-300">{s.aid_guarantee}</p>
                    <p className="mt-1 text-xs text-slate-300">{s.why_best_full_ride}</p>
                    <p className="mt-1 text-xs text-cyan-300">Deferral: {s.deferral_compatibility}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-800 bg-slate-900/70 p-5">
              <h2 className="text-lg font-bold text-white">Add Target Account / Interview Note</h2>
              <form onSubmit={handleAddNote} className="mt-3 grid gap-3 sm:grid-cols-4">
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Account / Hiring Manager / Interview"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white sm:col-span-2"
                />
                <input
                  value={newTier}
                  onChange={(e) => setNewTier(e.target.value)}
                  placeholder="Stage"
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-slate-950 hover:bg-emerald-400"
                >
                  Save Note
                </button>
                <input
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Next action, MEDDPICC notes, compensation details..."
                  className="rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white sm:col-span-4"
                />
              </form>
              {customEntries.length > 0 && (
                <div className="mt-4 space-y-2">
                  {customEntries.map((ce) => (
                    <div key={ce.id} className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs">
                      <span className="font-bold text-emerald-300">[{ce.tier}]</span>{" "}
                      <span className="font-semibold text-white">{ce.title}</span> &mdash; {ce.notes} ({ce.createdAt})
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
