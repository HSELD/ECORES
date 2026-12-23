// Échanges avec le service de signature (script Google « ECORES - Signatures »).
// Dans l'artefact : par le connecteur Google Drive. Sur le site ECORES : appel direct au script avec un lien de connexion.
const Signatures = (() => {
  const DRIVE = 'Google Drive', CLE = 'ecores-docs-lien', claude = !!self.claude?.use;
  const err = (code, message) => Object.assign(Error(message || code), {code});
  const en64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const de64 = s => Uint8Array.from(atob(s.replace(/\s/g, '')), c => c.charCodeAt(0));

  // --- Drive
  let mcp, idSuivi;
  async function drive(outil, entree) { mcp ||= await self.claude.use('mcp'); if (!mcp) throw err('vue'); return mcp.callTool(DRIVE, outil, entree); }
  async function lire(fileId) { // le fichier arrive en base64 dans un bloc « resource »
    const r = await drive('download_file_content', {fileId}), b = (r.content || []).map(c => c.resource?.blob).find(Boolean) || r.payload?.content || r.payload?.base64Content || r.payload?.blob;
    if (!b) throw err('lecture'); return de64(b);
  }
  const deposer = d => drive('create_file', {title: `ecores-demande-${d.action}-${crypto.randomUUID()}.json`, textContent: JSON.stringify(d), contentMimeType: 'application/json', disableConversionToGoogleType: true});
  async function trouver() {
    if (idSuivi) return idSuivi;
    const r = await drive('search_files', {query: "title = 'ecores-suivi-signatures.json' and owner = 'me'", pageSize: 5, excludeContentSnippets: true, orderBy: 'modifiedTime desc'});
    const f = (r.payload?.files || []).find(x => x.title === 'ecores-suivi-signatures.json'); if (!f) throw err('installer'); return idSuivi = f.id;
  }
  // --- appel direct
  const lien = () => { try { return localStorage.getItem(CLE) || ''; } catch { return ''; } };
  async function direct(d) {
    const m = lien().match(/^(https:\/\/script\.google\.com\/[\w\/.-]+\/exec)\?cle=(\w{20,})$/); if (!m) throw err('installer');
    let r; try { r = await (await fetch(m[1], {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify({...d, cle: m[2]})})).json(); } catch { throw err('reseau'); }
    if (!r.ok) throw err('service', r.message); return r;
  }
  const A = claude ? {
    creer: async d => { await trouver(); return deposer(d); },
    commande: async (action, id) => { await trouver(); return deposer({action, id}); },
    suivi: async () => JSON.parse(new TextDecoder().decode(await lire(await trouver()))),
    pdf: x => lire(x.fichier)
  } : {
    creer: direct, commande: (action, id) => direct({action, id}), suivi: async () => (await direct({action: 'suivi'})).liste, pdf: async x => de64((await direct({action: 'pdf', id: x.id})).pdf)
  };
  const DIT = {installer: 'Le service de signature n’est pas encore en marche.', vue: 'Les signatures ne sont pas disponibles dans cette vue. Ouvre l’outil depuis ton compte Claude.', reseau: 'Pas de réponse du service de signature. Vérifie ta connexion et réessaie.', lecture: 'Le fichier reçu de Google Drive est illisible.',
    needs_reauth: 'Google Drive est déconnecté. Reconnecte-le dans les réglages de Claude, rubrique connecteurs.', server_not_connected: 'Google Drive n’est pas connecté à Claude. Ajoute-le dans les réglages, rubrique connecteurs.', approval_required: 'Il faut autoriser l’accès à Google Drive. Réessaie et accepte la demande.', not_in_manifest: 'L’accès à Google Drive a été refusé pour cet outil.', not_granted: 'L’accès à Google Drive a été refusé pour cet outil.', blocked_by_policy: 'Google Drive n’est pas utilisable ici.',
    server_unavailable: 'Google Drive ne répond pas. Vérifie le suivi avant de renvoyer.', upstream_error: 'Google Drive ne répond pas. Vérifie le suivi avant de renvoyer.', response_too_large: 'Le PDF est trop lourd pour être récupéré ici. Il est dans ton Drive, dossier « ECORES - Signatures ».'};
  const dire = x => x.code === 'service' && x.message ? x.message : DIT[x.code] || 'L’opération n’a pas abouti. Réessaie dans un instant.';

  function installation(boite, apres) {
    boite.innerHTML = `<div class="pose"><h2>Mettre en marche les signatures</h2><p>À faire une seule fois, sur ton compte Google. C’est ce service qui envoie les mails et range les PDF signés dans ton Drive.</p>
      <ol><li><button class="btn" type="button" id="copier">Copier le script</button> <span id="copie" role="status"></span></li>
      <li>Ouvre <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com, nouveau projet</a>, efface ce qu’il y a et colle le script. Enregistre.</li>
      <li>Clique sur « Déployer », « Nouveau déploiement », type « Application Web ». Exécuter en tant que : <strong>Moi</strong>. Accès : <strong>Tout le monde</strong>. Déploie et accepte les autorisations (si Google affiche un avertissement : « Paramètres avancés », puis « Accéder au projet »).</li>
      <li>Ouvre une fois le lien de l’application Web : la page affiche « Installation terminée ».</li>
      ${claude ? '' : '<li><label for="lien">Colle le lien de connexion reçu par mail</label><input id="lien" autocomplete="off" spellcheck="false" placeholder="https://script.google.com/…/exec?cle=…" style="margin-top:6px"></li>'}</ol>
      <div><button class="btn pr" type="button" id="verif">C’est fait, vérifier</button> <span id="vm" role="status"></span></div></div>`;
    const q = i => boite.querySelector('#' + i); let code = ''; const pret = fetch('service-signature.txt').then(r => r.text()).then(t => code = t).catch(() => {});
    q('copier').onclick = async () => { try { if (!code) await pret; await navigator.clipboard.writeText(code); q('copie').textContent = 'Script copié.'; } catch { let z = q('brut'); if (!z) { z = document.createElement('textarea'); z.id = 'brut'; z.readOnly = true; z.value = code; q('copier').parentNode.append(z); } z.select(); q('copie').textContent = 'Copie le texte sélectionné.'; } };
    q('verif').onclick = async () => {
      const l = q('lien'), m = q('vm'); m.textContent = 'Vérification…';
      if (l) { try { localStorage.setItem(CLE, l.value.trim()); } catch {} }
      idSuivi = null; try { await A.suivi(); apres(); } catch (x) { m.textContent = x.code === 'installer' ? (l ? 'Ce lien n’a pas la bonne forme.' : 'Service introuvable pour l’instant. Attends une minute après l’installation et réessaie.') : dire(x); }
    };
  }
  return {...A, dire, en64, installation};
})();
