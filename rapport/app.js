{
const $=s=>document.querySelector(s);
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const [n,v] of Object.entries(a||{})){if(v==null||v===false)continue;if(n.startsWith('on'))e.addEventListener(n.slice(2),v);else if(n in e&&n!=='list'&&typeof v!=='string')e[n]=v;else if(n==='value')e.value=v;else e.setAttribute(n,v===true?'':v)}e.append(...k.flat(9).filter(x=>x!=null&&x!==false));return e};
let uid=0;const nid=()=>'c'+(++uid),gid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const today=()=>{const d=new Date;return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const low=s=>s.charAt(0).toLowerCase()+s.slice(1), et=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a.at(-1), pl=(n,m)=>n+' '+m+(n>1?'s':'');
const num=v=>{const s=String(v||'').trim().replace(/\s/g,'').replace(',','.').replace(/m$/i,'');return /^\d+(\.\d+)?$/.test(s)?+s:NaN};
const metres=v=>{const n=num(v);return isNaN(n)?String(v||'').trim():n.toLocaleString('fr-FR',{minimumFractionDigits:2,maximumFractionDigits:2})+' m'};

/* ---------- listes métier ---------- */
const RES=[['electricite','Électricité','#e30613'],['gaz','Gaz / hydrocarbures','#ffd500'],['eau','Eau potable','#1e6fc8'],['assainissement','Assainissement, pluvial','#7b4a21'],['telecom','Télécom, fibre','#1f9d4d'],['chimie','Produits chimiques','#f08a00'],['chauffage','Chauffage, climatisation','#7a3fa0'],['autre','Autre réseau','#9c978a']];
const OBS={'Départ de l’inspection':'Repère','Raccordement':'Repère','Coude ou courbure':'Repère','Aucun défaut visible':'RAS','Fissure':'Défaut structurel','Rupture ou effondrement':'Défaut structurel','Déformation':'Défaut structurel','Déplacement d’assemblage':'Défaut structurel','Dégradation de surface':'Défaut structurel','Raccordement défectueux':'Défaut structurel','Racines':'Défaut fonctionnel','Dépôts':'Défaut fonctionnel','Obstacle':'Défaut fonctionnel','Infiltration':'Défaut fonctionnel','Eau stagnante':'Défaut fonctionnel','Inspection interrompue':'Repère','Fin de l’inspection':'Repère'};
const TEC=['Ultrasons','Caméra COV','Caméra thermique','Contrôle visuel'],PRI=['Priorité 1','Priorité 2','Priorité 3'],AV=['Conforme','Conforme avec réserve','Non conforme'];
const PCO={'Priorité 1':'#e30613','Priorité 2':'#f08a00','Priorité 3':'#ffd500'};

/* ---------- champs communs ---------- */
const CHANTIER={k:'chantier',n:'Chantier',t:'Le chantier',p:'Ces informations se placent sur la couverture, dans la synthèse et en haut de chaque page.',f:d=>[
  {k:'client',l:'Client',r:1,w:1},{k:'affaire',l:'N° d’affaire',r:1,w:1},
  {k:'site',l:'Lieu d’intervention',r:1,h:'Site, adresse, code postal, ville'},
  {k:'mission',l:'Intitulé de la mission',r:1,h:TR().ex},
  {k:'date',l:'Date d’intervention',y:'date',r:1,w:1},{k:'equipe',l:'Réalisée par',r:1,w:1,h:'Noms des intervenants'},
  {k:'attention',l:'À l’attention de',w:1,h:'Destinataire du rapport'},{k:'surplace',l:'Contact sur place',w:1,h:'Nom, fonction, présent ou absent'},
  {k:'devis',l:'Devis ou commande',w:1},{k:'emission',l:'Rapport émis le',y:'date',w:1},
  {y:'titre',l:'Contacts affichés en couverture'},
  {k:'contact1',l:'Contact intervention',w:1,h:'Prénom NOM'},{k:'tel1',l:'Téléphone',y:'tel',w:1},{k:'contact2',l:'Contact dossier',w:1,h:'Prénom NOM'},{k:'tel2',l:'Téléphone',y:'tel',w:1}]};
const MISSION=(objets,hint,zone)=>({k:'mission',n:'Mission',t:'La mission',f:()=>[{k:'objets',l:'Prestations réalisées',y:'multi',o:objets},{k:'objet',l:'Besoin du client',y:'area',h:hint},
  {k:'vue',l:'Vue d’ensemble du site',y:'photos',max:1,cap:'Vue d’ensemble du site'},{k:'zone',l:'Plan ou vue aérienne de la zone',y:'photos',max:1,cap:zone}]});
const CONCL=(docs,ex)=>({k:'conclusion',n:'Conclusion',t:'Conclusion et préconisations',f:()=>[
  {k:'limites',l:'Facteurs limitants',y:'area',h:ex.lim},{k:'conclusion',l:'Conclusion',y:'area',r:1,h:ex.con,auto:()=>TR().auto(cur.d)},
  {k:'vigilance',l:'Point de vigilance',s:'encadré rouge, seulement si nécessaire',y:'area',h:ex.vig},
  {k:'preconisations',l:'Préconisations',y:'lignes',h:ex.pre},{k:'docs',l:'Documents remis avec le rapport',y:'multi',o:docs},{k:'autredoc',l:'Autre document remis'},{k:'validepar',l:'Rapport validé par',w:1,h:'Prénom NOM'},{k:'datevalid',l:'Validé le',y:'date',w:1}]});
const FIN={k:'fin',n:'Créer le Word',t:'Vérifier et créer le rapport'};

/* ---------- les trois trames ---------- */
const TRAMES={
det:{n:'Détection de réseaux',titre:'Rapport de détection de réseaux',img:'a/cover.jpg',acc:'Détection · Géoréférencement · Plan',ex:'ex. : repérage avant terrassement',file:'Rapport_Detection',
  etapes:[CHANTIER,MISSION(['Localisation des ouvrages enterrés','Géoréférencement des réseaux détectés','Marquage au sol','Contrôle visuel d’ouvrage'],'Zone à traiter, réseaux recherchés, travaux prévus ensuite (terrassement, percement, injection…)','Zone d’intervention'),
   {k:'methodes',n:'Méthodes',t:'Les techniques employées',f:()=>[{k:'techniques',l:'Techniques employées',y:'multi',r:1,o:['Détection électromagnétique','Géoradar','Détection acoustique','Géoréférencement','Caméra et sonde','Thermographie infrarouge']},{k:'projection',l:'Projection du plan',s:'si géoréférencement',y:'choix',o:['CC42','CC43','CC44','CC45','CC46','CC47','CC48','CC49','CC50','Lambert-93']}]},
   {k:'resultats',n:'Réseaux',t:'Les réseaux recherchés',p:'Ajoute une ligne par réseau, même non détecté. Deux câbles ou deux conduites : deux lignes.',f:()=>[{k:'reseaux',y:'cartes',r:1,l:'Au moins un réseau',neuf:RES.map(([c,n,co])=>({l:n,co,v:{c}})),
     nom:x=>x.c==='autre'&&x.nom||RES.find(r=>r[0]===x.c)[1],co:x=>RES.find(r=>r[0]===x.c)[2],res:x=>[x.detecte,metres(x.prof)].filter(Boolean).join(' · '),
     f:x=>[x.c==='autre'&&{k:'nom',l:'Nature du réseau'},{k:'detecte',l:'Détecté',y:'choix',o:['Oui','Partiel','Non','Sans objet']},{k:'methode',l:'Méthode',w:1,y:'combo',o:['Électromagnétique','Géoradar','Acoustique','Sonde / aiguille','Caméra + sonde','Contrôle visuel']},{k:'prof',l:'Profondeur',s:'en mètres',w:1,m:'decimal'},{k:'classe',l:'Classe de précision',y:'choix',o:['A','B','C']},{k:'obs',l:'Observations',y:'area',h:'Tracé, marquage au sol, réserves…'}]}]},
   {k:'photos',n:'Photos et plan',t:'Photos du repérage et plan',f:()=>[{k:'commentaire',l:'Commentaire',y:'area',h:'Réseaux matérialisés au sol, ouvrage contrôlé, zone concernée'},{k:'photos',l:'Photos',y:'photos',cap:'Réseau, profondeur (P = … m)'},{k:'plan',l:'Plan des réseaux',s:'pleine page, en paysage',y:'photos',max:1,plan:1}]},
   CONCL(['Plan numérique','Plan papier','Coordonnées'],{lim:'Accès, zones non dégagées, ouvrage non accessible, personne absente…',con:'Réseaux repérés, points restés incertains, conséquence pour les travaux',vig:'Zone d’incertitude, percement interdit, condition à lever avant travaux',pre:'ex. : ne pas percer dans la zone repérée par une croix sur le plan'}),FIN],
  auto:d=>{const R=d.reseaux||[],nm=x=>low(x.c==='autre'?x.nom||'autre réseau':RES.find(r=>r[0]===x.c)[1]),ds=x=>{const a=[x.prof&&'P = '+metres(x.prof),x.classe&&'classe '+x.classe].filter(Boolean);return nm(x)+(a.length?' ('+a.join(', ')+')':'')},g=v=>R.filter(x=>x.detecte===v);
    return [g('Oui').length&&'Réseaux repérés dans la zone : '+et(g('Oui').map(ds))+'.',g('Partiel').length&&'Réseaux repérés en partie : '+et(g('Partiel').map(ds))+'. Leur tracé reste incertain.',g('Non').length&&'Réseaux recherchés et non détectés : '+et(g('Non').map(nm))+'.'].filter(Boolean).join('\n')},
  fill(a,d){const D=a.doc;
    const tech={'Détection électromagnétique':'detection-electromagnetique','Géoradar':'georadar','Détection acoustique':'detection-acoustique','Géoréférencement':'georeferencement','Caméra et sonde':'camera-et-sonde','Thermographie infrarouge':'thermographie-infrarouge'};
    cases(a,d.objets,{'Localisation des ouvrages enterrés':'localisation-des-ouvrages-enterres','Géoréférencement des réseaux détectés':'georeferencement-des-reseaux-detectes','Marquage au sol':'marquage-au-sol','Contrôle visuel d’ouvrage':'controle-visuel-d-ouvrage'});
    cases(a,d.docs,{'Plan numérique':'plan-numerique','Plan papier':'plan-papier','Coordonnées':'coordonnees'});
    if(d.techniques?.length)a.keepRows('case.tech.',d.techniques.map(x=>tech[x]));
    a.put(D,'projection',d.projection,'non précisée');
    const R=d.reseaux||[];if(!R.length)a.drop(D,'resultats');else a.repeat(D,'reseaux',R,(n,x)=>{a.put(n,'reseau',x.nom,'Autre réseau');a.put(n,'detecte',x.detecte);a.put(n,'methode',x.methode);a.put(n,'classe-de-precision',x.classe);a.put(n,'profondeur',metres(x.prof));a.put(n,'observations',x.obs)},x=>x.c);
    const P=d.photos||[];if(!P.length&&!d.commentaire?.trim())a.drop(D,'reperage');else{a.put(D,'commentaire',d.commentaire,null);const b=a.bloc(D,'reperage');if(P.length)a.pairs(b,P,i=>'Photo '+(i+1));else a.up(a.one(b,'rep.photos'),'tbl').remove()}}},

itv:{n:'Inspection vidéo',titre:'Rapport d’inspection vidéo',img:'a/cover_itv.jpg',acc:'Inspection vidéo · Localisation · Plan',ex:'ex. : contrôle du réseau d’eaux usées',file:'Rapport_Inspection_Video',
  etapes:[CHANTIER,MISSION(['État général de la canalisation','Recherche d’un défaut ou d’une obstruction','Contrôle avant ou après travaux','Repérage du tracé et des branchements'],'Canalisations concernées, désordre constaté (odeur, refoulement, infiltration…), travaux prévus','Zone d’intervention et accès'),
   {k:'methodes',n:'Méthodes',t:'Le matériel employé',f:()=>[{k:'techniques',l:'Matériel employé',y:'multi',r:1,o:['Caméra poussée','Robot motorisé','Sonde de localisation']},{k:'saisie',l:'Saisie des constats',y:'choix',o:['En langage courant','Codés selon NF EN 13508-2']}]},
   {k:'resultats',n:'Tronçons',t:'Les tronçons inspectés',p:'Un tronçon par passage de caméra. Le tableau de synthèse et le nombre de défauts se calculent tout seuls.',f:()=>[{k:'troncons',y:'cartes',r:1,l:'Au moins un tronçon',neuf:[{l:'Ajouter un tronçon',v:{obs:[{pos:'0',o:'Départ de l’inspection',c:'Repère'}]}}],
     nom:(x,i)=>'Tronçon '+(i+1),res:x=>[[x.de,x.a].filter(Boolean).join(' → '),x.avis].filter(Boolean).join(' · '),
     f:()=>[{k:'de',l:'Départ',w:1,h:'Tampon jardin, regard R1…'},{k:'a',l:'Arrivée',w:1},{k:'reseau',l:'Réseau',w:1,y:'combo',o:['EU','EP','Unitaire','Drain']},{k:'mat',l:'Matériau et diamètre',w:1,h:'PVC Ø 100'},{k:'long',l:'Longueur inspectée',s:'en mètres',w:1,m:'decimal'},{k:'intro',l:'Point d’introduction',w:1,h:'Tampon, regard, naissance…'},
       {k:'sens',l:'Sens',y:'choix',o:['Amont → aval','Aval → amont']},{k:'camera',l:'Matériel',y:'choix',o:['Caméra poussée','Robot motorisé']},{k:'eau',l:'Mise en eau',y:'choix',o:['Oui','Non','Non communiquée']},{k:'obs',l:'Observations, dans l’ordre du passage',y:'obs'},
       {k:'avis',l:'Avis sur le tronçon',y:'choix',o:AV},{k:'syn',l:'Synthèse du tronçon',y:'area',h:'État de la conduite, défauts à retenir, suite à donner'},{k:'photos',l:'Photos et captures caméra',y:'photos',cap:'Intérieur de la conduite, position … m'}]}]},
   {k:'photos',n:'Plan',t:'Plan de repérage des tronçons',f:()=>[{k:'plan',l:'Plan de repérage',s:'pleine page, en paysage',y:'photos',max:1,plan:1}]},
   CONCL(['Vidéos','Photos','Plan de repérage'],{lim:'Regard non accessible, conduite en charge, obstacle, coude, longueur non parcourue…',con:'État général des canalisations, défauts principaux et leur position',vig:'Risque d’effondrement, de refoulement ou de pollution, mesure à prendre sans attendre',pre:'ex. : curer le tronçon 2 et refaire un passage caméra'}),FIN],
  auto:d=>{const T=d.troncons||[];if(!T.length)return'';const L=T.reduce((s,x)=>s+(num(x.long)||0),0),o=[pl(T.length,'tronçon')+' inspecté'+(T.length>1?'s':'')+(L?', soit '+metres(L):'')+'.'];
    for(const v of AV){const g=T.map((x,i)=>x.avis===v&&i+1).filter(Boolean);if(g.length)o.push(v+' : '+(g.length>1?'tronçons ':'tronçon ')+et(g)+'.')}
    const de=T.flatMap((x,i)=>(x.obs||[]).filter(q=>/^Défaut/.test(q.c||'')).map(q=>low(q.o||q.c)+' (tronçon '+(i+1)+(q.pos?', à '+metres(q.pos):'')+')'));if(de.length)o.push('Défauts relevés : '+et(de)+'.');else if(T.every(x=>x.avis==='Conforme'))o.push('Aucun défaut relevé sur les longueurs inspectées.');return o.join('\n')},
  fill(a,d){const D=a.doc;
    cases(a,d.objets,{'État général de la canalisation':'etat-general-de-la-canalisation','Recherche d’un défaut ou d’une obstruction':'recherche-d-un-defaut-ou-d-une-obstruction','Contrôle avant ou après travaux':'controle-avant-ou-apres-travaux','Repérage du tracé et des branchements':'reperage-du-trace-et-des-branchements'});
    cases(a,d.docs,{'Vidéos':'videos','Photos':'photos','Plan de repérage':'plan-de-reperage'});cases(a,[d.saisie],{'En langage courant':'en-langage-courant','Codés selon NF EN 13508-2':'codes-selon-nf-en-13508-2'});
    if(d.techniques?.length)a.keepRows('case.tech.',d.techniques.map(x=>({'Caméra poussée':'camera-poussee','Robot motorisé':'robot-motorise','Sonde de localisation':'sonde-de-localisation'})[x]));
    const T=d.troncons||[];if(!T.length){a.drop(D,'resultats');const b=a.bloc(D,'fiches');b.remove();return}
    const nb=(x,c)=>x.avis||(x.obs||[]).some(o=>/^Défaut/.test(o.c||''))?String((x.obs||[]).filter(o=>o.c===c).length):'',base=(n,x)=>{a.put(n,'depart',x.de);a.put(n,'arrivee',x.a);a.put(n,'reseau-inspecte',x.reseau);a.put(n,'materiau',x.mat);a.put(n,'longueur',metres(x.long));a.put(n,'conformite',x.avis)};
    a.repeat(D,'troncons',T,(n,x,i)=>{a.put(n,'n-de-troncon',String(i+1));base(n,x);a.put(n,'defauts-structurels',nb(x,'Défaut structurel'));a.put(n,'defauts-fonctionnels',nb(x,'Défaut fonctionnel'))});
    const f1=a.one(D,'bloc.fiche.1'),f2=a.one(D,'bloc.fiche.2'),m2=f2.cloneNode(true);let at=f1;f2.remove();
    T.forEach((x,i)=>{let n=f1;if(i){n=m2.cloneNode(true);at.after(n);at=n;const w=[...n.getElementsByTagNameNS(a.W,'t')].find(t=>t.textContent==='2');w.textContent=String(i+1)}
      if(i&&!x.photos?.length&&!T[i-1].photos?.length)n.getElementsByTagNameNS(a.W,'pageBreakBefore')[0]?.remove();
      base(n,x);a.put(n,'point-d-introduction',x.intro);a.put(n,'sens',x.sens);a.put(n,'materiel',x.camera);a.put(n,'mise-en-eau',x.eau,'Non communiquée');
      const O=(x.obs||[]).filter(o=>o.pos||o.o||o.c||o.d);if(O.length)a.repeat(n,'observations',O,(q,o)=>{a.put(q,'position',metres(o.pos));a.put(q,'observation',o.o);a.put(q,'constat',o.c);a.put(q,'detail',o.d,'')});else a.up(a.one(n,'rep.observations'),'tbl').remove();
      if(x.syn?.trim())a.put(n,'synthese-du-troncon',x.syn);else a.drop(n,'synthese');
      const P=x.photos||[];if(P.length)a.pairs(a.bloc(n,'fiche-photos'),P,j=>'Photo '+(j+1));else a.drop(n,'fiche-photos')})}},

inst:{n:'Contrôle d’installation',titre:'Rapport de contrôle d’installation',img:'a/cover_inst.jpg',acc:'Ultrasons · Caméra COV · Thermographie',ex:'ex. : recherche de fuites sur réseau de gaz',file:'Rapport_Controle_Installation',
  etapes:[CHANTIER,MISSION(['Fuites d’air comprimé, de gaz ou de vapeur','Émissions de COV','Points chauds et échauffements','Pertes thermiques et calorifuge'],'Unités et équipements à contrôler, désordre constaté, suite prévue (maintenance, arrêt, travaux…)','Périmètre contrôlé'),
   {k:'methodes',n:'Conditions',t:'Conditions et matériel de contrôle',f:d=>[{k:'installation',l:'Installation',w:1,h:'Unité, ligne, local…'},{k:'fluide',l:'Fluide ou énergie',w:1,h:'Gaz, vapeur, air, électricité…'},{k:'etatc',l:'État au contrôle',y:'choix',o:['En service','En service partiel','À l’arrêt']},{k:'pression',l:'Pression ou charge',w:1,h:'bar, % de charge'},{k:'temp',l:'Température ambiante',w:1,h:'°C'},{k:'meteo',l:'Vent et météo',w:1},{k:'exclus',l:'Équipements exclus',w:1,h:'Non accessibles, à l’arrêt…'},{k:'atex',l:'Zone ATEX',y:'choix',o:['Non','Oui, matériel adapté','Oui, hors zone contrôlée']},
     {y:'titre',l:'Matériel employé'},{k:'techniques',l:'Techniques employées',y:'multi',r:1,maj:1,o:TEC.slice(0,3)},...TEC.slice(0,3).filter(t=>d.techniques?.includes(t)).map(t=>({k:'app_'+t,l:'Appareil : '+low(t),h:'Modèle, n° de série, date d’étalonnage'})),{k:'ref',l:'Norme appliquée',s:'à cocher seulement si la mission la suit',y:'multi',o:['ISO 29821 (ultrasons)','NF EN 17628 et 15446 (COV)','NF ISO 18434-1 (thermique)']}]},
   {k:'resultats',n:'Anomalies',t:'Les anomalies relevées',p:'Les totaux par priorité se calculent tout seuls.',f:d=>[{k:'points',l:'Points contrôlés',w:1,m:'numeric',r:1},{k:'sans',l:'Points sans anomalie',s:'calculé si vide',w:1,m:'numeric'},{k:'anomalies',y:'cartes',neuf:[{l:'Ajouter une anomalie',v:{}}],
     nom:(x,i)=>'Anomalie '+(i+1),co:x=>PCO[x.prio],res:x=>[x.eq,x.prio].filter(Boolean).join(' · '),
     f:()=>[{k:'eq',l:'Équipement',w:1,h:'Bride, vanne, armoire… et repère'},{k:'loc',l:'Localisation',w:1,h:'Unité, niveau, zone'},{k:'tech',l:'Technique',y:'choix',o:TEC},{k:'mes',l:'Mesure',h:'dB, ppm, T max, ΔT, émissivité…'},{k:'prio',l:'Priorité',y:'choix',o:PRI,cs:PCO},{k:'constat',l:'Constat',y:'area',h:'Ce qui a été observé, cause probable'},{k:'action',l:'Action recommandée',y:'area',h:'Quoi, qui, sous quel délai'},{k:'pa',l:'Photo visible',w:1,y:'photos',max:1,cap:'Photo visible'},{k:'pb',l:'Image de mesure',w:1,y:'photos',max:1,cap:'Image thermique, COV ou ultrasons'}]},{k:'rien',l:'S’il n’y a aucune anomalie',y:'multi',o:['Je confirme : aucune anomalie relevée'],r:!(d.anomalies||[]).length,ml:'Anomalies, ou confirmation qu’il n’y en a aucune'}]},
   {k:'photos',n:'Plan',t:'Plan de repérage des points',f:()=>[{k:'plan',l:'Plan de repérage',s:'pleine page, en paysage',y:'photos',max:1,plan:1}]},
   CONCL(['Photos et vidéos','Plan de repérage','Mesures'],{lim:'Équipement à l’arrêt ou inaccessible, vent, bruit de fond, surface réfléchissante…',con:'État général de l’installation, anomalies principales, conséquence pour l’exploitation',vig:'Fuite ou échauffement dangereux, mise en sécurité demandée, personne prévenue et heure',pre:'ex. : resserrer la bride B12, puis nouveau contrôle aux ultrasons'}),FIN],
  auto:d=>{const A=d.anomalies||[];if(!A.length&&!d.rien?.length)return'';const o=[(d.points?pl(+d.points||d.points,'point')+' contrôlé'+(+d.points>1?'s':'')+', ':'')+(A.length?pl(A.length,'anomalie')+' relevée'+(A.length>1?'s':''):'aucune anomalie relevée')+(A.length&&A.some(x=>x.prio)?' : '+et(PRI.map(p=>[A.filter(x=>x.prio===p).length,p]).filter(x=>x[0]).map(([n,p])=>n+' en '+low(p))):'')+'.'];
    const s=o[0];o[0]=s.charAt(0).toUpperCase()+s.slice(1);const u=A.map((x,i)=>x.prio==='Priorité 1'&&(x.eq||'anomalie '+(i+1))+(x.loc?' ('+x.loc+')':'')).filter(Boolean);if(u.length)o.push('À traiter sans attendre : '+et(u)+'.');return o.join('\n')},
  fill(a,d){const D=a.doc,K={'Ultrasons':'ultrasons','Caméra COV':'camera-cov','Caméra thermique':'camera-thermique'};
    cases(a,d.objets,{'Fuites d’air comprimé, de gaz ou de vapeur':'fuites-d-air-comprime-de-gaz-ou-de-vapeur','Émissions de COV':'emissions-de-cov','Points chauds et échauffements':'points-chauds-et-echauffements','Pertes thermiques et calorifuge':'pertes-thermiques-et-calorifuge'});
    cases(a,d.docs,{'Photos et vidéos':'photos-et-videos','Plan de repérage':'plan-de-reperage','Mesures':'mesures'});
    for(const [t,k] of [['installation','installation'],['etat-au-controle','etatc'],['fluide','fluide'],['pression-ou-charge','pression'],['temperature-ambiante','temp'],['vent-et-meteo','meteo'],['zone-atex','atex'],['equipements-exclus','exclus']])a.put(D,t,d[k]);
    for(const t in K)a.put(D,'appareil-'+K[t],d['app_'+t],'non précisé');
    if(d.techniques?.length)a.keepRows('case.tech.',d.techniques.map(x=>K[x]));
    const rf=(d.ref||[]).map(x=>x.startsWith('ISO')?'ultrasons':x.includes('COV')?'camera-cov':'camera-thermique');if(rf.length)a.keepRows('case.ref.',rf);else a.drop(D,'referentiels');
    const A=d.anomalies||[],c=p=>A.filter(x=>x.prio===p).length,n=parseInt(d.points),sa=String(d.sans||'').trim()||(isNaN(n)||!(A.length||d.rien?.length)?'':String(Math.max(0,n-A.length)));
    a.put(D,'total-points-controles',d.points);a.put(D,'total-sans-anomalie',sa);const sur=A.length||d.rien?.length;PRI.forEach((p,i)=>a.put(D,'total-priorite-'+(i+1),sur?String(c(p)):''));
    if(!A.length){a.drop(D,'resultats');a.drop(D,'fiches');if(!sur)a.drop(D,'sans-anomalie');return}a.drop(D,'sans-anomalie');
    a.repeat(D,'anomalies',A,(q,x,i)=>{a.put(q,'n-d-anomalie',String(i+1));a.put(q,'equipement',[x.eq,x.loc].filter(Boolean).join(', '));a.put(q,'technique',x.tech);a.put(q,'constat',x.constat);a.put(q,'mesure',x.mes);a.put(q,'priorite',x.prio)});
    a.repeat(D,'fiches',A,(q,x,i)=>{a.put(q,'n-d-anomalie',String(i+1));a.put(q,'priorite',x.prio,'Priorité à définir');a.put(q,'equipement',x.eq);a.put(q,'localisation',x.loc);a.put(q,'technique',x.tech);a.put(q,'mesure',x.mes);a.put(q,'constat',x.constat);a.put(q,'action-recommandee',x.action);
      const pa=x.pa?.[0],pb=x.pb?.[0];if(!pa&&!pb){a.up(a.one(q,'photo.a'),'tr').remove();return}
      for(const [k,p,l] of [['a',pa,'Photo visible'],['b',pb,'Image de mesure']])if(p){a.photo(q,'photo.'+k,p,[8.55,5.5],{crop:k==='a'});a.put(q,'legende-'+k,p.cap||l)}else a.emptyCell(a.up(a.one(q,'photo.'+k),'tc'))})}}
};
const cases=(a,v,m)=>{for(const [l,t] of Object.entries(m))a.check(a.doc,'case.'+t,(v||[]).includes(l))};

/* ---------- brouillons (dans ce navigateur) ---------- */
let base=null,mem=new Map;
const ouvrir=()=>new Promise(ok=>{try{const r=indexedDB.open('ecores-rapports',1);r.onupgradeneeded=()=>r.result.createObjectStore('r',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=r.onblocked=()=>ok(null)}catch{ok(null)}});
const tx=(m,f)=>new Promise((ok,ko)=>{const t=base.transaction('r',m),q=f(t.objectStore('r'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>ko(t.error)});
const tous=async()=>base?tx('readonly',s=>s.getAll()):[...mem.values()];
const ranger=async r=>{if(base)await tx('readwrite',s=>s.put(r));else mem.set(r.id,r)};
const jeter=async id=>{if(base)await tx('readwrite',s=>s.delete(id));else mem.delete(id)};
const memo=(v)=>{try{if(v)localStorage.setItem('ecores-contacts',JSON.stringify(v));else return JSON.parse(localStorage.getItem('ecores-contacts')||'{}')}catch{return {}}};

/* Dans l'appli ECORES : le rapport est enregistré par l'appli */
const dansAppli=window.parent!==window,attenteFichiers={};let numFichier=0;
window.addEventListener('message',e=>{const d=e.data;if(!dansAppli||e.source!==window.parent||!d||d.ecores!=='fichier-fait')return;
 const f=attenteFichiers[d.id];if(f){delete attenteFichiers[d.id];f(d)}});
function viaAppli(filename,blob){return new Promise((ok,ko)=>{const id=++numFichier;
 attenteFichiers[id]=d=>d.ok?ok():ko(Object.assign(new Error(d.message||'refusé'),{code:d.code||''}));
 window.parent.postMessage({ecores:'fichier',id,filename,blob},'*');
 setTimeout(()=>{if(attenteFichiers[id]){delete attenteFichiers[id];ko(Object.assign(new Error('pas de réponse'),{code:'timeout'}))}},600000)})}
let cur=null,pas=0,minut=0,dl=dansAppli?{save:o=>viaAppli(o.filename,o.data)}:null;const TR=()=>TRAMES[cur.type];
const etat=t=>$('#etat').textContent=t;
async function sauver(){clearTimeout(minut);if(!cur)return;cur.maj=Date.now();try{await ranger(cur);etat(base?'Brouillon enregistré sur cet appareil':'Brouillon gardé tant que la page reste ouverte')}catch{etat('Brouillon non enregistré : espace plein sur cet appareil')}}
function change(){clearTimeout(minut);etat('Enregistrement…');minut=setTimeout(sauver,500);apercu();marques()}
let tmr;function toast(t,b,f){const z=$('#toast');clearTimeout(tmr);z.replaceChildren(t,...(b?[h('button',{onclick:()=>{z.hidden=true;f()}},b)]:[]));z.hidden=false;tmr=setTimeout(()=>z.hidden=true,7000)}

/* ---------- champs ---------- */
const urls=new WeakMap,url=b=>{if(!urls.has(b))urls.set(b,URL.createObjectURL(b));return urls.get(b)};
async function image(file,max){
  let b;try{b=await createImageBitmap(file,{imageOrientation:'from-image'})}catch{b=await new Promise((ok,ko)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=()=>ko(Error());i.src=URL.createObjectURL(file)})}
  const W=b.naturalWidth||b.width,H=b.naturalHeight||b.height,k=Math.min(1,max/Math.max(W,H)),c=h('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(b,0,0,c.width,c.height);b.close?.();
  return {blob:await new Promise((ok,ko)=>c.toBlob(x=>x?ok(x):ko(Error()),'image/jpeg',.86)),w:c.width,h:c.height,cap:''}}
const lib=(f,id)=>f.l&&h(id?'label':'div',{class:id?'t':'lb',for:id},f.l,f.r?' *':'',f.s?h('small',{},' ('+f.s+')'):null);
function champ(o,f,maj){
  if(!f)return null;if(f.y==='titre')return h('h3',{},f.l);
  const id=nid(),set=v=>{o[f.k]=v;change()},cl=f.w?'d':null;
  if(f.y==='area'){const a=h('textarea',{id,placeholder:f.h,rows:3,oninput:e=>set(e.target.value)});a.value=o[f.k]||'';
    const b=f.auto&&h('button',{class:'btn s',type:'button',onclick:()=>{const t=f.auto(),old=a.value;if(!t)return toast('Remplis d’abord les résultats.');a.value=t;set(t);if(old.trim()&&old!==t)toast('Texte remplacé.','Annuler',()=>{a.value=old;set(old)})}},'Proposer un texte');
    return h('div',{class:cl},b?h('div',{class:'av'},lib(f,id),b):lib(f,id),a)}
  if(f.y==='multi'||f.y==='choix'){const m=f.y==='multi',n=nid();return h('fieldset',{class:cl,'aria-label':f.l},lib(f),h('div',{class:'ch'},f.o.map(v=>{const i=h('input',{type:m?'checkbox':'radio',name:n,onchange:e=>{if(m){const s=new Set(o[f.k]||[]);e.target.checked?s.add(v):s.delete(v);set(f.o.filter(x=>s.has(x)))}else set(v);if(f.maj)etape()},onclick:e=>{if(!m&&e.target.dataset.on){e.target.checked=false;delete e.target.dataset.on;set('')}else if(!m){for(const q of document.getElementsByName(n))delete q.dataset.on;e.target.dataset.on=1}}});
      i.checked=m?(o[f.k]||[]).includes(v):o[f.k]===v;if(!m&&i.checked)i.dataset.on=1;return h('label',{},i,h('span',{},f.cs?h('i',{class:'pt',style:'background:'+f.cs[v]}):null,v))})))}
  if(f.y==='photos')return photos(o,f,cl);if(f.y==='cartes')return cartes(o,f);if(f.y==='lignes')return lignes(o,f);if(f.y==='obs')return observ(o,f);
  const dlst=f.y==='combo'?nid():null,i=h('input',{id,type:f.y==='date'?'date':f.y==='tel'?'tel':'text',inputmode:f.m,placeholder:f.h,list:dlst,autocomplete:'off',oninput:e=>set(e.target.value)});i.value=o[f.k]||'';
  return h('div',{class:cl},lib(f,id),i,dlst?h('datalist',{id:dlst},f.o.map(v=>h('option',{value:v}))):null)}
function photos(o,f,cl){const z=h('div',{class:cl}),L=()=>o[f.k]??=[];
  const add=async fs=>{let ko=0;for(const x of fs){if(f.max&&L().length>=f.max)break;try{L().push(await image(x,f.plan?3000:1600))}catch{ko++}}dessin();change();if(ko)toast(pl(ko,'fichier')+' illisible'+(ko>1?'s':'')+' : utilise une image JPG ou PNG.')};
  const dessin=()=>{const l=L();z.replaceChildren(lib(f)||'',h('div',{class:'ph'},l.map((p,i)=>{const c=h('input',{type:'text',placeholder:f.cap||'Légende','aria-label':'Légende de la photo '+(i+1),oninput:e=>{p.cap=e.target.value;change()}});c.value=p.cap||'';
      return h('figure',{},h('img',{src:url(p.blob),alt:p.cap||'Photo '+(i+1)}),f.plan?null:c,h('div',{class:'outils'},i?h('button',{class:'btn s',type:'button',onclick:()=>{l.splice(i-1,0,l.splice(i,1)[0]);dessin();change()}},'Avancer'):null,h('button',{class:'btn s',type:'button',onclick:()=>{l.splice(i,1);dessin();change();toast('Photo retirée.','Annuler',()=>{l.splice(i,0,p);dessin();change()})}},'Retirer')))}),
      !f.max||l.length<f.max?h('div',{class:'dep',ondragover:e=>{e.preventDefault();e.currentTarget.classList.add('sur')},ondragleave:e=>e.currentTarget.classList.remove('sur'),ondrop:e=>{e.preventDefault();add([...e.dataTransfer.files])}},h('div',{},f.plan?'Ajouter le plan':f.max===1?'Ajouter la photo':'Ajouter des photos',h('small',{},f.plan?'Image JPG ou PNG':'Photo ou fichier')),h('input',{type:'file',accept:'image/*',multiple:!f.max,'aria-label':'Ajouter : '+f.l,onchange:e=>add([...e.target.files])})):null))};
  dessin();return z}
function lignes(o,f){const z=h('div'),l=o[f.k]??=[];if(!l.length)l.push({t:''});
  const dessin=foc=>{z.replaceChildren(lib(f),...l.map((x,i)=>{const a=h('textarea',{rows:1,style:'min-height:48px',placeholder:i?'':f.h,'aria-label':'Préconisation '+(i+1),oninput:e=>{x.t=e.target.value;change()}});a.value=x.t;return h('div',{style:'display:flex;gap:8px;margin-bottom:8px'},a,h('button',{class:'x',type:'button','aria-label':'Retirer la préconisation '+(i+1),onclick:()=>{l.splice(i,1);if(!l.length)l.push({t:''});dessin();change()}},'×'))}),h('button',{class:'btn s',type:'button',onclick:()=>{l.push({t:''});dessin(1)}},'Ajouter une préconisation'));if(foc)[...z.querySelectorAll('textarea')].at(-1).focus()};dessin();return z}
function observ(o,f){const z=h('div'),l=o[f.k]??=[],dlst=nid();
  const dessin=foc=>{z.replaceChildren(lib(f),h('datalist',{id:dlst},Object.keys(OBS).map(v=>h('option',{value:v}))),...l.map((x,i)=>{
      const sel=h('select',{'aria-label':'Constat '+(i+1),onchange:e=>{x.c=e.target.value;change()}},['','Repère','RAS','Défaut fonctionnel','Défaut structurel'].map(v=>h('option',{value:v},v||'Constat')));sel.value=x.c||'';
      const I=(k,ph,at)=>{const e=h('input',{type:'text',placeholder:ph,'aria-label':ph+' '+(i+1),oninput:e=>{x[k]=e.target.value;if(k==='o'&&OBS[x.o]){x.c=OBS[x.o];sel.value=x.c}change()},...at});e.value=x[k]||'';return e};
      return h('div',{class:'ob'},I('pos','Mètres',{inputmode:'decimal'}),I('o','Observation',{list:dlst}),sel,h('button',{class:'x',type:'button','aria-label':'Retirer l’observation '+(i+1),onclick:()=>{l.splice(i,1);dessin();change();toast('Observation retirée.','Annuler',()=>{l.splice(i,0,x);dessin();change()})}},'×'),I('d','Détail : étendue, position horaire, photo n°…'))}),
      h('button',{class:'btn s',type:'button',onclick:()=>{l.push({});dessin(1);change()}},'Ajouter une observation'));if(foc)[...z.querySelectorAll('.ob')].at(-1).querySelector('input').focus()};dessin();return z}
function cartes(o,f){const z=h('div'),l=o[f.k]??=[];
  const dessin=ouv=>{z.replaceChildren(...l.map((x,i)=>{const pt=h('i',{class:'pt'}),em=h('em'),nm=h('span'),tete=()=>{nm.textContent=f.nom(x,i);em.textContent=f.res(x);const c=f.co?.(x);pt.hidden=!c;if(c)pt.style.background=c};tete();
      const dt=h('details',{class:'carte',open:ouv===i},h('summary',{},pt,nm,em),h('div',{class:'f'},f.f(x).map(q=>champ(x,q)),h('div',{class:'outils'},i?h('button',{class:'btn s',type:'button',onclick:()=>{l.splice(i-1,0,l.splice(i,1)[0]);dessin(i-1);change()}},'Monter'):null,h('button',{class:'btn s',type:'button',onclick:()=>{l.splice(i+1,0,structuredClone(x));dessin(i+1);change()}},'Dupliquer'),h('button',{class:'btn s',type:'button',onclick:()=>{l.splice(i,1);dessin();change();toast(f.nom(x,i)+' : ligne supprimée.','Annuler',()=>{l.splice(i,0,x);dessin(i);change()})}},'Supprimer'))));
      for(const ev of ['input','change','click'])dt.addEventListener(ev,()=>setTimeout(tete));return dt}),
      h('div',{class:'ajout'},f.neuf.map(n=>h('button',{class:'btn '+(f.neuf.length>1?'s':'y'),type:'button',onclick:()=>{l.push(structuredClone(n.v));dessin(l.length-1);change();[...z.querySelectorAll('.carte')].at(-1).querySelector('input,textarea')?.focus({preventScroll:true});[...z.querySelectorAll('.carte')].at(-1).scrollIntoView({block:'nearest'})}},n.co?h('i',{class:'pt',style:'display:inline-block;margin-right:8px;vertical-align:-2px;background:'+n.co}):null,n.l))))};
  dessin();return z}

/* ---------- contrôles de cohérence ---------- */
const alertes=()=>{const d=cur.d,o=[],E=TR().etapes,i=k=>E.findIndex(e=>e.k===k),v=String(d.vigilance||'').trim(),ad=(k,t)=>o.push({i:i(k),l:t});
  if(cur.type==='det'){const x=(d.reseaux||[]).filter(r=>r.detecte==='Partiel'||r.classe==='C');if(x.length&&!v)ad('conclusion','Un réseau est partiel ou en classe C, sans point de vigilance');(d.reseaux||[]).some(r=>r.detecte==='Oui'&&!String(r.prof||'').trim())&&ad('resultats','Un réseau détecté n’a pas de profondeur')}
  if(cur.type==='itv')(d.troncons||[]).forEach((t,n)=>{const f=(t.obs||[]).some(q=>/^Défaut/.test(q.c||''));if(f&&t.avis==='Conforme')ad('resultats','Tronçon '+(n+1)+' : un défaut est noté, mais l’avis est « Conforme »');if(!t.avis)ad('resultats','Tronçon '+(n+1)+' : avis non donné')});
  if(cur.type==='inst'){const A=d.anomalies||[];if(A.some(x=>x.prio==='Priorité 1')&&!v)ad('conclusion','Une anomalie est en priorité 1, sans point de vigilance');if(A.some(x=>!x.prio))ad('resultats','Une anomalie n’a pas de priorité');if(A.length&&d.rien?.length)ad('resultats','« Aucune anomalie » est coché alors que la liste en contient');const u=[...new Set(A.map(x=>x.tech).filter(t=>t&&t!=='Contrôle visuel'&&!(d.techniques||[]).includes(t)))];if(u.length)ad('methodes',et(u)+' : technique utilisée, mais non cochée dans le matériel')}
  if(d.date&&d.emission&&d.emission<d.date)ad('chantier','Le rapport est émis avant la date d’intervention');return o};

/* ---------- étapes ---------- */
const vide=v=>Array.isArray(v)?!v.length:!String(v||'').trim();
const manques=()=>TR().etapes.flatMap((e,i)=>(e.f?.(cur.d)||[]).filter(f=>f.r&&vide(cur.d[f.k])).map(f=>({i,k:f.k,l:f.ml||f.l})));
function marques(){const m=manques();[...$('#etapes').children].forEach((b,i)=>b.classList.toggle('ok',i<TR().etapes.length-1&&!m.some(x=>x.i===i)&&(cur.vu||[]).includes(i)))}
function apercu(){const d=cur.d,t=TR(),c=(l,v,p)=>h('div',{},h('dt',{},l),h('dd',{},v||p));$('#a4').replaceChildren(h('img',{src:'a/logo.png',alt:''}),h('img',{src:t.img,alt:''}),h('div',{class:'n'},h('i',{},t.acc),h('b',{},t.titre),d.mission||'Intitulé de la mission'),h('dl',{},c('Client',d.client,'…'),c('N° d’affaire',d.affaire,'…'),c('Date d’intervention',Trame.iso(d.date),'…'),c('Lieu d’intervention',d.site,'…'),c('À l’attention de',d.attention,'…'),c('Rapport émis le',Trame.iso(d.emission),'…')))}
function etape(n=pas,foc){const E=TR().etapes;pas=Math.max(0,Math.min(n,E.length-1));const e=E[pas],fin=e.k==='fin';cur.pas=pas;cur.vu=[...new Set([...(cur.vu||[]),pas])];
  $('#redac').classList.toggle('fin',fin);
  $('#etapes').replaceChildren(...E.map((x,i)=>h('button',{type:'button','aria-current':i===pas?'step':null,onclick:()=>{etape(i,1)}},h('i'),x.n)));$('#etapes').children[pas].scrollIntoView({block:'nearest',inline:'center'});
  const nav=h('div',{class:'pas'},pas?h('button',{class:'btn',type:'button',onclick:()=>etape(pas-1,1)},'Retour'):h('span'),fin?null:h('button',{class:'btn y',type:'button',onclick:()=>etape(pas+1,1)},'Continuer : '+low(E[pas+1].n)));
  $('#q').replaceChildren(h('h2',{tabindex:'-1'},e.t),e.p?h('p',{},e.p):'',fin?final():h('div',{class:'f'},e.f(cur.d).map(f=>champ(cur.d,f))),nav);
  apercu();marques();if(foc){scrollTo(0,$('header').offsetHeight);$('#q h2').focus({preventScroll:true})}}
const nomFichier=()=>{const d=cur.d,c=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^\w-]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40);return [TR().file,c(d.affaire),c(d.client),d.date].filter(Boolean).join('_')};
function final(){const m=manques(),al=alertes(),liste=l=>h('div',{class:'mq'},l.map(x=>h('button',{type:'button',onclick:()=>etape(x.i,1)},x.l,h('u',{},TR().etapes[x.i].n)))),n=h('input',{id:'nomf',type:'text'}),msg=h('p',{role:'status'}),b=h('button',{class:'btn',type:'button',id:'creer'},'Créer le rapport Word');n.value=nomFichier();let pret=null;
  const nb=(function c(o){return Array.isArray(o)?o.reduce((s,x)=>s+(x?.blob?1:c(x)),0):o&&typeof o==='object'&&!(o instanceof Blob)?Object.values(o).reduce((s,x)=>s+c(x),0):0})(cur.d);
  const enr=async()=>{const s=dl||(dl=await Promise.race([window.claude?.use?.('downloads'),new Promise(r=>setTimeout(r,8000,null))]));if(!s){msg.textContent='Le rapport est prêt, mais cette vue ne permet pas de l’enregistrer. Ouvre la page dans claude.ai avec ton compte.';return}
    try{await s.save({filename:n.value.trim().replace(/\.docx$/i,'')+'.docx',data:pret});msg.textContent='Rapport enregistré. Ouvre-le dans Word pour le relire avant l’envoi.'}catch(e){msg.textContent=({declined:'Enregistrement annulé. Le rapport reste prêt.',rate_limited:'Une demande est déjà ouverte : réponds-y, ou réessaie dans un instant.',host_unavailable:'Cette application ne sait pas enregistrer de fichier. Ouvre la page dans un navigateur ou sur ordinateur.'})[e?.code]||'L’enregistrement n’a pas abouti. Réessaie, ou ouvre la page sur ordinateur.'}};
  b.onclick=async()=>{if(pret)return enr();b.disabled=true;try{await sauver();memo(Object.fromEntries(['contact1','tel1','contact2','tel2','equipe'].map(k=>[k,cur.d[k]||''])));pret=await Trame.build(cur.type,cur.d,TR().fill,t=>msg.textContent=t);b.textContent='Enregistrer le rapport ('+(pret.size/1048576).toLocaleString('fr-FR',{maximumFractionDigits:1})+' Mo)';msg.textContent='Rapport prêt.';b.disabled=false;await enr()}catch(e){console.error(e);msg.textContent='Le rapport n’a pas pu être créé : '+e.message}b.disabled=false};
  return h('div',{},m.length?[h('p',{style:'margin-top:16px'},pl(m.length,'information')+' à compléter. Tu peux créer le rapport quand même et finir dans Word.'),liste(m)]:h('p',{style:'margin-top:16px'},'Toutes les informations principales sont remplies.'),al.length?[h('h3',{style:'margin-top:24px'},'À vérifier'),liste(al)]:null,
    h('div',{id:'sortie'},h('p',{},TR().titre+', '+(nb?pl(nb,'photo')+' ou plan'+(nb>1?'s':''):'sans photo')+'.'),h('div',{},h('label',{class:'t',for:'nomf'},'Nom du fichier'),n),b,msg))}

/* ---------- accueil ---------- */
async function accueil(){if(cur)await sauver();cur=null;$('#redac').hidden=true;$('#debut').hidden=false;$('#accueil').hidden=true;etat('');
  const l=(await tous().catch(()=>[])).sort((a,b)=>b.maj-a.maj);$('#encours').hidden=!l.length;
  $('#liste').replaceChildren(...l.map(r=>{let arme=0;const t=TRAMES[r.type],x=h('button',{class:'btn s',type:'button',onclick:async e=>{if(!arme){arme=1;e.target.textContent='Confirmer la suppression';setTimeout(()=>{arme=0;x.textContent='Supprimer'},4000);return}await jeter(r.id);accueil()}},'Supprimer');
    return h('div',{class:'rp'},h('div',{},h('b',{},[r.d.client,r.d.affaire].filter(Boolean).join(' · ')||'Sans nom'),h('small',{},t.n+', modifié le '+new Date(r.maj).toLocaleString('fr-FR',{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}))),h('button',{class:'btn s y',type:'button',onclick:()=>ouvre(r)},'Reprendre'),x)}))}
function ouvre(r){cur=r;$('#debut').hidden=true;$('#redac').hidden=false;$('#accueil').hidden=false;etape(r.pas||0);scrollTo(0,0)}
function nouveau(type){const c=memo();ouvre({id:gid(),type,maj:Date.now(),pas:0,d:{emission:today(),contact1:c.contact1||'',tel1:c.tel1||'',contact2:c.contact2||'',tel2:c.tel2||'',equipe:c.equipe||''}})}
document.querySelectorAll('.tr').forEach(b=>b.onclick=()=>nouveau(b.dataset.t));$('#accueil').onclick=accueil;
addEventListener('pagehide',()=>{if(cur)sauver()});
if(!dansAppli)window.claude?.hot?.snapshot?.(()=>({id:cur?.id||null}));
const demarre=async s=>{base=await ouvrir();const l=await tous().catch(()=>[]);const r=s?.id&&l.find(x=>x.id===s.id);if(r)ouvre(r);else accueil();if(!dansAppli)window.claude?.use?.('downloads')?.then?.(x=>dl=x)};
dansAppli?demarre(null):window.claude?.hot?.ready?window.claude.hot.ready(demarre):demarre(window.claude?.hot?.data);
}
