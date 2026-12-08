# Validation réelle de ListenBrainz Radio (candidate 0.9.0-beta.1)

## Essais confirmés par le testeur

- foobar2000 portable avec un panneau foo_webview2, profil distinct du profil principal.
- Bibliothèque de 130 titres disparates : la recherche fonctionne, généralement sans résultats ; le traitement des erreurs MusicBrainz a été amélioré.
- Bibliothèque de 4 165 titres, sans historique personnel : playlists de 25 puis 20 titres créées, avec les fichiers dans le bon ordre (confirmation manuelle).
- Français et anglais : bascule fonctionnelle, réglages mémorisés après fermeture/réouverture de Foobar (confirmation manuelle).
- Les taux d'erreurs HTTP 503 MusicBrainz restent parfois élevés, mais les appels superflus sont limités par la protection et les métadonnées ListenBrainz peuvent servir de repli.

## Points encore ouverts

- Une installation sur un **autre ordinateur et un autre compte Windows** n'a pas encore été testée.
- Les performances avec d'autres profils et bibliothèques restent variables selon les recommandations et les caches.
- Le comportement des artistes homonymes MusicBrainz nécessite un contrôle manuel.
- Imports historiques massifs : testés sur le profil principal dans les versions précédentes, pas encore revérifiés dans cette candidate.
- **Licence du code original : MIT**, intégrée au paquet ; les autres vérifications de publication restent à terminer.

Ces points de validation sont des résultats d'essais réels communiqués par le testeur, pas des tests automatisés.
