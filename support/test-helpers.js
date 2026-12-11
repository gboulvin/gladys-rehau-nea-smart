import { normalizeConfig } from '../src/config.js';
import { resetSnapshot } from '../src/snapshot.js';

export const config = normalizeConfig({
  gateway_host: '192.168.1.50',
  zones: '1.1:Living room, 1.2:Bedroom',
  mixed_groups: 1,
});

/** A gateway double: answers from `data`, records the writes, can be put offline. */
export function fakeGateway(overrides = {}) {
  const calls = [];
  const gateway = {
    calls,
    offline: false,
    data: {
      mode: { mode: 2 },
      state: { state: 1 },
      outside: { outside_temperature: 4.5, filtered_outside_temperature: 5 },
      notifications: { hints_present: false, warnings_present: false, error_present: false },
      zone: { state: 1, setpoint: 21, temperature: 19.5, relative_humidity: 48 },
      mixed: {
        pump_state: 1,
        mixing_valve_opening_percentage: 40,
        flow_temperature: 33.5,
        return_temperature: 29,
      },
      ...overrides,
    },
  };
  const read = (key) => async () => {
    if (gateway.offline) throw new Error('Gateway unreachable');
    return gateway.data[key];
  };
  const write =
    (name) =>
    async (...args) => {
      calls.push([name, ...args]);
      return {};
    };
  Object.assign(gateway, {
    health: async () => ({ status: 'ok', registers_receiving_updates: true }),
    getMode: read('mode'),
    getState: read('state'),
    getOutside: read('outside'),
    getNotifications: read('notifications'),
    getZone: read('zone'),
    getMixedGroup: read('mixed'),
    setMode: write('setMode'),
    setState: write('setState'),
    setZone: write('setZone'),
  });
  return gateway;
}

export { resetSnapshot };
