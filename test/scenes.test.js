import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { buildBlueprints } from '../src/devices/index.js';
import { config, fakeGateway, resetSnapshot } from '../support/test-helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const declaredOutputs = (key) =>
  manifest.scene_actions.find((a) => a.key === key).outputs.map((o) => o.key);

const run = (name, fields, gateway = fakeGateway()) => {
  resetSnapshot();
  const gladys = createFakeGladys();
  return SCENE_ACTIONS[name](gladys, { fields, gateway, config }).then((outputs) => ({
    outputs,
    gateway,
    gladys,
  }));
};

test('set_global_mode writes the mode code and returns the declared output', async () => {
  const { outputs, gateway } = await run('set_global_mode', { mode: 'cooling' });
  assert.deepEqual(gateway.calls, [['setMode', 3]]);
  assert.deepEqual(Object.keys(outputs), declaredOutputs('set_global_mode'));
  await assert.rejects(run('set_global_mode', { mode: 'nope' }), /Unknown mode/);
});

test('set_zone_setpoint writes the setpoint of the chosen room', async () => {
  const gladys = createFakeGladys();
  const device = buildBlueprints(config)[2].deviceExternalId(gladys);
  const { outputs, gateway } = await run('set_zone_setpoint', { device, temperature: 22 });
  assert.deepEqual(gateway.calls, [['setZone', 1, 2, { setpoint: 22 }]]);
  assert.deepEqual(Object.keys(outputs), declaredOutputs('set_zone_setpoint'));
});

test('set_zone_setpoint refuses a non-room device and an out-of-range value', async () => {
  const gladys = createFakeGladys();
  const [hub, zone] = buildBlueprints(config);
  await assert.rejects(
    run('set_zone_setpoint', { device: hub.deviceExternalId(gladys), temperature: 20 }),
    /not a room/,
  );
  await assert.rejects(
    run('set_zone_setpoint', { device: zone.deviceExternalId(gladys), temperature: 45 }),
    /between/,
  );
});

test('refresh_now reads every device and reports how many', async () => {
  const { outputs, gladys } = await run('refresh_now', {});
  assert.deepEqual(outputs, { refreshed: 4 });
  assert.deepEqual(Object.keys(outputs), declaredOutputs('refresh_now'));
  assert.ok(gladys.fake.states.length > 0);
});
