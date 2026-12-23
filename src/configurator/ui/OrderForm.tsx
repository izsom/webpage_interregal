import { useState, type SubmitEvent } from 'react';
import { site, u } from '../../site';
import { encodeConfig, type Calculation, type Config } from '../engine';
import { configSummary, partsText, type Customer } from '../order';

interface Props {
  config: Config;
  calc: Calculation;
}

type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent' } | { kind: 'error'; errors: string[] };

const empty: Customer = {
  name: '',
  email: '',
  phone: '',
  address: '',
  delivery: 'pickup',
  note: '',
  consent: false,
};

export default function OrderForm({ config, calc }: Props) {
  const [c, setC] = useState<Customer>(empty);
  const [website, setWebsite] = useState(''); // honeypot
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const set = <K extends keyof Customer>(k: K, v: Customer[K]) => setC((p) => ({ ...p, [k]: v }));

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus({ kind: 'sending' });
    try {
      const res = await fetch(u('/api/order-request'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ query: encodeConfig(config), customer: c, website }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok) setStatus({ kind: 'sent' });
      else setStatus({ kind: 'error', errors: body.errors ?? ['Az ajánlatkérés küldése nem sikerült.'] });
    } catch {
      setStatus({ kind: 'error', errors: ['Nincs kapcsolat a szerverrel.'] });
    }
  };

  // Fallback when the function is unreachable: open the visitor's mail client with everything filled in.
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent('Polckalkulátor ajánlatkérés')}&body=${encodeURIComponent(
    `${configSummary(config)}\n\n${partsText(calc)}\n\nKonfiguráció: ${typeof window !== 'undefined' ? window.location.href : ''}\n\nNév:\nTelefon:\n`,
  )}`;

  if (status.kind === 'sent') {
    return (
      <section className="order no-print" id="ajanlatkeres" aria-live="polite">
        <h2>Köszönjük, megkaptuk!</h2>
        <p>
          A visszaigazolást elküldtük a(z) <strong>{c.email}</strong> címre. Munkatársunk hamarosan
          jelentkezik a pontos árral és a szállítási lehetőségekkel.
        </p>
      </section>
    );
  }

  return (
    <section className="order no-print" id="ajanlatkeres" aria-labelledby="order-title">
      <h2 id="order-title">Ajánlatkérés / megrendelés</h2>
      <p className="muted">
        Fizetni most nem kell. Elküldjük a pontos ajánlatot szállítással, és csak elfogadás után
        rendel.
      </p>

      <form onSubmit={submit} noValidate={false}>
        <div className="grid-2">
          <label>
            Név*
            <input required autoComplete="name" value={c.name} onChange={(e) => set('name', e.target.value)} />
          </label>
          <label>
            Telefon*
            <input required type="tel" autoComplete="tel" value={c.phone} onChange={(e) => set('phone', e.target.value)} />
          </label>
          <label>
            E-mail*
            <input required type="email" autoComplete="email" value={c.email} onChange={(e) => set('email', e.target.value)} />
          </label>
        </div>

        <fieldset className="radio-row">
          <legend>Átvétel</legend>
          <label>
            <input type="radio" name="delivery" checked={c.delivery === 'pickup'} onChange={() => set('delivery', 'pickup')} />
            Személyes átvétel ({site.pickupLocations.map((l) => l.split(',')[0]).join(' / ')})
          </label>
          <label>
            <input type="radio" name="delivery" checked={c.delivery === 'delivery'} onChange={() => set('delivery', 'delivery')} />
            Házhoz szállítás
          </label>
        </fieldset>

        {c.delivery === 'delivery' && (
          <label>
            Szállítási cím*
            <input required autoComplete="street-address" value={c.address} onChange={(e) => set('address', e.target.value)} />
          </label>
        )}

        <label>
          Megjegyzés
          <textarea rows={3} value={c.note} onChange={(e) => set('note', e.target.value)} />
        </label>

        <label className="hp" aria-hidden="true">
          Weboldal
          <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
        </label>

        <label className="check">
          <input type="checkbox" required checked={c.consent} onChange={(e) => set('consent', e.target.checked)} />
          <span>
            Elolvastam és elfogadom az <a href={u('/adatkezeles')}>adatkezelési tájékoztatót</a>.*
          </span>
        </label>

        {status.kind === 'error' && (
          <div className="form-error" role="alert">
            <ul>
              {status.errors.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
            <p>
              Küldje el e-mailben: <a href={mailto}>{site.email}</a>, vagy hívjon:{' '}
              <a href={site.phoneHref}>{site.phone}</a>
            </p>
          </div>
        )}

        <button className="btn btn-primary" type="submit" disabled={!calc.ok || status.kind === 'sending'}>
          {status.kind === 'sending' ? 'Küldés…' : 'Ajánlatkérés elküldése'}
        </button>
        {!calc.ok && <p className="muted">Előbb javítsa a pirossal jelölt hibákat.</p>}
      </form>
    </section>
  );
}
