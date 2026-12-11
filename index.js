// -----------------------------------------------------------------------------
// Entry point of the Rehau Nea Smart integration. SDK wiring only: the handlers
// are registered BEFORE connect(), the logic lives in src/.
//
// The integration talks to the Rehau Neasmart 2.0 Gateway on the local network
// (see src/gateway.js). The environment variables GLADYS_HOST_API_URL,
// GLADYS_INTEGRATION_TOKEN and GLADYS_INTEGRATION_SELECTOR are read by the SDK.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { normalizeConfig } from './src/config.js';
import { createGateway } from './src/gateway.js';
import {
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from './src/devices/index.js';
import { testGateway } from './src/actions.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

let config = normalizeConfig();
let gateway = createGateway(config);

// What the handlers get: always the CURRENT gateway and config (hot reload).
const context = () => ({ gateway, config });

function applyConfig(raw) {
  config = normalizeConfig(raw);
  gateway = createGateway(config);
}

const publishDevices = () =>
  gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered devices');
  await publishDevices();
});

gladys.onSetValue(async (device, feature, value) => {
  logger.info(`onSetValue <- ${feature.external_id} = ${value}`);
  const blueprint = findBlueprintByDevice(gladys, config, device);
  if (!blueprint || typeof blueprint.onSetValue !== 'function') {
    // Throwing makes the SDK acknowledge the failure to Gladys.
    throw new Error(`No command handler for ${device.external_id}`);
  }
  await blueprint.onSetValue(gladys, { device, feature, value, gateway });
});

const pollDevice = createPoller();
gladys.onPoll(async (device) => {
  if (!(await pollDevice(gladys, device, context()))) {
    logger.debug(`onPoll skipped (not due) for ${device.external_id}`);
  }
});

// Configuration screen button.
gladys.onAction('test_gateway', () => testGateway(gateway));

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, ...context() }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, ...context() }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, ...context() }),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  applyConfig(newConfig);
  // The zones and circuits come from the config: publish the new catalog
  // (idempotent, upsert by external_id).
  await publishDevices();
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    applyConfig(await gladys.getConfig());
    await publishDevices();
    refreshWidgets(gladys);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Initialization failed, check the integration logs.',
        fr: "L'initialisation a échoué, consultez les logs de l'intégration.",
        de: 'Initialisierung fehlgeschlagen, siehe die Logs der Integration.',
        es: 'La inicialización falló, consulta los registros de la integración.',
      })
      .catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the Rehau Nea Smart integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
