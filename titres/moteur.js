// Moteur : remplit les modèles (modeles.json) avec les réponses et dessine le PDF
const Moteur = (() => {
  const VIDE = '…………';
  const X = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
  const MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
  const fr = iso => iso ? iso.split('-').reverse().join('/') : '';
  const frLong = iso => { if (!iso) return ''; const [a, m, j] = iso.split('-').map(Number); return (j === 1 ? '1er' : j) + ' ' + MOIS[m - 1] + ' ' + a; };
  // « de technicien », « d’opérateur »
  const de = t => t ? (/^[aeiouyhàâéèêëîïôûAEIOUYHÉÈÊ]/.test(t) ? 'd’' : 'de ') + t : '';
  const LOGOS = {'ECORES CONTRÔLE':'controle','ECORES PLOMBERIE':'plomberie','ECORES FUITE':'fuite','ECORES RÉSEAU':'reseau'};
  // famille CACES : « la conduite … », « conduire … », durée de validité du CACES en années
  const CACES = {
    R482:{t:'Engins de chantier',de:'d’engins de chantier',les:'les engins de chantier',ans:10},
    R483:{t:'Grues mobiles',de:'de grues mobiles',les:'les grues mobiles',ans:5},
    R484:{t:'Ponts roulants et portiques',de:'de ponts roulants et portiques',les:'les ponts roulants et portiques',ans:5},
    R485:{t:'Gerbeurs à conducteur accompagnant',de:'de gerbeurs à conducteur accompagnant',les:'les gerbeurs à conducteur accompagnant',ans:5},
    R486:{t:'PEMP',de:'de PEMP',les:'les PEMP',ans:5},
    R487:{t:'Grues à tour',de:'de grues à tour',les:'les grues à tour',ans:5},
    R489:{t:'Chariots élévateurs',de:'de chariots élévateurs',les:'les chariots élévateurs',ans:5},
    R490:{t:'Grues de chargement',de:'de grues de chargement',les:'les grues de chargement',ans:5}
  };
  const HAB = ['e0','c0','e1','c1','br','bc','es','sp'];
  // coupe un texte en n lignes d'environ `large` caractères ; le surplus reste sur la dernière
  function lignes(t, large, n) {
    const out = [''];
    for (const mot of String(t || '').split(/\s+/).filter(Boolean)) {
      const i = out.length - 1;
      if ((out[i] + ' ' + mot).length > large && out[i] && out.length < n) out.push(mot);
      else out[i] = (out[i] + ' ' + mot).trim();
    }
    while (out.length < n) out.push('');
    return out;
  }
  // réponses -> jetons du modèle
  function jetons(type, v) {
    const mme = v.civ === 'Mme', smme = v.signciv === 'Mme', m = {};
    const mets = (k, x) => { m[k] = x == null || x === '' ? VIDE : x; };
    mets('NOM', (v.nom || '').toUpperCase()); mets('PRENOM', v.prenom); mets('EMP', v.emp); mets('FCT', v.fct);
    mets('VAL', fr(v.val)); m.VAL_ISO = v.val || ''; mets('DATE', fr(v.date)); mets('DATEL', frLong(v.date)); m.DATE_ISO = v.date || '';
    mets('LIEU', v.lieu); mets('SIGN', v.sign); mets('SIGNFM', v.signq); mets('SIGNF', v.signq && v.signq[0].toUpperCase() + v.signq.slice(1));
    m.SSE = smme ? 'e' : ''; m.SIGNCIV = v.signciv || 'M.';
    m.SIGNNE = v.signne ? `, né${smme ? 'e' : ''} le ${frLong(v.signne)}` : '';
    m.CIV = v.civ || 'M.'; m.NE = v.ne ? `, né${mme ? 'e' : ''} le ${frLong(v.ne)}` : '';
    m.IL = mme ? 'elle' : 'il'; m.AUTORISE = mme ? 'autorisée' : 'autorisé'; m.EMPLOYE = mme ? 'employée' : 'employé';
    if (type === 'elec') {
      mets('NORME', v.norme); mets('OUV1', v.ouv1); mets('OUV2', v.ouv2);
      for (const k of HAB) { const h = (v.hab || {})[k] || {}, s = (h.s || '').trim(); m['S_' + k] = s || '/'; m['D_' + k] = s ? h.d || '' : ''; m['I_' + k] = s ? h.i || '' : ''; }
      for (const [k, on] of [['OUI', v.docsup === 'Oui'], ['NON', v.docsup === 'Non']]) { m['C_' + k] = on ? 1 : 0; m['G_' + k] = on ? '☒' : '☐'; }
      lignes(v.special, 50, 4).forEach((l, i) => m['SP' + i] = l);
    }
    if (type === 'conduite') {
      const c = CACES[v.famille], cat = (v.cat || '').trim(), nom = v.famille ? 'CACES ' + v.famille + (cat ? ' cat. ' + cat.replace(/^cat\.?\s*/i, '') : '') : '';
      mets('CACES', nom); m.SOUSTITRE = c ? c.t + ' – ' + nom : VIDE; m.ENGINS = c ? c.les : VIDE; m.CACESTXT = 'CACES';
      m.MEDICAL = v.med === 'Avis d’aptitude (avant le 01/10/2025)'
        ? `a été déclaré médicalement apte à la conduite ${c ? c.de : VIDE} et est titulaire du`
        : `détient une attestation d’absence de contre-indications médicales à la conduite ${c ? c.de : VIDE}, délivrée par le médecin du travail, et est titulaire du`;
      lignes(v.special, 100, 3).forEach((l, i) => m['SP' + i] = l);
    }
    if (type === 'rail') {
      mets('NUM', v.num); mets('ZONES', v.zones);
      const amy = /^amynco$/i.test((v.org || '').trim());
      m.ORG1 = amy ? 'Formation réalisée par l’organisme de formation AMYNCO. Votre coéquipier formation en sécurité et prévention des risques professionnels.' : `Formation réalisée par l’organisme de formation ${v.org || VIDE}.`;
      m.ORG2 = amy ? '66 bd Diderot 75012 Paris – http://www.amynco.fr – Siret : N°91084692200011 – NDA : 11756465975' : '';
    }
    if (type === 'aipr') {
      for (const [k, l] of [['CON','Concepteur'],['ENC','Encadrant'],['OPE','Opérateur']]) { const on = v.profil === l; m['C_' + k] = on ? 1 : 0; m['G_' + k] = on ? '☒' : '☐'; }
      mets('CENTRE', v.centre); mets('TICKET', v.ticket); mets('VATT', fr(v.vatt)); m.VATT_ISO = v.vatt || '';
    }
    if (type === 'hauteur') { mets('DFORM', fr(v.dform)); mets('ORG', v.org); m.AUX = noms(v).length > 1 ? 'aux techniciens suivants' : 'au technicien suivant'; }
    if (type === 'patronale') { mets('CONTRAT', v.contrat); m.CONTRATP = 'en '; mets('POSTE', de(v.poste)); }
    if (type === 'accueil') {
      const mots = (v.sign || '').trim().split(/\s+/).filter(Boolean), maj = mots.filter(x => x.length > 1 && x === x.toUpperCase()), nom = maj.length && maj.length < mots.length ? maj : mots.slice(-1); // « Prénom NOM » ou « NOM Prénom »
      mets('SNOM', nom.join(' ').toUpperCase()); mets('SPRENOM', mots.filter(x => !nom.includes(x)).join(' '));
      mets('DACC', fr(v.dacc)); mets('DSAL', fr(v.dsal)); m.LESALARIE = mme ? 'La salariée' : 'Le salarié'; m.DUSALARIE = mme ? 'de la salariée' : 'du salarié';
    }
    if (type === 'delegation') { mets('QUALITE', v.qualite ? de(v.qualite) : ''); mets('OBJET', (v.objet || '').trim().replace(/\.$/, '')); }
    return m;
  }
  const noms = v => String(v.liste || '').split(/\n/).map(s => s.trim()).filter(Boolean);
  const remplir = (xml, m) => xml.replace(/@@(\w+)@@/g, (_, k) => X(m[k] ?? ''));
  const memo = {};
  const octets = n => memo[n] ||= fetch(n).then(r => { if (!r.ok) throw Error(n); return r.arrayBuffer(); });
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  // ---------- mise en page : lit le modèle (paragraphes, tableaux, images) et dessine un PDF vectoriel
  const W = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const PAGE = [595.3, 841.9], LIGNE = 1.2207, ASC = .952; // hauteur de ligne de la police
  const fils = (n, t) => [...n.childNodes].filter(c => c.localName === t && c.namespaceURI === W);
  const fil = (n, t) => n && fils(n, t)[0];
  const at = (n, a) => n ? n.getAttributeNS(W, a) : null;
  const num = (n, a, d = 0) => { const v = at(n, a); return v == null || v === '' ? d : +v; };

  async function pdf(modeles, polices, type, v, titre) {
    const {PDFDocument, rgb} = PDFLib, m = jetons(type, v);
    let xml = modeles[type].xml;
    if (type === 'hauteur') { // une puce par technicien
      const para = xml.match(/<w:p>(?:(?!<\/w:p>).)*@@LISTE@@.*?<\/w:p>/s)[0], l = noms(v);
      xml = xml.replace(para, () => (l.length ? l : [VIDE]).map(n => para.replace('@@LISTE@@', () => X(n).replace(/@@/g, ''))).join(''));
    }
    const corps = new DOMParser().parseFromString(remplir(xml, m), 'application/xml').documentElement.firstElementChild;
    const doc = await PDFDocument.create(); doc.registerFontkit(fontkit);
    doc.setTitle(titre || 'Document ECORES'); doc.setAuthor('ECORES – Service HSE'); doc.setLanguage('fr-FR');
    const F = {}; for (const k of ['n', 'b', 'i']) F[k] = await doc.embedFont(b64(polices[k]), {subset: true, features: {kern: true, liga: false}});
    const im = async n => { const o = await octets('img/' + n); return /jpe?g$/.test(n) ? doc.embedJpg(o) : doc.embedPng(o); };
    const entete = await im('image4.png'), pied = await im('image5.png'), images = {};
    for (const [r, f] of Object.entries(modeles[type].images)) {
      if (f === 'photo.jpg') images[r] = v.photo ? await doc.embedJpg(b64(v.photo.split(',')[1])) : 'Photo d’identité';
      if (f === 'logo.png') images[r] = await im(`logo-${LOGOS[v.emp] || 'groupe'}.png`);
      if (f === 'amynco.png') images[r] = /^amynco$/i.test((v.org || '').trim()) ? await im('amynco.png') : null;
    }
    const coul = h => rgb(...[0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255));
    const mg = fil(fil(corps, 'sectPr'), 'pgMar'), G = num(mg, 'left') / 20, L = PAGE[0] - G - num(mg, 'right') / 20, HAUT = num(mg, 'top') / 20, BAS = PAGE[1] - num(mg, 'bottom') / 20;
    let pg, y, np = -1; const zones = [], vus = [];
    // coordonnées depuis le haut de la page
    const rect = (x, t, w, h, c) => pg.drawRectangle({x, y: PAGE[1] - t - h, width: w, height: h, color: coul(c)});
    const trait = (x1, t1, x2, t2, e, c, dash) => pg.drawLine({start: {x: x1, y: PAGE[1] - t1}, end: {x: x2, y: PAGE[1] - t2}, thickness: e, color: coul(c), dashArray: dash});
    const image = (i, x, t, w, h) => pg.drawImage(i, {x, y: PAGE[1] - t - h, width: w, height: h});
    const page = () => { pg = doc.addPage(PAGE); np++; y = HAUT; image(entete, -2.2, 15, 597.8, 56.25); image(pied, .8, 767.6, 594.05, 74.25); };

    // paragraphe -> lignes mesurées
    function mesure(p, large) {
      const pr = fil(p, 'pPr'), sp = fil(pr, 'spacing'), ind = fil(pr, 'ind'), puce = num(fil(fil(pr, 'numPr'), 'numId'), 'val', 0);
      const regle = at(sp, 'lineRule') || 'auto', inter = num(sp, 'line', 276), haut = s => regle === 'exact' ? inter / 20 : s * LIGNE * inter / 240;
      const g = puce ? 36 : num(ind, 'left') / 20, pend = puce ? 18 : num(ind, 'hanging') / 20, stops = fils(fil(pr, 'tabs') || pr || p, 'tab').map(t => num(t, 'pos') / 20);
      const al = at(fil(pr, 'jc'), 'val') || 'left', lignes = []; let cur, x;
      const neuve = () => { cur = {m: [], h: 0, s: 0}; x = lignes.length ? 0 : -pend; lignes.push(cur); };
      const pose = o => { cur.m.push({...o, x}); x += o.w; cur.s = Math.max(cur.s, o.s || 0); cur.h = Math.max(cur.h, o.haut || 0); };
      neuve();
      if (puce) { pose({t: puce === 20 ? '-' : '', fleche: puce === 21, f: F.n, s: 11.5, w: 0, c: '1D1D1B'}); x = 0; cur.fixe = 1; }
      for (const r of fils(p, 'r')) {
        const rp = fil(r, 'rPr'), s = num(fil(rp, 'sz'), 'val', 22) / 2, f = fil(rp, 'b') ? F.b : fil(rp, 'i') ? F.i : F.n, c = at(fil(rp, 'color'), 'val') || '1D1D1B';
        for (const e of r.childNodes) {
          if (e.localName === 'tab') { const st = [...stops, ind && pend ? g : 0].map(q => q - g).filter(q => q > x + .1).sort((a, b) => a - b)[0]; x = st ?? x + 36; cur.fixe = cur.m.length; }
          else if (e.localName === 'drawing') {
            const ex = e.getElementsByTagNameNS('*', 'extent')[0], id = e.getElementsByTagNameNS('*', 'blip')[0].getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'embed'), i = images[id];
            if (typeof i === 'string') pose({t: i, f: F.i, s: 9, w: F.i.widthOfTextAtSize(i, 9), c: '7F7F7F'}); else if (i) { const w = ex.getAttribute('cx') / 12700, h = ex.getAttribute('cy') / 12700; pose({img: i, w, haut: h, h}); }
          } else if (e.localName === 't') for (const mot of e.textContent.match(/[☐☒]|[^\s☐☒\u00a0]+|\s+|\u00a0/g) || []) {
            if (/[☐☒]/.test(mot)) { pose({case: mot === '☒', s, w: s, c}); continue; }
            const esp = /^\s+$/.test(mot), w = f.widthOfTextAtSize(mot, s);
            if (!esp && x + w > large - g + .01 && cur.m.some(o => !o.esp)) { // retour à la ligne, en gardant ensemble les morceaux collés
              const colle = []; while (cur.m.length && !cur.m.at(-1).esp && !cur.m.at(-1).img) colle.unshift(cur.m.pop());
              if (!cur.m.length) { cur.m = colle; colle.length = 0; }
              cur.coupe = 1; neuve(); colle.forEach(o => pose(o));
            }
            if (esp && !cur.m.length && lignes.length > 1) continue;
            pose({t: mot, esp, f, s, w, c});
          }
        }
      }
      for (const l of lignes) { l.h = l.h && l.h > haut(l.s || 11) ? l.h + 2 : haut(l.s || 11); while (l.m.length && l.m.at(-1).esp) l.m.pop(); const d = l.m.at(-1); l.w = d ? d.x + d.w : 0; }
      const bd = fil(pr, 'pBdr'), av = num(sp, 'before', 0) / 20, ap = num(sp, 'after', 200) / 20;
      const texte = fils(p, 'r').map(r => r.textContent).join('');
      return {lignes, g, al, av, ap, h: lignes.reduce((a, l) => a + l.h, 0), fond: at(fil(pr, 'shd'), 'fill'), bas: fil(bd, 'bottom'), gauche: fil(bd, 'left'), texte, exact: regle === 'exact'};
    }
    function dessine(b, x0, t, large) {
      t += b.av; const x = x0 + b.g;
      if (b.fond) rect(x - (b.gauche ? 8 : 0), t, large - b.g + (b.gauche ? 8 : 0), b.h, b.fond);
      if (b.gauche) rect(x - 11, t, 3, b.h, at(b.gauche, 'color'));
      let yl = t;
      for (const l of b.lignes) {
        const libre = large - b.g - l.w, justif = b.al === 'both' && l.coupe, esp = justif ? l.m.slice(l.fixe || 0).filter(o => o.esp).length : 0, plus = esp ? libre / esp : 0;
        let dec = b.al === 'center' ? libre / 2 : b.al === 'right' ? libre : 0; const base = yl + (b.exact ? l.h * .8 : (l.h - l.s * LIGNE) / (b.al ? 1 : 1) * .5 + l.s * ASC);
        const bl = l.m.some(o => o.img) ? yl : base;
        l.m.forEach((o, k) => {
          const px = x + o.x + dec;
          if (o.img) image(o.img, px, yl + (l.h - o.h) / 2, o.w, o.h);
          else if (o.fleche) { const c = coul('1D1D1B'); pg.drawSvgPath('M0 0L6 2.6L0 5.2L1.7 2.6Z', {x: px, y: PAGE[1] - bl + 6, color: c, borderWidth: 0}); }
          else if ('case' in o) { const q = o.s * .68, a = px + o.s * .14, h = bl - q + .8; pg.drawRectangle({x: a, y: PAGE[1] - h - q, width: q, height: q, borderColor: coul(o.c), borderWidth: .7}); if (o.case) { trait(a + 1.3, h + 1.3, a + q - 1.3, h + q - 1.3, .9, o.c); trait(a + q - 1.3, h + 1.3, a + 1.3, h + q - 1.3, .9, o.c); } }
          else if (!o.esp && o.t) pg.drawText(o.t, {x: px, y: PAGE[1] - bl, size: o.s, font: o.f, color: coul(o.c)});
          if (o.esp && justif && k >= (l.fixe || 0)) dec += plus;
        });
        yl += l.h;
      }
      if (b.bas) { const po = at(b.bas, 'val') === 'dotted', e = num(b.bas, 'sz') / 8, q = yl + num(b.bas, 'space') + e / 2; trait(x, q, x0 + large, q, po ? .75 : e, at(b.bas, 'color'), po ? [.8, 1.6] : undefined); }
      vus.push({texte: b.texte, x, t, bas: yl, np, w: b.lignes[0].w});
      return yl;
    }
    const suite = bl => { let h = 0, avant = 0; bl.forEach((b, i) => { const sep = i ? Math.max(avant, b.av) : b.av; h += sep + b.h + (b.bas && at(b.bas, 'val') === 'dotted' ? 1.5 : b.bas ? num(b.bas, 'space') + 2 : 0); avant = b.ap; }); return h + avant; };
    const pose = (bl, x, t, large) => { let avant = 0; bl.forEach((b, i) => { const sep = i ? Math.max(avant, b.av) : b.av; t = dessine({...b, av: 0}, x, t + sep, large) + (b.bas && at(b.bas, 'val') === 'dotted' ? 1.5 : b.bas ? num(b.bas, 'space') + 2 : 0); avant = b.ap; }); return t + avant; };

    function tableau(t) {
      const cols = fils(fil(t, 'tblGrid'), 'gridCol').map(c => num(c, 'w') / 20), bords = fil(fil(t, 'tblPr'), 'tblBorders'), M = 4.25;
      const X0 = [G]; cols.forEach(c => X0.push(X0.at(-1) + c));
      const rangs = fils(t, 'tr').map(tr => { let c = 0; return {min: num(fil(fil(tr, 'trPr'), 'trHeight'), 'val') / 20, cel: fils(tr, 'tc').map(tc => {
        const p = fil(tc, 'tcPr'), n = num(fil(p, 'gridSpan'), 'val', 1), vm = fil(p, 'vMerge'), w = X0[c + n] - X0[c];
        const o = {c, n, w, x: X0[c], fusion: vm ? (at(vm, 'val') === 'restart' ? 'r' : 'c') : '', fond: at(fil(p, 'shd'), 'fill'), va: at(fil(p, 'vAlign'), 'val'), sans: [...(fil(p, 'tcBorders')?.childNodes || [])].map(b => b.localName), bl: fils(tc, 'p').map(q => mesure(q, w - 2 * M))};
        o.h = suite(o.bl) + .5; c += n; return o; })}; });
      const H = rangs.map(r => Math.max(r.min, ...r.cel.filter(c => !c.fusion).map(c => c.h), 0));
      rangs.forEach((r, i) => r.cel.forEach(c => { c.nb = 1; if (c.fusion === 'r') { while (rangs[i + c.nb]?.cel.some(d => d.c === c.c && d.fusion === 'c')) c.nb++; const s = H.slice(i, i + c.nb).reduce((a, b) => a + b, 0); if (c.h > s) H[i + c.nb - 1] += c.h - s; } }));
      const total = H.reduce((a, b) => a + b, 0); if (y + total > BAS + 22 && y > HAUT + 1) page();
      const T = [y]; H.forEach(h => T.push(T.at(-1) + h));
      const cs = rangs.flatMap((r, i) => r.cel.filter(c => c.fusion !== 'c').map(c => ({...c, t: T[i], b: T[i + c.nb]})));
      for (const c of cs) if (c.fond) rect(c.x, c.t, c.w, c.b - c.t, c.fond);
      if (bords) for (const c of cs) { const q = at(fil(bords, 'top'), 'color'), e = (bord) => bord ? 1 : .5, d = c.x + c.w;
        if (!c.sans.includes('left')) trait(c.x, c.t, c.x, c.b, e(c.c === 0), q); if (!c.sans.includes('right')) trait(d, c.t, d, c.b, e(c.c + c.n === cols.length), q);
        trait(c.x, c.t, d, c.t, e(c.t === y), q); trait(c.x, c.b, d, c.b, e(c.b === T.at(-1)), q); }
      for (const c of cs) {
        const h = suite(c.bl), dt = c.va === 'center' ? Math.max(0, (c.b - c.t - h) / 2) : 0; pose(c.bl, c.x + M, c.t + dt, c.w - 2 * M);
        const texte = c.bl.map(b => b.texte).join(' '); // cases de signature
        if (/Signature/.test(texte) && c.va === 'top') { const s = vus.findLast(q => /Signature/.test(q.texte)); const role = /titulaire|salarié/i.test(texte) ? 'titulaire' : 'employeur', droite = s.x + s.w + 6, reste = c.x + c.w - 5 - droite; // à droite du libellé s'il y a la place, sinon dessous
          zones.push(reste > 125 ? {role, p: np, x: droite, y: s.t - 2, w: reste, h: c.b - s.t} : {role, p: np, x: c.x + 6, y: s.bas + 1, w: c.w - 12, h: c.b - s.bas - 3}); }
      }
      y = T.at(-1);
    }
    page(); let avant = 0;
    for (const n of corps.childNodes) {
      if (n.localName === 'tbl') { y += avant; avant = 0; tableau(n); }
      if (n.localName === 'p') { const b = mesure(n, L), sep = Math.max(avant, b.av); if (y + sep + b.h > BAS + 22) { page(); } else y += sep; y = dessine({...b, av: 0}, G, y, L) + (b.bas ? num(b.bas, 'space') + 2 : 0); avant = b.ap; }
    }
    // documents rédigés : la signature se place sous le nom
    const fin = Math.min(y + 4, 690), zone = (role, x) => zones.push({role, p: np, x, y: fin, w: 200, h: 74});
    if (type === 'hauteur' || type === 'patronale') zone('employeur', G + 247.8);
    if (type === 'delegation') { zone('employeur', G); zone('titulaire', G + 247.8); }
    return {octets: await doc.save(), zones};
  }
  return {pdf, fr, noms, CACES, HAB};
})();
