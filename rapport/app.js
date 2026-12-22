{
const $=s=>document.querySelector(s);
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const [n,v] of Object.entries(a||{})){if(v==null||v===false)continue;if(n.startsWith('on'))e.addEventListener(n.slice(2),v);else if(n in e&&n!=='list'&&typeof v!=='string')e[n]=v;else if(n==='value')e.value=v;else e.setAttribute(n,v===true?'':v)}e.append(...k.flat(9).filter(x=>x!=null&&x!==false));return e};
let uid=0;const nid=()=>'c'+(++uid),gid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const low=s=>s.charAt(0).toLowerCase()+s.slice(1), et=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a.at(-1), pl=(n,m)=>n+' '+m+(n>1?'s':'');
const num=v=>{const s=String(v||'').trim().replace(/\s/g,'').replace(',','.').replace(/m$/i,'');return /^\d+(\.\d+)?$/.test(s)?+s:NaN};
const metres=v=>{const n=num(v);return isNaN(n)?String(v||'').trim():n.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' m'};

/* ---------- listes métier ---------- */
const RES=[['electricite','Électricité','#e30613'],['gaz','Gaz / hydrocarbures','#ffd500'],['eau','Eau potable','#1e6fc8'],['assainissement','Assainissement, pluvial','#7b4a21'],['telecom','Télécom, fibre','#1f9d4d'],['chimie','Produits chimiques','#f08a00'],['chauffage','Chauffage, climatisation','#7a3fa0'],['autre','Autre réseau','#9c978a']];
const TYPES={electricite:['BT','HT','Éclairage','Portail','Autre'],gaz:['Gaz','Hydrocarbure','Distribution','Alimentation','Autre'],eau:['Alimentation','Distribution','Autre'],assainissement:['Assainissement','Pluvial'],telecom:['Télécom','Fibre','Commande TBTS','Autre'],chimie:['Autre'],chauffage:['Autre']};
const types=x=>{const l=TYPES[x.c];if(!l)return[];const seul=l.length<2;return [...(x.type||[]).filter(t=>t!=='Autre'),(seul||x.type?.includes('Autre'))&&String(x.typea||'').trim()].filter(Boolean)};
/* matériel caméra : répondu dans chaque tronçon (texte seul dans les anciens brouillons), puis réuni pour le rapport */
const CAM=['Caméra poussée','Robot motorisé','Sonde de localisation'],cams=x=>[x.camera||[]].flat().filter(Boolean);
const camTous=d=>{const l=(d.troncons||[]).flatMap(cams);return l.length?CAM.filter(c=>l.includes(c)):d.tech_itv||[]};
const OBS={'Départ de l’inspection':'Repère','Raccordement':'Repère','Coude ou courbure':'Repère','Aucun défaut visible':'RAS','Fissure':'Défaut structurel','Rupture ou effondrement':'Défaut structurel','Déformation':'Défaut structurel','Déplacement d’assemblage':'Défaut structurel','Dégradation de surface':'Défaut structurel','Raccordement défectueux':'Défaut structurel','Racines':'Défaut fonctionnel','Dépôts':'Défaut fonctionnel','Obstacle':'Défaut fonctionnel','Infiltration':'Défaut fonctionnel','Eau stagnante':'Défaut fonctionnel','Inspection interrompue':'Repère','Fin de l’inspection':'Repère'};
const TEC=['Ultrasons','Caméra COV','Caméra thermique','Contrôle visuel'],PRI=['Priorité 1','Priorité 2','Priorité 3'],AV=['Conforme','Conforme avec réserve','Non conforme'];
const PCO={'Priorité 1':'#e30613','Priorité 2':'#f08a00','Priorité 3':'#ffd500'};

/* ---------- entités : bas de page du rapport et personnel proposé ---------- */
const GRP='04 91 03 29 79  ·  contact@ecores.fr  ·  www.ecores.fr',GDN='Rond-point du Lycée, avenue du 8 mai 1945, 13120 Gardanne';
const ENT={
  'ECORES Réseau':{nom:'ECORES RÉSEAU',jur:'SASU au capital de 5 000 €  ·  SIRET 911 196 418 00014',adr:'40 traverse de l’église, 13015 Marseille  ·  04 91 03 29 79  ·  contact@reseau.ecores.fr  ·  www.reseau.ecores.fr'},
  'ECORES Contrôle':{nom:'ECORES CONTRÔLE',jur:'SASU au capital de 5 000 €  ·  SIRET 911 870 160 00015',adr:'1 montée des Borels, 13015 Marseille  ·  ECORES Groupe : '+GRP},
  'ECORES Fuite':{nom:'ECORES FUITE',jur:'SAS au capital de 8 000 €  ·  SIRET 903 742 468 00015',adr:'1 montée des Borels, 13015 Marseille  ·  ECORES Groupe : '+GRP},
  'ECORES Drone':{nom:'ECORES DRONE',jur:'',adr:'ECORES Groupe : '+GDN+'  ·  '+GRP,acompleter:1}};
const GROUPE={nom:'ECORES GROUPE',jur:'SASU au capital de 200 000 €  ·  SIRET 490 655 180 00050',adr:GDN+'  ·  '+GRP};
const pied=d=>ENT[d.entite]||GROUPE;
/* site public : aucun nom ni téléphone du personnel dans ce fichier. Les listes viennent de l’annuaire que l’appli reçoit
   après connexion (hse-contenu, sur l’appareil) ; déconnecté, elles sont vides. Les noms ajoutés à la main restent sur l’appareil. */
const ANNUAIRE=[];
function lireAnnuaire(){let l=[];try{if(localStorage.getItem('hse-session'))l=JSON.parse(localStorage.getItem('hse-contenu')||'{}')?.annuaire||[]}catch{}
  const net=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),
    tel=t=>{let d=String(t||'').replace(/\D/g,'').replace(/^(00)?33(?=\d{9}$)/,'0');if(d.length===9)d='0'+d;return d.length===10?d.replace(/(\d\d)(?=\d)/g,'$1 '):String(t||'').trim()};
  ANNUAIRE.splice(0,ANNUAIRE.length,...(Array.isArray(l)?l:[]).filter(c=>c&&String(c.nom||'').trim()).map(c=>({n:String(c.nom).trim().replace(/\s+/g,' '),e:EQUIPES.find(e=>net(c.filiale).includes(net(e).replace('ecores ','')))||'ECORES Groupe',t:tel(c.telephone)})).sort((a,b)=>a.n.localeCompare(b.n,'fr')))}
const EQUIPES=[...Object.keys(ENT),'ECORES Plomberie','ECORES Groupe'];
lireAnnuaire();addEventListener('storage',e=>{if(!e.key||/^hse-(session|contenu)$/.test(e.key))lireAnnuaire()});

/* ---------- suggestions par onglets : un clic ajoute la phrase, un second clic la retire ---------- */
const SUG={
 objet:{'Réseaux':['Repérer les réseaux enterrés avant des travaux de terrassement.','Localiser et géoréférencer les réseaux pour établir un plan de récolement.','Réaliser les investigations complémentaires demandées dans le cadre des DT-DICT.','Vérifier la présence de réseaux sur l’emprise d’un futur ouvrage.','Retrouver le tracé d’un réseau dont le plan est inexistant ou incomplet.'],
  'Inspection vidéo':['Contrôler l’état des canalisations avant travaux.','Rechercher l’origine d’un bouchage ou d’un refoulement.','Vérifier la conformité des branchements (eaux usées et eaux pluviales).','Contrôler la canalisation après pose ou réhabilitation.','Localiser une canalisation et ses regards.'],
  'Recherche de fuite':['Rechercher l’origine d’une fuite d’eau sur le réseau.','Localiser une fuite à l’origine d’une surconsommation d’eau.','Rechercher l’origine d’une infiltration ou d’un dégât des eaux.','Rechercher une fuite sur un réseau de chauffage ou de piscine.'],
  'Installation':['Contrôler les installations pour repérer les fuites d’air comprimé, de gaz ou de vapeur.','Repérer les échauffements anormaux des installations électriques.','Contrôler les émissions de COV sur l’unité.','Établir l’état des installations avant un arrêt technique.']},
 lim:{'Accès':['Une partie de la zone était occupée par des véhicules.','Une partie de la zone était inaccessible (clôture, végétation, stockage de matériaux).','Certains regards n’ont pas été trouvés ou étaient inaccessibles (sous enrobé, sous véhicule).','L’intervention a été limitée à la zone indiquée par le client.'],
  'Sol et terrain':['Sol humide ou argileux : la profondeur d’investigation du géoradar est réduite.','Remblais hétérogènes ou nombreux débris perturbant les mesures.','Dalle béton armé perturbant le géoradar.','Surface très irrégulière empêchant le passage du géoradar.'],
  'Réseaux':['Réseau non métallique sans fil traceur : non détectable par méthode électromagnétique.','Réseaux proches et parallèles : signaux difficiles à séparer.','Raccordement du générateur impossible (pas d’accès au réseau).','Plans des exploitants non fournis avant l’intervention.'],
  'Inspection vidéo':['Conduite en charge : la partie sous l’eau n’est pas visible.','Obstacle (racines, dépôts) empêchant la caméra d’avancer.','Regard en charge ou ensablé.','Diamètre trop petit ou coude trop serré pour le passage de la caméra.'],
  'Installation':['Certains équipements étaient à l’arrêt le jour du contrôle.','Certains équipements n’étaient pas accessibles sans nacelle.','Bruit ambiant élevé gênant la mesure par ultrasons.','Armoires électriques non ouvertes : contrôle thermique limité.'],
  'Météo':['Pluie pendant l’intervention.','Fort ensoleillement gênant la lecture des écrans et la thermographie.','Vent fort gênant les mesures.']},
 vig:{'Général':['Des réseaux non détectés peuvent être présents : terrasser avec précaution sur toute la zone.','Réseau en classe B ou C : précision insuffisante pour un terrassement mécanique à proximité.','Marquage au sol à préserver jusqu’à la fin des travaux.'],
  'Électricité':['Ligne électrique dans la zone : risque d’électrisation lors du terrassement.','Câble électrique peu profond : terrassement manuel à proximité.','Câbles d’éclairage ou de portail sous tension possibles, même non signalés.'],
  'Gaz / hydrocarbures':['Conduite de gaz dans la zone : risque d’explosion en cas d’arrachement.','En cas d’odeur de gaz : arrêt des travaux, évacuation et appel du numéro d’urgence de l’exploitant.'],
  'Eau potable':['Conduite d’eau sous pression : risque d’inondation et de ravinement en cas de rupture.'],
  'Assainissement':['Atmosphère dangereuse possible dans les regards (H₂S) : ne pas y descendre.','Canalisation dégradée : risque d’effondrement au passage des engins.'],
  'Télécom, fibre':['Fibre optique dans la zone : un arrachement entraîne une coupure longue et coûteuse.'],
  'Inspection vidéo':['Défaut structurel majeur : risque d’effondrement de la conduite.','Conduite obstruée : risque de débordement.'],
  'Installation':['Anomalie de priorité 1 : mise en sécurité immédiate.','Fuite de gaz relevée : zone à sécuriser jusqu’à la réparation.','Échauffement anormal relevé : risque d’incendie.']},
 pre:{'Général':['Transmettre ce rapport à l’entreprise de travaux avant le démarrage du chantier.','Réaliser des investigations complémentaires sur les réseaux en classe B ou C.','Conserver le marquage au sol jusqu’à la fin des travaux.','Faire valider le tracé par l’exploitant du réseau avant les travaux.'],
  'Électricité':['Contacter l’exploitant électrique pour confirmer le tracé et la profondeur.','Terrasser à la main ou par aspiration à proximité de la ligne.'],
  'Gaz / hydrocarbures':['Contacter l’exploitant gaz avant les travaux.','Terrasser à la main ou par aspiration à proximité de la conduite.'],
  'Eau potable':['Repérer la vanne de coupure avant les travaux.'],
  'Assainissement':['Curer la canalisation puis réaliser une nouvelle inspection.','Vérifier la conformité des branchements.'],
  'Télécom, fibre':['Informer l’opérateur avant les travaux à proximité.'],
  'Inspection vidéo':['Réparer ponctuellement le défaut relevé.','Réhabiliter le tronçon par chemisage.','Remplacer le tronçon.','Réaliser un essai d’étanchéité.','Programmer une nouvelle inspection après travaux.'],
  'Installation':['Réparer les anomalies de priorité 1 sans attendre.','Planifier la réparation des anomalies de priorité 2.','Programmer un nouveau contrôle après réparation.','Réaliser un contrôle annuel des installations.']}};

