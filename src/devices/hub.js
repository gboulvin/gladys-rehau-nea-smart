// -----------------------------------------------------------------------------
// Device type: BASE STATION (the whole installation).
// Global mode and state, outside temperature, alert level. Fires the
// `heating_mode_changed` and `alert_raised` scene triggers.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { MODES } from '../gateway.js';
import { snapshot } from '../snapshot.js';

export const DEVICE_TYPE = 'base-station';
// One installation per gateway: the gateway exposes no serial number.
const PLATFORM_DEVICE_ID = 'system';

export const HEATING_MODE_CHANGED_TRIGGER = 'heating_mode_changed';
export const ALERT_RAISED_TRIGGER = 'alert_raised';
export const ALERT_LEVELS = { 1: 'hint', 2: 'warning', 3: 'error' };

const FEATURE = {
  MODE: 'mode',
  STATE: 'state',
  OUTSIDE: 'outside-temperature',
  OUTSIDE_FILTERED: 'filtered-outside-temperature',
  ALERT: 'alert-level',
};

// 3 error > 2 warning > 1 hint > 0 nothing.
export function alertLevel({ error_present, warnings_present, hints_present }) {
  if (error_present) return 3;
  if (warnings_present) return 2;
  return hints_present ? 1 : 0;
}

const sensor = (feature, name, extra) => ({
  name,
  external_id: feature,
  read_only: true,
  has_feedback: false,
  ...extra,
});

export const hub = {
  key: DEVICE_TYPE,
  sceneTriggers: [HEATING_MODE_CHANGED_TRIGGER, ALERT_RAISED_TRIGGER],

  deviceExternalId: (gladys) => gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device,

  buildDevice(gladys) {
    const { device, feature } = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    const temperature = {
      category: DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
      type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
      unit: DEVICE_FEATURE_UNITS.CELSIUS,
      min: -50,
      max: 60,
      keep_history: true,
    };
    return {
      name: 'Rehau Nea Smart',
      external_id: device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        {
          // 1 auto, 2 heating, 3 cooling, 4 manual heating, 5 manual cooling
          name: 'Mode',
          external_id: feature(FEATURE.MODE),
          category: DEVICE_FEATURE_CATEGORIES.THERMOSTAT,
          type: DEVICE_FEATURE_TYPES.THERMOSTAT.MODE,
          min: 1,
          max: 5,
          read_only: false,
          has_feedback: true,
        },
        {
          // 1 normal, 2 reduced, 3 standby, 4 time program, 5 party, 6 holiday
          name: 'Operating state',
          external_id: feature(FEATURE.STATE),
          category: DEVICE_FEATURE_CATEGORIES.THERMOSTAT,
          type: DEVICE_FEATURE_TYPES.THERMOSTAT.PRESET,
          min: 1,
          max: 6,
          read_only: false,
          has_feedback: true,
        },
        sensor(feature(FEATURE.OUTSIDE), 'Outside temperature', temperature),
        sensor(feature(FEATURE.OUTSIDE_FILTERED), 'Filtered outside temperature', temperature),
        sensor(feature(FEATURE.ALERT), 'Alert level', {
          // 0 none, 1 hint, 2 warning, 3 error
          category: DEVICE_FEATURE_CATEGORIES.RISK,
          type: DEVICE_FEATURE_TYPES.RISK.INTEGER,
          min: 0,
          max: 3,
          keep_history: true,
        }),
      ],
    };
  },

  async onPoll(gladys, { gateway }) {
    const { device, feature } = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    const [{ mode }, { state }, outside, notifications] = await Promise.all([
      gateway.getMode(),
      gateway.getState(),
      gateway.getOutside(),
      gateway.getNotifications(),
    ]);
    const level = alertLevel(notifications);

    await gladys.publishStates([
      { device_feature_external_id: feature(FEATURE.MODE), state: mode },
      { device_feature_external_id: feature(FEATURE.STATE), state },
      { device_feature_external_id: feature(FEATURE.OUTSIDE), state: outside.outside_temperature },
      {
        device_feature_external_id: feature(FEATURE.OUTSIDE_FILTERED),
        state: outside.filtered_outside_temperature,
      },
      { device_feature_external_id: feature(FEATURE.ALERT), state: level },
    ]);

    // Triggers fire on a CHANGE only, never on the first reading after a start.
    const previous = { mode: snapshot.mode, alertLevel: snapshot.alertLevel };
    snapshot.mode = mode;
    snapshot.state = state;
    snapshot.alertLevel = level;
    if (previous.mode !== undefined && previous.mode !== mode && MODES[mode]) {
      await gladys.publishSceneEvent(HEATING_MODE_CHANGED_TRIGGER, { device, mode: MODES[mode] });
    }
    if (previous.alertLevel !== undefined && level > previous.alertLevel) {
      await gladys.publishSceneEvent(ALERT_RAISED_TRIGGER, { device, level: ALERT_LEVELS[level] });
    }
  },

  async onSetValue(gladys, { feature, value, gateway }) {
    const { feature: featureId } = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    if (feature.external_id === featureId(FEATURE.MODE)) {
      await gateway.setMode(Number(value));
    } else if (feature.external_id === featureId(FEATURE.STATE)) {
      await gateway.setState(Number(value));
    } else {
      throw new Error(`Feature ${feature.external_id} is read-only`);
    }
  },
};
