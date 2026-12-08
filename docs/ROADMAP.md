# ListenBrainz Radio : feuille de route vers une première version publique

Mise à jour : 8 décembre 2026  
Version de référence musicale : 0.6.3  
Version de fiabilisation : 0.6.4.2  
Version de diffusion candidate : 0.9.0-beta.1 (diagnostics nettoyés, moteur 0.7.1 préservé)

## Principes

- Conserver le fonctionnement autonome de ListenBrainz Radio, sans dépendance à Foo Sonic.
- Préserver les résultats musicaux des versions 0.6.3 et suivantes : ne pas modifier la logique de Surprise, Curiosité et diversité sans test comparatif.
- Profil et historique personnels facultatifs. Ne jamais transmettre l'archive importée à un service externe ; conserver localement les données de l'utilisateur.
- Interface utilisable en français et en anglais, sans devoir maintenir deux copies du script.
- Intégration de Foo Sonic facultative et reportée après la version publique stable.

## 0.6.4 : robustesse (livrable de test)

- [x] Correspondances artiste/titre compatibles Unicode (japonais, coréen, cyrillique, etc.), sans confondre deux chaînes devenues vides.
- [x] Délais maximaux pour les demandes HTTP et la lecture de leur réponse JSON : ListenBrainz, MusicBrainz et profil public.
- [x] Bouton d'annulation d'une recherche, interruption des attentes et annulation des demandes réseau en cours.
- [x] Affichage clair si le panneau ne trouve pas les interfaces WebView2 et foobar2000 attendues.
- [x] Correction du titre de fenêtre et du numéro de version affiché.
- [x] Tests automatisés unitaires des correspondances Unicode, de l'annulation et des délais réseau ; syntaxe JavaScript vérifiée.
- [ ] Tests sur l'installation réelle foobar2000, en particulier : gros historique conservé, recherche PJ Harvey, radios par tags, multi-artistes, annulation pendant les différentes phases, comparaison Curiosité 20/90 et création de playlist.
- [ ] Vérification d'absence de régression dans le comportement musical par rapport à la 0.6.3.

## 0.7.0 : ergonomie et traduction français/anglais

- [x] Ajouter un sélecteur visible **Langue / Language : Français | English**, avec préférence séparée enregistrée dans `localStorage`.
- [x] Utiliser un **catalogue de traductions partagé** pour les étiquettes statiques et une traduction des principaux messages dynamiques (pas deux fichiers HTML séparés).
- [x] Traduire les boutons, menus, étiquettes et principaux bilans et états ; des messages techniques rares restent à relire.
- [x] Utiliser le formatage numérique et les dates selon la langue ; ne pas traduire les noms d’artistes, titres, tags ni chemins.
- [x] Prévoir un repli en français pour les traductions manquantes et avertir dans la console si des clés statiques ne sont pas traduites.
- [x] Conserver le réglage de langue indépendamment des paramètres de radio et du profil d'écoute.
- [x] Alléger l'interface : options avancées et diagnostic technique repliables, sans supprimer les données utiles.
- [ ] Signaler les noms d'artistes MusicBrainz ambigus et permettre de renseigner/sélectionner le bon MBID.

## 0.8.0 : préparation de la distribution (0.9.0-beta.1, tests automatisés)

- [x] Banc de tests sans réseau : tests du moteur, navigateur Chromium et pont Foobar simulé.
- [x] Vérification de la version et de la traduction statique, assemblage reproductible des archives.
- [x] Configuration GitHub Actions préparée (pas encore lancée sur le dépôt de la radio).

- [x] Installation portable fonctionnelle confirmée par le testeur (version minimale compatible de foo_webview2 encore à préciser).
- [x] Tester un petit catalogue (130 titres) et un catalogue moyen (4 165 titres), sans historique personnel, en portable.
- [ ] Revalider le profil public partiel, la restauration de l’archive complète et les très grandes bibliothèques sur la candidate.
- [ ] Tester les indisponibilités de MusicBrainz/ListenBrainz, les requêtes longues et les titres absents de la médiathèque.
- [ ] Tester les exports JSONL/ZIP/CSV de différentes tailles et leur persistance après fermeture du panneau.
- [x] Guides anglais/français, capture de test, dépannage, confidentialité et licences tierces documentés.
- [ ] Relecture externe des guides et traduction des derniers diagnostics rares.
- [x] Définir la licence du script : MIT, Copyright (c) 2026 Thomas Andro.
- [ ] Publier l'historique des versions et établir un mode de signalement des bugs.

## 0.9.0 : bêta publique

- [ ] Dépôt GitHub public avec version testée et instructions pour une installation sans assistance.
- [ ] Annonce aux communautés foobar2000 et ListenBrainz avec périmètre et limites clairement expliqués.
- [ ] Trier et corriger les problèmes remontés, sans ajouter simultanément de grandes fonctionnalités.

## 1.0 : stabilisation

- [ ] Tests de non-régression, stabilisation des API et paramètres, documentation définitive.

## Après 1.0 : Foo Sonic facultatif

- [ ] Contrat de communication limité aux morceaux et scores acoustiques.
- [ ] Optimiser l'ordre de morceaux d'une playlist sans modifier sa sélection.
- [ ] Continuer de fonctionner normalement si Foo Sonic est absent, non indexé ou indisponible.
- [ ] Évaluer plus tard les découvertes purement acoustiques, désactivées par défaut.

**Important :** les tests automatisés restent distincts des tests réels. Une installation WebView2 portable a été validée, mais cela ne garantit pas la compatibilité avec tous les postes. La candidate 0.9.0-beta.1 n’est pas encore une bêta publique.

## Correctif 0.7.1, pendant les essais de la 0.8.0

Réessais temporaires MusicBrainz plafonnés à 2 par recherche ; après 5 réponses 503, repli sur ListenBrainz pour les requêtes non essentielles. Tests unitaires simulant une alternance 503 / 200. Pas de modification des algorithmes musicaux.

## Candidate 0.9.0-beta.1 (8 décembre 2026)

- [x] Les playlists 25 titres et 20 titres, en ordre vérifié, sont validées sur 4 165 fichiers sans historique importé.
- [x] Les réglages de langue et autres préférences sont conservés au redémarrage de l'installation portable.
- [x] Correction des diagnostics : différencier les appels MusicBrainz refusés par la protection des véritables échecs.
- [x] Retrait du ratio trompeur « requêtes Foobar/titre » et correction de l'accord « 1 titre ajouté ».
- [x] 13 tests moteur et 9 tests navigateur avec pont Foobar simulé.
- [x] Choisir la licence du code original : MIT.
- [ ] Faire un essai d'installation sur un deuxième poste avant annonce communautaire.
