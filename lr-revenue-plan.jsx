import { useState, useMemo } from "react";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, ReferenceLine, Tooltip } from "recharts";

const C = {
  community: "#1E5C3A",
  corporate: "#C17B2A",
  bg: "#F7F4ED",
  dark: "#1A2830",
  red: "#C4322E",
  border: "#DDD9D0",
  muted: "#7A8690",
};

const inr = (v) => "₹" + Math.round(Math.abs(v)).toLocaleString("en-IN");
const lakh = (v) => { const s = v < 0 ? "−" : ""; return s + "₹" + (Math.abs(v) / 100000).toFixed(2) + "L"; };

const COMMUNITY_STREAMS = [
  { id: "kids", label: "Kids Activity", unitLabel: "enrolled", defaultCount: 15, defaultPrice: 2500, note: "Min 8 enrolled before first batch runs" },
  { id: "yoga", label: "Wellness / Yoga", unitLabel: "members", defaultCount: 25, defaultPrice: 1500, note: "Monthly membership model" },
  { id: "senior", label: "Senior Citizen", unitLabel: "visits", defaultCount: 20, defaultPrice: 100, note: "Community pricing — goodwill & fill-rate driver" },
  { id: "social", label: "Evening Social", unitLabel: "walk-ins", defaultCount: 40, defaultPrice: 300, note: "Pay-per-entry or evening pass" },
  { id: "events_in", label: "Ticketed Events (inside TLR)", unitLabel: "attendees", defaultCount: 70, defaultPrice: 600, note: "~2 events × 35 pax/month" },
  { id: "members", label: "Membership", unitLabel: "members", defaultCount: 10, defaultPrice: 2000, note: "15% of Yoga + Social attendees — convert from M2" },
];

const CORPORATE_STREAMS = [
  { id: "offsite", label: "Corporate Off-sites / Team Days", unitLabel: "bookings", defaultCount: 3, defaultPrice: 15000, note: "Half-day, AV included, min 10 pax, 50% advance" },
  { id: "workshop", label: "Workshop / Room Rental", unitLabel: "bookings", defaultCount: 3, defaultPrice: 6000, note: "External hosts bring their own audience" },
  { id: "events_out", label: "Ticketed Events Outside TLR", unitLabel: "events", defaultCount: 1, defaultPrice: 8000, note: "Net revenue after costs — activate M3+ only" },
];

const OWNERSHIP_MAP = [
  { stream: "Kids Activity", slot: "Program / instructor lead", when: "Weekday evenings + weekends", min: "8 enrolled", crisis: "Pause batch, refund advance, re-enroll next cycle" },
  { stream: "Wellness / Yoga", slot: "Instructor partner or in-house", when: "Mornings 7–9am + 1 weekend slot", min: "5 attendees per session", crisis: "Merge batches, notify members same day" },
  { stream: "Senior Citizen", slot: "Community partner / RWA tie-up", when: "Weekday mornings 10am–12pm", min: "No commercial min — community anchor", crisis: "Run anyway; it fills the floor and builds goodwill" },
  { stream: "Evening Social", slot: "Partner on floor", when: "Fri + Sat evenings, 6–10pm", min: "10 walk-ins (else reschedule)", crisis: "Pivot to pre-booked ticketed entry" },
  { stream: "Ticketed Events (TLR)", slot: "Events partner", when: "Weekends — plan 3 weeks ahead", min: "20 pre-sold tickets before confirming", crisis: "Postpone; never run at a loss" },
  { stream: "Membership", slot: "Any partner / front desk", when: "Ongoing — convert from attendees", min: "5 active members", crisis: "Offer 1-month trial to lapsed; personal outreach" },
  { stream: "Corporate Off-sites", slot: "Corporate sales partner", when: "Weekdays, 9am–5pm", min: "1 confirmed booking/week", crisis: "Outreach blitz — 10 calls/day till filled" },
  { stream: "Workshop / Room Rental", slot: "Corporate sales partner", when: "Flexible", min: "2 bookings/week", crisis: "Reduce price slightly, push availability on WhatsApp" },
  { stream: "Events Outside TLR", slot: "Events partner (M3+ only)", when: "Monthly — only if TLR calendar >60% full", min: "ROI positive before confirming", crisis: "Do not run at a loss — cancel and regroup" },
];

