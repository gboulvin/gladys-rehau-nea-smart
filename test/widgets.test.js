import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, refreshAll } from '../src/devices/index.js';
import { HEATING_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { config, fakeGateway, resetSnapshot } from '../support/test-helpers.js';

const widget = WIDGETS[HEATING_STATUS_WIDGET];

async function content({ filled = true } = {}) {
  resetSnapshot();
  const gladys = createFakeGladys();
  const gateway = fakeGateway();
  if (filled) await refreshAll(gladys, { gateway, config });
  return { gladys, gateway, content: await widget.get(gladys, { config, gateway }) };
}

test('the content is valid, before and after the first reading', async () => {
  assert.deepEqual(validateWidgetContent((await content()).content), []);
  assert.deepEqual(validateWidgetContent((await content({ filled: false })).content), []);
});

test('the rows show the rooms and the live tile targets a published feature', async () => {
  const { gladys, content: c } = await content();
  const rows = c.components.find((x) => x.type === 'status').items;
  assert.ok(rows.some((r) => r.value === '19.5 / 21 °C'));
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tile = c.components.find((x) => x.device_feature);
  assert.ok(featureIds.has(tile.device_feature));
});

test('the refresh button refreshes the devices and answers a short toast', async () => {
  const { gladys, gateway, content: c } = await content({ filled: false });
  const { action } = c.components.find((x) => x.type === 'button');
  const toast = await widget.action(gladys, {
    actionKey: action.key,
    params: {},
    settings: {},
    config,
    gateway,
  });
  assert.match(toast.en, /^4 device/);
  assert.ok(toast.en.length <= 200);
  await assert.rejects(
    widget.action(gladys, { actionKey: 'x', params: {}, settings: {}, config, gateway }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const gladys = createFakeGladys();
  refreshWidgets(gladys);
  assert.deepEqual(gladys.fake.widgetRefreshes, Object.keys(WIDGETS));
});
