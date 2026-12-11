// Texts shown by the code (widget rows, action messages), in the four languages
// of the manifest. The core picks the language of the viewer.

export const MODE_LABELS = {
  auto: { en: 'Automatic', fr: 'Automatique', de: 'Automatik', es: 'Automático' },
  heating: { en: 'Heating', fr: 'Chauffage', de: 'Heizen', es: 'Calefacción' },
  cooling: { en: 'Cooling', fr: 'Refroidissement', de: 'Kühlen', es: 'Refrigeración' },
  manual_heating: {
    en: 'Manual heating',
    fr: 'Chauffage manuel',
    de: 'Manuelles Heizen',
    es: 'Calefacción manual',
  },
  manual_cooling: {
    en: 'Manual cooling',
    fr: 'Refroidissement manuel',
    de: 'Manuelles Kühlen',
    es: 'Refrigeración manual',
  },
};

export const STATE_LABELS = {
  normal: { en: 'Normal', fr: 'Normal', de: 'Normal', es: 'Normal' },
  reduced: { en: 'Reduced', fr: 'Réduit', de: 'Abgesenkt', es: 'Reducido' },
  standby: { en: 'Standby', fr: 'Veille', de: 'Standby', es: 'En espera' },
  time_program: {
    en: 'Time program',
    fr: 'Programme horaire',
    de: 'Zeitprogramm',
    es: 'Programa horario',
  },
  party: { en: 'Party', fr: 'Fête', de: 'Party', es: 'Fiesta' },
  holiday: { en: 'Holiday', fr: 'Absence', de: 'Urlaub', es: 'Vacaciones' },
};

export const ALERT_LABELS = {
  0: { en: 'None', fr: 'Aucune', de: 'Keine', es: 'Ninguna' },
  1: { en: 'Hint', fr: 'Information', de: 'Hinweis', es: 'Aviso' },
  2: { en: 'Warning', fr: 'Avertissement', de: 'Warnung', es: 'Advertencia' },
  3: { en: 'Error', fr: 'Erreur', de: 'Fehler', es: 'Error' },
};
