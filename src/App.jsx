import { useState } from "react";

const rupees = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

function calcEmi(P, annualRate, months) {
  const r = annualRate / 12 / 100;
  if (r === 0) return P / months;
  const x = Math.pow(1 + r, months);
  return (P * r * x) / (x - 1);
}

// year wise breakup of principal / interest paid
function yearlySchedule(P, annualRate, months, emi) {
  const r = annualRate / 12 / 100;
  let balance = P;
  const rows = [];

  for (let m = 1; m <= months; m++) {
    const interest = balance * r;
    const principal = emi - interest;
    balance -= principal;

    const year = Math.ceil(m / 12);
    if (!rows[year - 1]) rows[year - 1] = { year, principal: 0, interest: 0, balance: 0 };
    rows[year - 1].principal += principal;
    rows[year - 1].interest += interest;
    rows[year - 1].balance = Math.max(balance, 0);
  }
  return rows;
}

export default function App() {
  const [amount, setAmount] = useState(500000);
  const [rate, setRate] = useState(10.5);
  const [years, setYears] = useState(5);
  const [showTable, setShowTable] = useState(false);

  const P = Number(amount);
  const R = Number(rate);
  const months = Number(years) * 12;
  const valid = P > 0 && R >= 0 && months > 0;

  const emi = valid ? calcEmi(P, R, months) : 0;
  const total = emi * months;
  const interest = total - P;

  return (
    <div className="wrap">
      <h1>EMI Calculator</h1>
      <p className="sub">Enter loan details to calculate monthly EMI.</p>

      <div className="box">
        <div className="field">
          <label htmlFor="amt">Loan Amount</label>
          <div className="with-unit">
            <span>₹</span>
            <input id="amt" type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <input type="range" min="10000" max="5000000" step="10000" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="rate">Interest Rate</label>
          <div className="with-unit">
            <input id="rate" type="number" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} />
            <span>% p.a.</span>
          </div>
          <input type="range" min="1" max="25" step="0.1" value={rate} onChange={(e) => setRate(e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="yrs">Tenure</label>
          <div className="with-unit">
            <input id="yrs" type="number" value={years} onChange={(e) => setYears(e.target.value)} />
            <span>years</span>
          </div>
          <input type="range" min="1" max="30" value={years} onChange={(e) => setYears(e.target.value)} />
        </div>
      </div>

      {valid ? (
        <>
          <div className="box result">
            <div className="emi">
              Monthly EMI
              <strong>{rupees(emi)}</strong>
            </div>
            <table className="summary">
              <tbody>
                <tr><td>Principal amount</td><td>{rupees(P)}</td></tr>
                <tr><td>Total interest</td><td>{rupees(interest)}</td></tr>
                <tr className="bold"><td>Total payable</td><td>{rupees(total)}</td></tr>
              </tbody>
            </table>
          </div>

          <button className="link" onClick={() => setShowTable(!showTable)}>
            {showTable ? "Hide" : "Show"} year-wise breakup
          </button>

          {showTable && (
            <table className="schedule">
              <thead>
                <tr><th>Year</th><th>Principal</th><th>Interest</th><th>Balance</th></tr>
              </thead>
              <tbody>
                {yearlySchedule(P, R, months, emi).map((row) => (
                  <tr key={row.year}>
                    <td>{row.year}</td>
                    <td>{rupees(row.principal)}</td>
                    <td>{rupees(row.interest)}</td>
                    <td>{rupees(row.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      ) : (
        <p className="err">Please enter valid values.</p>
      )}
    </div>
  );
}
