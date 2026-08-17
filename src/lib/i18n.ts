/**
 * Lightweight dictionary i18n. English is fully wired; Swahili, French and
 * Hausa carry the navigation + landing strings as working stubs so the
 * language switcher is real rather than decorative.
 */

export const LOCALES = ['en', 'sw', 'fr', 'ha'] as const;
export type Locale = (typeof LOCALES)[number];

export const LOCALE_LABELS: Record<Locale, { label: string; native: string }> = {
  en: { label: 'EN', native: 'English' },
  sw: { label: 'SW', native: 'Kiswahili' },
  fr: { label: 'FR', native: 'Français' },
  ha: { label: 'HA', native: 'Hausa' },
};

const en = {
  'nav.features': 'Features',
  'nav.how': 'How it works',
  'nav.login': 'Log in',
  'nav.signup': 'Get Started',
  'nav.dashboard': 'Dashboard',
  'nav.chat': 'Chat',
  'nav.profile': 'Profile',
  'nav.logout': 'Log out',

  'hero.headline': 'Know Your Harvest Before It Happens',
  'hero.sub': 'AI-powered yield forecasting for African smallholder farmers',
  'hero.cta.primary': 'Get Started',
  'hero.cta.ghost': 'See How It Works',

  'features.title': 'Built around your season',
  'features.sub': 'Three tools that turn field knowledge into a plan you can act on.',
  'features.yield.title': 'Yield Prediction',
  'features.yield.body':
    'Forecast tonnage per hectare from your crop calendar, farm size and local conditions — before the rains commit you.',
  'features.weather.title': 'Weather Advisory',
  'features.weather.body':
    'Season-aware guidance on planting windows, dry spells and storm risk, in the language you farm in.',
  'features.chat.title': 'AI Chat',
  'features.chat.body':
    'Ask an agronomist that already knows your farm, your crops and the month you are standing in.',

  'how.title': 'Three steps to your forecast',
  'how.sub': 'No sensors. No subscription. A phone and five minutes.',
  'how.step1.title': 'Tell us your farm',
  'how.step1.body': 'Country, region, farm size — and the crops you plant each season.',
  'how.step2.title': 'We read the season',
  'how.step2.body': 'Your calendar meets weather and yield data from your region.',
  'how.step3.title': 'Act on the forecast',
  'how.step3.body': 'Get a yield number, a risk read, and an AI advisor on call.',

  'footer.tagline': 'Yield forecasting built for smallholder farms.',
  'footer.built': 'Built at Carnegie Mellon University Africa',
  'footer.rights': 'All rights reserved.',
} as const;

export type MessageKey = keyof typeof en;

const sw: Partial<Record<MessageKey, string>> = {
  'nav.features': 'Vipengele',
  'nav.how': 'Jinsi inavyofanya kazi',
  'nav.login': 'Ingia',
  'nav.signup': 'Anza Sasa',
  'nav.dashboard': 'Dashibodi',
  'nav.chat': 'Mazungumzo',
  'nav.profile': 'Wasifu',
  'nav.logout': 'Toka',
  'hero.headline': 'Jua Mavuno Yako Kabla Hayajafika',
  'hero.sub': 'Utabiri wa mavuno kwa wakulima wadogo wa Afrika',
  'hero.cta.primary': 'Anza Sasa',
  'hero.cta.ghost': 'Ona Jinsi Inavyofanya Kazi',
  'features.title': 'Imejengwa kulingana na msimu wako',
  'features.yield.title': 'Utabiri wa Mavuno',
  'features.weather.title': 'Ushauri wa Hali ya Hewa',
  'features.chat.title': 'Mazungumzo ya AI',
  'how.title': 'Hatua tatu hadi utabiri wako',
  'footer.built': 'Imejengwa katika Chuo Kikuu cha Carnegie Mellon Afrika',
};

const fr: Partial<Record<MessageKey, string>> = {
  'nav.features': 'Fonctionnalités',
  'nav.how': 'Comment ça marche',
  'nav.login': 'Connexion',
  'nav.signup': 'Commencer',
  'nav.dashboard': 'Tableau de bord',
  'nav.chat': 'Discussion',
  'nav.profile': 'Profil',
  'nav.logout': 'Déconnexion',
  'hero.headline': 'Connaissez Votre Récolte Avant Qu’elle N’arrive',
  'hero.sub': 'Prévision des rendements par IA pour les petits exploitants africains',
  'hero.cta.primary': 'Commencer',
  'hero.cta.ghost': 'Voir comment ça marche',
  'features.title': 'Conçu autour de votre saison',
  'features.yield.title': 'Prévision de Rendement',
  'features.weather.title': 'Conseil Météo',
  'features.chat.title': 'Discussion IA',
  'how.title': 'Trois étapes vers votre prévision',
  'footer.built': 'Développé à Carnegie Mellon University Africa',
};

const ha: Partial<Record<MessageKey, string>> = {
  'nav.features': 'Fasaloli',
  'nav.how': 'Yadda yake aiki',
  'nav.login': 'Shiga',
  'nav.signup': 'Fara Yanzu',
  'nav.dashboard': 'Dashboard',
  'nav.chat': 'Tattaunawa',
  'nav.profile': 'Bayanan Martaba',
  'nav.logout': 'Fita',
  'hero.headline': 'San Girbinka Kafin Ya Zo',
  'hero.sub': 'Hasashen amfanin gona ta AI don ƙananan manoma na Afirka',
  'hero.cta.primary': 'Fara Yanzu',
  'hero.cta.ghost': 'Duba Yadda Yake Aiki',
  'features.title': 'An gina shi bisa lokacin noma naka',
  'features.yield.title': 'Hasashen Amfanin Gona',
  'features.weather.title': 'Shawarar Yanayi',
  'features.chat.title': 'Tattaunawa da AI',
  'how.title': 'Matakai uku zuwa hasashenka',
  'footer.built': 'An gina shi a Carnegie Mellon University Africa',
};

const DICTIONARIES: Record<Locale, Partial<Record<MessageKey, string>>> = { en, sw, fr, ha };

/** Falls back to English for any key a stub locale has not translated yet. */
export function translate(locale: Locale, key: MessageKey): string {
  return DICTIONARIES[locale]?.[key] ?? en[key] ?? key;
}
