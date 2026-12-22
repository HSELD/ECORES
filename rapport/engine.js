/* Remplit une trame Word (parties XML + images) avec les réponses du formulaire et rend un .docx */
const Trame = (() => {
  const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main', W14='http://schemas.microsoft.com/office/word/2010/wordml',
    A='http://schemas.openxmlformats.org/drawingml/2006/main', WP='http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing',
    PIC='http://schemas.openxmlformats.org/drawingml/2006/picture', RN='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const cache={};
  const get=async (u,kind)=>cache[u]??=await (async()=>{const r=await fetch(u);if(!r.ok)throw Error('Fichier de la trame introuvable : '+u);return kind==='json'?r.json():r.arrayBuffer()})();
  const clean=v=>String(v??'').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g,'').replace(/\r\n?/g,'\n');
  const kid=(n,name)=>[...n.children].find(c=>c.localName===name&&c.namespaceURI===W);
  const pr=s=>kid(s,'sdtPr'), ct=s=>kid(s,'sdtContent'), tag=s=>kid(pr(s),'tag')?.getAttributeNS(W,'val')||'';
  const all=(scope,t)=>[...scope.getElementsByTagNameNS(W,'sdt')].filter(s=>tag(s)===t), one=(scope,t)=>all(scope,t)[0];
  const up=(n,name)=>{while(n&&!(n.localName===name&&n.namespaceURI===W))n=n.parentNode;return n};
  const E=(d,n)=>d.createElementNS(W,'w:'+n);
  const unplaceholder=s=>kid(pr(s),'showingPlcHdr')?.remove();
  function text(s,v){
    const d=s.ownerDocument,run=E(d,'r'),rp=kid(pr(s),'rPr');unplaceholder(s);if(rp)run.append(rp.cloneNode(true));
    clean(v).split('\n').forEach((l,i)=>{if(i)run.append(E(d,'br'));const t=E(d,'t');t.setAttributeNS('http://www.w3.org/XML/1998/namespace','xml:space','preserve');t.textContent=l;run.append(t)});
    ct(s).replaceChildren(run);
  }
  const put=(scope,t,v,empty='—')=>all(scope,t).forEach(s=>{const x=clean(v).trim();if(x)text(s,x);else if(empty===null)s.remove();else if(empty!==undefined&&empty!=='keep')text(s,empty)});
  const check=(scope,t,on)=>all(scope,t).forEach(s=>{const c=s.getElementsByTagNameNS(W14,'checked')[0];c.setAttributeNS(W14,'w14:val',on?'1':'0');ct(s).getElementsByTagNameNS(W,'t')[0].textContent=on?'☒':'☐'});
  const bloc=(scope,t)=>one(scope,'bloc.'+t), drop=(scope,t)=>bloc(scope,t)?.remove();
  const emptyCell=tc=>{[...tc.children].forEach(c=>{if(c.localName!=='tcPr')c.remove()});tc.append(E(tc.ownerDocument,'p'))};
  function repeat(scope,t,list,fill,pick){
    const s=one(scope,'rep.'+t),c=ct(s),tpl=[...c.children].map(n=>n.cloneNode(true));
    c.replaceChildren(...list.map((x,i)=>{const n=(pick&&tpl.find(q=>tag(q)==='ligne.'+pick(x))||tpl[Math.min(i,tpl.length-1)]).cloneNode(true);fill(n,x,i);return n}));
  }
  const iso=v=>/^\d{4}-\d\d-\d\d$/.test(v||'')?v.split('-').reverse().join('/'):'';

  async function build(data,conf,step=()=>{}){
    const V=conf.vols
    /* lieu : site, adresse, code postal et ville, chacun sur sa ligne */
    if(clean(data.adresse).trim()||clean(data.cpville).trim())data={...data,site:[data.site,data.adresse,data.cpville].map(v=>clean(v).trim()).filter(Boolean).join('\n')};
    step('Ouverture de la trame…');
    const tr=await get('t/uni.json','json'),P=new DOMParser,S=new XMLSerializer;
    const doc=P.parseFromString(tr.parts['word/document.xml'],'application/xml'),heads={};
    for(const n of Object.keys(tr.parts))if(/^word\/(header|footer)\d\.xml$/.test(n))heads[n]=P.parseFromString(tr.parts[n],'application/xml');
    const media=[],seen=new Map;
    const photo=(scope,t,p,box,{crop=true,alt=''}={})=>{
      const s=one(scope,t);if(!s)return;if(!p){s.remove();return}
      unplaceholder(s);let m=seen.get(p.blob);if(!m){m={id:'rIdP'+(media.length+1),name:'photo'+(media.length+1)+'.jpg',blob:p.blob};media.push(m);seen.set(p.blob,m)}
      const [bw,bh]=box,r=p.w/p.h,R=bw/bh,c=ct(s);let w,h,sr=null;
      if(crop&&r>1.15&&r<2.05){w=bw;h=bh;const x=r>R?(1-R/r)/2:0,y=r<R?(1-r/R)/2:0;sr=[x,y]}else if(r>R){w=bw;h=bw/r}else{h=bh;w=bh*r}
      const cx=Math.round(w*360000),cy=Math.round(h*360000),ext=c.getElementsByTagNameNS(WP,'extent')[0],ae=c.getElementsByTagNameNS(A,'ext')[0];
      for(const e of [ext,ae]){e.setAttribute('cx',cx);e.setAttribute('cy',cy)}
      const b=c.getElementsByTagNameNS(A,'blip')[0];b.setAttributeNS(RN,'r:embed',m.id);
      if(sr&&(sr[0]||sr[1])){const q=doc.createElementNS(A,'a:srcRect'),k=v=>Math.round(v*100000);q.setAttribute('l',k(sr[0]));q.setAttribute('r',k(sr[0]));q.setAttribute('t',k(sr[1]));q.setAttribute('b',k(sr[1]));b.after(q)}
      c.getElementsByTagNameNS(WP,'docPr')[0].setAttribute('descr',clean(alt||p.cap||'Photo'));
    };
    const clearPlan=(b,keep)=>{const p=[...b.getElementsByTagNameNS(W,'tbl')].at(-1),g=[...kid(p,'tblGrid').children],c=[...p.getElementsByTagNameNS(W,'tc')];for(let i=1;i<c.length;i+=2)if(!keep(c[i].textContent))for(const n of [c[i-1],c[i],g[i-1],g[i]])n.remove();const w=[...kid(p,'tblGrid').children].reduce((s,q)=>s+ +q.getAttributeNS(W,'w'),0);kid(kid(p,'tblPr'),'tblW').setAttributeNS(W,'w:w',w)};
    const pairs=(scope,list,caption)=>{const L=[];for(let i=0;i<list.length;i+=2)L.push([list[i],list[i+1]]);
      repeat(scope,'photos',L,(n,[a,b],i)=>['a','b'].forEach((k,j)=>{const p=[a,b][j],pp=kid(up(one(n,'photo.'+k),'p'),'pPr');
        // photo et légende sont déjà dans la même ligne : sans ce réglage, Word veut garder toute la série sur une page
        if(!kid(pp,'keepNext')){const g=E(n.ownerDocument,'keepNext');g.setAttributeNS(W,'w:val','0');kid(pp,'pStyle').after(g)}if(p){photo(n,'photo.'+k,p,[8.55,6]);put(n,'legende-'+k,p.cap||caption(i*2+j,p))}else emptyCell(up(one(n,'photo.'+k),'tc'))}))};
    const api={doc,clearPlan,W,all,one,up,put,check,bloc,drop,repeat,photo,pairs,emptyCell,iso,text,E,tag,
      keepRows:(prefix,keep)=>{for(const s of [...doc.getElementsByTagNameNS(W,'sdt')]){const t=tag(s);if(t.startsWith(prefix)){const on=keep.includes(t.slice(prefix.length));on?check(doc,t,true):up(s,'tr').remove()}}}};
    step('Remplissage des champs…');
    // champs liés : document, en-têtes et bloc de données Word
    const cx=P.parseFromString(tr.parts['customXml/item1.xml'],'application/xml'),dates=['date','emission'],need=['client','affaire','site','date','equipe'];
    for(const n of [...cx.documentElement.children]){
      const k=n.localName;let v=k==='titre'?conf.titre:k==='site'?clean(data[k]).trim():clean(data[k]).trim().replace(/\n+/g,', ');
      const shown=dates.includes(k)?iso(v):v;
      if(!shown){if(need.includes(k)||dates.includes(k))continue;if(k.startsWith('tel')){put(doc,k,'',null);continue}v='—'}
      n.textContent=v;for(const d of [doc,...Object.values(heads)])put(d,k,shown||v);
    }
    // une puce par prestation en couverture
    const puces=(t,l)=>{const m=up(one(doc,t),'p');let at=m;l.forEach((x,i)=>{const n=i?m.cloneNode(true):m;if(i){at.after(n);at=n}text(one(n,t),x)})};
    if(conf.puces.length)puces('puce',conf.puces);
    for(const v of ['det','itv','inst'])if(!V.includes(v))for(const p of ['v.','r.','x.'])drop(doc,p+v);
    /* pages cadre fixes : chaque page garde ses obligations */;
    const TECH_FIXES={det:["detection-electromagnetique", "georadar", "detection-acoustique", "georeferencement"],itv:["camera-poussee", "robot-motorise"]},techInst=V.includes('inst')?(data.tech_inst||[]).map(conf.slug):[],tech=[...V.flatMap(v=>TECH_FIXES[v]||[]),...techInst];
    api.keepRows('case.tech.',tech);if(!techInst.length)drop(doc,'materiels')
if(V.includes('det')&&V.includes('itv')){const pi=bloc(doc,'v.itv')?.getElementsByTagNameNS(W,'p')[0],pp=pi&&kid(pi,'pPr');if(pp&&!kid(pp,'pageBreakBefore')){const g=E(doc,'pageBreakBefore');pp.insertBefore(g,pp.firstChild.nextSibling)}};if(!V.length)drop(doc,'cadre');
    for(const v of V){const S=bloc(doc,'v.'+v),X=bloc(doc,'x.'+v);conf.fills[v](api,data,S,X);
      const fl=one(X,'facteurs-limitants'),q=clean(data['limites_'+v]).trim();if(q)text(fl,/[.!?…]$/.test(q)?q:q+'.');else{let p=fl.previousSibling;while(p&&p.localName!=='r')p=p.previousSibling;p?.remove();fl.remove()}}
    if(!['contact1','tel1','contact2','tel2'].some(k=>clean(data[k]).trim()))drop(doc,'contacts');else for(const i of [1,2])if(!clean(data['contact'+i]).trim()&&!clean(data['tel'+i]).trim())emptyCell(up(one(doc,'contact'+i),'tc'));
    put(doc,'entite-intervenante',data.entite,'keep');
    // bas de page de l'entité choisie
    for(const d of Object.values(heads))for(const s of [...d.getElementsByTagNameNS(W,'sdt')].filter(x=>tag(x).startsWith('ent.'))){
      const k=tag(s).slice(4),v=k==='jur1'?(conf.pied.jur&&'  —  '+conf.pied.jur):conf.pied[k];
      if(v){text(s,v);s.replaceWith(...ct(s).childNodes)}else if(k==='jur')up(s,'p').remove();else s.remove()}
    put(doc,'valide-par',data.validepar,'keep');put(doc,'date-de-validation',iso(data.datevalid),'keep');
    // tableau des réseaux présents, en tête de la page de conclusion
    if(conf.reseaux.length){const R=conf.reseaux,P=[];for(let q=0;q<R.length;q+=2)P.push([R[q],R[q+1]]);repeat(doc,'synthese-reseaux',P,(n,[a,b])=>{put(n,'reseau-present',a.nom);put(n,'presence',a.pres);put(n,'reseau-present-2',b?b.nom:'',b?undefined:null);put(n,'presence-2',b?b.pres:'',b?undefined:null)})
}else drop(doc,'synthese-reseaux');
    // synthèse des tronçons inspectés : 4 chiffres sur une ligne
    const si=conf.itvsyn;if(si){const b=bloc(doc,'synthese-itv');[['troncons',si.n],['lineaire-inspecte',si.lin],['sans-defaut',si.ok],['a-surveiller-non-inspecte',si.ko]].forEach(([k,v])=>put(b,'total-'+k,v));}else drop(doc,'synthese-itv');
    if(conf.reseaux.length||si)bloc(doc,'titre-conclusion').getElementsByTagNameNS(W,'pageBreakBefore')[0]?.remove();else drop(doc,'synthese-titre');
    // conclusion et sections communes
    const t=k=>clean(data[k]).trim();
    if(t('objet'))put(doc,'objet',t('objet'));else drop(doc,'objet');
    // la synthèse tient sur une page : les photos se réduisent quand le texte s'allonge
    const nl=(k,n)=>clean(data[k]).split('\n').reduce((s,l)=>s+Math.max(1,Math.ceil(l.length/n)),0),haut=Math.max(3.8,6-.5*Math.max(0,nl('objet',88)+nl('client',30)+nl('equipe',30)+nl('site',75)-8));
    const vu=(data.vue||[])[0],zo=(data.zone||[])[0],bv=bloc(doc,'vue');
    if(!vu&&!zo)bv.remove();else for(const [k,p,c] of [['a',vu,'Vue d’ensemble du site'],['b',zo,'Zone d’intervention']])if(p){photo(bv,'photo.'+k,p,[8.55,haut],{crop:k==='a'});put(bv,'legende-'+k,p.cap||c)}else emptyCell(up(one(bv,'photo.'+k),'tc'));
    const dr=[...(data.docs||[]),t('autredoc')].filter(Boolean);if(dr.length)put(doc,'documents-remis',dr.join('  ·  '));else up(one(doc,'documents-remis'),'tr').remove();
    {const c=t('conclusion'),nl=c.split('\n').reduce((s,l)=>s+Math.max(1,Math.ceil(l.length/100)),0);all(doc,'conclusion').forEach(s=>text(s,c+'\n'.repeat(c?Math.max(0,12-nl):11)))};
    if(t('vigilance'))put(doc,'vigilance',t('vigilance'));else drop(doc,'vigilance');
    const pre=(data.preconisations||[]).map(x=>clean(x.t).trim()).filter(Boolean),bp=bloc(doc,'preconisations');
    if(!pre.length)bp.remove();else{const ps=all(bp,'preconisation').map(s=>up(s,'p')),m=ps[0].cloneNode(true),ref=ps[0].previousSibling;ps.forEach(p=>p.remove());let at=ref;for(const x of pre){const n=m.cloneNode(true);text(one(n,'preconisation'),x);at.after(n);at=n}}
    const bl=bloc(doc,'plans'),body=doc.documentElement.firstElementChild;let nbp=0;
    // plan des réseaux : page paysage placée après les résultats de détection ; sans plan, ses sauts de section disparaissent
    for(const [t,v] of [['plan-mid','det'],['plan-itv-mid','itv']]){const pm=bloc(doc,t),pd=V.includes(v)&&(data['plan_'+v]||[])[0];if(!pm)continue;if(pd){photo(pm,'photo.plan',pd,[25.7,11.8],{crop:false,alt:'Plan'})
if(one(pm,'plan-projection')){if(v==='det'&&clean(data.projection).trim())put(pm,'plan-projection',data.projection);else up(one(pm,'plan-projection'),'p').remove()};conf.legende?.[v]&&clearPlan(pm,conf.legende[v](data))}else pm.remove()}
    for(const v of ['inst']){const b=bloc(bl,'plan.'+v),p=V.includes(v)&&(data['plan_'+v]||[])[0];if(!p){b.remove();continue}photo(b,'photo.plan',p,[25.7,11.8],{crop:false,alt:'Plan'});conf.legende?.[v]&&clearPlan(b,conf.legende[v](data));if(!nbp++)b.getElementsByTagNameNS(W,'pageBreakBefore')[0]?.remove()}
    // la section qui suit le plan des réseaux ne commence pas par la page de couverture
    if(!nbp){const sp=bl.getElementsByTagNameNS(W,'sectPr')[0];bl.remove();body.lastElementChild.replaceWith(sp);const p=E(doc,'p'),pp=E(doc,'pPr'),st=E(doc,'pStyle');st.setAttributeNS(W,'w:val','Espace');pp.append(st);p.append(pp);sp.before(p)}
    [...doc.getElementsByTagNameNS(W,'titlePg')].slice(1).forEach(n=>n.remove());
    for(let s;(s=[...doc.getElementsByTagNameNS(W,'sdt')].find(x=>tag(x).startsWith('bloc.')));)s.replaceWith(...ct(s).childNodes);
    let id=2000;for(const d of [doc,...Object.values(heads)]){for(const s of d.getElementsByTagNameNS(W,'sdt'))kid(pr(s),'id')?.setAttributeNS(W,'w:val',++id);for(const q of d.getElementsByTagNameNS(WP,'docPr'))q.setAttribute('id',++id);for(const q of d.getElementsByTagNameNS(PIC,'cNvPr'))q.setAttribute('id',++id)}
    step('Ajout des photos…');
    const zip=new JSZip,X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',ser=d=>X+S.serializeToString(d.documentElement),out={...tr.parts};
    out['word/document.xml']=ser(doc);out['customXml/item1.xml']=ser(cx);for(const n in heads)out[n]=ser(heads[n]);
    out['word/_rels/document.xml.rels']=out['word/_rels/document.xml.rels'].replace('</Relationships>',media.map(m=>`<Relationship Id="${m.id}" Type="${RN}/image" Target="media/${m.name}"/>`).join('')+'</Relationships>');
    out['docProps/core.xml']=out['docProps/core.xml'].replace(/(<dcterms:(created|modified)[^>]*>)[^<]*/g,(_,a)=>a+new Date().toISOString().slice(0,19)+'Z');
    for(const n of Object.keys(out).sort((a,b)=>(b==='[Content_Types].xml')-(a==='[Content_Types].xml')))zip.file(n,out[n],{createFolders:false});
    out['docProps/core.xml']=out['docProps/core.xml'].replace(/<dc:title>[^<]*/,'<dc:title>'+conf.titre);
    await Promise.all(Object.entries({...tr.bin,'word/media/cover.jpg':conf.img}).map(async([n,u])=>zip.file(n,await get(u),{compression:'STORE',createFolders:false})));
    for(const f of tr.fonts){const b=new Uint8Array((await get(f.src)).slice(0)),k=f.key.replace(/-/g,'').match(/../g).map(x=>parseInt(x,16)).reverse();for(let i=0;i<32;i++)b[i]^=k[i%16];zip.file(f.path,b,{createFolders:false})}
    for(const m of media)zip.file('word/media/'+m.name,m.blob,{compression:'STORE',createFolders:false});
    step('Création du fichier Word…');
    return zip.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  }
  return {build,iso};
})();
