// Manifest `actions`: buttons of the Configuration screen.

/** `test_gateway`: ask the gateway for its health and say what came back. */
export async function testGateway(gateway) {
  const health = await gateway.health();
  if (health.registers_receiving_updates === false) {
    return {
      en: 'The gateway answers, but receives no data from the base station yet.',
      fr: 'La passerelle répond, mais ne reçoit encore aucune donnée de la base.',
      de: 'Das Gateway antwortet, empfängt aber noch keine Daten von der Basisstation.',
      es: 'La pasarela responde, pero aún no recibe datos de la estación base.',
    };
  }
  return {
    en: 'Gateway reachable and receiving data from the base station.',
    fr: 'Passerelle joignable et données reçues de la base.',
    de: 'Gateway erreichbar und empfängt Daten von der Basisstation.',
    es: 'Pasarela accesible y recibiendo datos de la estación base.',
  };
}
