# Rehau Nea Smart

Control your Rehau Nea Smart 2.0 underfloor heating from Gladys, **locally**: no Rehau account, no cloud.

## Installation

1. Install the community add-on [Rehau Neasmart 2.0 Gateway](https://github.com/MatteoManzoni/RehauNeasmart2.0_Gateway) on your network. It connects to the Sysbus (Modbus) of the base station and serves it as a REST API.
2. In Gladys, open **Integrations**, then the external integrations store.
3. Search for **Rehau Nea Smart** and click **Install**.

## Configuration

| Field                  | Meaning                                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Gateway address / port | IP address (or host name) and REST API port of the gateway (5000 by default).                                                   |
| Rooms                  | One entry per room as `base.channel:name`, comma separated, e.g. `1.1:Living room, 1.2:Bedroom` (base 1 to 5, channel 1 to 12). |
| Mixed circuits         | Number of mixed circuits to read (0 to 3).                                                                                      |
| Refresh interval       | Seconds between two readings (60 minimum, 120 by default).                                                                      |

Use the **Test the gateway** button to check the connection. Changing the rooms re-publishes the devices.

## Devices

- **Rehau Nea Smart** (base station): global mode (auto, heating, cooling, manual heating, manual cooling), operating state (normal, reduced, standby, time program, party, holiday), outside temperature (raw and filtered) and alert level (0 none, 1 hint, 2 warning, 3 error).
- **One thermostat per room**: temperature, humidity, target temperature and operating state.
- **Mixed circuits**: pump, mixing valve opening, flow and return temperatures (read-only).

The Sysbus does not expose the valve of each room: the integration shows what the base station reports, not whether a valve is physically open.

## Scenes and dashboards

- **Triggers**: _Heating mode changed_ (filter on the new mode), _Alert raised_ (filter on hint / warning / error), _Gateway unreachable_. They fire on a change, never on the first reading after a start.
- **Actions**: _Set the heating mode_, _Set a room target temperature_ (5 to 30 °C), _Refresh the heating_.
- **Widget** _Heating status_: outside temperature, gateway connection, mode, state, alerts, the rooms (temperature / target) and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-rehau-nea-smart/issues).
