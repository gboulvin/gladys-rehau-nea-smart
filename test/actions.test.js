import { test } from 'node:test';
import assert from 'node:assert/strict';
import { testGateway } from '../src/actions.js';

test('test_gateway answers in the four languages', async () => {
  for (const registers of [true, false]) {
    const message = await testGateway({
      health: async () => ({ registers_receiving_updates: registers }),
    });
    for (const lang of ['en', 'fr', 'de', 'es']) {
      assert.ok(message[lang]);
    }
  }
});

test('test_gateway fails with the gateway error when it is unreachable', async () => {
  await assert.rejects(
    testGateway({
      health: async () => {
        throw new Error('Gateway unreachable');
      },
    }),
    /unreachable/,
  );
});
