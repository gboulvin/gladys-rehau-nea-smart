// -----------------------------------------------------------------------------
// Client of the Rehau Neasmart 2.0 Gateway, the community add-on that reads the
// base station's Sysbus (Modbus RTU) and serves it as a REST API on the home
// network: the same one the Home Assistant integration talks to. Everything
// stays local, no Rehau account or cloud is involved.
//
// Routes used: GET /health, GET|POST /zones/<base>/<zone>, GET|POST /mode,
// GET|POST /state, GET /outsidetemperature, GET /notifications,
// GET /mixedgroups/<n>. Temperatures are already decoded to °C by the gateway.
// -----------------------------------------------------------------------------

const REQUEST_TIMEOUT_MS = 8000;

// Values of the global mode and of the zone / global state registers.
export const MODES = {
  1: 'auto',
  2: 'heating',
  3: 'cooling',
  4: 'manual_heating',
  5: 'manual_cooling',
};
export const STATES = {
  1: 'normal',
  2: 'reduced',
  3: 'standby',
  4: 'time_program',
  5: 'party',
  6: 'holiday',
};

export class GatewayError extends Error {}

/**
 * @param {{ gateway_host: string, gateway_port: number }} config
 * @param {typeof fetch} [fetchImpl] injected by the tests (they never hit the network)
 */
export function createGateway(config, fetchImpl = fetch) {
  const baseUrl = `http://${config.gateway_host}:${config.gateway_port}`;

  async function request(path, options = {}) {
    if (!config.gateway_host) {
      throw new GatewayError('The gateway address is not configured');
    }
    let response;
    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        ...options,
        headers: options.body ? { 'Content-Type': 'application/json' } : undefined,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch (err) {
      throw new GatewayError(`Gateway unreachable (${err.message})`);
    }
    if (!response.ok) {
      throw new GatewayError(`Gateway answered HTTP ${response.status} on ${path}`);
    }
    const text = await response.text();
    return text ? JSON.parse(text) : {};
  }

  const post = (path, body) => request(path, { method: 'POST', body: JSON.stringify(body) });

  return {
    health: () => request('/health'),
    getZone: (base, zone) => request(`/zones/${base}/${zone}`),
    setZone: (base, zone, values) => post(`/zones/${base}/${zone}`, values),
    getMode: () => request('/mode'),
    setMode: (mode) => post('/mode', { mode }),
    getState: () => request('/state'),
    setState: (state) => post('/state', { state }),
    getOutside: () => request('/outsidetemperature'),
    getNotifications: () => request('/notifications'),
    getMixedGroup: (group) => request(`/mixedgroups/${group}`),
  };
}

// Reverse lookups, for the scene fields that carry the readable key.
export const MODE_CODES = Object.fromEntries(
  Object.entries(MODES).map(([code, key]) => [key, Number(code)]),
);
