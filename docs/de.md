# Rehau Nea Smart

Steuern Sie Ihre Rehau Nea Smart 2.0 Fußbodenheizung aus Gladys, **lokal**: kein Rehau-Konto, keine Cloud.

## Installation

1. Installieren Sie das Community-Add-on [Rehau Neasmart 2.0 Gateway](https://github.com/MatteoManzoni/RehauNeasmart2.0_Gateway) in Ihrem Netzwerk. Es verbindet sich mit dem Sysbus (Modbus) der Basisstation und stellt ihn als REST-API bereit.
2. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
3. Suchen Sie **Rehau Nea Smart** und klicken Sie auf **Installieren**.

## Konfiguration

| Feld                     | Bedeutung                                                                                                                                    |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Gateway-Adresse / Port   | IP-Adresse (oder Hostname) und Port der REST-API des Gateways (standardmäßig 5000).                                                          |
| Räume                    | Ein Eintrag pro Raum als `Basis.Kanal:Name`, durch Komma getrennt, z. B. `1.1:Wohnzimmer, 1.2:Schlafzimmer` (Basis 1 bis 5, Kanal 1 bis 12). |
| Mischerkreise            | Anzahl der auszulesenden Mischerkreise (0 bis 3).                                                                                            |
| Aktualisierungsintervall | Sekunden zwischen zwei Abfragen (mindestens 60, standardmäßig 120).                                                                          |

Mit der Schaltfläche **Gateway testen** prüfen Sie die Verbindung. Eine Änderung der Räume veröffentlicht die Geräte neu.

## Geräte

- **Rehau Nea Smart** (Basisstation): globaler Modus (Automatik, Heizen, Kühlen, manuelles Heizen, manuelles Kühlen), Zustand (normal, abgesenkt, Standby, Zeitprogramm, Party, Urlaub), Außentemperatur (roh und gefiltert) und Meldungsstufe (0 keine, 1 Hinweis, 2 Warnung, 3 Fehler).
- **Ein Thermostat pro Raum**: Temperatur, Luftfeuchtigkeit, Solltemperatur und Zustand.
- **Mischerkreise**: Pumpe, Öffnung des Mischventils, Vor- und Rücklauftemperatur (nur lesend).

Der Sysbus liefert nicht das Ventil jedes Raums: Die Integration zeigt, was die Basisstation meldet, nicht ob ein Ventil physisch offen ist.

## Szenen und Dashboards

- **Auslöser**: _Heizmodus geändert_ (Filter auf den neuen Modus), _Meldung ausgelöst_ (Filter Hinweis / Warnung / Fehler), _Gateway nicht erreichbar_. Sie lösen bei einer Änderung aus, nie bei der ersten Abfrage nach einem Start.
- **Aktionen**: _Heizmodus einstellen_, _Solltemperatur eines Raums setzen_ (5 bis 30 °C), _Heizung aktualisieren_.
- **Widget** _Heizungsstatus_: Außentemperatur, Gateway-Verbindung, Modus, Zustand, Meldungen, die Räume (Temperatur / Soll) und eine Schaltfläche zum Aktualisieren.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-rehau-nea-smart/issues).
