// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`). Fields arrive resolved; the
// resolved object holds the declared `outputs`. Throwing fails this action
// only. Scene TRIGGERS are fired by the devices (src/devices/hub.js and the
// poller of src/devices/index.js).
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { MODE_CODES } from './gateway.js';
import { findBlueprintByDevice, refreshAll } from './devices/index.js';
import { SETPOINT_MAX, SETPOINT_MIN } from './devices/zone.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  async set_global_mode(gladys, { fields, gateway }) {
    const code = MODE_CODES[fields.mode];
    if (!code) {
      throw new Error(`Unknown mode "${fields.mode}"`);
    }
    logger.info(`Scene action set_global_mode <- ${fields.mode}`);
    await gateway.setMode(code);
    return { applied: true };
  },

  async set_zone_setpoint(gladys, { fields, gateway, config }) {
    const blueprint = findBlueprintByDevice(gladys, config, { external_id: fields.device });
    if (!blueprint?.address) {
      throw new Error('The chosen device is not a room thermostat');
    }
    const temperature = Number(fields.temperature);
    if (!(temperature >= SETPOINT_MIN && temperature <= SETPOINT_MAX)) {
      throw new Error(`The target temperature must be between ${SETPOINT_MIN} and ${SETPOINT_MAX}`);
    }
    logger.info(`Scene action set_zone_setpoint <- ${blueprint.key} = ${temperature}`);
    await gateway.setZone(blueprint.address.base, blueprint.address.zone, {
      setpoint: temperature,
    });
    return { applied: true };
  },

  async refresh_now(gladys, ctx) {
    return { refreshed: await refreshAll(gladys, ctx) };
  },
};
