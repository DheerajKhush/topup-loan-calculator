import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Legend, CartesianGrid, Cell } from "recharts";
import { calculateSIPReturns } from '../utils/calculations';
import './Calculator.css';

const fmt = (n) => "₹" + Math.round(n).toLocaleString("en-IN");
const fmtK = (v) => v >= 100000 ? "₹" + (v / 100000).toFixed(1) + "L" : "₹" + (v / 1000).toFixed(0) + "K";

function calcEMI(principal, annualRate, months) {
  if (!principal || !months) return 0;
  if (annualRate === 0) return principal / months;
  const r = annualRate / 1200;
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

const defaultExistingLoans = [
  { id: 1, name: "Loan 1", emi: 5663, months: 18, preclosure: 93421 },
  { id: 2, name: "Loan 2", emi: 13285, months: 28, preclosure: 332916 },
  { id: 3, name: "Loan 3", emi: 6822, months: 34, preclosure: 197680 },
];

const defaultTopUp = { processingFee: 25000, extraCash: 0, rate: 10.9, tenure1: 60, tenure2: 72 };
const BAR_COLORS = ["#f57f17", "#1FCC89", "#16a55d"];

export default function Calculator() {
  const [loans, setLoans] = useState(defaultExistingLoans);
  const [topup, setTopup] = useState(defaultTopUp);
  const [showTenure2, setShowTenure2] = useState(true);
  const [showHint, setShowHint] = useState(null);
  const [sipReturnRate, setSipReturnRate] = useState(12);


  const totalPreclose = loans.reduce((s, l) => s + Number(l.preclosure), 0);
  const currentTotalEMI = loans.reduce((s, l) => s + Number(l.emi), 0);
  const currentTotalOutflow = loans.reduce((s, l) => s + Number(l.emi) * Number(l.months), 0);

  const newLoanPrincipal = totalPreclose + Number(topup.processingFee) + Number(topup.extraCash);
  const emi1 = calcEMI(newLoanPrincipal, topup.rate, topup.tenure1);
  const emi2 = calcEMI(newLoanPrincipal, topup.rate, topup.tenure2);
  const outflow1 = emi1 * topup.tenure1;
  const outflow2 = emi2 * topup.tenure2;
  const saving1 = currentTotalEMI - emi1;
  const saving2 = currentTotalEMI - emi2;
  const extraCost1 = outflow1 - currentTotalOutflow;
  const extraCost2 = outflow2 - currentTotalOutflow;

  const maxMonths = Math.min(Math.max(topup.tenure2 || topup.tenure1, ...loans.map(l => Number(l.months))), 120);
  const timeline = Array.from({ length: maxMonths }, (_, i) => {
    const m = i + 1;
    const sq = loans.reduce((s, l) => m <= Number(l.months) ? s + Number(l.emi) : s, 0);
    const entry = { month: m, "Status Quo": sq };
    entry[`${topup.tenure1}M Top-Up`] = m <= topup.tenure1 ? Math.round(emi1) : 0;
    if (showTenure2 && topup.tenure2) entry[`${topup.tenure2}M Top-Up`] = m <= topup.tenure2 ? Math.round(emi2) : 0;
    return entry;
  });

  // SIP Calculations
  const sip1 = saving1 > 0 ? calculateSIPReturns(saving1, sipReturnRate, topup.tenure1) : null;
  const sip2 = saving2 > 0 ? calculateSIPReturns(saving2, sipReturnRate, topup.tenure2) : null;

  const barData = [
    { name: "Status Quo", amount: Math.round(currentTotalOutflow) },
    { name: `${topup.tenure1}M`, amount: Math.round(outflow1) },
    ...(showTenure2 && topup.tenure2 ? [{ name: `${topup.tenure2}M`, amount: Math.round(outflow2) }] : []),
  ];
  const emiBar = [
    { name: "Now", emi: Math.round(currentTotalEMI) },
    { name: `${topup.tenure1}M`, emi: Math.round(emi1) },
    ...(showTenure2 && topup.tenure2 ? [{ name: `${topup.tenure2}M`, emi: Math.round(emi2) }] : []),
  ];

  const addLoan = () => setLoans([...loans, { id: Date.now(), name: `Loan ${loans.length + 1}`, emi: 0, months: 12, preclosure: 0 }]);
  const updateLoan = (id, f, v) => setLoans(loans.map(l => l.id === id ? { ...l, [f]: f === "name" ? v : Number(v) } : l));
  const removeLoan = (id) => setLoans(loans.filter(l => l.id !== id));

  return (
    <div className="calculator-wrapper">
      <div className="calculator-header">
        <div className="header-inner">
          <div className="header-icon">💰</div>
          <div>
            <h1>Loan Consolidation Reality Checker</h1>
            <p>Analyze consolidating multiple loans into one single top-up</p>
          </div>
        </div>
      </div>

      <div className="calculator-main">
        {/* Section 1: Existing Loans */}
        <div className="card">
          <div className="sec-header">
            <div className="sec-title"><span className="badge badge-1">1</span>Your Existing Loans</div>
            <span className="help-icon" onClick={() => setShowHint(showHint === 'loans' ? null : 'loans')}>ℹ️</span>
          </div>
          {showHint === 'loans' && (
            <div className="hint-box">
              💡 <strong>How to fill this:</strong> List each loan you want to combine into ONE. For each loan, add its monthly payment (EMI), how many months are left, and the amount needed to close it immediately (pre-closure).
            </div>
          )}
          <p className="section-desc">📋 Add every loan you plan to pre-close using top-up funds. We'll calculate the total amount needed and compare keeping them vs combining.</p>

          {loans.map(loan => (
            <div className="loan-row" key={loan.id}>
              <div className="loan-grid">
                <div className="field-wrapper">
                  <label>📝 Loan Name <span className="hint-text" title="e.g., Car Loan, Personal Loan, Home Loan">?</span></label>
                  <input type="text" value={loan.name} onChange={e => updateLoan(loan.id, "name", e.target.value)} placeholder="e.g., Car Loan" />
                </div>
                <div className="field-wrapper">
                  <label>💸 Monthly EMI (₹) <span className="hint-text" title="Your current monthly payment">?</span></label>
                  <input type="number" value={loan.emi || ""} onChange={e => updateLoan(loan.id, "emi", e.target.value)} placeholder="e.g., 5000" />
                </div>
                <div className="field-wrapper">
                  <label>📅 Months Left <span className="hint-text" title="How many months are remaining">?</span></label>
                  <input type="number" value={loan.months || ""} onChange={e => updateLoan(loan.id, "months", e.target.value)} placeholder="e.g., 24" />
                </div>
                <div className="field-wrapper">
                  <label>🔓 Pre-closure Amount (₹) <span className="hint-text" title="Amount to close this loan today">?</span></label>
                  <input type="number" value={loan.preclosure || ""} onChange={e => updateLoan(loan.id, "preclosure", e.target.value)} placeholder="e.g., 120000" />
                </div>
                <button className="btn-del" onClick={() => removeLoan(loan.id)} title="Remove this loan">✕</button>
              </div>
              <div className="loan-summary">
                <span>📊 If continue: <strong>{fmt(Number(loan.emi) * Number(loan.months))}</strong></span>
                <span>✔️ Close now: <strong>{fmt(loan.preclosure)}</strong></span>
                {Number(loan.preclosure) < Number(loan.emi) * Number(loan.months) &&
                  <span className="pill pill-green">💰 Save {fmt(Number(loan.emi) * Number(loan.months) - Number(loan.preclosure))}</span>}
              </div>
            </div>
          ))}

          <button className="btn-add" onClick={addLoan}>+ Add Another Loan</button>

          <div className="summary-box loans-summary">
            <div className="summary-header">📊 Your Current Loan Situation</div>
            <div className="summary-content">
              <div className="summary-item">
                <div className="summary-label">💰 Total to Pre-close</div>
                <div className="summary-value">{fmt(totalPreclose)}</div>
                <div className="summary-hint">Total amount needed to close all loans today</div>
              </div>
              <div className="summary-item">
                <div className="summary-label">📅 Current Monthly EMI</div>
                <div className="summary-value">{fmt(currentTotalEMI)}/mo</div>
                <div className="summary-hint">Total you pay every month right now</div>
              </div>
              <div className="summary-item">
                <div className="summary-label">📈 Total Outflow</div>
                <div className="summary-value">{fmt(currentTotalOutflow)}</div>
                <div className="summary-hint">Total you'll pay until all loans finish</div>
              </div>
              <div className="summary-item">
                <div className="summary-label">🎯 Total Loans</div>
                <div className="summary-value">{loans.length}</div>
                <div className="summary-hint">Number of loans to consolidate</div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Top-Up Offer */}
        <div className="card">
          <div className="sec-header">
            <div className="sec-title"><span className="badge badge-2">2</span>Top-Up Offer Details</div>
            <span className="help-icon" onClick={() => setShowHint(showHint === 'topup' ? null : 'topup')}>ℹ️</span>
          </div>
          {showHint === 'topup' && (
            <div className="hint-box">
              💡 <strong>What is a top-up?</strong> It's a new loan the bank offers based on your good repayment history. Use it to pay off your existing loans (pre-closure) + any fees + get extra cash if you want. Result? One simple loan instead of many!
            </div>
          )}
          <p className="section-desc">🤝 Enter the terms of your new loan offer. We'll show what your life looks like if you take it.</p>

          <div className="grid-3">
            <div className="field-wrapper">
              <label>💹 Interest Rate (% p.a.) <span className="hint-text" title="Annual percentage rate for the new loan">?</span></label>
              <input type="number" step="0.1" value={topup.rate} onChange={e => setTopup({ ...topup, rate: Number(e.target.value) })} />
              <small>Lower is better!</small>
            </div>
            <div className="field-wrapper">
              <label>🏦 Processing Fee (₹) <span className="hint-text" title="One-time fee charged by the bank">?</span></label>
              <input type="number" value={topup.processingFee} onChange={e => setTopup({ ...topup, processingFee: Number(e.target.value) })} />
              <small>Usually 2-3% of loan amount</small>
            </div>
            <div className="field-wrapper">
              <label>💵 Extra Cash Bonus (₹) <span className="hint-text" title="Extra money you can get with the loan">?</span></label>
              <input type="number" value={topup.extraCash || ""} onChange={e => setTopup({ ...topup, extraCash: Number(e.target.value) })} placeholder="0 (optional)" />
              <small>Extra funds (optional)</small>
            </div>
          </div>

          <div className="grid-2">
            <div className="field-wrapper">
              <label>⏱️ Tenure Option 1 (months) <span className="hint-text" title="How long to repay the top-up loan">?</span></label>
              <input type="number" value={topup.tenure1} onChange={e => setTopup({ ...topup, tenure1: Number(e.target.value) })} />
              <small>How long to repay (in months)</small>
            </div>
            <div className="field-wrapper">
              <label>⏱️ Tenure Option 2 (months) <span className="hint-text" title="Compare with a different repayment period">?</span></label>
              <div className="label-with-toggle">
                <div className="toggle-wrapper" onClick={() => setShowTenure2(!showTenure2)}>
                  <div className={`toggle ${showTenure2 ? "on" : ""}`} />
                  <span>{showTenure2 ? "Compare" : "Compare disabled"}</span>
                </div>
              </div>
              <input type="number" value={topup.tenure2} onChange={e => setTopup({ ...topup, tenure2: Number(e.target.value) })} disabled={!showTenure2} placeholder="e.g., 72" />
              <small>Compare two options (optional)</small>
            </div>
          </div>

          <div className="loan-composition">
            <div className="comp-label">💼 Your New Loan Will Be:</div>
            <div className="comp-formula">
              <div className="comp-item">
                <span className="comp-icon">🔓</span>
                <span>Pre-closure</span>
                <strong className="comp-val-1">{fmt(totalPreclose)}</strong>
              </div>
              <div className="comp-plus">+</div>
              <div className="comp-item">
                <span className="comp-icon">🏦</span>
                <span>Fees</span>
                <strong className="comp-val-2">{fmt(topup.processingFee)}</strong>
              </div>
              {Number(topup.extraCash) > 0 && (
                <>
                  <div className="comp-plus">+</div>
                  <div className="comp-item">
                    <span className="comp-icon">💵</span>
                    <span>Extra Cash</span>
                    <strong className="comp-val-3">{fmt(topup.extraCash)}</strong>
                  </div>
                </>
              )}
              <div className="comp-equals">=</div>
              <div className="comp-item comp-total-item">
                <span className="comp-icon">📊</span>
                <span>New Loan Size</span>
                <strong className="comp-total">{fmt(newLoanPrincipal)}</strong>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="results-section">
          <div className="results-header">
            <h2>🎯 Here's What Changes</h2>
            <p>Compare what you pay now vs. with a top-up loan</p>
          </div>
          <div className={`results-grid ${showTenure2 && topup.tenure2 ? 'three-cols' : 'two-cols'}`}>
            <div className="metric metric-sq">
              <div className="metric-badge">Status Quo</div>
              <div className="mlabel">You Keep All Loans</div>
              <div className="mval">{fmt(currentTotalOutflow)}</div>
              <div className="msub">Total you'll pay</div>
              <div className="metric-detail">
                <div>EMI: {fmt(currentTotalEMI)}/mo</div>
                <div>{loans.length} separate loans</div>
              </div>
            </div>
            <div className="metric metric-t1">
              <div className="metric-badge green">Option 1</div>
              <div className="mlabel">{topup.tenure1}M Top-Up</div>
              <div className="mval">{fmt(outflow1)}</div>
              <div className="msub">Total outflow</div>
              <div className="metric-detail">
                <div>EMI: {fmt(emi1)}/mo</div>
                <div className={saving1 > 0 ? 'benefit' : 'cost'}>
                  {saving1 > 0 ? `✓ Save ₹${fmt(saving1)}/mo` : `× Cost +₹${fmt(Math.abs(saving1))}/mo`}
                </div>
              </div>
              <div className="pill-wrapper"><span className={extraCost1 > 0 ? "pill pill-red" : "pill pill-green"}>{extraCost1 > 0 ? `+${fmt(extraCost1)} total` : `${fmt(Math.abs(extraCost1))} save total`}</span></div>
            </div>
            {showTenure2 && topup.tenure2 > 0 && (
              <div className="metric metric-t2">
                <div className="metric-badge green">Option 2</div>
                <div className="mlabel">{topup.tenure2}M Top-Up</div>
                <div className="mval">{fmt(outflow2)}</div>
                <div className="msub">Total outflow</div>
                <div className="metric-detail">
                  <div>EMI: {fmt(emi2)}/mo</div>
                  <div className={saving2 > 0 ? 'benefit' : 'cost'}>
                    {saving2 > 0 ? `✓ Save ₹${fmt(saving2)}/mo` : `× Cost +₹${fmt(Math.abs(saving2))}/mo`}
                  </div>
                </div>
                <div className="pill-wrapper"><span className={extraCost2 > 0 ? "pill pill-red" : "pill pill-green"}>{extraCost2 > 0 ? `+${fmt(extraCost2)} total` : `${fmt(Math.abs(extraCost2))} save total`}</span></div>
              </div>
            )}
          </div>
        </div>

        {/* Charts */}
        <div className="charts-section">
          <h2>📊 Visual Comparison</h2>
          <p className="section-desc">See side-by-side how your payments change with a top-up</p>
          <div className="grid-2">
            <div className="card">
              <div className="chart-header">
                <h3>💰 Total Cost Comparison</h3>
                <span className="chart-hint" title="Total amount you'll pay out in total">?</span>
              </div>
              <p className="chart-note">Shows total outflow: how much you pay in total for each option</p>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={barData} barSize={50}>
                  <XAxis dataKey="name" tick={{ fill: "#999", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={fmtK} tick={{ fill: "#999", fontSize: 11 }} axisLine={false} tickLine={false} width={58} />
                  <Tooltip formatter={v => [fmt(v), "Total"]} contentStyle={{ background: "#f5f5f5", border: "1px solid #ddd", borderRadius: 8 }} />
                  <Bar dataKey="amount" radius={[8, 8, 0, 0]}>{barData.map((_, i) => <Cell key={i} fill={BAR_COLORS[i]} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="card">
              <div className="chart-header">
                <h3>📅 Monthly Payment Comparison</h3>
                <span className="chart-hint" title="Your monthly EMI for each option">?</span>
              </div>
              <p className="chart-note">Shows your monthly payment: what you pay every month</p>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={emiBar} barSize={50}>
                  <XAxis dataKey="name" tick={{ fill: "#999", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={fmtK} tick={{ fill: "#999", fontSize: 11 }} axisLine={false} tickLine={false} width={58} />
                  <Tooltip formatter={v => [fmt(v), "Monthly"]} contentStyle={{ background: "#f5f5f5", border: "1px solid #ddd", borderRadius: 8 }} />
                  <Bar dataKey="emi" radius={[8, 8, 0, 0]}>{emiBar.map((_, i) => <Cell key={i} fill={BAR_COLORS[i]} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Timeline Chart */}
        <div className="card timeline-card">
          <div className="chart-header">
            <h3>📈 Month-by-Month Comparison</h3>
            <span className="chart-hint" title="Watch how your payments drop over time">?</span>
          </div>
          <p className="chart-note">Track how much you pay each month over time. Watch how combining loans can change your cash flow!</p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={timeline}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fill: "#999", fontSize: 11 }} axisLine={false} tickLine={false} label={{ value: 'Months', position: 'right', offset: 0 }} />
              <YAxis tickFormatter={fmtK} tick={{ fill: "#999", fontSize: 11 }} axisLine={false} tickLine={false} width={58} label={{ value: 'EMI (₹)', angle: -90, position: 'insideLeft' }} />
              <Tooltip formatter={v => [fmt(v)]} contentStyle={{ background: "#f5f5f5", border: "1px solid #ddd", borderRadius: 8 }} />
              <Legend wrapperStyle={{ color: "#666", fontSize: 12, paddingTop: 16 }} />
              <Line type="stepAfter" dataKey="Status Quo" stroke="#f57f17" strokeWidth={2.5} dot={false} name="Keep All Loans" />
              <Line type="monotone" dataKey={`${topup.tenure1}M Top-Up`} stroke="#1FCC89" strokeWidth={2.5} dot={false} />
              {showTenure2 && topup.tenure2 > 0 && <Line type="monotone" dataKey={`${topup.tenure2}M Top-Up`} stroke="#16a55d" strokeWidth={2.5} dot={false} />}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Reality Check */}
        <div className="card reality-check">
          <div className="reality-header">
            <h3>🧮 What This Means For You</h3>
            <p>Plain English breakdown of each option</p>
          </div>
          <div className="reality-content">
            <div className={`reality-scenario ${showTenure2 && topup.tenure2 ? 'two-cols' : 'one-col'}`}>
              {[[topup.tenure1, emi1, saving1, outflow1, extraCost1], ...(showTenure2 && topup.tenure2 ? [[topup.tenure2, emi2, saving2, outflow2, extraCost2]] : [])].map(([t, emi, sav, out, ec], idx) => (
                <div key={t} className={`scenario-box ${sav > 0 ? 'positive' : 'negative'}`}>
                  <div className="scenario-header">
                    <span className="option-badge">{t}M OPTION</span>
                    <span className="scenario-emoji">{sav > 0 ? '✓' : '!'}</span>
                  </div>
                  <div className="scenario-details">
                    <div className="detail-row">
                      <span className="label">💰 Your monthly payment drops/rises by:</span>
                      <span className={`value ${sav > 0 ? 'positive' : 'negative'}`}>
                        {sav > 0 ? `✓ ${fmt(sav)}/month LESS` : `× ${fmt(Math.abs(sav))}/month MORE`}
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="label">📊 Total cost compared to now:</span>
                      <span className={`value ${ec > 0 ? 'negative' : 'positive'}`}>
                        {ec > 0 ? `× ${fmt(ec)} MORE total` : `✓ ${fmt(Math.abs(ec))} LESS total`}
                      </span>
                    </div>
                    {sav > 0 && (
                      <div className="detail-row highlight">
                        <span className="label">🎁 Your annual savings:</span>
                        <span className="value orange">{fmt(sav * 12)}/year</span>
                      </div>
                    )}
                  </div>
                  <div className="scenario-text">
                    {ec > 0 ? (
                      <p>The top-up will cost you <strong>{fmt(ec)} more in total</strong>, but your monthly budget gets {saving1 > 0 ? 'lighter' : 'heavier'}. Choose this if you need more breathing room now.</p>
                    ) : (
                      <p>This is a <strong>win-win!</strong> You pay less in total AND your monthly payment drops by {fmt(sav)}. No reason not to take it.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="bottom-line">
              <div className="bl-title">💡 Quick Decision Guide:</div>
              <div className="bl-content">
                {extraCost1 > 0 && saving1 > 0
                  ? <p>✓ <strong>Monthly relief matters?</strong> Both options give you {fmt(saving1)}-{saving2 ? fmt(saving2) : fmt(saving1)}/month relief. But Option {extraCost1 > extraCost2 ? '2' : '1'} keeps costs lower.</p>
                  : <p>✓ <strong>Both good!</strong> You save money AND your monthly payment drops. Pick whichever monthly amount feels comfortable.</p>}
                <p>💭 <strong>Not sure?</strong> Talk to your bank. They can explain any hidden terms!</p>
              </div>
            </div>
          </div>
        </div>

        {/* SIP Investment Section */}
        {(saving1 > 0 || saving2 > 0) && (
          <div className="card sip-section">
            <div className="sec-header">
              <div className="sec-title"><span className="badge badge-sip">💡</span>Turn Savings into Wealth</div>
              <span className="help-icon" onClick={() => setShowHint(showHint === 'sip' ? null : 'sip')}>ℹ️</span>
            </div>
            {showHint === 'sip' && (
              <div className="hint-box">
                💡 <strong>What is SIP investing?</strong> Instead of letting your EMI savings sit idle, invest them monthly in mutual funds or stocks. Over time, compound growth can turn that monthly savings into significant wealth! This calculator shows potential returns based on historical market averages.
              </div>
            )}
            <p className="section-desc">📈 Invest your monthly EMI savings into a SIP at your expected return rate. See how much wealth you can build while consolidating your loans.</p>
            
            <div className="sip-controls">
              <div className="sip-slider-wrapper">
                <label>💰 Expected Annual Return Rate (%)</label>
                <div className="slider-container">
                  <input 
                    type="range" 
                    min="5" 
                    max="25" 
                    step="0.5" 
                    value={sipReturnRate}
                    onChange={(e) => setSipReturnRate(Number(e.target.value))}
                    className="sip-slider"
                  />
                  <div className="slider-value">{sipReturnRate}%</div>
                </div>
                <small>Typical stock market returns: 10-12% | Conservative: 5-8% | Aggressive: 15-20%</small>
              </div>
            </div>

            <div className="sip-results-grid">
              {sip1 && (
                <div className="sip-card sip-card-1">
                  <div className="sip-header">
                    <span className="sip-badge">{topup.tenure1}M OPTION</span>
                    <span className="sip-emoji">🎯</span>
                  </div>
                  <div className="sip-content">
                    <div className="sip-row">
                      <span className="sip-label">Monthly Investment</span>
                      <span className="sip-value green">{fmt(saving1)}</span>
                    </div>
                    <div className="sip-row">
                      <span className="sip-label">Total Invested ({topup.tenure1} months)</span>
                      <span className="sip-value">{fmt(sip1.totalInvested)}</span>
                    </div>
                    <div className="sip-row divider">
                      <span className="sip-label">Investment Gains</span>
                      <span className="sip-value gold">{fmt(sip1.gains)}</span>
                    </div>
                    <div className="sip-row highlight">
                      <span className="sip-label">Total Portfolio Value</span>
                      <span className="sip-value-large green">{fmt(sip1.futureValue)}</span>
                    </div>
                  </div>
                  <div className="sip-insight">
                    Your {topup.tenure1}-month SIP at {sipReturnRate}% annual return grows your savings to <strong>{fmt(sip1.futureValue)}</strong>, earning <strong>{fmt(sip1.gains)}</strong> in investment returns!
                  </div>
                </div>
              )}

              {sip2 && (
                <div className="sip-card sip-card-2">
                  <div className="sip-header">
                    <span className="sip-badge">{topup.tenure2}M OPTION</span>
                    <span className="sip-emoji">🚀</span>
                  </div>
                  <div className="sip-content">
                    <div className="sip-row">
                      <span className="sip-label">Monthly Investment</span>
                      <span className="sip-value green">{fmt(saving2)}</span>
                    </div>
                    <div className="sip-row">
                      <span className="sip-label">Total Invested ({topup.tenure2} months)</span>
                      <span className="sip-value">{fmt(sip2.totalInvested)}</span>
                    </div>
                    <div className="sip-row divider">
                      <span className="sip-label">Investment Gains</span>
                      <span className="sip-value gold">{fmt(sip2.gains)}</span>
                    </div>
                    <div className="sip-row highlight">
                      <span className="sip-label">Total Portfolio Value</span>
                      <span className="sip-value-large green">{fmt(sip2.futureValue)}</span>
                    </div>
                  </div>
                  <div className="sip-insight">
                    Your {topup.tenure2}-month SIP at {sipReturnRate}% annual return grows your savings to <strong>{fmt(sip2.futureValue)}</strong>, earning <strong>{fmt(sip2.gains)}</strong> in investment returns!
                  </div>
                </div>
              )}
            </div>

            {sip1 && sip2 && (
              <div className="sip-comparison">
                <div className="comparison-header">📊 SIP Wealth Comparison</div>
                <div className="comparison-items">
                  <div className="comparison-item">
                    <span>Extra months investing (48 more months)</span>
                    <span className="value green">+{fmt(sip2.futureValue - sip1.futureValue)}</span>
                  </div>
                  <div className="comparison-item">
                    <span>Extra gains from longer duration</span>
                    <span className="value gold">+{fmt(sip2.gains - sip1.gains)} returns</span>
                  </div>
                  <div className="comparison-item highlight">
                    <span>Best for wealth building</span>
                    <span className="value green">{topup.tenure2}M Option</span>
                  </div>
                </div>
              </div>
            )}

            <div className="sip-note">
              ⚠️ SIP returns are estimated based on historical market averages. Actual returns may vary. Consider consulting a financial advisor before investing. Past performance doesn't guarantee future results.
            </div>
          </div>
        )}

        <div className="disclaimer">
          All figures are indicative. Actual EMI may vary. Consult your lender before deciding.
        </div>
      </div>
    </div>
  );
}
