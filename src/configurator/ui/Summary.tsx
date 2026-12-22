import { useState } from 'react';
import type { Calculation } from '../engine';
import { huf } from '../order';

interface Props {
  calc: Calculation;
  placeholder: boolean;
}

export default function Summary({ calc, placeholder }: Props) {
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Másolja ki a linket:', window.location.href);
    }
  };

  return (
    <section className="summary" aria-labelledby="summary-title">
      <h2 id="summary-title">Alkatrészlista és ár</h2>
      {placeholder && (
        <p className="notice">
          Az árak és cikkszámok jelenleg <strong>tesztadatok</strong>, nem valós árak.
        </p>
      )}

      {calc.lines.length > 0 ? (
        <div className="table-wrap">
          <table className="parts">
            <thead>
              <tr>
                <th scope="col">Megnevezés</th>
                <th scope="col" className="num">Db</th>
                <th scope="col" className="num">Nettó egységár</th>
                <th scope="col" className="num">Nettó összesen</th>
              </tr>
            </thead>
            <tbody>
              {calc.lines.map((l) => (
                <tr key={l.sku}>
                  <td>
                    {l.name}
                    <span className="sku">{l.sku}</span>
                  </td>
                  <td className="num">{l.qty}</td>
                  <td className="num">{huf(l.unitNet)}</td>
                  <td className="num">{huf(l.totalNet)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" colSpan={3}>Nettó</th>
                <td className="num">{huf(calc.totals.net)}</td>
              </tr>
              <tr>
                <th scope="row" colSpan={3}>ÁFA (27%)</th>
                <td className="num">{huf(calc.totals.vat)}</td>
              </tr>
              <tr className="gross">
                <th scope="row" colSpan={3}>Bruttó végösszeg</th>
                <td className="num">{huf(calc.totals.gross)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      ) : (
        <p className="muted">Még nincs összeállított polc.</p>
      )}

      <p className="fineprint">
        Tájékoztató ár, a szállítási díjat nem tartalmazza. A végleges árat ajánlatkérés után
        visszaigazoljuk.
      </p>

      <div className="actions no-print">
        <button type="button" className="btn btn-ghost" onClick={() => window.print()}>
          Nyomtatás / PDF
        </button>
        <button type="button" className="btn btn-ghost" onClick={copyLink}>
          {copied ? 'Link másolva ✓' : 'Link másolása'}
        </button>
      </div>
    </section>
  );
}
