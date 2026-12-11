// -----------------------------------------------------------------------------
// Device type: MIXED CIRCUIT (heating group with a mixing valve and a pump).
// Read-only: pump, valve opening, flow and return temperatures.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'mixed-group';

const FEATURE = { PUMP: 'pump', VALVE: 'valve-opening', FLOW: 'flow', RETURN: 'return' };

export function mixedGroupBlueprint(group) {
  const ids = (gladys) => gladys.externalIds(DEVICE_TYPE, String(group));
  const temperature = {
    category: DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
    type: DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
    unit: DEVICE_FEATURE_UNITS.CELSIUS,
    min: 0,
    max: 100,
    read_only: true,
    has_feedback: false,
    keep_history: true,
  };
  return {
    key: `${DEVICE_TYPE}-${group}`,
    deviceExternalId: (gladys) => ids(gladys).device,

    buildDevice(gladys) {
      const { device, feature } = ids(gladys);
      return {
        name: `Mixed circuit ${group}`,
        external_id: device,
        should_poll: true,
        poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
        features: [
          {
            name: 'Pump',
            external_id: feature(FEATURE.PUMP),
            category: DEVICE_FEATURE_CATEGORIES.SWITCH,
            type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
            min: 0,
            max: 1,
            read_only: true,
            has_feedback: false,
          },
          {
            name: 'Mixing valve opening',
            external_id: feature(FEATURE.VALVE),
            category: DEVICE_FEATURE_CATEGORIES.SWITCH,
            type: DEVICE_FEATURE_TYPES.SWITCH.DIMMER,
            unit: DEVICE_FEATURE_UNITS.PERCENT,
            min: 0,
            max: 100,
            read_only: true,
            has_feedback: false,
            keep_history: true,
          },
          { name: 'Flow temperature', external_id: feature(FEATURE.FLOW), ...temperature },
          { name: 'Return temperature', external_id: feature(FEATURE.RETURN), ...temperature },
        ],
      };
    },

    async onPoll(gladys, { gateway }) {
      const { feature } = ids(gladys);
      const data = await gateway.getMixedGroup(group);
      await gladys.publishStates([
        { device_feature_external_id: feature(FEATURE.PUMP), state: data.pump_state ? 1 : 0 },
        {
          device_feature_external_id: feature(FEATURE.VALVE),
          state: data.mixing_valve_opening_percentage,
        },
        { device_feature_external_id: feature(FEATURE.FLOW), state: data.flow_temperature },
        { device_feature_external_id: feature(FEATURE.RETURN), state: data.return_temperature },
      ]);
    },
  };
}
