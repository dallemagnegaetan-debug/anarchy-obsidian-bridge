# 0.13.21 — Weapon Automation

- 27 profils documentés (23 de base, 4 Daegann), enrichissement des modèles correspondants déjà présents sans écraser leurs images, références ou descriptions. Les doublons admissibles sont masqués côté joueur, pas supprimés du coffre.
- Ajout des armes depuis la Master Library, équipées/déséquipées sur la fiche, et raccourcis d’attaque. Les nouvelles armes sont déséquipées à l’acquisition.
- Réutilisation du Dice Engine : compétence et spécialisation détenue, Agilité, RR, risque, avantages/désavantages et blessures. Portées autorisées et désavantage de portée ; arme à feu au contact gérée en combat rapproché sans spécialisation de tir.
- VD fixe ou Force + bonus, résultat opposé, VD finale avec succès nets ; égalité à distance traitée comme réussite, égalité en mêlée soumise au choix du MJ. Complications critiques signalées, pas de dommage automatique en cas de désastre.
- RR conditionnelle du smartlink, gyrostabilisateur ou tête chercheuse pour les quatre profils Daegann concernés ; seule l’arme utilisée participe au calcul de ses RR. Les autres effets spéciaux et l’application des blessures à la cible restent manuels.
- Sources : livre de base VF p. 53–54, 66–68, 142 ; inventaire Daegann v3.4b p. 11–12. La couverture n’est pas exhaustive ; aucun profil incertain n’est automatiquement validé.
- Vérification JavaScript et suite embarquée exécutées en V8 avec stubs Obsidian : 159 tests réussis, dont 18 nouveaux tests armes. Tests fonctionnels Obsidian/Atlas à effectuer après installation.

# 0.13.20 — Synchronisation des blessures après guérison Atlas

- Le compteur Atlas validé fait foi lors du recalcul des cases légères. Une ancienne valeur de trois blessures ne bloque plus le retrait ou la désactivation après guérison.
- La dernière source reste protégée à trois blessures. Phénix conserve la troisième case quand l’ossature est retirée.

# 0.13.19 — Ossature renforcée en plastique

- La fenêtre d’ajout de la carte certifiée indique que la troisième case légère est automatique, que le bonus ne se cumule pas avec Phénix et que le coût reste manuel.
- La bibliothèque affiche « Case légère automatique » pour cette carte. Le calcul des blessures reste inchangé.

# 0.13.18 — Ossature renforcée en plastique

- La carte certifiée de l’ossature renforcée en plastique accorde la troisième case légère dès son ajout ou sa réactivation. Aucun calcul manuel nécessaire.
- Phénix et l’ossature partagent cette case dans Atlas. Désactiver ou retirer l’un conserve les blessures et la source restante.
- Si la case est occupée, le retrait du dernier bonus est bloqué. Une capacité préexistante reste acquise.
- La carte doit être certifiée dans la bibliothèque du coffre (livre de base VF, p. 158). La mise à jour conserve votre bibliothèque.

# 0.13.17 — Phénix

- Phénix actif fournit une troisième case légère sur la fiche et dans Atlas. Le gestionnaire reconnaît sa provenance.
- La désactivation et le retrait préservent les capacités préexistantes et bloquent la perte d’une blessure si la troisième case est occupée.
- Pour une ancienne fiche à deux cases avec Phénix actif, ouvrir le gestionnaire de ressources et enregistrer les ressources.

# 0.13.16 — Esprits mentors

- La Master Library affiche les RR automatiques après validation pour les mentors.
- La fenêtre d’ajout précise le nombre de choix individuels et le traitement du coût. Le rappel de la bibliothèque des traits est corrigé.
- Les règles et les choix enregistrés restent inchangés.

# 0.13.15 — Mentor Spirits

- La Master Library intègre 46 mentors et loas pour les joueurs et 4 mentors toxiques pour le MJ. Les règles du livre de base priment sur les doublons de Daegann v3.4b.
- Les choix de RR restent sur chaque fiche. Les anciennes entrées Foundry attendent une validation dans Atouts. Les conditions de nuit et de foudre sont à confirmer pour chaque jet.
- Le Phénix ajoute une case légère. Les alternatives toxiques hors RR restent manuelles. Les spécialisations absentes du catalogue nécessitent une gestion manuelle.
- Ouvrir la Master Library pour initialiser les cartes, puis les fiches pour valider les choix. Aucun ajout automatique de spécialisation.
