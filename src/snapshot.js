// Last values read from the gateway. The poll of each device fills it, the
// dashboard widget reads it, and the scene triggers are detected by comparing
// a new reading with it. Lost on restart: the first poll only re-fills it.
export const snapshot = {
  online: undefined, // undefined until the first request, then true / false
  mode: undefined,
  state: undefined,
  alertLevel: undefined, // 0 none, 1 hint, 2 warning, 3 error
  zones: new Map(), // zone id -> { name, temperature, setpoint }
};

export function resetSnapshot() {
  snapshot.online = undefined;
  snapshot.mode = undefined;
  snapshot.state = undefined;
  snapshot.alertLevel = undefined;
  snapshot.zones.clear();
}
