import { u } from '../site';
import { catalog, encodeConfig, proposeConfig, type WallInput } from './engine';

export interface Preset {
  id: string;
  title: string;
  text: string;
  input: WallInput;
}

// Starting points linked from the B2C pages ("Felhasználás → Privát ügyfél").
export const presets: Preset[] = [
  {
    id: 'garazs',
    title: 'Garázs',
    text: 'Szerszámok, dobozok, kerti eszközök – mély, közepes teherbírású polcok.',
    input: { wallWidth: 3000, height: 2000, depth: 500, levels: 5, load: 'S2' },
  },
  {
    id: 'gumi',
    title: 'Gumiabroncs-tárolás',
    text: 'Két garnitúra kerék kényelmes, ritkább polcszintekkel.',
    input: { wallWidth: 1400, height: 1800, depth: 400, levels: 3, load: 'S2' },
  },
  {
    id: 'pince',
    title: 'Pince / tároló',
    text: 'Szezonális dobozok, befőttek – horganyzott acél, nem fél a párától.',
    input: { wallWidth: 2000, height: 1800, depth: 400, levels: 5, load: 'S1' },
  },
  {
    id: 'kamra',
    title: 'Kamra',
    text: 'Keskeny, sok polcszintes kialakítás élelmiszereknek.',
    input: { wallWidth: 1500, height: 2000, depth: 300, levels: 6, load: 'S1' },
  },
];

export const presetHref = (p: Preset) =>
  u(`/polckalkulator?${encodeConfig(proposeConfig(p.input, catalog))}`);
