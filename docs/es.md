# Rehau Nea Smart

Controla tu suelo radiante Rehau Nea Smart 2.0 desde Gladys, **en local**: sin cuenta Rehau ni nube.

## Instalación

1. Instala en tu red el complemento comunitario [Rehau Neasmart 2.0 Gateway](https://github.com/MatteoManzoni/RehauNeasmart2.0_Gateway). Se conecta al Sysbus (Modbus) de la estación base y lo ofrece como API REST.
2. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
3. Busca **Rehau Nea Smart** y haz clic en **Instalar**.

## Configuración

| Campo                             | Significado                                                                                                                              |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Dirección / puerto de la pasarela | Dirección IP (o nombre de host) y puerto de la API REST de la pasarela (5000 por defecto).                                               |
| Habitaciones                      | Una entrada por habitación como `base.canal:nombre`, separadas por comas, p. ej. `1.1:Salón, 1.2:Dormitorio` (base 1 a 5, canal 1 a 12). |
| Circuitos mezclados               | Número de circuitos mezclados a leer (0 a 3).                                                                                            |
| Intervalo de actualización        | Segundos entre dos lecturas (mínimo 60, 120 por defecto).                                                                                |

El botón **Probar la pasarela** comprueba la conexión. Cambiar las habitaciones vuelve a publicar los dispositivos.

## Dispositivos

- **Rehau Nea Smart** (estación base): modo global (auto, calefacción, refrigeración, calefacción manual, refrigeración manual), estado (normal, reducido, en espera, programa horario, fiesta, vacaciones), temperatura exterior (bruta y filtrada) y nivel de alerta (0 ninguna, 1 aviso, 2 advertencia, 3 error).
- **Un termostato por habitación**: temperatura, humedad, temperatura objetivo y estado.
- **Circuitos mezclados**: bomba, apertura de la válvula mezcladora, temperaturas de ida y de retorno (solo lectura).

El Sysbus no expone la válvula de cada habitación: la integración muestra lo que indica la estación base, no si una válvula está físicamente abierta.

## Escenas y paneles

- **Disparadores**: _Modo de calefacción cambiado_ (filtro por el nuevo modo), _Alerta activada_ (filtro aviso / advertencia / error), _Pasarela inaccesible_. Se disparan ante un cambio, nunca en la primera lectura tras un arranque.
- **Acciones**: _Ajustar el modo de calefacción_, _Ajustar la consigna de una habitación_ (5 a 30 °C), _Actualizar la calefacción_.
- **Widget** _Estado de la calefacción_: temperatura exterior, conexión de la pasarela, modo, estado, alertas, las habitaciones (temperatura / consigna) y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abre una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-rehau-nea-smart/issues).
