# Pilote Écho : fiche joueur Atlas

Coffre jetable uniquement. Ce pilote n'est pas une migration du coffre de campagne.

## Générer et vérifier

```sh
node tests/bridge-smoke.cjs
node tests/atlas-player-fixture.cjs --generate
```

La commande crée un nouveau répertoire temporaire avec un pack Bridge et les données de projection. Le pack contient un modèle natif Atlas, une fiche fictive et le rappel de test. L'importeur du Bridge accepte le pack ; l'installation dans un coffre réel n'est pas nécessaire.

Les tests du Bridge vérifient que le désavantage persiste entre deux jets, que **Fin de narration** rétablit le seuil sans décocher la blessure, et que le contrecoup du stim patch augmente les blessures à son expiration.

Les tests de projection ont été exécutés contre [Atlas 0.23.0, révision 601aa3d](https://github.com/atlas-vtt/atlas-vtt/tree/601aa3d3def9c4282959ff7f1a2d078655002c16). Pour les rejouer, copier `atlas-projection.test.ts` dans le checkout Atlas sous `tests/unit/online/gm/statblockSheet/anarchyProjection.test.ts`, puis exécuter :

```sh
ANARCHY_PROJECTION=/chemin/vers/projection.json npx vitest run --project unit tests/unit/online/gm/statblockSheet/anarchyProjection.test.ts
```

Le code Atlas transforme la fiche en une fiche joueur valide : le moniteur de blessures et les jets natifs sont présents dans la projection. Le moteur Atlas compte les réussites à 5+ et 6+, et les réussites du groupe Risque valent double sans relancer ses dés. Le résultat conserve les faces du groupe Risque pour un décompte manuel des 1. Les boutons sont des jets d'essai à réserve fixe, pas encore des jets dynamiques avec RR et complications.

## Vérification en ligne qui reste à faire

Héberger une table jetable depuis Obsidian avec un compte MJ autorisé sur Atlas Online. Attribuer Écho à un siège de test et rejoindre depuis une autre session de navigateur, sans inviter de joueur ni partager le coffre. Vérifier la fiche, le journal des jets et la lisibilité des dés de risque. Modifier les compteurs côté MJ et vérifier le rafraîchissement côté joueur.

Le bouton Anarchy **Fin de narration** n'est pas dans la projection native. La fiche de test propose deux seuils explicites ; elle ne sélectionne pas le seuil automatiquement. Aucun test de cette branche n'établit la synchronisation avec le relais Atlas Online ni le fonctionnement de ce bouton dans un navigateur.

## Résultat de table réelle et correction candidate

Lors d'une session pilote Atlas Online, Écho a été attribué à un siège de test. Les trois jets explicites ont été reçus dans le journal joueur. Une modification depuis le navigateur a montré que le champ numérique de compteur pouvait changer la capacité plutôt que l'état de blessure. Depuis Obsidian, cocher une blessure a synchronisé les cases vers le navigateur ; **Fin de narration** a retiré le désavantage sans décocher les cases. La table de test a ensuite été arrêtée.

Sur cette branche, le modèle Runner rend le compteur visible mais non modifiable dans le navigateur. Le coffre de test peut aussi utiliser un quatrième contrôle, **Influence automatique**, à réserve fixe et sans dés de risque. Pour la fiche explicitement marquée `anarchyAtlasPilot: true`, le Bridge reflète dans ce contrôle le seuil calculé avec le moteur de blessures, y compris à l'expiration de l'effet. Le jet devient indisponible si le personnage est incapacité. Le modèle existant et les fiches ordinaires ne sont pas modifiés automatiquement. Ne pas importer le modèle enrichi du pilote dans un coffre de campagne.

Cette correction passe les tests du Bridge et les quatre tests de projection d'Atlas 0.23.0. Elle doit encore repasser sur la vraie table Online : case non modifiable côté joueur, transition automatique 5+ → 6+ → 5+, puis vérification que les cases restent cochées. Les dés de risque, RR et complications ne sont pas automatisés par le bouton pilote.

## Bibliothèque joueur : traits Daegann

Dans le coffre de test, ouvrir le runner natif, puis exécuter **Activer les traits Daegann côté joueur sur le runner actif**. Cette commande ajoute les cartes absentes à la Master Library et conserve les entrées existantes. Elle installe uniquement les champs du catalogue joueur dans le modèle existant et ajoute au runner actif une vue explicite du lot Daegann. L'opération crée une sauvegarde et ne copie pas le catalogue de travail du MJ dans la fiche.

Sur la fiche Atlas Online du runner attribué, les traits se consultent dans les capacités. Dans **Ajouter un trait**, saisir le nom exact d'une entrée : le Bridge l'ajoute aux traits du runner et affiche le résultat. Le joueur voit un résumé et les deux coûts, mais aucun paiement ou effet n'est activé par l'ajout. Les libellés à revoir sont signalés. Un trait déjà présent reste unique ; un homonyme déjà édité dans le catalogue est conservé et n'est pas publié par cette commande.

Le test de projection Atlas vérifie la présence des 32 choix, leur lecture seule et l'absence de la section sur un runner non activé. Le test du Bridge vérifie l'activation, l'ajout par nom et la protection des cartes existantes. Il reste à réaliser l'ajout dans un vrai navigateur avant de l'activer pour les fiches de campagne.
