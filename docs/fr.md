# Rehau Nea Smart

Pilotez votre plancher chauffant Rehau Nea Smart 2.0 depuis Gladys, **en local** : pas de compte Rehau, pas de cloud.

## Installation

1. Installez sur votre réseau l'add-on communautaire [Rehau Neasmart 2.0 Gateway](https://github.com/MatteoManzoni/RehauNeasmart2.0_Gateway). Il se connecte au Sysbus (Modbus) de la base et l'expose via une API REST.
2. Dans Gladys, ouvrez **Intégrations**, puis le magasin d'intégrations externes.
3. Cherchez **Rehau Nea Smart** et cliquez sur **Installer**.

## Configuration

| Champ                           | Signification                                                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Adresse / port de la passerelle | Adresse IP (ou nom d'hôte) et port de l'API REST de la passerelle (5000 par défaut).                                                 |
| Pièces                          | Une entrée par pièce au format `base.canal:nom`, séparées par des virgules, ex. `1.1:Salon, 1.2:Chambre` (base 1 à 5, canal 1 à 12). |
| Circuits mélangés               | Nombre de circuits mélangés à lire (0 à 3).                                                                                          |
| Intervalle de rafraîchissement  | Secondes entre deux lectures (60 minimum, 120 par défaut).                                                                           |

Le bouton **Tester la passerelle** vérifie la connexion. Modifier les pièces republie les appareils.

## Appareils

- **Rehau Nea Smart** (base) : mode global (auto, chauffage, refroidissement, chauffage manuel, refroidissement manuel), état (normal, réduit, veille, programme horaire, fête, absence), température extérieure (brute et filtrée) et niveau d'alerte (0 aucune, 1 information, 2 avertissement, 3 erreur).
- **Un thermostat par pièce** : température, humidité, température de consigne et état.
- **Circuits mélangés** : pompe, ouverture de la vanne mélangeuse, températures de départ et de retour (lecture seule).

Le Sysbus n'expose pas la vanne de chaque pièce : l'intégration montre ce que la base indique, pas l'ouverture physique d'une vanne.

## Scènes et tableaux de bord

- **Déclencheurs** : _Mode de chauffage modifié_ (filtre sur le nouveau mode), _Alerte levée_ (filtre information / avertissement / erreur), _Passerelle injoignable_. Ils se déclenchent sur un changement, jamais à la première lecture après un démarrage.
- **Actions** : _Régler le mode de chauffage_, _Régler la consigne d'une pièce_ (5 à 30 °C), _Rafraîchir le chauffage_.
- **Widget** _État du chauffage_ : température extérieure, connexion de la passerelle, mode, état, alertes, les pièces (température / consigne) et un bouton de rafraîchissement.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-rehau-nea-smart/issues).
