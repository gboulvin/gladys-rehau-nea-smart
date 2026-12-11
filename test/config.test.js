import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_CONFIG, normalizeConfig, parseZones } from '../src/config.js';

test('normalizeConfig returns the defaults without argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig cleans the host and coerces numbers from a form', () => {
  const config = normalizeConfig({
    gateway_host: ' http://192.168.1.50/ ',
    gateway_port: '8099',
    mixed_groups: '9',
    poll_frequency: 'abc',
  });
  assert.equal(config.gateway_host, '192.168.1.50');
  assert.equal(config.gateway_port, 8099);
  assert.equal(config.mixed_groups, 3, 'capped to the 3 circuits of the system');
  assert.equal(config.poll_frequency, DEFAULT_CONFIG.poll_frequency);
});

test('parseZones reads base.channel:name entries and ignores the invalid ones', () => {
  const zones = parseZones('1.1:Living room, 2.12, 6.1:Nope, 1.13:Nope, bad, 1.1:Again');
  assert.deepEqual(
    zones.map((z) => [z.id, z.name]),
    [
      ['1-1', 'Living room'],
      ['2-12', 'Zone 2.12'],
    ],
  );
  assert.deepEqual(parseZones(''), []);
});