/* suggestions du tableau Google (onglet « Suggestions ») : elles remplacent les suggestions intégrées */
const SUG_DEFAUT=JSON.parse(JSON.stringify(SUG)),ONG_DEFAUT={};for(const k in SUG)ONG_DEFAUT[k]=Object.keys(SUG[k]);
const QUESTION_SUG={'besoin du client':'objet','facteurs limitants':'lim','facteur limitant':'lim','point de vigilance':'vig','points de vigilance':'vig','preconisations':'pre','preconisation':'pre'};
function suggestionsTableau(){let l=null;try{if(localStorage.getItem('hse-session'))l=JSON.parse(localStorage.getItem('hse-contenu')||'{}')?.suggestions}catch{}
  const n={objet:{},lim:{},vig:{},pre:{}};let vu=false;
  if(Array.isArray(l))for(const x of l){const q=String(x&&x.question||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(),k=QUESTION_SUG[q],t=String(x&&x.texte||'').trim();
    if(!k||!t)continue;vu=true;const o=String(x.onglet||'').trim()||'Général';(n[k][o]=n[k][o]||[]).includes(t)||n[k][o].push(t)}
  for(const k in n)SUG[k]=vu?n[k]:JSON.parse(JSON.stringify(SUG_DEFAUT[k]))}
suggestionsTableau();addEventListener('storage',e=>{if(!e.key||/^hse-(session|contenu)$/.test(e.key))suggestionsTableau()});
const ONG={det:['Réseaux'],itv:['Inspection vidéo'],inst:['Installation'],'':['Recherche de fuite']};
const RTAB={electricite:'Électricité',gaz:'Gaz / hydrocarbures',eau:'Eau potable',assainissement:'Assainissement',telecom:'Télécom, fibre'};
/* onglets proposés selon les prestations cochées ; les réseaux du chantier passent en premier */
const onglets=(cle,v)=>{const d=cur.d,V=vols(d),S=SUG[cle],T=new Set;
  if(cle==='objet'){(d.prest||[]).forEach(p=>(ONG[PREST[p]]||[]).forEach(t=>T.add(t)));Object.keys(S).forEach(t=>T.add(t))}
  else if(cle==='lim'){if(v==='det')['Accès','Sol et terrain','Réseaux','Météo'].forEach(t=>T.add(t));if(v==='itv')['Accès','Inspection vidéo','Météo'].forEach(t=>T.add(t));if(v==='inst')['Accès','Installation','Météo'].forEach(t=>T.add(t));if(!T.size)Object.keys(S).forEach(t=>T.add(t))}
  else{T.add('Général');const ici=[...new Set((d.reseaux||[]).map(x=>RTAB[x.c]).filter(Boolean))];if(V.includes('itv'))ici.push('Assainissement');ici.forEach(t=>T.add(t));if(V.includes('itv'))T.add('Inspection vidéo');if(V.includes('inst'))T.add('Installation');Object.values(RTAB).forEach(t=>T.add(t))}
  Object.keys(S).forEach(t=>{if(!(ONG_DEFAUT[cle]||[]).includes(t))T.add(t)});
  return [...T].filter(t=>S[t]&&S[t].length)};
const ongletVu={};
function suggestions(f,a_,bascule){if(!onglets(f.sug,f.vol).length)return document.createElement('span');const cle=f.sug,tabs=onglets(cle,f.vol),pid=nid(),z=h('details',{class:'sug'}),tl=h('div',{class:'tabs',role:'tablist','aria-label':'Types de suggestions'}),pan=h('div',{role:'tabpanel',id:pid});
  let cur_=ongletVu[f.k]&&tabs.includes(ongletVu[f.k])?ongletVu[f.k]:tabs[0];
  const dessin=()=>{tl.replaceChildren(...tabs.map(t=>h('button',{type:'button',role:'tab','aria-selected':String(t===cur_),'aria-controls':pid,tabindex:t===cur_?0:-1,onclick:()=>{cur_=ongletVu[f.k]=t;dessin()},onkeydown:e=>{const i=tabs.indexOf(t),j=e.key==='ArrowRight'?i+1:e.key==='ArrowLeft'?i-1:-9;if(j===-9)return;e.preventDefault();cur_=ongletVu[f.k]=tabs[(j+tabs.length)%tabs.length];dessin();tl.querySelector('[aria-selected=true]').focus()}},t)));
    pan.setAttribute('aria-label',cur_);pan.replaceChildren(...SUG[cle][cur_].map(t=>{const on=a_().includes(t);return h('button',{type:'button',class:'pro','aria-pressed':String(on),onclick:()=>{bascule(t);dessin();pan.querySelector('[aria-pressed]')&&[...pan.querySelectorAll('.pro')].find(b=>b.textContent.slice(1).trim()===t)?.focus()}},h('b',{'aria-hidden':'true'},on?'✓':'+'),' ',t)}))};
  dessin();z.append(h('summary',{},'Suggestions'),tl,pan);return z}

/* ---------- champs communs ---------- */
const CHANTIER={k:'chantier',n:'Chantier',t:'Le chantier',p:'Ces informations se placent en couverture, dans la synthèse et en haut des pages.',f:d=>[
  {k:'client',l:'Client',r:1,w:1},{k:'affaire',l:'N° d’affaire',r:1,w:1},
  {k:'site',l:'Site d’intervention',r:1,h:'Nom du site, bâtiment, n° de site…'},{k:'adresse',l:'Adresse',h:'N° et rue'},{k:'cpville',l:'Code postal, ville',h:'13120 Gardanne'},
  {k:'date',l:'Date d’intervention',y:'date',r:1,w:1},{k:'attention',l:'À l’attention de',w:1,h:'Destinataire du rapport'},
  
  {k:'equipe',l:'Réalisée par',y:'equipe',r:1},
  {y:'titre',l:'Contacts affichés dans le rapport'},
  {k:'contact1',l:'Contact intervention',w:1,y:'equipe',un:1,tel:'tel1'},{k:'tel1',l:'Téléphone',y:'tel',w:1},{k:'contact2',l:'Contact affaire',w:1,y:'equipe',un:1,tel:'tel2'},{k:'tel2',l:'Téléphone',y:'tel',w:1}]};
const FIN={k:'fin',n:'Créer le rapport',t:'Vérifier et créer le rapport'};

/* ---------- les trois volets du rapport unique ---------- */
const VOL={
det:{n:'Détection de réseaux',titre:'Rapport de détection de réseaux',img:'a/cover.jpg',acc:'Détection · Géoréférencement · Plan',ex:'ex. : repérage avant terrassement',file:'Rapport_Detection',
  objets:['Localisation des ouvrages enterrés','Géoréférencement des réseaux détectés','Marquage au sol','Contrôle visuel d’ouvrage'],hint:'Zone à traiter, réseaux recherchés, travaux prévus ensuite (terrassement, percement, injection…)',zone:'Zone d’intervention',docs:['Plan numérique','Plan papier','Coordonnées'],ex2:{lim:'Accès, zones non dégagées, ouvrage non accessible, personne absente…',con:'Réseaux repérés, points restés incertains, conséquence pour les travaux',vig:'Zone d’incertitude, percement interdit, condition à lever avant travaux',pre:'ex. : ne pas percer dans la zone repérée par une croix sur le plan'},
  etapes:[{k:'m_det',n:'Méthodes',t:'Les techniques employées',f:d=>[{k:'tech_det',l:'Techniques employées',y:'multi',r:1,maj:1,o:['Détection électromagnétique','Géoradar','Détection acoustique','Géoréférencement','Caméra et sonde','Thermographie infrarouge']},geo(d)&&{k:'projection',l:'Projection du plan',y:'choix',r:1,o:['CC42','CC43','CC44','CC45','CC46','CC47','CC48','CC49','CC50','Lambert-93']}]},
   {k:'r_det',n:'Réseaux',t:'Les réseaux recherchés',p:'Ajoute une ligne par réseau, même non détecté. Deux câbles ou deux conduites : deux lignes.',f:()=>[{k:'reseaux',y:'cartes',r:1,l:'Au moins un réseau',neuf:RES.map(([c,n,co])=>({l:n,co,v:{c}})),
     nom:x=>x.c==='autre'&&x.nom||RES.find(r=>r[0]===x.c)[1],co:x=>RES.find(r=>r[0]===x.c)[2],res:x=>[types(x).join(', '),x.detecte,metres(x.prof),x.photos?.length&&pl(x.photos.length,'photo')].filter(Boolean).join(' · '),
     f:x=>[x.c==='autre'&&{k:'nom',l:'Nature du réseau'},TYPES[x.c]?.length>1&&{k:'type',l:'Type',y:'multi',maj:1,o:TYPES[x.c]},TYPES[x.c]?.length===1?{k:'typea',l:'Type',h:'À renseigner'}:x.type?.includes('Autre')&&{k:'typea',l:'Autre type',h:'À renseigner'},{k:'detecte',l:'Détecté',y:'choix',maj:1,o:['Oui','Partiel','Non','Sans objet']},{k:'methode',l:'Méthode',w:1,y:'combo',o:['Électromagnétique','Géoradar','Acoustique','Sonde / aiguille','Caméra + sonde','Contrôle visuel']},!/^(Non|Sans objet)$/.test(x.detecte||'')&&{k:'prof',l:'Profondeur',s:'en mètres',w:1,m:'decimal'},!/^(Non|Sans objet)$/.test(x.detecte||'')&&{k:'classe',l:'Classe de précision',y:'choix',o:['A','B','C']},{k:'obs',l:'Observations',y:'area',h:'Tracé, marquage au sol, réserves…'},{k:'photos',l:'Photos de ce réseau',y:'photos',com:1,cap:'Commentaire de la photo'}]}]}],
  auto:d=>{const R=d.reseaux||[],nm=x=>low(x.c==='autre'?x.nom||'autre réseau':RES.find(r=>r[0]===x.c)[1]),ty=x=>types(x).map(t=>/^\p{Lu}{2}/u.test(t)?t:low(t)).join(', '),ds=x=>{const a=[ty(x),x.prof&&'P = '+metres(x.prof),x.classe&&'classe '+x.classe].filter(Boolean);return nm(x)+(a.length?' ('+a.join(', ')+')':'')},g=v=>R.filter(x=>x.detecte===v);
    return [g('Oui').length&&'Réseaux repérés dans la zone : '+et(g('Oui').map(ds))+'.',g('Partiel').length&&'Réseaux repérés en partie : '+et(g('Partiel').map(ds))+'. Leur tracé reste incertain.',g('Non').length&&'Réseaux recherchés et non détectés : '+et(g('Non').map(x=>nm(x)+(ty(x)?' ('+ty(x)+')':'')))+'.'].filter(Boolean).join('\n')},
  fill(a,d,D,X){
    
    const R=d.reseaux||[];if(!R.length)a.drop(X,'resultats');else a.repeat(X,'reseaux',R,(n,x)=>{a.put(n,'reseau',x.nom,'Autre réseau');const ty=types(x).join(', ');if(ty)a.put(n,'type-de-reseau',ty);else a.up(a.one(n,'type-de-reseau'),'p').remove();a.put(n,'detecte',x.detecte);a.put(n,'methode',x.methode);const vu=!/^(Non|Sans objet)$/.test(x.detecte||'');a.put(n,'classe-de-precision',vu?x.classe:'');a.put(n,'profondeur',vu?metres(x.prof):'');a.put(n,'observations',x.obs)},x=>x.c);
    /* fiches par réseau : une par réseau recherché (sauf « Sans objet »), avec sa synthèse et ses photos */
    const P=d.photos||[],Q=R.filter(x=>x.detecte!=='Sans objet'),b=a.bloc(X,'reperage');if(!P.length&&!Q.length&&!d.commentaire?.trim())return b.remove();
    const m=a.bloc(b,'photos-reseau'),vide=m.cloneNode(true);let at=m;
    Q.forEach((x,i)=>{const n=vide.cloneNode(true),nom=x.c==='autre'?x.nom||'Autre réseau':RES.find(r=>r[0]===x.c)[1],ty=types(x).join(', '),vu=!/^(Non|Sans objet)$/.test(x.detecte||'');at.after(n);at=n;
      a.put(n,'fr-numero',String(i+1));a.put(n,'reseau-photographie',nom+(ty?' : '+ty:''));a.put(n,'fr-origine',nom);a.put(n,'fr-type',ty);a.put(n,'fr-detecte',x.detecte);a.put(n,'fr-methode',x.methode);a.put(n,'fr-classe',vu?x.classe:'');
      if(x.obs?.trim())a.put(n,'fr-synthese',x.obs);else a.bloc(n,'fr-synthese')?.remove();
      if(x.photos?.length)a.pairs(n,x.photos,j=>nom+', photo '+(j+1));else a.up(a.one(n,'rep.photos'),'tbl').remove()});
    if(!Q.length)a.bloc(b,'titre-fiches-reseau')?.remove();
    m.remove();if(d.commentaire?.trim())a.put(b,'commentaire',d.commentaire);else a.up(a.one(b,'commentaire'),'p').remove();if(P.length)a.pairs(b,P,i=>'Photo '+(i+1));else a.up(a.one(b,'rep.photos'),'tbl').remove()}},

itv:{n:'Inspection vidéo',titre:'Rapport d’inspection vidéo',img:'a/cover_itv.jpg',acc:'Inspection vidéo · Localisation · Plan',ex:'ex. : contrôle du réseau d’eaux usées',file:'Rapport_Inspection_Video',
  objets:['État général de la canalisation','Recherche d’un défaut ou d’une obstruction','Contrôle avant ou après travaux','Repérage du tracé et des branchements'],hint:'Canalisations concernées, désordre constaté (odeur, refoulement, infiltration…), travaux prévus',zone:'Zone d’intervention et accès',docs:['Vidéos','Photos','Plan de repérage'],ex2:{lim:'Regard non accessible, conduite en charge, obstacle, coude, longueur non parcourue…',con:'État général des canalisations, défauts principaux et leur position',vig:'Risque d’effondrement, de refoulement ou de pollution, mesure à prendre sans attendre',pre:'ex. : curer le tronçon 2 et refaire un passage caméra'},
  etapes:[{k:'r_itv',n:'Tronçons',t:'Les tronçons inspectés',p:'Un tronçon par passage de caméra. Le tableau de synthèse et le nombre de défauts se calculent tout seuls.',f:()=>[{k:'troncons',y:'cartes',r:1,l:'Au moins un tronçon',neuf:[{l:'Ajouter un tronçon',v:{obs:[{pos:'0',o:'Départ de l’inspection',c:'Repère'}]}}],
     nom:(x,i)=>'Tronçon '+(i+1),res:x=>[[x.de,x.a].filter(Boolean).join(' → '),x.avis].filter(Boolean).join(' · '),
     f:()=>[{k:'de',l:'Départ',w:1,h:'Tampon jardin, regard R1…'},{k:'a',l:'Arrivée',w:1},{k:'reseau',l:'Réseau',w:1,y:'combo',o:['EU','EP','Unitaire','Drain']},{k:'mat',l:'Matériau et diamètre',w:1,h:'PVC Ø 100'},{k:'longt',l:'Longueur du tronçon',s:'en mètres',w:1,m:'decimal'},{k:'long',l:'Longueur inspectée',s:'en mètres',w:1,m:'decimal'},{k:'intro',l:'Point d’introduction',w:1,h:'Tampon, regard, naissance…'},
       {k:'sens',l:'Sens',y:'choix',o:['Amont → aval','Aval → amont']},{k:'camera',l:'Matériel employé',y:'multi',o:CAM},{k:'eau',l:'Mise en eau',y:'choix',o:['Oui','Non','Non communiquée']},{k:'obs',l:'Observations, dans l’ordre du passage',y:'obs'},
       {k:'avis',l:'Avis sur le tronçon',y:'choix',o:AV},{k:'syn',l:'Synthèse du tronçon',y:'area',h:'État de la conduite, défauts à retenir, suite à donner'},{k:'photos',l:'Photos et captures caméra',y:'photos',cap:'Intérieur de la conduite, position … m'}]}]}],
  auto:d=>{const T=d.troncons||[];if(!T.length)return'';const L=T.reduce((s,x)=>s+(num(x.long)||0),0),o=[pl(T.length,'tronçon')+' inspecté'+(T.length>1?'s':'')+(L?', soit '+metres(L):'')+'.'];
    for(const v of AV){const g=T.map((x,i)=>x.avis===v&&i+1).filter(Boolean);if(g.length)o.push(v+' : '+(g.length>1?'tronçons ':'tronçon ')+et(g)+'.')}
    const de=T.flatMap((x,i)=>(x.obs||[]).filter(q=>/^Défaut/.test(q.c||'')).map(q=>low(q.o||q.c)+' (tronçon '+(i+1)+(q.pos?', à '+metres(q.pos):'')+')'));if(de.length)o.push('Défauts relevés : '+et(de)+'.');else if(T.every(x=>x.avis==='Conforme'))o.push('Aucun défaut relevé sur les longueurs inspectées.');return o.join('\n')},
  fill(a,d,D,X){
    const T=d.troncons||[];if(!T.length){a.drop(X,'resultats');a.drop(X,'fiches');return}
    const nb=(x,c)=>x.avis||(x.obs||[]).some(o=>/^Défaut/.test(o.c||''))?String((x.obs||[]).filter(o=>o.c===c).length):'',base=(n,x)=>{a.put(n,'depart',x.de);a.put(n,'arrivee',x.a);a.put(n,'reseau-inspecte',x.reseau);a.put(n,'materiau',x.mat);a.put(n,'longueur',metres(x.long));a.put(n,'longueur-du-troncon',metres(x.longt));a.put(n,'conformite',x.avis)};
    /* tableau trié par avis : non conformes en haut, conformes en bas ; le n° reste celui de la fiche */
    const rang=x=>({'Non conforme':0,'Conforme avec réserve':1,'Conforme':3}[x.avis]??2),tri=T.map((x,i)=>({x,i})).sort((p,q)=>rang(p.x)-rang(q.x)||p.i-q.i);
    a.repeat(X,'troncons',tri,(n,{x,i})=>{a.put(n,'n-de-troncon',String(i+1));base(n,x)});
    const f1=a.one(X,'bloc.fiche.1'),f2=a.one(X,'bloc.fiche.2'),m2=f2.cloneNode(true);let at=f1;f2.remove();
    T.forEach((x,i)=>{let n=f1;if(i){n=m2.cloneNode(true);at.after(n);at=n;const w=[...n.getElementsByTagNameNS(a.W,'t')].find(t=>t.textContent==='2');w.textContent=String(i+1)}
      if(i&&!x.photos?.length&&!T[i-1].photos?.length)n.getElementsByTagNameNS(a.W,'pageBreakBefore')[0]?.remove();
      base(n,x);a.put(n,'point-d-introduction',x.intro);a.put(n,'sens',x.sens);a.put(n,'materiel',cams(x).join(', '));a.put(n,'mise-en-eau',x.eau,'Non communiquée');
      const O=(x.obs||[]).filter(o=>o.pos||o.o||o.c||o.d).map(o=>({...o})).sort((p,q)=>(num(p.pos)||0)-(num(q.pos)||0)),fin=num(x.longt)||num(x.long)||Math.max(0,...O.map(o=>num(o.pos)||0))||1;
      let k=0;for(const o of O){const p=num(o.pos)||0;o.n=/^Défaut/.test(o.c||'')||(o.c==='Repère'&&p>0&&p<fin)?++k:0}
      if(O.length){a.repeat(n,'observations',O,(q,o)=>{a.put(q,'position',metres(o.pos));a.put(q,'observation',o.o);if(o.d?.trim())a.put(q,'detail',o.d);else a.up(a.one(q,'detail'),'p').remove();
          badge(a,a.one(q,'repere-n'),o.n?String(o.n):'—',o.n&&COUL[o.c]);badge(a,a.one(q,'constat'),o.c||'—',COUL[o.c])});
        a.photo(n,'lineaire',lineaire(x,O,fin),[2.8,Math.min(17,Math.max(4.5,.8*O.length+1.4))],{crop:false,alt:'Vue linéaire du tronçon '+(i+1)})}
      else a.drop(n,'vue-lineaire');
      if(x.syn?.trim())a.put(n,'synthese-du-troncon',x.syn);else a.drop(n,'synthese');
      const P=x.photos||[];if(P.length)a.pairs(a.bloc(n,'fiche-photos'),P,j=>'Photo '+(j+1));else a.drop(n,'fiche-photos')})}},

inst:{n:'Contrôle d’installation',titre:'Rapport de contrôle d’installation',img:'a/cover_inst.jpg',acc:'Ultrasons · Caméra COV · Thermographie',ex:'ex. : recherche de fuites sur réseau de gaz',file:'Rapport_Controle_Installation',
  objets:['Fuites d’air comprimé, de gaz ou de vapeur','Émissions de COV','Points chauds et échauffements','Pertes thermiques et calorifuge'],hint:'Unités et équipements à contrôler, désordre constaté, suite prévue (maintenance, arrêt, travaux…)',zone:'Périmètre contrôlé',docs:['Photos et vidéos','Plan de repérage','Mesures'],ex2:{lim:'Équipement à l’arrêt ou inaccessible, vent, bruit de fond, surface réfléchissante…',con:'État général de l’installation, anomalies principales, conséquence pour l’exploitation',vig:'Fuite ou échauffement dangereux, mise en sécurité demandée, personne prévenue et heure',pre:'ex. : resserrer la bride B12, puis nouveau contrôle aux ultrasons'},
  etapes:[{k:'m_inst',n:'Conditions',t:'Conditions et matériel de contrôle',f:d=>[{k:'installation',l:'Installation',w:1,h:'Unité, ligne, local…'},{k:'fluide',l:'Fluide ou énergie',w:1,h:'Gaz, vapeur, air, électricité…'},{k:'etatc',l:'État au contrôle',y:'choix',o:['En service','En service partiel','À l’arrêt']},{k:'pression',l:'Pression ou charge',w:1,h:'bar, % de charge'},{k:'temp',l:'Température ambiante',w:1,h:'°C'},{k:'meteo',l:'Vent et météo',w:1},{k:'exclus',l:'Équipements exclus',w:1,h:'Non accessibles, à l’arrêt…'},{k:'atex',l:'Zone ATEX',y:'choix',o:['Non','Oui, matériel adapté','Oui, hors zone contrôlée']},
     {y:'titre',l:'Matériel employé'},{k:'tech_inst',l:'Techniques employées',y:'multi',r:1,maj:1,o:TEC.slice(0,3)},...TEC.slice(0,3).filter(t=>d.tech_inst?.includes(t)).map(t=>({k:'app_'+t,l:'Appareil : '+low(t),h:'Modèle, n° de série, date d’étalonnage'})),{k:'ref',l:'Norme appliquée',s:'à cocher seulement si la mission la suit',y:'multi',o:['ISO 29821 (ultrasons)','NF EN 17628 et 15446 (COV)','NF ISO 18434-1 (thermique)']}]},
   {k:'r_inst',n:'Anomalies',t:'Les anomalies relevées',p:'Les totaux par priorité se calculent tout seuls.',f:d=>[{k:'points',l:'Points contrôlés',w:1,m:'numeric',r:1},{k:'sans',l:'Points sans anomalie',s:'calculé si vide',w:1,m:'numeric'},{k:'anomalies',y:'cartes',neuf:[{l:'Ajouter une anomalie',v:{}}],
     nom:(x,i)=>'Anomalie '+(i+1),co:x=>PCO[x.prio],res:x=>[x.eq,x.prio].filter(Boolean).join(' · '),
     f:()=>[{k:'eq',l:'Équipement',w:1,h:'Bride, vanne, armoire… et repère'},{k:'loc',l:'Localisation',w:1,h:'Unité, niveau, zone'},{k:'tech',l:'Technique',y:'choix',o:TEC},{k:'mes',l:'Mesure',h:'dB, ppm, T max, ΔT, émissivité…'},{k:'prio',l:'Priorité',y:'choix',o:PRI,cs:PCO},{k:'constat',l:'Constat',y:'area',h:'Ce qui a été observé, cause probable'},{k:'action',l:'Action recommandée',y:'area',h:'Quoi, qui, sous quel délai'},{k:'pa',l:'Photo visible',w:1,y:'photos',max:1,cap:'Photo visible'},{k:'pb',l:'Image de mesure',w:1,y:'photos',max:1,cap:'Image thermique, COV ou ultrasons'}]},{k:'rien',l:'S’il n’y a aucune anomalie',y:'multi',o:['Je confirme : aucune anomalie relevée'],r:!(d.anomalies||[]).length,ml:'Anomalies, ou confirmation qu’il n’y en a aucune'}]}],
  auto:d=>{const A=d.anomalies||[];if(!A.length&&!d.rien?.length)return'';const o=[(d.points?pl(+d.points||d.points,'point')+' contrôlé'+(+d.points>1?'s':'')+', ':'')+(A.length?pl(A.length,'anomalie')+' relevée'+(A.length>1?'s':''):'aucune anomalie relevée')+(A.length&&A.some(x=>x.prio)?' : '+et(PRI.map(p=>[A.filter(x=>x.prio===p).length,p]).filter(x=>x[0]).map(([n,p])=>n+' en '+low(p))):'')+'.'];
    const s=o[0];o[0]=s.charAt(0).toUpperCase()+s.slice(1);const u=A.map((x,i)=>x.prio==='Priorité 1'&&(x.eq||'anomalie '+(i+1))+(x.loc?' ('+x.loc+')':'')).filter(Boolean);if(u.length)o.push('À traiter sans attendre : '+et(u)+'.');return o.join('\n')},
  fill(a,d,D,X){const K={'Ultrasons':'ultrasons','Caméra COV':'camera-cov','Caméra thermique':'camera-thermique'};
    for(const [t,k] of [['installation','installation'],['etat-au-controle','etatc'],['fluide','fluide'],['pression-ou-charge','pression'],['temperature-ambiante','temp'],['vent-et-meteo','meteo'],['zone-atex','atex'],['equipements-exclus','exclus']])a.put(D,t,d[k]);
    for(const t in K)a.put(a.doc,'appareil-'+K[t],d['app_'+t],'non précisé');
    const rf=(d.ref||[]).map(x=>x.startsWith('ISO')?'ultrasons':x.includes('COV')?'camera-cov':'camera-thermique');if(rf.length)a.keepRows('case.ref.',rf);else a.drop(D,'referentiels');
    const A=d.anomalies||[],c=p=>A.filter(x=>x.prio===p).length,n=parseInt(d.points),sa=String(d.sans||'').trim()||(isNaN(n)||!(A.length||d.rien?.length)?'':String(Math.max(0,n-A.length)));
    a.put(X,'total-points-controles',d.points);a.put(X,'total-sans-anomalie',sa);const sur=A.length||d.rien?.length;PRI.forEach((p,i)=>a.put(X,'total-priorite-'+(i+1),sur?String(c(p)):''));
    if(!A.length){a.drop(X,'resultats');a.drop(X,'fiches');if(!sur)a.drop(X,'sans-anomalie');return}a.drop(X,'sans-anomalie');
    a.repeat(X,'anomalies',A,(q,x,i)=>{a.put(q,'n-d-anomalie',String(i+1));a.put(q,'equipement',[x.eq,x.loc].filter(Boolean).join(', '));a.put(q,'technique',x.tech);a.put(q,'constat',x.constat);a.put(q,'mesure',x.mes);a.put(q,'priorite',x.prio)});
    a.repeat(X,'fiches',A,(q,x,i)=>{a.put(q,'n-d-anomalie',String(i+1));a.put(q,'priorite',x.prio,'Priorité à définir');a.put(q,'equipement',x.eq);a.put(q,'localisation',x.loc);a.put(q,'technique',x.tech);a.put(q,'mesure',x.mes);a.put(q,'constat',x.constat);a.put(q,'action-recommandee',x.action);
      const pa=x.pa?.[0],pb=x.pb?.[0];if(!pa&&!pb){a.up(a.one(q,'photo.a'),'tr').remove();return}
      for(const [k,p,l] of [['a',pa,'Photo visible'],['b',pb,'Image de mesure']])if(p){a.photo(q,'photo.'+k,p,[8.55,5.5],{crop:k==='a'});a.put(q,'legende-'+k,p.cap||l)}else a.emptyCell(a.up(a.one(q,'photo.'+k),'tc'))})}}
};
/* la liste des prestations pilote tout le rapport : les trois premières ouvrent la partie réseaux, la dernière la partie caméra */
const PREST={'Géoréférencement des réseaux et ouvrages':'det','Géodétection des réseaux et ouvrages':'det','Géolocalisation des réseaux et ouvrages':'det','Inspections vidéo':'itv','Recherche de fuite':'','Contrôle et expertise d’installation':'inst','Contrôle et expertise des réseaux':'det'};
const geo=d=>[...(d.prest||[]),...(d.tech_det||[])].some(x=>/^Géoréf/.test(x))||(d.docs||[]).includes('Coordonnées');
/* synthèse des réseaux (seulement avec la détection) : les 7 réseaux toujours listés, présent = détecté (même en partie) ou parcouru à la caméra ; un « autre réseau » n'est ajouté que s'il est présent */
const CAMRES=[[/^(EU|EP|EV|Unitaire|Drain)\b|assain|pluvial|us[ée]es/i,'assainissement'],[/^AEP\b|potable/i,'eau'],[/gaz|hydrocarb/i,'gaz'],[/[ée]lec/i,'electricite'],[/t[ée]l[ée]com|fibre/i,'telecom'],[/chimi/i,'chimie'],[/chauff|clim/i,'chauffage']];
const SYNTH=['electricite','eau','assainissement','gaz','chimie','chauffage','telecom'];
const presents=d=>{const V=vols(d);if(!V.includes('det'))return[];const ligne=c=>RES.find(q=>q[0]===c),oui=new Set,autres=new Map;
  for(const x of d.reseaux||[])if(/^(Oui|Partiel)$/.test(x.detecte||'')){if(x.c==='autre'){const n=String(x.nom||'').trim()||'Autre réseau';autres.set(cle(n),n)}else oui.add(x.c)}
  if(V.includes('itv'))for(const t of d.troncons||[]){const v=String(t.reseau||'').trim();if(!v)continue;const c=CAMRES.find(q=>q[0].test(v))?.[1];if(c)oui.add(c);else autres.set(cle(v),v)}
  return [...SYNTH.map(c=>({nom:ligne(c)[1],co:ligne(c)[2],pres:oui.has(c)?'Oui':'Non'})),...[...autres.values()].map(n=>({nom:n,co:ligne('autre')[2],pres:'Oui'}))]};
/* synthèse des réseaux inspectés : sans défaut = longueur inspectée, aucun défaut noté et avis « Conforme » ou non donné ; le reste est à surveiller ou non inspecté */
const itvsyn=d=>{if(!vols(d).includes('itv'))return null;const T=d.troncons||[],L=x=>parseFloat(String(x.long||'').replace(',','.'))||0,tot=T.reduce((s,x)=>s+L(x),0);
  const ok=T.filter(x=>L(x)>0&&!(x.obs||[]).some(o=>/^Défaut/.test(o.c||''))&&(!x.avis||x.avis==='Conforme')).length;
  return {n:String(T.length),lin:tot.toFixed(2).replace('.',',')+' m',ok:String(ok),ko:String(T.length-ok)}};
/* fiche tronçon : pastilles de couleur et schéma linéaire (dessiné ici, inséré comme image) */
const COUL={'RAS':'#1F9D4D','Repère':'#6E6A5E','Défaut fonctionnel':'#F08A00','Défaut structurel':'#E30613'};
const badge=(a,s,t,c)=>{if(!s)return;a.text(s,c?'\u00a0'+t+'\u00a0':t);for(const e of [...s.getElementsByTagNameNS(a.W,'shd')])c?e.setAttributeNS(a.W,'w:fill',c.slice(1)):e.remove();if(!c)for(const e of [...s.getElementsByTagNameNS(a.W,'color')])e.setAttributeNS(a.W,'w:val','9C978A')};
function lineaire(x,O,fin){const cm=118,W=Math.round(2.8*cm),H=Math.round(Math.min(17,Math.max(4.5,.8*O.length+1.4))*cm),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,W,H);const cx=W/2,R=.46*cm,y0=R+6,y1=H-R-6,pw=.3*cm,top=y0+R,bas=y1-R,insp=num(x.long),lt=num(x.longt);
  const yd=p=>top+Math.max(0,Math.min(1,p/fin))*(bas-top);
  const tube=(a,b,f,dash)=>{g.fillStyle=f;g.fillRect(cx-pw/2,a,pw,b-a);g.strokeStyle='#9fb3c6';g.lineWidth=3;g.setLineDash(dash?[12,10]:[]);g.strokeRect(cx-pw/2,a,pw,b-a);g.setLineDash([])};
  const yi=lt&&insp&&insp<lt?yd(insp):bas;tube(top,yi,'#d6e3ef');if(yi<bas)tube(yi,bas,'#efece4',1);
  const court=v=>{const t=String(v||'').trim().split(/\s+/).pop()||'';return t.length>5?t.slice(0,5):t};
  const rond=(y,lab,fort)=>{g.beginPath();g.arc(cx,y,R,0,7);g.fillStyle='#fff';g.fill();g.lineWidth=fort?7:5;g.strokeStyle=fort?'#1d1d1b':'#6e6a5e';g.stroke();g.fillStyle='#1d1d1b';g.textAlign='center';g.textBaseline='middle';
    let f=34;g.font='600 '+f+'px Poppins, sans-serif';while(g.measureText(lab).width>R*1.7&&f>16){f-=2;g.font='600 '+f+'px Poppins, sans-serif'}g.fillText(lab,cx,y+2)};
  const M=O.filter(o=>o.n),r=.24*cm;let prev=-1e9;const ys=M.map(o=>{let y=Math.max(yd(num(o.pos)||0),prev+2.3*r);prev=y;return y});
  for(let j=ys.length-1;j>=0;j--){const lim=(j===ys.length-1?bas-r:ys[j+1]-2.3*r);if(ys[j]>lim)ys[j]=lim}
  M.forEach((o,j)=>{g.beginPath();g.arc(cx,ys[j],r,0,7);g.fillStyle=COUL[o.c]||'#6E6A5E';g.fill();g.lineWidth=4;g.strokeStyle='#fff';g.stroke();g.fillStyle='#fff';g.font='700 '+(o.n>9?24:30)+'px Poppins, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(o.n),cx,ys[j]+2)});
  rond(y0,court(x.de)||'D',1);rond(y1,court(x.a)||'A',0);
  const u=c.toDataURL('image/jpeg',.93),b=atob(u.split(',')[1]),z=new Uint8Array(b.length);for(let j=0;j<b.length;j++)z[j]=b.charCodeAt(j);
  return {blob:new Blob([z],{type:'image/jpeg'}),w:W,h:H,cap:'Vue linéaire'}}
const NOMS={det:'Détection de réseaux',itv:'Inspection vidéo',inst:'Contrôle d’installation'},LEG={electricite:'Électricité',gaz:'Gaz',chimie:'Chimie',eau:'Eau potable',assainissement:'EU / EP',chauffage:'Chauffage',telecom:'Télécom'};
VOL.det.docs=['Plan numérique','Plan DWG','Plan papier','Coordonnées'];
const vols=d=>Object.keys(VOL).filter(v=>(d.prest||[]).some(p=>PREST[p]===v)||v==='inst'&&d.inst);
/* le rapport est recomposé à chaque réponse : titre, couverture, étapes et sections */
const TR=()=>{const d=cur.d,V=vols(d),un=V.length===1&&VOL[V[0]],premier=VOL[V[0]]||VOL.det,uniq=a=>[...new Set(a)],ex=k=>premier.ex2[k];
  return {V,titre:'Rapport d’intervention',img:un?un.img:'a/cover.jpg',acc:'Géoréférencement - Contrôle et expertise des réseaux - Plan',ex:premier.ex,file:'Rapport_Intervention',
    auto:()=>V.map(v=>{const t=VOL[v].auto(d);return t&&V.length>1?NOMS[v]+'. '+t:t}).filter(Boolean).join('\n'),
    etapes:[{k:'choix',n:'Interventions',t:'Qu’as-tu fait sur ce chantier ?',p:'Coche tout ce qui a été fait : les questions et les pages du rapport suivent.',f:()=>[{k:'prest',l:'Prestations réalisées',y:'multi',r:1,maj:1,o:Object.keys(PREST)}]},
      CHANTIER,{k:'mission',n:'Mission',t:'La mission',f:()=>[{k:'objet',l:'Besoin du client',y:'area',h:premier.hint,sug:'objet'},{k:'vue',l:'Vue d’ensemble du site',y:'photos',max:1,cap:'Vue d’ensemble du site'},{k:'zone',l:'Plan ou vue aérienne de la zone',y:'photos',max:1,cap:premier.zone}]},
      
      ...V.flatMap(v=>VOL[v].etapes.slice(v==='det'?1:0)),
      {k:'plans',n:'Plans',t:'Les plans',p:V.length?'':'Coche d’abord tes prestations à l’étape «\u00a0Interventions\u00a0» : les plans à ajouter en dépendent.',f:()=>[V.includes('det')&&{k:'projection',l:'Projection du plan',s:'affichée sur la page du plan',y:'choix',o:['CC42','CC43','CC44','CC45','CC46','CC47','CC48','CC49','CC50','Lambert-93']},...V.map(v=>({k:'plan_'+v,l:{det:'Plan des réseaux',itv:'Plan des tronçons',inst:'Plan des points contrôlés'}[v],s:'pleine page, en paysage',y:'photos',max:1,plan:1}))]},
      {k:'conclusion',n:'Conclusion',t:'Conclusion et préconisations',f:()=>[...V.map(v=>({k:'limites_'+v,l:'Facteurs limitants'+(V.length>1?' : '+low(NOMS[v]):''),y:'area',h:VOL[v].ex2.lim,sug:'lim',vol:v})),{k:'conclusion',l:'Conclusion',y:'area',r:1,h:ex('con'),auto:()=>TR().auto()},
        {k:'vigilance',l:'Point de vigilance',s:'encadré rouge, seulement si nécessaire',y:'area',h:ex('vig'),sug:'vig'},{k:'preconisations',l:'Préconisations',y:'lignes',h:ex('pre'),sug:'pre'},{k:'docs',l:'Documents remis avec le rapport',y:'multi',o:uniq(V.flatMap(v=>VOL[v].docs))},{k:'autredoc',l:'Autre document remis'},{k:'validepar',l:'Rapport validé par',w:1,y:'equipe',un:1},{k:'datevalid',l:'Date de validation',s:'en couverture',y:'date',w:1,r:1}]},FIN]}};
/* brouillons de la première version : un type par rapport */
const migrer=r=>{const d=r.d;
  /* photos et commentaire du repérage, retirés du formulaire : ils rejoignent le premier réseau, où ils restent visibles et modifiables */
  const r1=d.reseaux?.[0];if(r1&&d.photos?.length){r1.photos=[...(r1.photos||[]),...d.photos];delete d.photos}if(r1&&d.commentaire?.trim()){r1.obs=[r1.obs,d.commentaire].filter(Boolean).join('\n');delete d.commentaire}
  for(const x of d.troncons||[])if(typeof x.camera==='string')x.camera=cams(x);if(d.prest)return r;
  if(!d.vol){const k=r.type||'det';d.vol=[k];for(const [a,b] of [['objets','objets_'+k],['techniques','tech_'+k],['plan','plan_'+k],['limites','limites_'+k]])if(d[a]!==undefined){d[b]=d[a];delete d[a]}r.vu=[]}
  const o=d.objets_det||[],P=Object.keys(PREST),s=new Set;if(d.vol.includes('det')){if(o.some(x=>/^Géoréf/.test(x)))s.add(P[0]);if(o.some(x=>/^Localisation/.test(x)))s.add(P[2]);if(!s.size||d.tech_det?.length)s.add(P[1])}if(d.vol.includes('itv'))s.add(P[3]);
  d.prest=P.filter(x=>s.has(x));d.inst=d.vol.includes('inst');r.pas=0;return r};

/* ---------- brouillons (dans ce navigateur) ---------- */
let base=null,mem=new Map;
const ouvrir=()=>new Promise(ok=>{try{const r=indexedDB.open('ecores-rapports',1);r.onupgradeneeded=()=>r.result.createObjectStore('r',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=r.onblocked=()=>ok(null)}catch{ok(null)}});
const tx=(m,f)=>new Promise((ok,ko)=>{const t=base.transaction('r',m),q=f(t.objectStore('r'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>ko(t.error)});
const tous=async()=>base?tx('readonly',s=>s.getAll()):[...mem.values()];
const rangerLocal=async r=>{if(base)await tx('readwrite',s=>s.put(r));else mem.set(r.id,r)};
const ranger=async r=>{await rangerLocal(r);Synchro.modifie(r.id)};
const jeterLocal=async id=>{if(base)await tx('readwrite',s=>s.delete(id));else mem.delete(id)};
const jeter=async id=>{await jeterLocal(id);Synchro.supprime(id)};
const memo=(v)=>{try{if(v)localStorage.setItem('ecores-contacts',JSON.stringify(v));else return JSON.parse(localStorage.getItem('ecores-contacts')||'{}')}catch{return {}}};

let cur=null,pas=0,minut=0,dl=null;
/* ---------- enregistrement automatique sur le compte ECORES ---------- */
/* Les photos et plans (Blob) voyagent à part : dans le document, { $f: clé } ; clé = empreinte du contenu. */
const cleBlob=new WeakMap,blobDeCle=new Map;
async function empreinte(b){if(cleBlob.has(b))return cleBlob.get(b);let k;
 try{const d=new Uint8Array(await crypto.subtle.digest('SHA-256',await b.arrayBuffer()));k='h'+Array.from(d.slice(0,16),x=>x.toString(16).padStart(2,'0')).join('')}catch(e){k='r'+gid()}
 cleBlob.set(b,k);blobDeCle.set(k,b);return k}
async function versDoc(v){if(v instanceof Blob)return {$f:await empreinte(v),t:v.type||''};
 if(Array.isArray(v)){const o=[];for(const x of v)o.push(await versDoc(x));return o}
 if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))o[k]=await versDoc(v[k]);return o}return v}
async function depuisDoc(v,lire){if(v&&typeof v==='object'&&!Array.isArray(v)&&typeof v.$f==='string'){let b=blobDeCle.get(v.$f);if(!b){b=await lire(v.$f);if(v.t&&b.type!==v.t)b=new Blob([b],{type:v.t});cleBlob.set(b,v.$f);blobDeCle.set(v.$f,b)}return b}
 if(Array.isArray(v)){const o=[];for(const x of v)o.push(await depuisDoc(x,lire));return o}
 if(v&&typeof v==='object'){const o={};for(const k of Object.keys(v))o[k]=await depuisDoc(v[k],lire);return o}return v}
const clesDoc=(v,l=[])=>{if(Array.isArray(v))v.forEach(x=>clesDoc(x,l));else if(v&&typeof v==='object'){if(typeof v.$f==='string')l.push(v.$f);else Object.values(v).forEach(x=>clesDoc(x,l))}return l};
const lireRapport=async id=>base?tx('readonly',s=>s.get(id)):mem.get(id);
const SYN={outil:'rapports',
 locaux:async()=>(await tous().catch(()=>[])).map(r=>r.id),
 exporter:async id=>{const r=cur&&cur.id===id?cur:await lireRapport(id);return r?{id:r.id,maj:r.maj,pas:r.pas||0,d:await versDoc(r.d)}:null},
 fichiers:doc=>[...new Set(clesDoc(doc.d))],
 lireFichierLocal:async k=>blobDeCle.get(k)||null,
 titre:doc=>[doc.d&&doc.d.client,doc.d&&doc.d.affaire].filter(Boolean).join(' · ')||'Rapport sans nom',
 importer:async(id,doc,lire)=>{if(cur&&cur.id===id)return false;if(!doc||doc.id!==id)return false;
  await rangerLocal({id,maj:doc.maj||Date.now(),pas:doc.pas||0,d:await depuisDoc(doc.d,lire)});if(!cur)accueil()},
 supprimerLocal:async id=>{if(cur&&cur.id===id){cur=null;toast('Ce rapport a été supprimé ou n’est plus partagé.');}await jeterLocal(id);if(!cur)accueil()},
 etat:t=>etat(t),
 liste:()=>{if(!cur)accueil()},
 message:t=>toast(t)};
window.RapportPDF=Synchro.disponible()?(docx,avance)=>Synchro.pdf(docx,avance):null;

const etat=t=>$('#etat').textContent=t;
async function sauver(){clearTimeout(minut);if(!cur)return;cur.maj=Date.now();try{await ranger(cur);if(!Synchro.actif)etat(base?'Brouillon enregistré sur cet appareil':'Brouillon gardé tant que la page reste ouverte')}catch{etat('Brouillon non enregistré : espace plein sur cet appareil')}}
function change(){clearTimeout(minut);etat('Enregistrement…');minut=setTimeout(sauver,500);apercu();marques()}
let tmr;function toast(t,b,f){const z=$('#toast');clearTimeout(tmr);z.replaceChildren(t,...(b?[h('button',{onclick:()=>{z.hidden=true;f()}},b)]:[]));z.hidden=false;tmr=setTimeout(()=>z.hidden=true,7000)}

/* ---------- champs ---------- */
const urls=new WeakMap,url=b=>{if(!urls.has(b))urls.set(b,URL.createObjectURL(b));return urls.get(b)};
const dansAppli=window.parent!==window,attenteFichiers={};let numFichier=0;
addEventListener('message',e=>{const d=e.data;if(!dansAppli||e.source!==window.parent||!d||d.ecores!=='fichier-fait')return;const f=attenteFichiers[d.id];if(f){delete attenteFichiers[d.id];f(d)}});
const viaAppli=(filename,blob)=>new Promise((ok,ko)=>{const id=++numFichier,non=(t,code)=>ko(Object.assign(Error(t),{code}));attenteFichiers[id]=d=>d.ok?ok():non(d.message||'refusé',d.code||'');window.parent.postMessage({ecores:'fichier',id,filename,blob},'*');setTimeout(()=>{if(attenteFichiers[id]){delete attenteFichiers[id];non('pas de réponse','timeout')}},600000)});

/* ---------- conclusion rédigée par l'IA (Claude, via l'appli ECORES) ---------- */
const attenteIA={};let numIA=0;
addEventListener('message',e=>{const d=e.data;if(!dansAppli||e.source!==window.parent||!d||d.ecores!=='ia-fait')return;const f=attenteIA[d.id];if(f){delete attenteIA[d.id];f(d)}});
const netIA=v=>{if(v==null)return;if(typeof v==='string'){v=v.trim();return!v||v.startsWith('data:')||v.length>6000?undefined:v}
  if(typeof v==='number'||typeof v==='boolean')return v;
  if(Array.isArray(v)){const a=v.map(netIA).filter(x=>x!==undefined);return a.length?a:undefined}
  if(typeof v==='object'){const o={};for(const[k,x]of Object.entries(v)){if(/^(photos?|vue|zone|plan_|img|image|sign|blob|src)/i.test(k))continue;const y=netIA(x);if(y!==undefined)o[k]=y}return Object.keys(o).length?o:undefined}};
const donneesIA=()=>{const d=cur.d,out=[],vus=new Set(['conclusion']);let E=[];try{E=TR().etapes||[]}catch{}
  for(const e of E){let F=[];try{F=(typeof e.f==='function'?e.f(d):e.f)||[]}catch{}
    const l=[];for(const q of F){if(!q||!q.k||vus.has(q.k)||q.y==='photos')continue;vus.add(q.k);const v=netIA(d[q.k]);if(v===undefined)continue;l.push('- '+(q.l||q.k)+' : '+(typeof v==='string'?v:JSON.stringify(v)))}
    if(l.length)out.push('## '+(e.t||e.n||e.k)+'\n'+l.join('\n'))}
  const reste={};for(const[k,v]of Object.entries(d))if(!vus.has(k)){const y=netIA(v);if(y!==undefined)reste[k]=y}
  if(Object.keys(reste).length)out.push('## Autres données\n'+JSON.stringify(reste));return out.join('\n\n')};
const iaConclusion=f=>new Promise((ok,ko)=>{let base='';try{base=f.auto()||''}catch{}
  const consigne=`Tu rédiges la conclusion d’un rapport d’intervention de la société ECORES (détection et géoréférencement de réseaux enterrés, inspection vidéo de canalisations, contrôle d’installations).
Analyse l’ensemble des données du rapport ci-dessous.

Écris la conclusion en suivant exactement ce plan, en n’utilisant que les faits fournis.

1. Ouverture (1 à 2 phrases) : « Nous avons procédé à » + la prestation réalisée (l’inspection télévisée, la détection et le géoréférencement, le contrôle…) + le nombre et la nature des éléments traités (X tronçons, X réseaux, X points…), puis une très courte synthèse de l’intervention.

2. Paragraphe « ce qui a abouti » : commence par « Sur les X tronçons » (ou « Sur les X réseaux »…), puis indique combien ont été inspectés jusqu’au regard d’arrivée, détectés précisément, ou contrôlés, avec le résultat principal (aucun défaut significatif, défauts relevés et leur gravité, classe de précision, profondeurs…). Regroupe les éléments qui ont le même résultat.

3. Paragraphe « ce qui n’a pas abouti », seulement s’il y en a : une phrase du type « X tronçons n’ont pas pu être inspectés sur toute leur longueur : » (ou « X réseaux n’ont pas pu être détectés : »), puis une ligne par élément concerné, commençant par un tiret, avec son repère et la cause, par exemple :
- EP1 → EP2 : inspection interrompue à 15 m par un obstacle.
Si tout a abouti, n’écris pas ce paragraphe.

4. Réponse à la demande du client : un dernier paragraphe qui répond directement au besoin du client tel qu’il est décrit dans le rapport (par exemple : les réseaux sont repérés et peuvent être pris en compte pour les travaux, la canalisation est en bon état, des réparations sont à prévoir…). Si la demande du client n’est pas renseignée, conclus sur ce que les résultats permettent au client de faire.

Règles :
- français, ton professionnel d’un rapport technique remis au client, à la première personne du pluriel (« nous ») ;
- s’il y a plusieurs prestations, cite-les toutes dans la phrase d’ouverture ;
- compte toi-même les tronçons, réseaux ou points à partir des données ; si un nombre n’est pas connu, ne le donne pas ;
- n’invente aucun réseau, tronçon, repère, défaut, mesure, profondeur, classe ni chiffre ; si une information manque, ne l’écris pas ;
- ne cite jamais le nom du client, l’adresse, la commune ni le lieu de l’intervention : ils figurent déjà ailleurs dans le rapport ;
- utilise les repères du rapport (EP1, R2, noms des réseaux…) tels qu’ils sont écrits ;
- ne détaille pas les préconisations ni le point de vigilance, qui ont leur propre rubrique ;
- texte brut : paragraphes séparés par une ligne vide, tirets simples pour les lignes du paragraphe 3, pas de titre, pas de numéros de plan, pas de gras ni de markdown, pas de formule de politesse.
Réponds uniquement par le texte de la conclusion.
${base?`
Texte automatique actuel, factuel mais sommaire :
${base}
`:''}
Données du rapport :
${donneesIA()}`;
  const id=++numIA;attenteIA[id]=d=>d.ok&&String(d.text||'').trim()?ok(d.text):ko(Object.assign(Error(d.message||'refusé'),{code:d.code||'vide'}));
  window.parent.postMessage({ecores:'ia',id,consigne},'*');
  setTimeout(()=>{if(attenteIA[id]){delete attenteIA[id];ko(Object.assign(Error('pas de réponse'),{code:'timeout'}))}},180000)});
const telecharger=async(nom,b)=>{const u=URL.createObjectURL(b),a=h('a',{href:u,download:nom});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
async function image(file,max){
  let b;try{b=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{b=await new Promise((ok,ko)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ko(Error());i.src=URL.createObjectURL(file)})}
  const W=b.naturalWidth||b.width,H=b.naturalHeight||b.height,k=Math.min(1,max/Math.max(W,H)),c=h('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);b.close?.();
  return {blob:await new Promise((ok,ko)=>c.toBlob(x=>x?ok(x):ko(Error()),'image/jpeg',.86)),w:c.width,h:c.height,cap:''}}
const lib=(f,id)=>f.l&&h(id?'label':'div',{class:id?'t':'lb',for:id},f.l,f.r?' *':'',f.s?h('small',{},' ('+f.s+')'):null);
function champ(o,f,maj=()=>etape()){
  if(!f)return null;if(f.y==='titre')return h('h3',{},f.l);
  const id=nid(),set=v=>{o[f.k]=v;change()},cl=f.w?'d':null;
  if(f.y==='area'){const a=h('textarea',{id,placeholder:f.h,rows:3,oninput:e=>set(e.target.value)});a.value=o[f.k]||'';
    const b=f.auto&&h('button',{class:'btn s',type:'button',onclick:async ev=>{const bt=ev.currentTarget,old=a.value;let t='';
      if(f.k==='conclusion'&&dansAppli){const lib=bt.textContent;bt.disabled=true;bt.textContent='L’IA rédige la conclusion…';toast('L’IA analyse le rapport et rédige la conclusion…');
        try{t=String(await iaConclusion(f)||'').trim()}catch(x){const c=x&&x.code;if(c&&c!=='indispo')toast(({rate_limited:'L’IA est très demandée ou la limite du jour est atteinte : texte automatique proposé.',not_granted:'IA non autorisée : texte automatique proposé.','ia-config':'L’IA n’est pas encore réglée dans le script Google : texte automatique proposé.',session:'Reconnecte-toi à l’appli pour utiliser l’IA : texte automatique proposé.',reseau:'Pas de réseau : texte automatique proposé.'})[c]||'L’IA n’a pas répondu : texte automatique proposé.')}
        finally{bt.disabled=false;bt.textContent=lib}}
      if(!t)t=f.auto();if(!t)return toast('Remplis d’abord les résultats.');a.value=t;set(t);if(old.trim()&&old!==t)toast('Texte remplacé.','Annuler',()=>{a.value=old;set(old)})}},'Proposer un texte');
    const lignesDe=()=>a.value.split('\n').map(x=>x.trim()).filter(Boolean),sg=f.sug&&suggestions(f,lignesDe,t=>{const l=lignesDe(),v=l.includes(t)?l.filter(x=>x!==t):[...l,t];a.value=v.join('\n');set(a.value)});
    return h('div',{class:cl},b?h('div',{class:'av'},lib(f,id),b):lib(f,id),a,sg||null)}
  if(f.y==='multi'||f.y==='choix'){const m=f.y==='multi',n=nid();return h('fieldset',{class:cl,'aria-label':f.l},lib(f),h('div',{class:'ch'},f.o.map(v=>{const i=h('input',{type:m?'checkbox':'radio',name:n,onchange:e=>{if(m){const s=new Set(o[f.k]||[]);e.target.checked?s.add(v):s.delete(v);set(f.o.filter(x=>s.has(x)))}else set(v);if(f.maj)maj()},onclick:e=>{if(!m&&e.target.dataset.on){e.target.checked=false;delete e.target.dataset.on;set('')}else if(!m){for(const q of document.getElementsByName(n))delete q.dataset.on;e.target.dataset.on=1}}});
      i.checked=m?(o[f.k]||[]).includes(v):o[f.k]===v;if(!m&&i.checked)i.dataset.on=1;return h('label',{},i,h('span',{},f.cs?h('i',{class:'pt',style:'background:'+f.cs[v]}):null,f.lb?.[v]||v))})))}
  if(f.y==='photos')return photos(o,f,cl);if(f.y==='cartes')return cartes(o,f);if(f.y==='equipe')return equipe(o,f);if(f.y==='lignes')return lignes(o,f);if(f.y==='obs')return observ(o,f);
  const dlst=f.y==='combo'?nid():null,i=h('input',{id,type:f.y==='date'?'date':f.y==='tel'?'tel':'text',inputmode:f.m,placeholder:f.h,list:dlst,autocomplete:'off','data-k':f.k,oninput:e=>{set(e.target.value);}});i.value=o[f.k]||'';
  return h('div',{class:cl},lib(f,id),i,dlst?h('datalist',{id:dlst},f.o.map(v=>h('option',{value:v}))):null)}
function photos(o,f,cl){const z=h('div',{class:cl}),L=()=>o[f.k]??=[];
  const add=async fs=>{let ko=0;for(const x of fs){if(f.max&&L().length>=f.max)break;try{L().push(await image(x,f.plan?3000:1600))}catch{ko++}}dessin();change();if(ko)toast(pl(ko,'fichier')+' illisible'+(ko>1?'s':'')+' : utilise une image JPG ou PNG.')};
  const dessin=()=>{const l=L();z.replaceChildren(lib(f)||'',h('div',{class:'ph'},l.map((p,i)=>{const c=h(f.com?'textarea':'input',{type:f.com?null:'text',rows:f.com?2:null,placeholder:f.cap||'Légende','aria-label':(f.com?'Commentaire':'Légende')+' de la photo '+(i+1),oninput:e=>{p.cap=e.target.value;change()}});c.value=p.cap||'';
      return h('figure',{},h('img',{src:url(p.blob),alt:p.cap||'Photo '+(i+1)}),f.plan?null:c,h('div',{class:'outils'},i?h('button',{class:'btn s',type:'button',onclick:()=>{l.splice(i-1,0,l.splice(i,1)[0]);dessin();change()}},'Avancer'):null,h('button',{class:'btn s',type:'button',onclick:()=>{l.splice(i,1);dessin();change();toast('Photo retirée.','Annuler',()=>{l.splice(i,0,p);dessin();change()})}},'Retirer')))}),
      !f.max||l.length<f.max?h('div',{class:'dep',ondragover:e=>{e.preventDefault();e.currentTarget.classList.add('sur')},ondragleave:e=>e.currentTarget.classList.remove('sur'),ondrop:e=>{e.preventDefault();add([...e.dataTransfer.files])}},h('div',{},f.plan?'Ajouter le plan':f.max===1?'Ajouter la photo':'Ajouter des photos',h('small',{},f.plan?'Image JPG ou PNG':'Photo ou fichier')),h('input',{type:'file',accept:'image/*',multiple:!f.max,'aria-label':'Ajouter : '+f.l,onchange:e=>add([...e.target.files])})):null))};
  dessin();return z}
/* intervenants : rangés par entité ; les noms ajoutés restent sur cet appareil */
const ajoutes=v=>{try{if(v)localStorage.setItem('ecores-personnel',JSON.stringify(v));else return JSON.parse(localStorage.getItem('ecores-personnel')||'{}')||{}}catch{return perso}};let perso={};
const cle=n=>String(n).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).sort().join(' ');
const noms=v=>String(v||'').split(/\s*[;,\n]\s*/).filter(Boolean);
/* le numéro suit le contact choisi ; vide si l'annuaire n'en a pas, pour ne jamais garder celui du contact précédent */
const numero=(o,k,nom)=>{o[k]=ANNUAIRE.find(x=>cle(x.n)===cle(nom))?.t||'';const i=document.querySelector('[data-k="'+k+'"]');if(i)i.value=o[k];change()};
function equipe(o,f){const z=h('fieldset',{'aria-label':f.l,class:f.w?'d':null}),pid=nid(),grp=nid();perso=ajoutes();
  const a=n=>noms(o[f.k]).some(x=>cle(x)===cle(n)),met=l=>{o[f.k]=f.un?l.at(-1)||'':l.join(', ');change();if(f.tel)numero(o,f.tel,o[f.k]);suivi()};
  const bascule=(n,on)=>met(on?[...noms(o[f.k]),n]:noms(o[f.k]).filter(x=>cle(x)!==cle(n)));
  const choisis=h('ul',{class:'pers'}),pan=h('div',{class:'pan',id:pid,hidden:true}),txt=h('span'),
    bt=h('button',{class:'btn s deroule',type:'button','aria-expanded':'false','aria-controls':pid,onclick:()=>ouvrir(pan.hidden)},txt);
  let maj=[],doigt=0;const ferme=()=>{ouvrir(false);bt.focus()};
  const suivi=()=>{const l=noms(o[f.k]);choisis.hidden=f.un||!l.length;txt.textContent=f.un?l[0]||'Choisir le contact':l.length?'Ajouter un intervenant':'Choisir les intervenants';
    if(!f.un)choisis.replaceChildren(...l.map(n=>h('li',{},n,h('button',{type:'button','aria-label':'Retirer '+n,onclick:()=>{const av=l.slice();bascule(n,false);toast(n+' retiré.','Annuler',()=>met(av));bt.focus()}},'×'))));maj.forEach(m=>m())};
  const ouvrir=oui=>{pan.hidden=!oui;bt.setAttribute('aria-expanded',oui);if(oui)monter()};
  const monter=()=>{maj=[];const sienne=f.un&&ANNUAIRE.find(x=>a(x.n))?.e||o.entite,E=[...EQUIPES].sort((x,y)=>(y===sienne)-(x===sienne));
    pan.replaceChildren(...E.map(e=>{const em=h('em'),L=h('div',{class:'qui'}),champN=h('input',{type:'text',placeholder:'Prénom NOM','aria-label':'Nouveau nom, '+e,autocomplete:'off',onkeydown:k=>{if(k.key==='Enter'){k.preventDefault();ajout()}}});
        const base=ANNUAIRE.filter(x=>x.e===e).map(x=>x.n),liste=()=>[...base,...(perso[e]||[]).filter(n=>!base.some(b=>cle(b)===cle(n)))];
        const dessin=()=>{const l=liste();L.replaceChildren(...(l.length?l.map(n=>{const i=h('input',f.un?{type:'radio',name:grp,onchange:()=>met([n]),onclick:()=>{if(doigt){doigt=0;setTimeout(ferme)}}}:{type:'checkbox',onchange:k=>bascule(n,k.target.checked)});i.dataset.n=n;i.checked=a(n);
            return h('div',{},h('label',{onpointerdown:()=>{doigt=1}},i,n),!base.includes(n)?h('button',{class:'x',type:'button','aria-label':'Supprimer '+n+' de la liste',onclick:()=>{const av=perso[e].slice();perso[e]=av.filter(q=>q!==n);ajoutes(perso);dessin();toast(n+' supprimé de la liste.','Annuler',()=>{perso[e]=av;ajoutes(perso);dessin()})}},'×'):null)}):[h('p',{},'Aucun nom pour l’instant.')]))};
        const ajout=()=>{const n=champN.value.trim().replace(/\s*[;,]\s*/g,' ').replace(/\s+/g,' ');if(!n)return champN.focus();if(!liste().some(x=>cle(x)===cle(n))){perso[e]=[...(perso[e]||[]),n];ajoutes(perso);dessin()}champN.value='';if(!a(n))f.un?met([n]):bascule(n,true);f.un?ferme():champN.focus()};
        maj.push(()=>{for(const i of L.querySelectorAll('input'))i.checked=a(i.dataset.n);const c=liste().filter(a).length;em.textContent=!c?'':f.un?'choisi':pl(c,'choisi')});dessin();
        return h('details',{class:'carte',open:e===sienne},h('summary',{},e,em),h('div',{class:'dans'},L,h('div',{class:'neuf'},champN,h('button',{class:'btn s',type:'button',onclick:ajout},'Ajouter'))))}),
      h('div',{class:'outils'},h('button',{class:'btn s',type:'button',onclick:ferme},'Fermer la liste'),f.un&&o[f.k]?h('button',{class:'btn s',type:'button',onclick:()=>{met([]);ferme()}},'Aucun contact'):null));maj.forEach(m=>m())};
  z.append(lib(f),choisis,bt,pan);z.addEventListener('keydown',k=>{if(k.key==='Escape'&&!pan.hidden)ferme()});suivi();return z}
function lignes(o,f){const z=h('div'),l=o[f.k]??=[];if(!l.length)l.push({t:''});
  const dessin=foc=>{z.replaceChildren(lib(f),...l.map((x,i)=>{const a=h('textarea',{rows:1,style:'min-height:48px',placeholder:i?'':f.h,'aria-label':'Préconisation '+(i+1),oninput:e=>{x.t=e.target.value;change()}});a.value=x.t;return h('div',{style:'display:flex;gap:8px;margin-bottom:8px'},a,h('button',{class:'x',type:'button','aria-label':'Retirer la préconisation '+(i+1),onclick:()=>{l.splice(i,1);if(!l.length)l.push({t:''});dessin();change()}},'×'))}),h('button',{class:'btn s',type:'button',onclick:()=>{l.push({t:''});dessin(1)}},'Ajouter une préconisation'),f.sug?suggestions(f,()=>l.map(x=>x.t.trim()),t=>{const i=l.findIndex(x=>x.t.trim()===t);if(i>=0){l.splice(i,1);if(!l.length)l.push({t:''})}else{const v=l.find(x=>!x.t.trim());v?v.t=t:l.push({t})}dessin();z.querySelector('details.sug').open=true;change()}):null);if(foc)[...z.querySelectorAll('textarea')].at(-1).focus()};dessin();return z}
function observ(o,f){const z=h('div'),l=o[f.k]??=[],dlst=nid();
  const dessin=foc=>{z.replaceChildren(lib(f),h('datalist',{id:dlst},Object.keys(OBS).map(v=>h('option',{value:v}))),...l.map((x,i)=>{
      const sel=h('select',{'aria-label':'Constat '+(i+1),onchange:e=>{x.c=e.target.value;change()}},['','Repère','RAS','Défaut fonctionnel','Défaut structurel'].map(v=>h('option',{value:v},v||'Constat')));sel.value=x.c||'';
      const I=(k,ph,at)=>{const e=h('input',{type:'text',placeholder:ph,'aria-label':ph+' '+(i+1),oninput:e=>{x[k]=e.target.value;if(k==='o'&&OBS[x.o]){x.c=OBS[x.o];sel.value=x.c}change()},...at});e.value=x[k]||'';return e};
      return h('div',{class:'ob'},I('pos','Mètres',{inputmode:'decimal'}),I('o','Observation',{list:dlst}),sel,h('button',{class:'x',type:'button','aria-label':'Retirer l’observation '+(i+1),onclick:()=>{l.splice(i,1);dessin();change();toast('Observation retirée.','Annuler',()=>{l.splice(i,0,x);dessin();change()})}},'×'),I('d','Détail : étendue, position horaire, photo n°…'))}),
      h('button',{class:'btn s',type:'button',onclick:()=>{l.push({});dessin(1);change()}},'Ajouter une observation'));if(foc)[...z.querySelectorAll('.ob')].at(-1).querySelector('input').focus()};dessin();return z}
function cartes(o,f){const z=h('div'),l=o[f.k]??=[];
  const dessin=ouv=>{z.replaceChildren(...l.map((x,i)=>{const pt=h('i',{class:'pt'}),em=h('em'),nm=h('span'),tete=()=>{nm.textContent=f.nom(x,i);em.textContent=f.res(x);const c=f.co?.(x);pt.hidden=!c;if(c)pt.style.background=c};tete();
      const dt=h('details',{class:'carte',open:ouv===i},h('summary',{},pt,nm,em),h('div',{class:'f'},f.f(x).map(q=>champ(x,q,()=>dessin(i))),h('div',{class:'outils'},i?h('button',{class:'btn s',type:'button',onclick:()=>{l.splice(i-1,0,l.splice(i,1)[0]);dessin(i-1);change()}},'Monter'):null,h('button',{class:'btn s',type:'button',onclick:()=>{l.splice(i+1,0,structuredClone(x));dessin(i+1);change()}},'Dupliquer'),h('button',{class:'btn s',type:'button',onclick:()=>{l.splice(i,1);dessin();change();toast(f.nom(x,i)+' : ligne supprimée.','Annuler',()=>{l.splice(i,0,x);dessin(i);change()})}},'Supprimer'))));
      for(const ev of ['input','change','click'])dt.addEventListener(ev,()=>setTimeout(tete));return dt}),
      h('div',{class:'ajout'},f.neuf.map(n=>h('button',{class:'btn '+(f.neuf.length>1?'s':'y'),type:'button',onclick:()=>{l.push(structuredClone(n.v));dessin(l.length-1);change();[...z.querySelectorAll('.carte')].at(-1).querySelector('input,textarea')?.focus({preventScroll:true});[...z.querySelectorAll('.carte')].at(-1).scrollIntoView({block:'nearest'})}},n.co?h('i',{class:'pt',style:'display:inline-block;margin-right:8px;vertical-align:-2px;background:'+n.co}):null,n.l))))};
  dessin();return z}

/* ---------- contrôles de cohérence ---------- */
const alertes=()=>{const d=cur.d,o=[],E=TR().etapes,i=k=>E.findIndex(e=>e.k===k),v=String(d.vigilance||'').trim(),ad=(k,t)=>o.push({i:i(k),l:t});
  const T=vols(d);if(T.includes('det')){if((d.docs||[]).includes('Coordonnées')&&![...(d.prest||[]),...(d.tech_det||[])].some(x=>/^Géoréf/.test(x)))ad('choix','Des coordonnées sont remises, mais le géoréférencement n’est pas coché');const x=(d.reseaux||[]).filter(r=>r.detecte==='Partiel'||r.classe==='C');if(x.length&&!v)ad('conclusion','Un réseau est partiel ou en classe C, sans point de vigilance');(d.reseaux||[]).some(r=>r.detecte==='Oui'&&!String(r.prof||'').trim())&&ad('r_det','Un réseau détecté n’a pas de profondeur')}
  if(!T.includes('det')&&d.tech_det?.length)ad('choix','Des techniques de détection sont cochées, mais aucune prestation sur les réseaux');
  if(T.includes('itv'))(d.troncons||[]).forEach((t,n)=>{const f=(t.obs||[]).some(q=>/^Défaut/.test(q.c||''));if(f&&t.avis==='Conforme')ad('r_itv','Tronçon '+(n+1)+' : un défaut est noté, mais l’avis est « Conforme »');if(!String(t.reseau||'').trim())ad('r_itv','Tronçon '+(n+1)+' : réseau non renseigné');if(!cams(t).length)ad('r_itv','Tronçon '+(n+1)+' : matériel employé non renseigné');if(!t.avis)ad('r_itv','Tronçon '+(n+1)+' : avis non donné')});
  if(T.includes('inst')){const A=d.anomalies||[];if(A.some(x=>x.prio==='Priorité 1')&&!v)ad('conclusion','Une anomalie est en priorité 1, sans point de vigilance');if(A.some(x=>!x.prio))ad('r_inst','Une anomalie n’a pas de priorité');if(A.length&&d.rien?.length)ad('r_inst','« Aucune anomalie » est coché alors que la liste en contient');const u=[...new Set(A.map(x=>x.tech).filter(t=>t&&t!=='Contrôle visuel'&&!(d.tech_inst||[]).includes(t)))];if(u.length)ad('m_inst',et(u)+' : technique utilisée, mais non cochée dans le matériel')}
  if(ENT[d.entite]?.acompleter)ad('chantier','Bas de page '+d.entite+' : adresse, capital et SIRET de la société à compléter');
  if(d.date&&d.datevalid&&d.datevalid<d.date)ad('conclusion','Le rapport est validé avant la date d’intervention');return o};

/* ---------- étapes ---------- */
const vide=v=>Array.isArray(v)?!v.length:!String(v||'').trim();
const manques=()=>TR().etapes.flatMap((e,i)=>(e.f?.(cur.d)||[]).filter(f=>f&&f.r&&vide(cur.d[f.k])).map(f=>({i,k:f.k,l:f.ml||f.l})));
function marques(){const m=manques();[...$('#etapes').children].forEach((b,i)=>b.classList.toggle('ok',i<TR().etapes.length-1&&!m.some(x=>x.i===i)&&(cur.vu||[]).includes(TR().etapes[i].k)))}
function apercu(){const d=cur.d,t=TR(),c=(l,v,p)=>h('div',{},h('dt',{},l),h('dd',{},v||p));$('#a4').replaceChildren(h('div',{class:'lg'},h('img',{src:'a/logo.png',alt:''}),h('img',{src:'a/filiales.png',alt:''})),h('img',{src:t.img,alt:''}),h('div',{class:'n'},h('i',{},t.acc),h('b',{},t.titre),h('ul',{},(d.prest||[]).map(x=>h('li',{},x)))),h('dl',{},h('div',{},h('p',{},h('b',{},'Client : '),d.client||'…'),h('p',{},h('b',{},'À l’attention de : '),d.attention||'…')),c('N° de l’affaire :',d.affaire,'…'),c('De Marseille, le :',Trame.iso(d.datevalid),'…')))}
function etape(n=pas,foc){const E=TR().etapes;pas=Math.max(0,Math.min(n,E.length-1));const e=E[pas],fin=e.k==='fin';cur.pas=pas;cur.vu=[...new Set([...(cur.vu||[]),e.k])];
  $('#redac').classList.toggle('fin',fin);
  $('#etapes').replaceChildren(...E.map((x,i)=>h('button',{type:'button','aria-current':i===pas?'step':null,onclick:()=>{etape(i,1)}},h('i'),x.n)));$('#etapes').children[pas].scrollIntoView({block:'nearest',inline:'center'});
  const nav=h('div',{class:'pas'},pas?h('button',{class:'btn',type:'button',onclick:()=>etape(pas-1,1)},'Retour'):h('span'),fin?null:h('button',{class:'btn y',type:'button',onclick:()=>etape(pas+1,1)},'Continuer : '+low(E[pas+1].n)));
  $('#q').replaceChildren(h('h2',{tabindex:'-1'},e.t),e.p?h('p',{},e.p):'',e.k==='plans'?h('p',{class:'raccourci-plan',style:'margin:4px 0 18px;display:flex;flex-wrap:wrap;align-items:center;gap:10px'},h('a',{class:'btn s',href:'https://hseld.github.io/ECORES/plans.html',target:'_blank',rel:'noopener',style:'text-decoration:none;display:inline-flex;align-items:center',onclick:ev=>{if(window.parent!==window&&/\/rapport\/(index\.html)?$/.test(location.pathname)){ev.preventDefault();window.parent.postMessage({ecores:'outil',route:'plans'},'*')}}},'Ouvrir l’éditeur de plan'),h('span',{style:'color:var(--mut,#59636A);font-size:14px'},'Prépare le plan, enregistre-le en image, puis ajoute-le ci-dessous.')):'',fin?final():h('div',{class:'f'},e.f(cur.d).map(f=>champ(cur.d,f))),nav);
  apercu();marques();if(foc){scrollTo(0,$('header').offsetHeight);$('#q h2').focus({preventScroll:true})}}
/* toujours ECORES-RI_N°affaire ; les caractères interdits dans un nom de fichier deviennent des tirets */
const nomFichier=()=>['ECORES-RI',String(cur.d.affaire||'').trim().replace(/[\\/:*?"<>|\s]+/g,'-').replace(/^[-.]+|[-.]+$/g,'').slice(0,60)].filter(Boolean).join('_');
function final(){const m=manques(),al=alertes(),liste=l=>h('div',{class:'mq'},l.map(x=>h('button',{type:'button',onclick:()=>etape(x.i,1)},x.l,h('u',{},TR().etapes[x.i].n)))),msg=h('p',{role:'status'}),b=h('button',{class:'btn',type:'button',id:'creer'},'Créer le rapport Word'),b2=h('button',{class:'btn',type:'button',id:'creer-pdf'},'Créer le rapport PDF');let pret=null;
  const nb=(function c(o){return Array.isArray(o)?o.reduce((s,x)=>s+(x?.blob?1:c(x)),0):o&&typeof o==='object'&&!(o instanceof Blob)?Object.values(o).reduce((s,x)=>s+c(x),0):0})(cur.d);
  const enr=async()=>{const nom=nomFichier()+'.docx';try{await (dansAppli?viaAppli(nom,pret):telecharger(nom,pret));msg.textContent='Rapport enregistré. Ouvre-le dans Word pour le relire avant l’envoi.'}catch(e){msg.textContent=({declined:'Enregistrement annulé. Le rapport reste prêt.',rate_limited:'Une demande est déjà ouverte : réponds-y, ou réessaie dans un instant.'})[e?.code]||'L’enregistrement n’a pas abouti. Réessaie.'}};
  const fabriquer=async()=>{if(pret)return;await sauver();memo(Object.fromEntries(['contact1','tel1','contact2','tel2','equipe'].map(k=>[k,cur.d[k]||''])));pret=await Trame.build({...cur.d,tech_itv:camTous(cur.d)},{...TR(),pied:pied(cur.d),reseaux:presents(cur.d),itvsyn:itvsyn(cur.d),puces:cur.d.prest||[],objets:[...(cur.d.prest||[]),...(cur.d.inst&&cur.d.objets_inst||[])],vols:vols(cur.d),noms:NOMS,fills:{det:VOL.det.fill,itv:VOL.itv.fill,inst:VOL.inst.fill},slug:s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-'),legende:{det:d=>{const l=(d.reseaux||[]).filter(x=>!/^(Non|Sans objet)$/.test(x.detecte||'')).map(x=>LEG[x.c]);return n=>!l.length||!Object.values(LEG).includes(n)||l.includes(n)}}},t=>msg.textContent=t);b.textContent='Enregistrer le rapport Word ('+(pret.size/1048576).toLocaleString('fr-FR',{maximumFractionDigits:1})+' Mo'+')'};b.onclick=async()=>{b.disabled=b2.disabled=true;try{const neuf=!pret;await fabriquer();if(neuf)msg.textContent='Rapport prêt.';await enr()}catch(e){console.error(e);msg.textContent='Le rapport n’a pas pu être créé : '+e.message}b.disabled=b2.disabled=false};b2.onclick=async()=>{b.disabled=b2.disabled=true;try{await fabriquer();if(!window.RapportPDF){msg.textContent='Le PDF se crée dans l’appli ECORES, connecté à ton compte (sur le site ou le téléphone). Ici, enregistre le Word avec le bouton d’à côté.';return}const nom=nomFichier()+'.pdf',pdf=await window.RapportPDF(pret,t=>msg.textContent=t);await (dansAppli?viaAppli(nom,pdf):telecharger(nom,pdf));msg.textContent='Rapport PDF enregistré. Relis-le avant l’envoi : la mise en page peut différer un peu du Word.'}catch(e){console.error(e);msg.textContent=({session:'Reconnecte-toi à l’appli pour créer le PDF.',config:'Le PDF se crée dans l’appli ECORES sur le site ou le téléphone, connecté à ton compte.','hors-appli':'Le PDF se crée dans l’appli ECORES sur le site ou le téléphone, connecté à ton compte.',reseau:'Pas de réseau : le PDF demande une connexion. Le Word, lui, reste disponible.','pdf-config':'La conversion PDF n’est pas encore activée sur le script Google (service Drive API à ajouter).',pdf:'La conversion en PDF a échoué. Réessaie, ou enregistre le Word.','trop-lourd':'Rapport trop lourd pour la conversion (plus de 32 Mo).',declined:'Enregistrement annulé.'})[e&&e.code]||'Le PDF n’a pas pu être créé : '+((e&&e.message)||(e&&e.code)||'erreur')}b.disabled=b2.disabled=false};
  return h('div',{},m.length?[h('p',{style:'margin-top:16px'},pl(m.length,'information')+' à compléter. Tu peux créer le rapport quand même et finir dans Word.'),liste(m)]:h('p',{style:'margin-top:16px'},'Toutes les informations principales sont remplies.'),al.length?[h('h3',{style:'margin-top:24px'},'À vérifier'),liste(al)]:null,
    h('div',{id:'sortie'},h('p',{},TR().titre+', '+(nb?pl(nb,'photo')+' ou plan'+(nb>1?'s':''):'sans photo')+'.'),h('p',{id:'nomf'},'Nom du fichier : ',h('b',{},nomFichier()+'.docx')),h('div',{class:'boutons-rapport',style:'display:flex;flex-wrap:wrap;gap:10px'},b,b2),msg))}

/* ---------- accueil ---------- */
async function accueil(){if(cur)await sauver();cur=null;$('#redac').hidden=true;$('#debut').hidden=false;$('#accueil').hidden=true;etat(Synchro.actif?Synchro.texte():'');
  const l=(await tous().catch(()=>[])).sort((a,b)=>b.maj-a.maj);$('#encours').hidden=!l.length;
  $('#liste').replaceChildren(...l.map(r=>{let arme=0;migrer(r);const inf=Synchro.info(r.id);const x=!inf.moi?null:h('button',{class:'btn s',type:'button',onclick:async e=>{if(!arme){arme=1;e.target.textContent='Confirmer la suppression';setTimeout(()=>{arme=0;x.textContent='Supprimer'},4000);return}await jeter(r.id);accueil()}},'Supprimer');
    const pa=Synchro.peutPartager(r.id)?h('button',{class:'btn s',type:'button',onclick:async e=>{e.target.disabled=true;try{const oui=!inf.partage;await Synchro.partager(r.id,oui);toast(oui?'Rapport partagé : chacun peut l’ouvrir et le compléter.':'Ce rapport n’est plus partagé.')}catch(er){toast('Partage impossible ('+(er&&er.code==='reseau'?'pas de réseau':(er&&er.code)||'erreur')+')')}e.target.disabled=false}},inf.partage?'Ne plus partager':'Partager'):null;
    const lp=!Synchro.actif?null:!inf.moi?h('span',{class:'partage'},'Partagé par ',h('b',{},inf.proprietaire)):inf.partage?h('span',{class:'partage'},'Partagé avec l’équipe'):null;
    return h('div',{class:'rp'},h('div',{},h('b',{},[r.d.client,r.d.affaire].filter(Boolean).join(' · ')||'Sans nom'),h('small',{},vols(r.d).map(v=>NOMS[v]).join(', ')+', modifié le '+new Date(r.maj).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'})),lp),h('button',{class:'btn s y',type:'button',onclick:()=>ouvre(r)},'Reprendre'),pa,x)}))}
function ouvre(r){cur=migrer(r);$('#debut').hidden=true;$('#redac').hidden=false;$('#accueil').hidden=false;etape(r.pas||0);scrollTo(0,0)}
function nouveau(){const c=memo();for(const i of [1,2]){const x=ANNUAIRE.find(x=>cle(x.n)===cle(c['contact'+i]||''));if(x){c['contact'+i]=x.n;if(x.t)c['tel'+i]=x.t}}ouvre({id:gid(),maj:Date.now(),pas:0,d:{prest:[],contact1:c.contact1||'',tel1:c.tel1||'',contact2:c.contact2||'',tel2:c.tel2||'',equipe:c.equipe||''}})}
$('#go').onclick=nouveau;$('#accueil').onclick=accueil;
addEventListener('pagehide',()=>{if(cur)sauver()});
(async()=>{base=await ouvrir();await accueil();Synchro.demarrer(SYN)})();
}
