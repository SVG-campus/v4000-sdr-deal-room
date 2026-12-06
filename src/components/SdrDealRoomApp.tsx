"use client";

import React, { useEffect, useState } from "react";
import rawData from "@/data/sdr_deal_room_data.json";

export default function SdrDealRoomApp() {
  const [monthlySave, setMonthlySave] = useState(4200);
  const [monthsWorked, setMonthsWorked] = useState(18);
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [saveMsg, setSaveMsg] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/state", { cache: "no-store" });
        if (res.ok) {
          const d = await res.json();
          if (d.domainNotes) setNotes(d.domainNotes);
          if (d.customEntries && Array.isArray(d.customEntries) && d.customEntries[0]?.checks) {
            setChecks(d.customEntries[0].checks);
          }
        }
      } catch {
        // ignore
      }
    })();
  }, []);

  const persist = async (nextC: Record<string, boolean>, nextN: Record<string, string>) => {
    setChecks(nextC);
    setNotes(nextN);
    try {
      setSaveMsg("Saving...");
      const res = await fetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ domainNotes: nextN, customEntries: [{ checks: nextC }] }),
      });
      setSaveMsg(res.ok ? "Saved privately" : "Saved locally");
    } catch {
      setSaveMsg("Saved locally");
    }
  };

  const toggle = (id: string) => void persist({ ...checks, [id]: !checks[id] }, notes);
  const projectedCash = monthlySave * monthsWorked;

  return (
    <div style={{ maxWidth: 1320, margin: "0 auto", padding: "24px 20px 64px" }}>
      <header style={{ background: "linear-gradient(135deg, #111b2e 0%, #192642 100%)", border: "1px solid var(--border)", borderRadius: 14, padding: "22px 24px", marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 12, letterSpacing: "0.08em", color: "var(--gold)", fontWeight: 700, textTransform: "uppercase" }}>
              AxiomWeave v4000 SDR &amp; Scholarship Deal Room (Site 8)
            </div>
            <h1 style={{ margin: "6px 0 4px", fontSize: 26, fontWeight: 800 }}>
              v4000 SDR Deal Room — SV Academy, Deferral Cash Bridge &amp; Aid Comparator
            </h1>
            <p style={{ margin: 0, color: "var(--muted)", fontSize: 14 }}>
              SV Academy Fellowship (Dec 7–18, 2026 &rarr; Full-Time Jan 4, 2027) • Meta / Apple / NVIDIA Targets • Columbia GS 2-Sem Deferral Bridge
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {saveMsg && <span style={{ fontSize: 12, color: "var(--green)" }}>{saveMsg}</span>}
            <button onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.href = "/login"; }} style={{ background: "#1c2438", color: "var(--text)", border: "1px solid var(--border)", padding: "9px 14px", borderRadius: 8, fontSize: 13, fontWeight: 600 }}>
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* CASH RUNWAY SIMULATOR */}
      <section style={{ background: "var(--panel)", border: "1px solid var(--gold)", borderRadius: 12, padding: 16, marginBottom: 18 }}>
        <h2 style={{ margin: "0 0 10px", fontSize: 18, color: "var(--gold)" }}>SV Academy SDR &rarr; Columbia GS / NYU Aid Cushion Simulator</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14, alignItems: "center" }}>
          <label style={{ fontSize: 13 }}>
            Monthly Net Savings ($): <strong>${monthlySave.toLocaleString()}</strong>
            <input type="range" min={1500} max={7500} step={250} value={monthlySave} onChange={(e) => setMonthlySave(Number(e.target.value))} style={{ width: "100%", marginTop: 6 }} />
          </label>
          <label style={{ fontSize: 13 }}>
            Deferral Runway (Months, Jan 2027 – Fall 2028): <strong>{monthsWorked} mo</strong>
            <input type="range" min={6} max={22} step={1} value={monthsWorked} onChange={(e) => setMonthsWorked(Number(e.target.value))} style={{ width: "100%", marginTop: 6 }} />
          </label>
          <div style={{ background: "var(--panel2)", borderRadius: 10, padding: 12, border: "1px solid var(--green)" }}>
            <div style={{ fontSize: 12, color: "var(--green)", fontWeight: 700 }}>Projected Debt-Free Liquid Tuition Cushion</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: "var(--text)" }}>${projectedCash.toLocaleString()}</div>
          </div>
        </div>
      </section>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(380px, 1fr))", gap: 16 }}>
        <section style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18, color: "var(--accent)" }}>SV Academy &amp; Enterprise SDR Sprint Milestones</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {rawData.milestones.map((m) => (
              <div key={m.id} style={{ background: "var(--panel2)", border: "1px solid var(--border)", borderRadius: 8, padding: 11 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
                  <strong style={{ fontSize: 13.5 }}>{m.date}: {m.title}</strong>
                  <button onClick={() => toggle(m.id)} style={{ fontSize: 11, background: checks[m.id] ? "#064e3b" : "#1f2937", color: "#fff", border: "none", borderRadius: 6, padding: "4px 8px" }}>
                    {checks[m.id] ? "✓ Done" : "Pending"}
                  </button>
                </div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>{m.detail}</div>
              </div>
            ))}
          </div>
        </section>

        <section style={{ background: "var(--panel)", border: "1px solid var(--border)", borderRadius: 12, padding: 16 }}>
          <h2 style={{ margin: "0 0 12px", fontSize: 18, color: "var(--gold)" }}>5-School Aid Waterfall &amp; Scholarship Targets</h2>
          <div style={{ display: "grid", gap: 10 }}>
            {rawData.aid_waterfall.map((s) => (
              <div key={s.school} style={{ background: "var(--panel2)", border: "1px solid var(--border)", borderRadius: 8, padding: 11 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "var(--gold)", fontWeight: 700 }}>
                  <span>#{s.rank} • {s.school}</span>
                </div>
                <div style={{ fontSize: 12.5, color: "var(--text)", marginTop: 4 }}>{s.aid_guarantee}</div>
                <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 3 }}>{s.deferral_compatibility}</div>
              </div>
            ))}
          </div>
          <textarea
            rows={3}
            value={notes["crm_outreach"] || ""}
            onChange={(e) => setNotes({ ...notes, crm_outreach: e.target.value })}
            onBlur={() => persist(checks, notes)}
            placeholder="Track Apple Columbia PhD colleague intro, Jack Kent Cooke deadlines & SDR interview stages..."
            style={{ marginTop: 12, width: "100%", background: "var(--bg)", color: "var(--text)", border: "1px solid var(--border)", borderRadius: 8, padding: 9, fontSize: 12.5 }}
          />
        </section>
      </div>
    </div>
  );
}
