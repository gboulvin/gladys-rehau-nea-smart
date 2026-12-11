// -----------------------------------------------------------------------------
// Device registry.
//
// The catalog depends on the configuration (which zones the user declared, how
// many mixed circuits): `buildBlueprints(config)` returns the current one.
// Each blueprint exposes:
//   - key, deviceExternalId(gladys), buildDevice(gladys): discovery payload
//   - onPoll(gladys, { gateway, config })       : read the gateway, publish states
//   - onSetValue(gladys, { feature, value, gateway }) (optional): user command
//   - sceneTriggers (optional): the manifest `scene_triggers` keys it fires
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { parseZones } from '../config.js';
import { snapshot } from '../snapshot.js';
import { hub } from './hub.js';
import { zoneBlueprint } from './zone.js';
import { mixedGroupBlueprint } from './mixedGroup.js';

export const GATEWAY_OFFLINE_TRIGGER = 'gateway_offline';

// Every scene trigger key the code fires: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = [...hub.sceneTriggers, GATEWAY_OFFLINE_TRIGGER];

export function buildBlueprints(config) {
  return [
    hub,
    ...parseZones(config.zones).map(zoneBlueprint),
    ...Array.from({ length: config.mixed_groups }, (_, index) => mixedGroupBlueprint(index + 1)),
  ];
}

export function buildDiscoveredDevices(gladys, config) {
  return buildBlueprints(config).map((bp) => bp.buildDevice(gladys));
}

export function findBlueprintByDevice(gladys, config, device) {
  return buildBlueprints(config).find((bp) => bp.deviceExternalId(gladys) === device.external_id);
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 120 s interval does not slip to 180 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

// Read one blueprint and keep the online flag. The `gateway_offline` trigger
// fires once, on the transition from reachable to unreachable.
async function readBlueprint(gladys, blueprint, ctx) {
  try {
    await blueprint.onPoll(gladys, ctx);
  } catch (err) {
    if (snapshot.online === true) {
      snapshot.online = false;
      await gladys.publishSceneEvent(GATEWAY_OFFLINE_TRIGGER, {}).catch(() => {});
    } else if (snapshot.online === undefined) {
      snapshot.online = false;
    }
    throw err;
  }
  snapshot.online = true;
}

/**
 * Create the `onPoll` dispatcher: route the poll to the owner blueprint, at the
 * refresh interval the user chose (`poll_frequency`, in seconds). Gladys polls
 * once a minute at most, so slower intervals skip the polls in between.
 * Resolves `true` when the device was read, `false` when the poll was skipped.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, ctx) {
    const blueprint = findBlueprintByDevice(gladys, ctx.config, device);
    if (!blueprint || typeof blueprint.onPoll !== 'function') {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < ctx.config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await readBlueprint(gladys, blueprint, ctx);
    lastReads.set(device.external_id, now);
    return true;
  };
}

/**
 * Read every device now, whatever the refresh interval (scene action and
 * widget button). Resolves the number of devices read successfully.
 */
export async function refreshAll(gladys, ctx) {
  const results = await Promise.allSettled(
    buildBlueprints(ctx.config).map((bp) => readBlueprint(gladys, bp, ctx)),
  );
  return results.filter((result) => result.status === 'fulfilled').length;
}