const PHASES = [
  {
    phase: "Month 1", label: "Seed the floor", color: C.community,
    goal: "Cover 70% of ops cost. Understand who your actual customer is.",
    launch: [
      "Wellness / Yoga — 1 morning batch, 5 days/week, minimum 5 per session",
      "Kids Activity — pre-enrol minimum 8 before the first class runs, no exceptions",
      "Senior Citizen — partner with 1 RWA or local trust to bring the first group in",
      "Evening Social — Friday + Saturday evenings, ₹300 ticketed walk-in",
      "Corporate: Begin outreach to 20 companies within 10km; push for confirmed off-site bookings",
    ],
    metrics: [
      "Community head count ≥ 60 unique visitors across all programs",
      "Kids batch: ≥ 8 enrolled and paid before first session",
      "1 corporate booking confirmed and advance received",
      "Every session logged in shared tracker same day — no backfilling",
    ],
    decide: [
      "Minimum headcount per session — if below threshold, run or reschedule?",
      "Rate card locked — no verbal deals, everything written and signed",
      "Who collects cash/UPI and reconciles daily? Name them now.",
      "F&B policy — tie-up with a caterer or self-arranged by the booker?",
    ],
    notyet: ["Memberships (no base to convert yet)", "Ticketed events inside TLR (no audience yet)", "Events outside TLR (protect team bandwidth)"],
  },
  {
    phase: "Month 2", label: "Convert & stack", color: "#2A6B4F",
    goal: "Hit 100% of ops cost. Turn attendees into members. First ticketed event.",
    launch: [
      "Memberships — approach anyone who attended 3+ sessions in M1 with a personal ask",
      "First Ticketed Event inside TLR — for your existing community, not a cold audience",
      "Add 2nd Wellness batch if M1 batch is at capacity",
      "Corporate: Convert M1 outreach pipeline to actual bookings, target 3/month",
      "Workshop room rental — activate with 2 external workshop hosts already identified",
    ],
    metrics: [
      "Members enrolled ≥ 10 (15% of Yoga + Social base)",
      "Ticketed event: min 25 pre-sold tickets before confirming the date",
      "Corporate off-sites: 3 bookings with advance received",
      "Community revenue ≥ ₹1.5L this month",
    ],
    decide: [
      "Is Senior Citizen a paid program or a free community initiative? Decide and commit.",
      "Which ticketed event format worked? Double down on that format for M3.",
      "Any attendees who want to host their own sessions here? Revenue-share conversation.",
    ],
    notyet: ["Events outside TLR — still not yet"],
  },
  {
    phase: "Month 3", label: "Scale what works", color: C.dark,
    goal: "Exceed ops cost by 30%+. Build repeatability without the founder in the room.",
    launch: [
      "Events outside TLR — 1 event, only if internal calendar is above 60% utilization",
      "Corporate retainer / membership — approach 2 best M1–M2 corporate clients",
      "Second ticketed event inside TLR — price test: can you go higher?",
      "Evaluate Kids Activity: add batch, raise price, or expand age group based on M1–M2 data",
    ],
    metrics: [
      "Total monthly revenue ≥ ₹2.6L",
      "1 corporate retainer signed (monthly commitment)",
      "Members: 15+ active",
      "Calendar utilization: 60%+ of available slots filled",
    ],
    decide: [
      "Which partner formally owns which revenue stream going into Q2?",
      "Annual membership — price it and launch it now.",
      "Is there a 4th revenue stream to add? F&B, content studio, photography, or something else?",
    ],
    notyet: [],
  },
];

