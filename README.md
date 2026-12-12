# Anarchy Obsidian Bridge

Extension Shadowrun Anarchy 2.0 pour Obsidian et Atlas VTT.

## Vérification avant publication

Le canal de mise à jour lit `update.json`. Tester d'abord le paquet sur une branche :

```sh
node tests/bridge-smoke.cjs
```

Le test charge le JavaScript livré et appelle les commandes du plugin sur un adaptateur Obsidian simulé. Il contrôle le diagnostic en lecture seule, l'aperçu sans écriture, l'import de traits avec sauvegarde, la restauration, les doublons typographiques et la protection des modifications concurrentes. Il ne valide ni le rendu dans Obsidian ni la synchronisation Atlas Online.

## Priorité de validation en jeu

Avec un coffre de test et un personnage fictif, comparer un jet ordinaire et un jet affecté par une blessure légère, puis cliquer sur **Fin de narration**. Le seuil doit revenir à la normale sans effacer la blessure, y compris après réouverture de la fiche. Dans un navigateur joueur distinct, vérifier le jet et le journal de table, la disponibilité de la commande et la synchronisation. Ne pas partager le coffre MJ pour effectuer ce test.

Obsidian conserve le jeu et le lore ; Atlas VTT sert de table. Pas de dépendance ShadowNet. Les scènes VR sont indépendantes ; la mémoire de campagne n'enregistre pas les conversations. Les cartes issues d'inventaires restent non certifiées tant que la source n'a pas été vérifiée.
