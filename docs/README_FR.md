# ListenBrainz Radio · préparation 0.8.0

**Application incluse : 0.9.0-beta.1**, avec protection MusicBrainz et correction des diagnostics.  
**Candidate de distribution : 0.9.0-beta.1**, avec tests automatiques et outils de distribution. Il ne s'agit **pas encore** d'une bêta publique.

ListenBrainz Radio crée des playlists uniquement avec les morceaux présents dans ta bibliothèque **foobar2000**. Les recommandations viennent de ListenBrainz ; les enregistrements sont résolus avec MusicBrainz. L'historique d'écoute et sa personnalisation sont facultatifs. **Foo Sonic n'est pas nécessaire.**

## Licence

Le code original de ListenBrainz Radio est distribué sous **licence MIT** (voir [LICENSE](../LICENSE)). En cas de redistribution, conserver cette licence et les mentions des bibliothèques intégrées dans [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

## Installation de cette préversion

1. Installer foobar2000 et un composant **foo_webview2** compatible, puis redémarrer foobar2000.
2. Charger le fichier `index.html` dans un panneau foo_webview2. Emplacement d'exemple : `%APPDATA%\foobar2000-v2\webview\lbrainz-radio\index.html`. Le chemin réel dépend du profil et de la configuration du panneau.
3. Sélectionner une piste dans Foobar, puis cliquer **Sélection Foobar** ; vérifier que le champ artiste se remplit. Une saisie manuelle reste possible.
4. Lancer **Rechercher**, puis **Créer la playlist** après obtention de résultats.
5. Choisir Français ou English si nécessaire.

**Mise à jour :** sauvegarder l'ancien `index.html`, remplacer uniquement ce fichier au même endroit et recharger le panneau. Le stockage du profil reste associé au profil WebView2 ; un déplacement ou une réinitialisation de ce profil peut entraîner sa perte.

**Désinstallation :** retirer le panneau et le fichier HTML ; supprimer séparément les données conservées dans le profil WebView2 si l'on souhaite effacer l'historique importé.

## Protection MusicBrainz et diagnostics (0.9.0-beta.1)

Pour une recherche, **au plus 2 réessais MusicBrainz**. Si le service renvoie **5 erreurs HTTP 503** pendant la même recherche, les appels MusicBrainz non essentiels sont suspendus jusqu'à la prochaine recherche, même si certaines réponses intermédiaires avaient réussi. La radio exploite alors les caches et les métadonnées ListenBrainz disponibles. Les algorithmes de recommandation et de sélection sont inchangés. Cette protection a été testée automatiquement et lors de recherches réelles sur un profil Foobar portable.

## Fonctionnement

- **Surprise** explore plus ou moins loin les relations entre artistes. Il ne mesure pas la ressemblance sonore.
- **Curiosité** privilégie les titres familiers ou absents/rares dans l'historique, lorsque celui-ci a été chargé et activé.
- **Comparer Curiosité 20/90** permet une comparaison sans nouvelle recherche, à vivier de candidats identique.
- Modes : un artiste, plusieurs artistes, tags MusicBrainz.
- Aucune modification des fichiers audio ; la radio crée uniquement des playlists dans Foobar.

## Confidentialité

L'import d'un ZIP/JSONL/CSV/TSV ListenBrainz est traité dans le panneau, sans envoyer l'archive à un serveur. Le profil est mémorisé localement (IndexedDB si disponible, avec un repli limité). Les recherches contactent **ListenBrainz** et **MusicBrainz** pour les recommandations/métadonnées. Les morceaux audio ne sont pas transmis. La radio ne dépend pas de Foo Sonic.

## Tests et développement

Pour les personnes qui développent le programme, et **pas pour les utilisateurs** :

```sh
npm test
python -m pip install 'playwright>=1.55,<2'
python -m playwright install chromium
npm run test:ui
npm run verify
npm run package
```

Nécessite Node.js 20+ ; Python 3.10+ et Playwright ne servent qu'aux tests Chromium. Le navigateur de test n'interroge aucun serveur musical réel et utilise des artistes, morceaux et chemins fictifs. L'automatisation GitHub Actions n'effectue aucune publication automatique.

## Avant une publication communautaire

- Installation portable Windows/Foobar/foo_webview2 **réellement vierge testée avec succès** ; version minimale compatible encore à documenter.
- Valider les imports volumineux et leur restauration après redémarrage du panneau.
- Vérifier les performances et les problèmes d'artistes homonymes MusicBrainz.
- **Licence du code original : MIT**, Copyright (c) 2026 Thomas Andro. Voir [LICENSE](../LICENSE). Les licences et crédits JSZip/pako restent distincts et figurent dans [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md).

Voir le [plan de test](TEST_PLAN.md). Cette archive est un **aperçu de développement**, pas une bêta publique.

## Validation réelle de la candidate

Sur un Foobar portable, les playlists de **25 et 20 titres** ont été générées dans le bon ordre à partir d'une bibliothèque de **4 165 titres**, sans historique importé. Le choix Français/English et la conservation des réglages ont été validés après redémarrage. Voir [le bilan des essais](VALIDATION_FR.md).

La 0.9.0-beta.1 distingue désormais les **lots MusicBrainz échoués** des lots **évités par protection**, supprime le ratio trompeur « requêtes Foobar/titre » et corrige « 1 titre ajouté ». Les règles de recommandation et de sélection ne changent pas.


## Bêta publique

ListenBrainz Radio 0.9.0-beta.1 est une bêta publique et succède à Last.fm Radio, dont le développement est arrêté. Les fichiers audio ne sont pas modifiés. Le profil de scrobbles ListenBrainz est facultatif.
