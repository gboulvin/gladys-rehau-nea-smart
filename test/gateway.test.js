import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GatewayError, createGateway } from '../src/gateway.js';

const reply = (status, body) => async () => new Response(JSON.stringify(body), { status });

test('reads a zone from the gateway REST API', async () => {
  const seen = [];
  const gateway = createGateway({ gateway_host: 'gw.local', gateway_port: 5000 }, async (url) => {
    seen.push(url);
    return new Response(JSON.stringify({ temperature: 20 }));
  });
  assert.deepEqual(await gateway.getZone(1, 2), { temperature: 20 });
  assert.equal(seen[0], 'http://gw.local:5000/zones/1/2');
});

test('writes as JSON and accepts the empty 202 answer', async () => {
  let request;
  const gateway = createGateway({ gateway_host: 'gw', gateway_port: 80 }, async (url, options) => {
    request = { url, ...options };
    return new Response(null, { status: 202 });
  });
  assert.deepEqual(await gateway.setZone(1, 1, { setpoint: 21 }), {});
  assert.equal(request.method, 'POST');
  assert.equal(request.body, '{"setpoint":21}');
});

test('an HTTP error, a network failure and a missing host are GatewayErrors', async () => {
  const config = { gateway_host: 'gw', gateway_port: 80 };
  await assert.rejects(createGateway(config, reply(400, {})).getMode(), GatewayError);
  await assert.rejects(
    createGateway(config, async () => {
      throw new TypeError('fetch failed');
    }).getMode(),
    /unreachable/,
  );
  await assert.rejects(
    createGateway({ gateway_host: '' }, reply(200, {})).getMode(),
    /not configured/,
  );
});
