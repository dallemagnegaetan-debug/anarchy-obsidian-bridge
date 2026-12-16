# 0.13.25 — Weapon Configuration & Advanced Mechanics

- Configuration par arme liée à la Master Library : sélection des accessoires et munitions possédés, sauvegarde dans la fiche Runner, contrôle des liens et des incompatibilités.
- Modes intégrés pour Predator VI, Alpha Mk II/Combatgun, Steyr AUG CSL et Cavalier Arms Walker 2 ; VD, portées, spécialisation et type de dommage ajustés au profil sélectionné.
- Modificateurs numériques de munitions et portées des lunettes compatibles. RR des accessoires confirmées par jet et limitées à l’arme utilisée ; plafond existant de 3 RR, pas de cumul laser/smartlink dans cette implémentation.
- Risque minimal vérifié pour le fouet monofilament et les munitions concernées. Journal du jet enrichi du mode, des munitions et du type de dommage.
- Effets de zone, conditions sur armure adverse, dépenses de points d’Anarchy, effets narratifs, focus astral, baïonnette et coûts/quantités restent manuels. Les restrictions de compatibilité sont conservatrices. Aucune dépense automatique.
- 198 tests JS réussis avec stubs Obsidian, validation du paquet depuis 0.13.24 ; interface Obsidian/Atlas à tester.

# 0.13.24 — Weapon Accessories & Ammunition

- 18 références documentées (8 munitions et 10 accessoires, Daegann p. 13–14), catalogue et coûts.
- 190 tests JS réussis ; effets encore manuels dans cette version.

# 0.13.23 — Weapon Catalogue Completion

- Reprise du catalogue Foundry exporté (581 entrées, dont 106 armes) et confrontation au livre de base VF (p. 142, 144, 152, 189) et aux tables complètes de Daegann v3.4b (p. 9–12), au-delà de son seul inventaire des atouts.
- 124 fiches d’armes de référence, dont 84 sourcées au livre de base et 40 au supplément (HK P60 également attesté par un personnage officiel). Les 100 entrées Foundry non archivées et non génériques sont couvertes ; quatre catégories génériques et deux archives de doublons ne constituent pas des modèles à ajouter. Les 35 lignes d’atouts du supplément sont couvertes, dont les deux couteaux à toxines distingués par leur nom complet.
- 110 profils permettent les attaques standard ; 14 armes à résolution spéciale restent en gestion manuelle (aucun dommage fictif à zéro et aucun jet standard indu). Les effets complexes, modes secondaires, munitions, portées modifiées par accessoires et dommages alternatifs restent à confirmer par le MJ.
- Modèles de marque indépendants, normalisation des alias orthographiques, coût, catégorie, niveau d’atout, VD, portée, spécialisation, RR documentées et références. Priorité au livre de base lors des divergences (notamment Yamaha Pulsar, Ingram Smartgun, Ares Alpha Mk II, Ranger Arms SM-6).
- Les cartes importées dont la source correspond sont enrichies en place ; anciennes règles, effets modifiés et provenance précédente conservés dans les détails d’audit, illustrations et IDs préservés. Les doublons documentaires et catégories génériques ne sont pas supprimés. Les cartes personnalisées ou de source non reconnue ne sont pas automatiquement remplacées.
- 187 tests JavaScript réussis avec stubs Obsidian (13 nouveaux tests), format de mise à jour validé depuis 0.13.22. Le coffre Obsidian et l’interface Atlas ne sont pas accessibles au test fonctionnel.

# 0.13.22 — Armor Automation

- 13 profils d’armures : six catégories standard, quatre atouts officiels et trois compléments Daegann (NBC, camouflage, Zoé seconde peau).
- Enrichissement des cartes compatibles, conservation des images et références ; doublons admissibles masqués sans suppression des liens historiques.
- Armures acquises déséquipées ; boutons Équiper/Déséquiper dans l’inventaire et calcul par cartes activable dans le HUD Armure.
- Non-cumul des protections principales : une tenue principale, un bouclier et une sous-armure moulante, avec bonus hors cartes saisi explicitement pour éviter les doubles comptes. Le mode historique manuel reste inchangé tant que le joueur ne confirme pas la migration.
- Synchronisation de la valeur Armure Atlas lors des changements via le Bridge, des seuils physiques, du HUD et de l’évaluation des dommages. Les RR de la tenue retenue sont prises en compte ; camouflage Zoé conditionnel à confirmer.
- Protection contre une perte de catalogue : conservation de la dernière valeur Atlas et refus des recalculs incomplets lorsque des liens d’armures équipées manquent.
- Sources : livre de base VF p. 68, 148–149 ; inventaire Daegann v3.4b p. 15. Les bonus d’augmentation ou de pouvoir non automatisés et les protections NBC restent manuels. Les modifications directes hors Bridge ne synchronisent pas automatiquement le champ natif.
- Tests V8 avec stubs Obsidian : 174/174, dont 15 nouveaux tests armures. Validation du paquet depuis 0.13.21. Interface Obsidian/Atlas à vérifier après installation.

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
