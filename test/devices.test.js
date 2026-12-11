import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  GATEWAY_OFFLINE_TRIGGER,
  buildBlueprints,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
  refreshAll,
} from '../src/devices/index.js';
import { ALERT_RAISED_TRIGGER, HEATING_MODE_CHANGED_TRIGGER, hub } from '../src/devices/hub.js';
import { snapshot } from '../src/snapshot.js';
import { config, fakeGateway, resetSnapshot } from '../support/test-helpers.js';

const setup = () => {
  resetSnapshot();
  return { gladys: createFakeGladys(), gateway: fakeGateway() };
};

test('the catalog follows the config: base station, rooms, mixed circuits', () => {
  assert.equal(buildBlueprints(config).length, 1 + 2 + 1);
  assert.equal(buildBlueprints({ ...config, zones: '', mixed_groups: 0 }).length, 1);
});

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
});

test('every feature carries the columns Gladys needs to create it', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      for (const column of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(feature[column], undefined, `${feature.external_id}: ${column}`);
      }
    }
  }
});

test('external ids are unique and routed back to their blueprint', () => {
  const gladys = createFakeGladys();
  const devices = buildDiscoveredDevices(gladys, config);
  const ids = devices.map((d) => d.external_id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) {
    assert.ok(findBlueprintByDevice(gladys, config, { external_id: id }));
  }
  assert.equal(findBlueprintByDevice(gladys, config, { external_id: 'nope' }), undefined);
});

test('a room poll publishes its four values', async () => {
  const { gladys, gateway } = setup();
  const [, zone] = buildBlueprints(config);
  await zone.onPoll(gladys, { gateway, config });
  assert.deepEqual(
    gladys.fake.states.map((s) => s.state),
    [19.5, 48, 21, 1],
  );
  assert.equal(snapshot.zones.get('1-1').setpoint, 21);
});

test('a mixed circuit poll publishes pump, valve and temperatures', async () => {
  const { gladys, gateway } = setup();
  const mixed = buildBlueprints(config).at(-1);
  await mixed.onPoll(gladys, { gateway, config });
  assert.deepEqual(
    gladys.fake.states.map((s) => s.state),
    [1, 40, 33.5, 29],
  );
});

test('the room commands go to the gateway, a read-only feature is refused', async () => {
  const { gladys, gateway } = setup();
  const [, zone] = buildBlueprints(config);
  const features = Object.fromEntries(zone.buildDevice(gladys).features.map((f) => [f.name, f]));
  await zone.onSetValue(gladys, { feature: features['Target temperature'], value: 22.5, gateway });
  await zone.onSetValue(gladys, { feature: features['Operating state'], value: 5, gateway });
  assert.deepEqual(gateway.calls, [
    ['setZone', 1, 1, { setpoint: 22.5 }],
    ['setZone', 1, 1, { state: 5 }],
  ]);
  await assert.rejects(
    zone.onSetValue(gladys, { feature: features.Temperature, value: 1, gateway }),
  );
});

test('the base station commands set the global mode and state', async () => {
  const { gladys, gateway } = setup();
  const features = Object.fromEntries(hub.buildDevice(gladys).features.map((f) => [f.name, f]));
  await hub.onSetValue(gladys, { feature: features.Mode, value: 3, gateway });
  await hub.onSetValue(gladys, { feature: features['Operating state'], value: 6, gateway });
  assert.deepEqual(gateway.calls, [
    ['setMode', 3],
    ['setState', 6],
  ]);
});

test('triggers fire on a change only, never on the first reading', async () => {
  const { gladys, gateway } = setup();
  await hub.onPoll(gladys, { gateway });
  assert.equal(gladys.fake.sceneEvents.length, 0);

  gateway.data.mode = { mode: 3 };
  gateway.data.notifications = {
    hints_present: false,
    warnings_present: true,
    error_present: false,
  };
  await hub.onPoll(gladys, { gateway });
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => [e.key, e.data.mode ?? e.data.level]),
    [
      [HEATING_MODE_CHANGED_TRIGGER, 'cooling'],
      [ALERT_RAISED_TRIGGER, 'warning'],
    ],
  );

  await hub.onPoll(gladys, { gateway });
  assert.equal(gladys.fake.sceneEvents.length, 2, 'unchanged values fire nothing');

  gateway.data.notifications = {
    hints_present: true,
    warnings_present: false,
    error_present: false,
  };
  await hub.onPoll(gladys, { gateway });
  assert.equal(gladys.fake.sceneEvents.length, 2, 'a lower alert level is not a new alert');
});

test('gateway_offline fires once when a working gateway stops answering', async () => {
  const { gladys, gateway } = setup();
  const ctx = { gateway, config };
  const device = { external_id: hub.deviceExternalId(gladys) };
  const poll = createPoller();
  assert.equal(await poll(gladys, device, ctx), true);
  gateway.offline = true;
  assert.equal(await refreshAll(gladys, ctx), 0);
  assert.deepEqual(
    gladys.fake.sceneEvents.map((e) => e.key),
    [GATEWAY_OFFLINE_TRIGGER],
  );
  assert.equal(snapshot.online, false);
  await refreshAll(gladys, ctx);
  assert.equal(gladys.fake.sceneEvents.length, 1, 'no repeat while it stays down');
  gateway.offline = false;
  await refreshAll(gladys, ctx);
  assert.equal(snapshot.online, true);
});

test('the poller reads a device at the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 0 });
  const { gladys, gateway } = setup();
  const device = { external_id: hub.deviceExternalId(gladys) };
  const poll = createPoller();
  const ctx = { gateway, config: { ...config, poll_frequency: 300 } };
  assert.equal(await poll(gladys, device, ctx), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, device, ctx), false);
  t.mock.timers.tick(240_000);
  assert.equal(await poll(gladys, device, ctx), true);
});
