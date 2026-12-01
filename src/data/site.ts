/**
 * Zentrale Unternehmensdaten – Quelle: bestehende Website www.kaminfachmann.com
 * (Startseite, Kontakt, Team, Impressum). Hier pflegen, nicht in den Seiten.
 */
export const company = {
  brand: 'Tiroler Kaminfachmann',
  owner: 'Matthias Kerschbaumer',
  ownerTitle: 'Bezirks-Rauchfangkehrermeister',
  legalName: 'Tiroler Kaminfachmann Matthias Kerschbaumer',
  street: 'Laubichl 121 T3',
  zip: '6290',
  city: 'Mayrhofen',
  region: 'Tirol',
  country: 'AT',
  area: 'Zillertal',
  phoneDisplay: '0664 260 72 47',
  phoneHref: 'tel:+436642607247',
  phoneIntl: '+43 664 260 72 47',
  email: 'info@kaminfachmann.com',
  uid: 'ATU74480812',
  court: 'Zell am Ziller',
  url: 'https://www.kaminfachmann.com',
};

export const nav = [
  { href: '/', label: 'Startseite' },
  { href: '/kamin-rauchfang/', label: 'Kamin & Rauchfang' },
  { href: '/brandschutz/', label: 'Brandschutz' },
  { href: '/feuerloescher/', label: 'Feuerlöscher' },
  { href: '/team/', label: 'Team' },
  { href: '/kontakt/', label: 'Kontakt' },
];

export const legalNav = [
  { href: '/impressum/', label: 'Impressum' },
  { href: '/datenschutz/', label: 'Datenschutz' },
];

export type Person = { first: string; last: string; role: string };

/** Team laut www.kaminfachmann.com/team-rauchfangkehrermeister/ */
export const team: { group: string; people: Person[] }[] = [
  {
    group: 'Geschäftsführung',
    people: [
      { first: 'Matthias', last: 'Kerschbaumer', role: 'Juniorchef · Bezirks-Rauchfangkehrermeister' },
      { first: 'Valentin', last: 'Kerschbaumer', role: 'Seniorchef' },
    ],
  },
  {
    group: 'Büro',
    people: [
      { first: 'Milena', last: 'Kerschbaumer', role: 'Büro' },
      { first: 'Julia', last: 'Tischner', role: 'Büro' },
    ],
  },
  {
    group: 'Rauchfangkehrer',
    people: [
      { first: 'Josef', last: 'Geisler', role: 'Rauchfangkehrer' },
      { first: 'Christian', last: 'Eberharter', role: 'Rauchfangkehrer' },
      { first: 'Franz', last: 'Pfister', role: 'Rauchfangkehrer' },
    ],
  },
  {
    group: 'Brandschutz & Feuerlöscher',
    people: [{ first: 'Benni', last: 'Neuhauser', role: 'Brandschutz · Feuerlöscher' }],
  },
  {
    group: 'Ausbildung',
    people: [
      { first: 'Kilian', last: 'Heim', role: 'Lehrling' },
      { first: 'Sandra', last: 'Pfister', role: 'Lehrling' },
    ],
  },
];

export const teamSize = team.reduce((n, g) => n + g.people.length, 0);