export default function LRRevenuePlan() {
  const [tab, setTab] = useState("model");
  const [opsTarget, setOpsTarget] = useState(200000);
  const [commStreams, setCommStreams] = useState(
    Object.fromEntries(COMMUNITY_STREAMS.map((s) => [s.id, { count: s.defaultCount, price: s.defaultPrice, active: true }]))
  );
  const [corpStreams, setCorpStreams] = useState(
    Object.fromEntries(CORPORATE_STREAMS.map((s) => [s.id, { count: s.defaultCount, price: s.defaultPrice, active: true }]))
  );
  const [owners, setOwners] = useState(Object.fromEntries(OWNERSHIP_MAP.map((o) => [o.stream, ""])));

  const updateComm = (id, patch) => setCommStreams((p) => ({ ...p, [id]: { ...p[id], ...patch } }));
  const updateCorp = (id, patch) => setCorpStreams((p) => ({ ...p, [id]: { ...p[id], ...patch } }));

  const calc = useMemo(() => {
    const commRev = COMMUNITY_STREAMS.reduce((s, x) => s + (commStreams[x.id].active ? commStreams[x.id].count * commStreams[x.id].price : 0), 0);
    const corpRev = CORPORATE_STREAMS.reduce((s, x) => s + (corpStreams[x.id].active ? corpStreams[x.id].count * corpStreams[x.id].price : 0), 0);
    const total = commRev + corpRev;
    return {
      commRev, corpRev, total,
      commPct: total > 0 ? commRev / total * 100 : 0,
      corpPct: total > 0 ? corpRev / total * 100 : 0,
      surplus: total - opsTarget,
      commTarget: opsTarget * 0.75,
      corpTarget: opsTarget * 0.25,
    };
  }, [commStreams, corpStreams, opsTarget]);

  const chartData = [
    ...COMMUNITY_STREAMS.map((s) => ({ name: s.label.split(" ")[0].replace("/",""), rev: commStreams[s.id].active ? commStreams[s.id].count * commStreams[s.id].price : 0, type: "c" })),
    ...CORPORATE_STREAMS.map((s) => ({ name: s.label.split(" ")[0], rev: corpStreams[s.id].active ? corpStreams[s.id].count * corpStreams[s.id].price : 0, type: "b" })),
  ];

  const ok = calc.surplus >= 0;

  const TAB = (k, l) => (
    <button key={k} onClick={() => setTab(k)} style={{
      padding: "10px 18px", fontSize: 13, border: "none", cursor: "pointer",
      background: tab === k ? C.dark : "transparent",
      color: tab === k ? "#fff" : C.muted,
      fontWeight: tab === k ? 700 : 400,
      borderBottom: tab === k ? `3px solid ${C.community}` : "3px solid transparent",
      letterSpacing: "0.04em",
    }}>{l}</button>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg, fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif", color: C.dark }}>
      <style>{`
        .num { font-variant-numeric: tabular-nums; }
        input[type=range] { accent-color: ${C.dark}; width: 100%; }
        .ni { border: 1px solid ${C.border}; padding: 4px 6px; font-size: 13px; text-align: right; background: #fff; font-variant-numeric: tabular-nums; width: 76px; }
        .ti { border: 1px solid ${C.border}; padding: 4px 8px; font-size: 12px; background: #fff; width: 100%; box-sizing: border-box; }
        .card { background: #fff; border: 1px solid ${C.border}; }
        .srow:hover { background: #FAFAF8; }
        tr:hover td { background: #F5F3EE; }
        @media(max-width:700px){ .twocol{ grid-template-columns: 1fr !important; } }
      `}</style>

      {/* Header */}
      <div style={{ borderBottom: `3px solid ${C.dark}`, padding: "18px 24px 0" }}>
        <div style={{ fontSize: 10.5, letterSpacing: "0.14em", textTransform: "uppercase", color: C.muted }}>LR Space · Revenue Operating Plan · Partners Meeting</div>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", justifyContent: "space-between", gap: 10 }}>
          <h1 style={{ fontSize: 23, fontFamily: "Georgia, serif", fontWeight: 600, margin: "4px 0 10px" }}>
            Community first. Corporate steady. Bills paid.
          </h1>
          <div style={{ fontSize: 12.5, color: C.muted, display: "flex", alignItems: "center", gap: 8, paddingBottom: 10 }}>
            Monthly ops target (₹):
            <input className="ni" type="number" value={opsTarget} step={10000} onChange={(e) => setOpsTarget(Number(e.target.value))} style={{ width: 110 }} />
          </div>
        </div>
        <div style={{ display: "flex" }}>
          {[["model","Revenue Model"], ["plan","90-Day Launch"], ["ops","Ops & Ownership"]].map(([k, l]) => TAB(k, l))}
        </div>
      </div>

      {/* Status bar */}
      <div style={{ background: ok ? C.community : C.red, color: "#fff", padding: "10px 24px", display: "flex", flexWrap: "wrap", gap: 20, alignItems: "center" }}>
        <div className="num" style={{ fontSize: 21, fontFamily: "Georgia, serif", fontWeight: 700 }}>
          {ok ? "+" : "−"}{inr(Math.abs(calc.surplus))} {ok ? "above" : "below"} ops target
        </div>
        <div style={{ display: "flex", gap: 18, fontSize: 13, opacity: 0.92, flexWrap: "wrap" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: "#fff", opacity: 0.6 }} />
            Community <b className="num" style={{ marginLeft: 4 }}>{inr(calc.commRev)}</b>
            <span style={{ opacity: 0.7, fontSize: 11 }}>/ target {inr(calc.commTarget)}</span>
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <span style={{ display: "inline-block", width: 10, height: 10, borderRadius: "50%", background: C.corporate, opacity: 0.9 }} />
            Corporate <b className="num" style={{ marginLeft: 4 }}>{inr(calc.corpRev)}</b>
            <span style={{ opacity: 0.7, fontSize: 11 }}>/ target {inr(calc.corpTarget)}</span>
          </span>
          <span style={{ opacity: 0.8 }}>Split: <b>{Math.round(calc.commPct)}% community / {Math.round(calc.corpPct)}% corporate</b> (target 75 / 25)</span>
        </div>
      </div>

      {/* 75/25 live bar */}
      <div style={{ height: 7, display: "flex", background: C.corporate }}>
        <div style={{ width: `${calc.commPct}%`, background: C.community, transition: "width 0.25s ease" }} />
      </div>

      <div style={{ padding: 20, maxWidth: 1300, margin: "0 auto" }}>

        {/* ─── TAB 1: Revenue Model ─── */}
        {tab === "model" && (
          <div>
            {/* KPI cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(145px,1fr))", gap: 10, marginBottom: 18 }}>
              {[
                ["Community revenue", calc.commRev, `target ${lakh(calc.commTarget)} · 75%`, C.community],
                ["Corporate revenue", calc.corpRev, `target ${lakh(calc.corpTarget)} · 25%`, C.corporate],
                ["Total monthly", calc.total, `ops need ${inr(opsTarget)}`, ok ? C.community : C.red],
                ["Annual run-rate", calc.total * 12, "if sustained at this level", C.dark],
              ].map(([t, v, s, col]) => (
                <div key={t} className="card" style={{ borderTop: `3px solid ${col}`, padding: "10px 12px" }}>
                  <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.07em", color: C.muted }}>{t}</div>
                  <div className="num" style={{ fontSize: 20, fontWeight: 700, fontFamily: "Georgia, serif", margin: "2px 0" }}>{inr(v)}</div>
                  <div style={{ fontSize: 11, color: C.muted }}>{s}</div>
                </div>
              ))}
            </div>

            <div className="twocol" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>

              {/* Community */}
              <div className="card" style={{ borderTop: `4px solid ${C.community}` }}>
                <div style={{ padding: "12px 14px 8px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${C.border}` }}>
                  <div>
                    <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.09em", color: C.community, fontWeight: 700 }}>Community · 75% of target</div>
                    <div className="num" style={{ fontSize: 19, fontWeight: 700 }}>{inr(calc.commRev)}</div>
                  </div>
                  <div style={{ textAlign: "right", fontSize: 11, color: C.muted }}>Target<br /><b className="num">{inr(calc.commTarget)}</b></div>
                </div>
                {COMMUNITY_STREAMS.map((s) => {
                  const st = commStreams[s.id];
                  const rev = st.active ? st.count * st.price : 0;
                  const barW = Math.min(100, (rev / (calc.commTarget / COMMUNITY_STREAMS.length)) * 100);
                  return (
                    <div key={s.id} className="srow" style={{ borderBottom: `1px solid ${C.border}`, padding: "9px 14px", opacity: st.active ? 1 : 0.5 }}>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ minWidth: 100, flex: "1 1 100px" }}>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>{s.label}</div>
                          <div style={{ fontSize: 10.5, color: C.muted }}>{s.note}</div>
                        </div>
                        <div style={{ display: "flex", gap: 5, alignItems: "center", flexShrink: 0, flexWrap: "wrap" }}>
                          <input className="ni" type="number" value={st.count} min={0} step={1} onChange={(e) => updateComm(s.id, { count: Number(e.target.value) })} />
                          <span style={{ fontSize: 11, color: C.muted }}>{s.unitLabel} ×</span>
                          <input className="ni" type="number" value={st.price} min={0} step={100} onChange={(e) => updateComm(s.id, { price: Number(e.target.value) })} />
                          <div className="num" style={{ width: 68, textAlign: "right", fontSize: 13, fontWeight: 700, color: st.active ? C.community : C.muted }}>{inr(rev)}</div>
                          <button onClick={() => updateComm(s.id, { active: !st.active })} style={{ fontSize: 10, padding: "3px 8px", border: `1px solid ${C.border}`, cursor: "pointer", background: st.active ? C.community : "#fff", color: st.active ? "#fff" : C.muted, minWidth: 36 }}>
                            {st.active ? "ON" : "OFF"}
                          </button>
                        </div>
                      </div>
                      <div style={{ marginTop: 5, height: 3, background: "#EEE", borderRadius: 2 }}>
                        <div style={{ height: "100%", width: `${barW}%`, background: rev >= calc.commTarget / COMMUNITY_STREAMS.length ? C.community : "#8BC9A8", borderRadius: 2, transition: "width 0.2s" }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Corporate + chart */}
              <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                <div className="card" style={{ borderTop: `4px solid ${C.corporate}` }}>
                  <div style={{ padding: "12px 14px 8px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: `1px solid ${C.border}` }}>
                    <div>
                      <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.09em", color: C.corporate, fontWeight: 700 }}>Corporate · 25% of target</div>
                      <div className="num" style={{ fontSize: 19, fontWeight: 700 }}>{inr(calc.corpRev)}</div>
                    </div>
                    <div style={{ textAlign: "right", fontSize: 11, color: C.muted }}>Target<br /><b className="num">{inr(calc.corpTarget)}</b></div>
                  </div>
                  {CORPORATE_STREAMS.map((s) => {
                    const st = corpStreams[s.id];
                    const rev = st.active ? st.count * st.price : 0;
                    const barW = Math.min(100, (rev / (calc.corpTarget / CORPORATE_STREAMS.length)) * 100);
                    return (
                      <div key={s.id} className="srow" style={{ borderBottom: `1px solid ${C.border}`, padding: "9px 14px", opacity: st.active ? 1 : 0.5 }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", justifyContent: "space-between" }}>
                          <div style={{ minWidth: 100, flex: "1 1 100px" }}>
                            <div style={{ fontSize: 13, fontWeight: 600 }}>{s.label}</div>
                            <div style={{ fontSize: 10.5, color: C.muted }}>{s.note}</div>
                          </div>
                          <div style={{ display: "flex", gap: 5, alignItems: "center", flexShrink: 0, flexWrap: "wrap" }}>
                            <input className="ni" type="number" value={st.count} min={0} step={1} onChange={(e) => updateCorp(s.id, { count: Number(e.target.value) })} />
                            <span style={{ fontSize: 11, color: C.muted }}>{s.unitLabel} ×</span>
                            <input className="ni" type="number" value={st.price} min={0} step={100} onChange={(e) => updateCorp(s.id, { price: Number(e.target.value) })} />
                            <div className="num" style={{ width: 68, textAlign: "right", fontSize: 13, fontWeight: 700, color: st.active ? C.corporate : C.muted }}>{inr(rev)}</div>
                            <button onClick={() => updateCorp(s.id, { active: !st.active })} style={{ fontSize: 10, padding: "3px 8px", border: `1px solid ${C.border}`, cursor: "pointer", background: st.active ? C.corporate : "#fff", color: st.active ? "#fff" : C.muted, minWidth: 36 }}>
                              {st.active ? "ON" : "OFF"}
                            </button>
                          </div>
                        </div>
                        <div style={{ marginTop: 5, height: 3, background: "#EEE", borderRadius: 2 }}>
                          <div style={{ height: "100%", width: `${barW}%`, background: C.corporate, borderRadius: 2, transition: "width 0.2s" }} />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Chart */}
                <div className="card" style={{ padding: "12px 6px 4px", flex: 1 }}>
                  <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "0.08em", color: C.muted, padding: "0 10px 4px" }}>Revenue by stream vs equal-share target</div>
                  <ResponsiveContainer width="100%" height={180}>
                    <BarChart data={chartData} margin={{ top: 14, right: 6, left: 0, bottom: 0 }}>
                      <XAxis dataKey="name" tick={{ fontSize: 9, fill: C.muted }} />
                      <YAxis hide />
                      <Tooltip formatter={(v) => [inr(v), "Revenue"]} labelStyle={{ fontWeight: 600 }} />
                      <ReferenceLine y={opsTarget / chartData.length} stroke={C.red} strokeDasharray="3 3" strokeWidth={1.5} label={{ value: "avg target", fontSize: 9, fill: C.red, position: "insideTopRight" }} />
                      <Bar dataKey="rev" radius={[3, 3, 0, 0]}>
                        {chartData.map((d, i) => <Cell key={i} fill={d.type === "c" ? C.community : C.corporate} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                  <div style={{ display: "flex", gap: 14, padding: "0 12px 8px", fontSize: 11 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, background: C.community, display: "inline-block" }} /> Community</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 10, height: 10, background: C.corporate, display: "inline-block" }} /> Corporate</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 14, borderTop: `2px dashed ${C.red}`, display: "inline-block" }} /> avg target line</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 2: 90-Day Plan ─── */}
        {tab === "plan" && (
          <div>
            {PHASES.map((p, i) => (
              <div key={i} className="card" style={{ marginBottom: 16, borderLeft: `6px solid ${p.color}` }}>
                <div style={{ padding: "13px 18px", borderBottom: `1px solid ${C.border}`, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                  <div style={{ background: p.color, color: "#fff", padding: "4px 14px", fontSize: 12, fontWeight: 700, letterSpacing: "0.07em" }}>{p.phase}</div>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: 17, fontWeight: 600 }}>{p.label}</div>
                  <div style={{ fontSize: 13, color: C.muted, flex: 1 }}>{p.goal}</div>
                </div>
                <div className="twocol" style={{ display: "grid", gridTemplateColumns: `repeat(${p.notyet.length ? 4 : 3}, 1fr)`, gap: 0 }}>
                  {[
                    ["🚀  Launch now", p.launch],
                    ["📊  Metrics to hit", p.metrics],
                    ["🤝  Decide this month", p.decide],
                    ...(p.notyet.length ? [["🔒  Not yet", p.notyet]] : []),
                  ].map(([t, items]) => (
                    <div key={t} style={{ padding: "12px 16px", borderRight: `1px solid ${C.border}` }}>
                      <div style={{ fontSize: 10.5, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: C.muted, marginBottom: 8 }}>{t}</div>
                      {items.map((it, j) => (
                        <div key={j} style={{ fontSize: 12.5, padding: "5px 0", borderBottom: `1px dotted ${C.border}`, lineHeight: 1.55, color: t.includes("Not yet") ? C.muted : C.dark }}>
                          {t.includes("Not yet") ? "⏸ " : "• "}{it}
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Crisis protocol */}
            <div className="card" style={{ borderTop: `3px solid ${C.red}`, padding: "14px 18px" }}>
              <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.08em", color: C.red, fontWeight: 700, marginBottom: 12 }}>
                If Month 1 revenue misses by 50% — crisis protocol (agree on this today, before you need it)
              </div>
              <div className="twocol" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10 }}>
                {[
                  ["Week 1", "Call every lead personally. Offer a free first session for Wellness and Kids to fill seats. Do not discount corporate — offer a free site visit instead."],
                  ["Week 2", "Pull back all non-essential spend immediately. The 4-month reserve does not get touched for operational costs — that is the rule."],
                  ["Week 3", "Identify which stream underperformed and why. Change the sales motion, not the product. One partner doubles down on that stream specifically."],
                  ["End of Month 1", "If still below 50% — partners meeting. Review assumptions before spending on Month 2 launches. No new commitments without this call."],
                ].map(([t, d]) => (
                  <div key={t} style={{ background: "#FEF5F5", padding: "10px 12px", border: `1px solid #F0CECE` }}>
                    <div style={{ fontSize: 11, fontWeight: 700, color: C.red, marginBottom: 5 }}>{t}</div>
                    <div style={{ fontSize: 12, lineHeight: 1.65, color: "#5A2020" }}>{d}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ─── TAB 3: Ownership ─── */}
        {tab === "ops" && (
          <div>
            <div style={{ background: "#fff", border: `1px solid ${C.border}`, borderLeft: `5px solid ${C.dark}`, padding: "12px 16px", marginBottom: 16, fontSize: 13, color: C.dark }}>
              Fill in owner names during this meeting. <b>Every stream must have one name, not a group.</b> These owners are accountable at the weekly 30-min check-in. You join that call remotely — partners run it.
            </div>

            <div className="card" style={{ overflow: "auto", marginBottom: 16 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
                <thead>
                  <tr style={{ background: C.dark, color: "#fff" }}>
                    {["Revenue Stream", "Owner — fill in now →", "When it runs", "Go / No-go threshold", "If below threshold"].map((h) => (
                      <th key={h} style={{ padding: "10px 12px", textAlign: "left", fontSize: 10.5, letterSpacing: "0.06em", textTransform: "uppercase", fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {OWNERSHIP_MAP.map((o, i) => {
                    const isCorp = o.stream.includes("Corporate") || o.stream.includes("Workshop") || o.stream.includes("Outside");
                    return (
                      <tr key={o.stream} style={{ background: i % 2 === 0 ? "#fff" : "#FAFAF7" }}>
                        <td style={{ padding: "10px 12px", fontWeight: 600, borderBottom: `1px solid ${C.border}`, whiteSpace: "nowrap" }}>
                          <span style={{ display: "inline-block", width: 9, height: 9, borderRadius: "50%", background: isCorp ? C.corporate : C.community, marginRight: 8, verticalAlign: "middle" }} />
                          {o.stream}
                        </td>
                        <td style={{ padding: "8px 12px", borderBottom: `1px solid ${C.border}` }}>
                          <input className="ti" type="text" placeholder={`e.g. ${o.slot}`} value={owners[o.stream]}
                            onChange={(e) => setOwners((p) => ({ ...p, [o.stream]: e.target.value }))} />
                        </td>
                        <td style={{ padding: "10px 12px", color: C.muted, borderBottom: `1px solid ${C.border}`, fontSize: 12 }}>{o.when}</td>
                        <td style={{ padding: "10px 12px", borderBottom: `1px solid ${C.border}` }}>
                          <span style={{ background: isCorp ? "#FEF5E8" : "#E8F2EC", color: isCorp ? "#8A4A0A" : C.community, padding: "3px 8px", fontSize: 11, fontWeight: 700, whiteSpace: "nowrap" }}>{o.min}</span>
                        </td>
                        <td style={{ padding: "10px 12px", color: C.muted, borderBottom: `1px solid ${C.border}`, fontSize: 12, lineHeight: 1.5 }}>{o.crisis}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="twocol" style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14 }}>
              {[
                {
                  title: "Weekly check-in (30 min, same day, no skip)", color: C.dark,
                  items: [
                    "Bookings confirmed for next 2 weeks — count and ₹ value",
                    "Leads in pipeline — name, status, exact next step",
                    "Cash collected this week vs plan",
                    "1 problem that needs a decision — not a discussion",
                    "Founder joins remotely. Partners run it. Agenda never changes.",
                  ],
                },
                {
                  title: "Daily tracking — non-negotiable from Day 1", color: C.community,
                  items: [
                    "Shared log: Date / Program / Head count / Revenue collected",
                    "UPI + cash reconciled end of every day, no backfilling",
                    "Any cancellation flagged to the group same day",
                    "Lead received → logged within 2 hours",
                    "A Google Sheet works fine. No excuses for missing data.",
                  ],
                },
                {
                  title: "What stays with the founder — not delegated", color: C.corporate,
                  items: [
                    "Monthly strategy call with all partners",
                    "Any new spend above ₹5,000 needs sign-off",
                    "Pricing changes — no unilateral discounting by anyone",
                    "New vendor or external partnership commitments",
                    "Crisis protocol activation (Month 1 miss trigger)",
                  ],
                },
              ].map((box) => (
                <div key={box.title} className="card" style={{ borderTop: `3px solid ${box.color}`, padding: "13px 15px" }}>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.07em", color: C.muted, marginBottom: 10 }}>{box.title}</div>
                  {box.items.map((it, j) => (
                    <div key={j} style={{ fontSize: 12.5, padding: "5px 0", borderBottom: `1px dotted ${C.border}`, lineHeight: 1.55 }}>
                      {j === box.items.length - 1 ? <em style={{ color: C.muted }}>{it}</em> : `• ${it}`}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div style={{ padding: "0 24px 20px", fontSize: 11, color: C.muted, maxWidth: 1300, margin: "0 auto" }}>
        All counts and prices in the Revenue Model tab are editable. Ops target editable top-right. Defaults: ₹2L/month ops · 75% community target ₹1.5L · 25% corporate target ₹0.5L.
        Community = green dot. Corporate = amber dot. The split bar updates live.
      </div>
    </div>
  );
}
