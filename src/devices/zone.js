// -----------------------------------------------------------------------------
// Device type: ROOM THERMOSTAT (one per configured zone "base.channel").
// Temperature, humidity, target temperature and operating state of one room.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { snapshot } from '../snapshot.js';

export const DEVICE_TYPE = 'zone';
export const SETPOINT_MIN = 5;
export const SETPOINT_MAX = 30;

const FEATURE = {
  TEMPERATURE: 'temperature',
  HUMIDITY: 'humidity',
  SETPOINT: 'setpoint',
  STATE: 'state',
};

export function zoneBlueprint({ base, zone, id, name }) {
  const ids = (gladys) => gladys.externalIds(DEVICE_TYPE, id);
  return {
    key: `${DEVICE_TYPE}-${id}`,
    address: { base, zone },
    deviceExternalId: (gladys) => ids(gladys).device,

    buildDevice(gladys) {
      const { device, feature } = ids(gladys);
      return {
        name,
        external_id: device,
        should_poll: true,
        poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
        features: [
          {
            name: 'Temperature',
            external_id: feature(FEATURE.TEMPERATURE),
            category: DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
            type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
            unit: DEVICE_FEATURE_UNITS.CELSIUS,
            min: -20,
            max: 60,
            read_only: true,
            has_feedback: false,
            keep_history: true,
          },
          {
            name: 'Humidity',
            external_id: feature(FEATURE.HUMIDITY),
            category: DEVICE_FEATURE_CATEGORIES.HUMIDITY_SENSOR,
            type: DEVICE_FEATURE_TYPES.SENSOR.INTEGER,
            unit: DEVICE_FEATURE_UNITS.PERCENT,
            min: 0,
            max: 100,
            read_only: true,
            has_feedback: false,
            keep_history: true,
          },
          {
            name: 'Target temperature',
            external_id: feature(FEATURE.SETPOINT),
            category: DEVICE_FEATURE_CATEGORIES.THERMOSTAT,
            type: DEVICE_FEATURE_TYPES.THERMOSTAT.TARGET_TEMPERATURE,
            unit: DEVICE_FEATURE_UNITS.CELSIUS,
            min: SETPOINT_MIN,
            max: SETPOINT_MAX,
            read_only: false,
            has_feedback: true,
            keep_history: true,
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
        ],
      };
    },

    async onPoll(gladys, { gateway }) {
      const { feature } = ids(gladys);
      const data = await gateway.getZone(base, zone);
      snapshot.zones.set(id, { name, temperature: data.temperature, setpoint: data.setpoint });
      await gladys.publishStates([
        { device_feature_external_id: feature(FEATURE.TEMPERATURE), state: data.temperature },
        { device_feature_external_id: feature(FEATURE.HUMIDITY), state: data.relative_humidity },
        { device_feature_external_id: feature(FEATURE.SETPOINT), state: data.setpoint },
        { device_feature_external_id: feature(FEATURE.STATE), state: data.state },
      ]);
    },

    async onSetValue(gladys, { feature, value, gateway }) {
      const { feature: featureId } = ids(gladys);
      if (feature.external_id === featureId(FEATURE.SETPOINT)) {
        await gateway.setZone(base, zone, { setpoint: Number(value) });
      } else if (feature.external_id === featureId(FEATURE.STATE)) {
        await gateway.setZone(base, zone, { state: Number(value) });
      } else {
        throw new Error(`Feature ${feature.external_id} is read-only`);
      }
    },
  };
}
