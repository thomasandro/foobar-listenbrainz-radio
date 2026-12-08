# Validation réelle de ListenBrainz Radio (candidate 0.9.0-beta.1)

## Essais confirmés par le testeur

- foobar2000 portable avec un panneau foo_webview2, profil distinct du profil principal.
- Bibliothèque de 130 titres disparates : la recherche fonctionne, généralement sans résultats ; le traitement des erreurs MusicBrainz a été amélioré.
- Bibliothèque de 4 165 titres, sans historique personnel : playlists de 25 puis 20 titres créées, avec les fichiers dans le bon ordre (confirmation manuelle).
- Français et anglais : bascule fonctionnelle, réglages mémorisés après fermeture/réouverture de Foobar (confirmation manuelle).
- Les taux d'erreurs HTTP 503 MusicBrainz restent parfois élevés, mais les appels superflus sont limités par la protection et les métadonnées ListenBrainz peuvent servir de repli.

## Bêta publique sur environ 43 400 pistes

L’essai a été mené avec la version publiée **0.9.0-beta.1** dans foobar2000 portable sous Windows. L’index comptait environ **43 400 entrées** au relevé effectué après l’essai. Le profil d’écoute était désactivé et **Surprise était réglée à 50/100**.

La recherche a généré **17 titres de six artistes en 47,1 s**. Le testeur a vérifié que la playlist reprenait l’ordre affiché dans le panneau.

MusicBrainz a renvoyé cinq réponses HTTP 503. Trois lots de métadonnées ont échoué et la protection a évité 63 autres lots.

## Bêta publique sur environ 400 000 pistes

Deux essais ont été menés avec la version publiée **0.9.0-beta.1** sur le foobar2000 installé sous Windows. Le profil d’écoute était actif, avec **Surprise à 50/100** et **Curiosité à 0/100** dans les deux cas.

- Essai 1 — **32,2 s** pour générer 25 titres.
- Essai 2 — **26,6 s** pour générer 25 titres.

Le testeur a vérifié que les deux playlists reprenaient exactement l’ordre affiché dans le panneau.

## Points encore ouverts

- Une installation sur un **autre ordinateur et un autre compte Windows** n'a pas encore été testée.
- Les performances avec d'autres profils et bibliothèques restent variables selon les recommandations et les caches.
- Le comportement des artistes homonymes MusicBrainz nécessite un contrôle manuel.
- Imports historiques massifs : testés sur le profil principal dans les versions précédentes, pas encore revérifiés dans cette candidate.
- **Licence du code original : MIT**, intégrée au paquet ; les autres vérifications de publication restent à terminer.

Ces points de validation sont des résultats d'essais réels communiqués par le testeur, pas des tests automatisés.
