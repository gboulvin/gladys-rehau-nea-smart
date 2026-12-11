// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the manifest
// `config_schema` and fetched by the SDK (`gladys.getConfig()`,
// `gladys.onConfigUpdated()`). This module gives the defaults (they mirror the
// manifest ones, a test checks it) and turns the raw values into usable ones.
// -----------------------------------------------------------------------------

export const DEFAULT_CONFIG = {
  gateway_host: '',
  // Port of the gateway REST API (the add-on's own option, not Modbus).
  gateway_port: 5000,
  // "base.channel:name" entries, comma separated. Empty: no room thermostat.
  zones: '',
  // Number of mixed circuits (heating groups with a mixing valve) to read.
  mixed_groups: 0,
  // Seconds between two reads. Gladys polls at most once a minute: slower
  // intervals are applied by skipping polls (see createPoller).
  poll_frequency: 120,
};

// Limits of the Nea Smart 2.0 Sysbus: 5 base stations, 12 channels each.
export const MAX_BASES = 5;
export const MAX_ZONES_PER_BASE = 12;
export const MAX_MIXED_GROUPS = 3;

/**
 * Parse the `zones` setting: "1.1:Living room, 1.2:Bedroom, 2.1".
 * Invalid or duplicated entries are ignored (the form cannot validate them).
 * @param {string} raw
 * @returns {{ base: number, zone: number, name: string, id: string }[]}
 */
export function parseZones(raw) {
  const zones = [];
  const seen = new Set();
  for (const entry of String(raw ?? '').split(/[,;\n]/)) {
    const match = entry.trim().match(/^(\d+)\.(\d+)\s*(?::\s*(.+))?$/);
    if (!match) {
      continue;
    }
    const base = Number(match[1]);
    const zone = Number(match[2]);
    const id = `${base}-${zone}`;
    if (base < 1 || base > MAX_BASES || zone < 1 || zone > MAX_ZONES_PER_BASE || seen.has(id)) {
      continue;
    }
    seen.add(id);
    zones.push({ base, zone, id, name: match[3]?.trim() || `Zone ${base}.${zone}` });
  }
  return zones;
}

/**
 * Merge the user config with the defaults and force the types (a form can
 * hand numbers over as strings).
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const number = (key) => {
    const value = Number(raw[key] ?? DEFAULT_CONFIG[key]);
    return Number.isFinite(value) ? value : DEFAULT_CONFIG[key];
  };
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    gateway_host: String(raw.gateway_host ?? DEFAULT_CONFIG.gateway_host)
      .trim()
      .replace(/^https?:\/\//, '')
      .replace(/\/+$/, ''),
    gateway_port: number('gateway_port'),
    zones: String(raw.zones ?? DEFAULT_CONFIG.zones),
    mixed_groups: Math.min(Math.max(Math.trunc(number('mixed_groups')), 0), MAX_MIXED_GROUPS),
    poll_frequency: number('poll_frequency'),
  };
}
