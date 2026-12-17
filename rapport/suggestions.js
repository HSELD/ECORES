/* Suggestions proposées dans le formulaire. Pour en ajouter : une phrase entre apostrophes par ligne, avec sa majuscule et son point final.
   Chaque liste est rangée par prestation : det = réseaux, itv = inspection vidéo, inst = contrôle d’installation. */
const SUGG={

/* ---------- Mission : besoin du client ---------- */
besoin:{
 det:{
  'Réseaux : but de l’intervention':[
   'Repérer les réseaux enterrés avant des travaux de terrassement.',
   'Repérer les réseaux enterrés avant un forage ou un sondage géotechnique.',
   'Repérer les réseaux et les aciers avant un percement ou un carottage de dalle.',
   'Repérer les réseaux avant une injection de résine ou une reprise de fondations.',
   'Repérer les réseaux avant l’implantation d’un bâtiment ou d’une extension.',
   'Repérer les réseaux avant la création d’une piscine.',
   'Repérer les réseaux avant la pose d’une clôture, d’un portail ou de candélabres.',
   'Repérer les réseaux avant la plantation ou l’abattage d’arbres.',
   'Repérer les réseaux avant des travaux de voirie ou d’aménagement extérieur.',
   'Repérer les réseaux avant une démolition.',
   'Repérer les réseaux avant la pose de bornes de recharge pour véhicules électriques.'],
  'Réseaux : recherche et plans':[
   'Retrouver le tracé d’un réseau dont le plan est absent ou incomplet.',
   'Vérifier sur le terrain les plans remis par les exploitants de réseaux.',
   'Faire des investigations complémentaires sur les réseaux classés B ou C.',
   'Localiser l’arrivée d’eau entre le compteur et le bâtiment.',
   'Localiser un câble électrique enterré et son point d’alimentation.',
   'Localiser les réseaux privés entre la limite de propriété et les bâtiments.',
   'Localiser une cuve, une fosse ou un ouvrage enterré.',
   'Localiser des regards ou des tampons recouverts.',
   'Mettre à jour les plans de réseaux du site.'],
  'Réseaux : résultat attendu':[
   'Marquer au sol les réseaux repérés.',
   'Indiquer la profondeur et la classe de précision de chaque réseau.',
   'Géoréférencer les réseaux et les ouvrages visibles.',
   'Remettre un plan des réseaux exploitable par le bureau d’études.',
   'Définir les zones où le percement ou le terrassement est à proscrire.']},
 itv:{
  'Inspection vidéo : désordre constaté':[
   'Rechercher l’origine de bouchons ou d’écoulements lents à répétition.',
   'Rechercher l’origine d’un refoulement d’eaux usées.',
   'Rechercher l’origine de mauvaises odeurs.',
   'Rechercher l’origine d’une infiltration ou d’une humidité dans le bâtiment.',
   'Rechercher l’origine d’un affaissement de terrain au droit de la canalisation.',
   'Vérifier la présence de racines dans la canalisation.',
   'Rechercher l’origine d’entrées d’eaux claires dans le réseau d’eaux usées.'],
  'Inspection vidéo : contrôle':[
   'Contrôler l’état général des canalisations enterrées.',
   'Contrôler l’état des canalisations avant travaux.',
   'Contrôler les canalisations après travaux, avant réception.',
   'Contrôler les canalisations après un curage.',
   'Contrôler les canalisations avant l’achat ou la vente du bien.',
   'Contrôler les canalisations avant une réhabilitation par chemisage.',
   'Contrôler les canalisations après un sinistre, pour le dossier d’assurance.',
   'Contrôler les canalisations sous dalle.'],
  'Inspection vidéo : tracé et raccordements':[
   'Repérer le tracé et la profondeur des canalisations.',
   'Repérer les branchements et leur position.',
   'Vérifier la séparation des eaux usées et des eaux pluviales.',
   'Vérifier le raccordement du bâtiment au réseau public.',
   'Localiser en surface la position d’un défaut pour limiter l’ouverture.']},
 inst:{
  'Contrôle d’installation':[
   'Rechercher les fuites d’air comprimé, de gaz ou de vapeur.',
   'Rechercher les émissions de composés organiques volatils.',
   'Repérer les points chauds et les échauffements anormaux.',
   'Repérer les pertes thermiques et les défauts de calorifuge.',
   'Contrôler l’installation avant un arrêt de maintenance.',
   'Contrôler l’installation après réparation.']}},

/* ---------- Conclusion : facteurs limitants ---------- */
limites:{
 det:{
  'Accès et zone':[
   'Une partie de la zone était occupée par des véhicules en stationnement.',
   'Une partie de la zone était encombrée par du matériel ou des matériaux.',
   'La végétation empêchait le passage des appareils sur une partie de la zone.',
   'Certains locaux étaient fermés le jour de l’intervention.',
   'Certains regards ou tampons n’ont pas pu être ouverts.',
   'Certains regards étaient remplis d’eau ou de terre.',
   'Les coffrets et points de raccordement n’étaient pas tous accessibles.',
   'La circulation sur le site a limité le temps de mesure.',
   'L’intervention s’est limitée à la zone désignée par le client sur place.'],
  'Sol et environnement':[
   'Le sol argileux ou humide a réduit la profondeur atteinte par le géoradar.',
   'Le sol hétérogène ou remblayé a rendu la lecture du géoradar difficile.',
   'Le ferraillage de la dalle a masqué une partie des signaux.',
   'Le sol irrégulier a empêché le passage régulier du géoradar.',
   'La pluie a perturbé les mesures.',
   'Des clôtures, véhicules ou structures métalliques ont perturbé la détection électromagnétique.',
   'La proximité d’une ligne électrique aérienne a perturbé les mesures.',
   'Le bruit ambiant a gêné la détection acoustique.'],
  'Réseaux':[
   'Les réseaux non métalliques et sans fil traceur ne peuvent pas être suivis par détection électromagnétique.',
   'Plusieurs réseaux proches ou superposés n’ont pas pu être distingués avec certitude.',
   'Les câbles hors tension n’ont pas pu être détectés en mode passif.',
   'Le réseau était trop profond pour les appareils employés.',
   'L’aiguille ou la sonde n’a pas pu progresser sur toute la longueur du fourreau.',
   'Aucun point de raccordement direct du générateur n’était disponible.',
   'La profondeur n’a pas pu être mesurée sur toute la longueur du tracé.',
   'Le faible débit d’eau n’a pas permis une écoute acoustique fiable.'],
  'Documents et personnes':[
   'Aucun plan des réseaux n’a été remis avant l’intervention.',
   'Les plans remis ne correspondaient pas à l’état des lieux.',
   'Les réponses aux déclarations de travaux n’ont pas été communiquées.',
   'Aucune personne connaissant le site n’était présente le jour de l’intervention.',
   'Le signal satellite, masqué par les bâtiments ou les arbres, a réduit la précision du géoréférencement.']},
 itv:{
  'Accès':[
   'Certains regards n’étaient pas accessibles ou n’ont pas pu être ouverts.',
   'Aucun regard n’était présent en pied de bâtiment.',
   'Le regard était recouvert et n’a pas pu être dégagé.',
   'Le point d’introduction a imposé une inspection dans un seul sens.',
   'Certains locaux étaient fermés le jour de l’intervention.',
   'L’introduction a nécessité la dépose d’un appareil sanitaire.'],
  'Passage de la caméra':[
   'Un coude trop serré a empêché la progression de la caméra.',
   'Un obstacle dans la conduite a empêché la progression de la caméra.',
   'Des racines ont empêché la progression de la caméra.',
   'Une réduction de diamètre a empêché la progression de la caméra.',
   'Un décalage d’assemblage a empêché la progression de la caméra.',
   'La longueur de la conduite dépassait celle du câble de la caméra.',
   'La conduite n’a pas été inspectée sur toute sa longueur.',
   'Les branchements secondaires n’ont pas été inspectés.'],
  'Visibilité':[
   'La conduite était en charge, ce qui a masqué ses parois.',
   'Le niveau d’eau a masqué la partie basse de la conduite.',
   'Des dépôts ou des graisses ont masqué une partie des parois.',
   'La conduite n’a pas été curée avant l’inspection.',
   'La buée ou les vapeurs ont réduit la netteté des images.',
   'Le réseau est resté en service pendant l’inspection.'],
  'Repérage et documents':[
   'La sonde n’a pas pu être localisée en surface sur toute la longueur.',
   'Aucun plan des canalisations n’a été remis avant l’intervention.',
   'La mise en eau n’a pas pu être faite, les écoulements n’ont donc pas été vérifiés.',
   'Le matériau et le diamètre ont été estimés à l’image.']},
 inst:{
  'Conditions du contrôle':[
   'Certains équipements étaient à l’arrêt le jour du contrôle.',
   'Certains équipements n’étaient pas accessibles sans moyen d’élévation.',
   'Le vent a gêné la localisation des émissions.',
   'Le bruit de fond a gêné la détection aux ultrasons.',
   'Des surfaces réfléchissantes ont limité la fiabilité des mesures thermiques.',
   'La charge de l’installation était trop faible pour révéler tous les échauffements.',
   'Le calorifuge a masqué une partie des équipements.']}},

/* ---------- Conclusion : préconisations ---------- */
preco:{
 det:{
  'Avant les travaux':[
   'Conserver le marquage au sol jusqu’à la fin des travaux et le refaire s’il s’efface.',
   'Remettre ce rapport et le plan aux entreprises avant le début des travaux.',
   'Faire les déclarations DT et DICT avant l’ouverture du chantier.',
   'Faire des sondages de reconnaissance aux points de croisement avec le projet.',
   'Faire des investigations complémentaires sur les réseaux classés B ou C.',
   'Déplacer l’implantation du projet pour l’éloigner des réseaux repérés.',
   'Demander aux exploitants les plans des réseaux manquants.',
   'Faire ouvrir les regards et les locaux inaccessibles, puis compléter la détection.',
   'Dégager la zone encombrée, puis compléter la détection.'],
  'Pendant les travaux':[
   'Ne pas percer ni terrasser dans les zones repérées par une croix sur le plan.',
   'Terrasser à la main ou par aspiration à proximité des réseaux repérés.',
   'Tenir compte de la zone d’incertitude de chaque réseau selon sa classe de précision.',
   'Arrêter les travaux si un réseau non repéré est découvert et prévenir le responsable du projet.',
   'En cas de réseau endommagé, arrêter les travaux, éloigner les personnes et prévenir les secours et l’exploitant.',
   'Faire consigner le réseau électrique par une personne habilitée avant de travailler à proximité.',
   'Couper l’alimentation en eau ou en gaz avant d’ouvrir au droit du réseau.',
   'Poser un grillage avertisseur au-dessus des réseaux mis à nu avant de remblayer.'],
  'Après les travaux':[
   'Relever les réseaux neufs ou déplacés en tranchée ouverte.',
   'Mettre à jour le plan des réseaux du site.',
   'Conserver le plan avec les documents du site.',
   'Mettre à niveau les regards et les tampons recouverts.',
   'Faire déposer ou repérer les réseaux abandonnés.']},
 itv:{
  'Entretien':[
   'Curer les canalisations, puis refaire un passage caméra.',
   'Prévoir un curage d’entretien régulier.',
   'Couper les racines à la fraise, puis refaire un passage caméra.',
   'Retirer l’obstacle, puis refaire un passage caméra.',
   'Nettoyer les regards et vérifier leur étanchéité.',
   'Ne pas jeter de lingettes ni de graisses dans le réseau.'],
  'Réparation':[
   'Réparer la conduite au droit du défaut, par ouverture localisée.',
   'Poser une manchette à l’endroit du défaut, sans ouvrir.',
   'Étudier un chemisage de la conduite.',
   'Remplacer la conduite sur la longueur dégradée.',
   'Reprendre le raccordement défectueux.',
   'Corriger la pente de la conduite.',
   'Séparer les eaux usées et les eaux pluviales.',
   'Mettre le raccordement du bâtiment en conformité avec le règlement d’assainissement.',
   'Créer un regard de visite pour faciliter l’entretien.',
   'Éloigner ou retirer les arbres proches de la canalisation.'],
  'Contrôles à prévoir':[
   'Faire un contrôle d’étanchéité de la conduite.',
   'Faire un test à la fumée ou au colorant pour vérifier les raccordements.',
   'Surveiller l’évolution des défauts par un nouveau passage caméra dans un an.',
   'Refaire un passage caméra après les travaux.',
   'Terminer l’inspection des longueurs non parcourues une fois l’accès rétabli.',
   'Localiser le défaut en surface avant d’ouvrir.',
   'Suspendre l’utilisation de la conduite jusqu’à sa réparation.']},
 inst:{
  'Contrôle d’installation':[
   'Resserrer ou remplacer les éléments fuyards, puis refaire un contrôle.',
   'Traiter en premier les anomalies de priorité 1.',
   'Faire contrôler les connexions électriques par une personne habilitée.',
   'Reprendre le calorifuge dégradé.',
   'Prévoir un contrôle périodique de l’installation.',
   'Contrôler les équipements exclus lors du prochain arrêt.']}}
};

/* ---------- Synthèse d’un tronçon : suite proposée selon l’observation relevée ----------
   1 : il faut ensuite refaire un passage caméra */
const SUITE={
 'Fissure':['surveiller la fissure ou poser une manchette',0],
 'Rupture ou effondrement':['réparer la conduite sans attendre',1],
 'Déformation':['mesurer la déformation et prévoir le remplacement de la partie touchée',0],
 'Déplacement d’assemblage':['reprendre l’assemblage déplacé',1],
 'Dégradation de surface':['étudier un chemisage de la conduite',0],
 'Raccordement défectueux':['reprendre le raccordement défectueux',1],
 'Racines':['couper les racines',1],
 'Dépôts':['curer la conduite',1],
 'Obstacle':['retirer l’obstacle',1],
 'Infiltration':['étancher le point d’infiltration et contrôler l’étanchéité',0],
 'Eau stagnante':['contrôler la pente de la conduite',0]
};
