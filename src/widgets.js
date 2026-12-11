// -----------------------------------------------------------------------------
// Dashboard widget `heating_status`: outside temperature (live tile), the
// global mode, state and alert level, the rooms, and a refresh button. The
// computed rows come from the snapshot the polls keep up to date.
// -----------------------------------------------------------------------------

import { WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { ALERT_LABELS, MODE_LABELS, STATE_LABELS } from './i18n.js';
import { MODES, STATES } from './gateway.js';
import { refreshAll } from './devices/index.js';
import { hub } from './devices/hub.js';
import { snapshot } from './snapshot.js';

export const HEATING_STATUS_WIDGET = 'heating_status';
const ACTIONS = { REFRESH: 'refresh' };
// A `status` component holds 10 rows at most: 4 global ones, then the rooms.
const MAX_ZONE_ROWS = 6;

const UNKNOWN = { en: 'Unknown', fr: 'Inconnu', de: 'Unbekannt', es: 'Desconocido' };
const ALERT_COLORS = {
  0: WIDGET_COLORS.SUCCESS,
  1: WIDGET_COLORS.INFO,
  2: WIDGET_COLORS.WARNING,
  3: WIDGET_COLORS.DANGER,
};

function connectionRow() {
  if (snapshot.online === undefined) {
    return {
      value: { en: 'Waiting', fr: 'En attente', de: 'Wartet', es: 'En espera' },
      color: WIDGET_COLORS.NEUTRAL,
    };
  }
  return snapshot.online
    ? {
        value: { en: 'Online', fr: 'En ligne', de: 'Online', es: 'En línea' },
        color: WIDGET_COLORS.SUCCESS,
      }
    : {
        value: { en: 'Unreachable', fr: 'Injoignable', de: 'Nicht erreichbar', es: 'Inaccesible' },
        color: WIDGET_COLORS.DANGER,
      };
}

const format = (value) => (typeof value === 'number' ? String(Math.round(value * 10) / 10) : '?');

export function buildContent(gladys) {
  const alert = snapshot.alertLevel;
  const rows = [
    {
      label: { en: 'Gateway', fr: 'Passerelle', de: 'Gateway', es: 'Pasarela' },
      icon: 'wifi',
      ...connectionRow(),
    },
    {
      label: { en: 'Mode', fr: 'Mode', de: 'Modus', es: 'Modo' },
      icon: 'thermometer',
      value: MODE_LABELS[MODES[snapshot.mode]] ?? UNKNOWN,
      color: WIDGET_COLORS.PRIMARY,
    },
    {
      label: { en: 'State', fr: 'État', de: 'Zustand', es: 'Estado' },
      icon: 'activity',
      value: STATE_LABELS[STATES[snapshot.state]] ?? UNKNOWN,
      color: WIDGET_COLORS.PRIMARY,
    },
    {
      label: { en: 'Alerts', fr: 'Alertes', de: 'Meldungen', es: 'Alertas' },
      icon: 'alert-triangle',
      value: ALERT_LABELS[alert] ?? UNKNOWN,
      color: ALERT_COLORS[alert] ?? WIDGET_COLORS.NEUTRAL,
    },
    ...[...snapshot.zones.values()].slice(0, MAX_ZONE_ROWS).map((zone) => ({
      label: zone.name.slice(0, 40),
      icon: 'home',
      value: `${format(zone.temperature)} / ${format(zone.setpoint)} °C`,
      color: WIDGET_COLORS.NEUTRAL,
    })),
  ];
  return {
    // Live tile: follows the published states, no TTL involved.
    ttl_seconds: 120,
    components: [
      {
        type: 'value',
        label: { en: 'Outside', fr: 'Extérieur', de: 'Außen', es: 'Exterior' },
        icon: 'thermometer',
        device_feature: gladys.externalIds(hub.key, 'system').feature('outside-temperature'),
      },
      { type: 'status', items: rows },
      {
        type: 'button',
        label: { en: 'Refresh', fr: 'Rafraîchir', de: 'Aktualisieren', es: 'Actualizar' },
        icon: 'refresh-cw',
        style: 'secondary',
        action: { key: ACTIONS.REFRESH },
      },
    ],
  };
}

export const WIDGETS = {
  [HEATING_STATUS_WIDGET]: {
    async get(gladys) {
      return buildContent(gladys);
    },

    async action(gladys, { actionKey, ...ctx }) {
      if (actionKey !== ACTIONS.REFRESH) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      const refreshed = await refreshAll(gladys, ctx);
      return {
        en: `${refreshed} device(s) refreshed.`,
        fr: `${refreshed} appareil(s) rafraîchi(s).`,
        de: `${refreshed} Gerät(e) aktualisiert.`,
        es: `${refreshed} dispositivo(s) actualizado(s).`,
      };
    },
  },
};

/** Ask the core to re-pull every widget now (after a config change or reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
