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

  async function build(type,data,fill,step=()=>{}){
    step('Ouverture de la trame…');
    const tr=await get('t/'+type+'.json','json'),P=new DOMParser,S=new XMLSerializer;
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
    const pairs=(scope,list,caption)=>{const L=[];for(let i=0;i<list.length;i+=2)L.push([list[i],list[i+1]]);
      repeat(scope,'photos',L,(n,[a,b],i)=>['a','b'].forEach((k,j)=>{const p=[a,b][j];if(p){photo(n,'photo.'+k,p,[8.55,6]);put(n,'legende-'+k,p.cap||caption(i*2+j,p))}else emptyCell(up(one(n,'photo.'+k),'tc'))}))};
    const api={doc,W,all,one,up,put,check,bloc,drop,repeat,photo,pairs,emptyCell,iso,text,E,tag,
      keepRows:(prefix,keep)=>{for(const s of [...doc.getElementsByTagNameNS(W,'sdt')]){const t=tag(s);if(t.startsWith(prefix)){const on=keep.includes(t.slice(prefix.length));on?check(doc,t,true):up(s,'tr').remove()}}}};
    step('Remplissage des champs…');
    // champs liés : document, en-têtes et bloc de données Word
    const cx=P.parseFromString(tr.parts['customXml/item1.xml'],'application/xml'),dates=['date','emission'],need=['client','affaire','site','date','mission','equipe'];
    for(const n of [...cx.documentElement.children]){
      const k=n.localName;if(k==='titre')continue;let v=clean(data[k]).trim().replace(/\n+/g,', ');
      const shown=dates.includes(k)?iso(v):v;
      if(!shown){if(need.includes(k)||dates.includes(k))continue;if(k.startsWith('tel')){put(doc,k,'',null);continue}v='—'}
      n.textContent=v;for(const d of [doc,...Object.values(heads)])put(d,k,shown||v);
    }
    fill(api,data);if(!data.techniques?.length)drop(doc,'materiel');
    for(const i of [1,2])if(!clean(data['contact'+i]).trim()&&!clean(data['tel'+i]).trim())emptyCell(up(one(doc,'contact'+i),'tc'));
    put(doc,'valide-par',data.validepar,'keep');put(doc,'date-de-validation',iso(data.datevalid),'keep');
    // conclusion et sections communes
    const t=k=>clean(data[k]).trim();
    if(t('objet'))put(doc,'objet',t('objet'));else drop(doc,'objet');
    const vu=(data.vue||[])[0],zo=(data.zone||[])[0],bv=bloc(doc,'vue');
    if(!vu&&!zo)bv.remove();else for(const [k,p,c] of [['a',vu,'Vue d’ensemble du site'],['b',zo,'Zone d’intervention']])if(p){photo(bv,'photo.'+k,p,[8.55,6],{crop:k==='a'});put(bv,'legende-'+k,p.cap||c)}else emptyCell(up(one(bv,'photo.'+k),'tc'));
    if(!t('autredoc')){one(doc,'case.autre-doc')?.remove();one(doc,'autre-document')?.remove()}else{check(doc,'case.autre-doc',true);put(doc,'autre-document',t('autredoc'))}
    const fl=one(doc,'facteurs-limitants');if(t('limites'))text(fl,/[.!?…]$/.test(t('limites'))?t('limites'):t('limites')+'.');else{let p=fl.previousSibling;while(p&&p.localName!=='r')p=p.previousSibling;p?.remove();fl.remove()}
    put(doc,'conclusion',t('conclusion'),'keep');
    if(t('vigilance'))put(doc,'vigilance',t('vigilance'));else drop(doc,'vigilance');
    const pre=(data.preconisations||[]).map(x=>clean(x.t).trim()).filter(Boolean),bp=bloc(doc,'preconisations');
    if(!pre.length)bp.remove();else{const ps=all(bp,'preconisation').map(s=>up(s,'p')),m=ps[0].cloneNode(true),ref=ps[0].previousSibling;ps.forEach(p=>p.remove());let at=ref;for(const x of pre){const n=m.cloneNode(true);text(one(n,'preconisation'),x);at.after(n);at=n}}
    const plan=(data.plan||[])[0],bl=bloc(doc,'plan'),body=doc.documentElement.firstElementChild;
    if(plan)photo(bl,'photo.plan',plan,[25.7,11.8],{crop:false,alt:'Plan'});
    else{const sp=bl.getElementsByTagNameNS(W,'sectPr')[0];bl.remove();body.lastElementChild.replaceWith(sp);const p=E(doc,'p'),pp=E(doc,'pPr'),st=E(doc,'pStyle');st.setAttributeNS(W,'w:val','Espace');pp.append(st);p.append(pp);sp.before(p)}
    for(let s;(s=[...doc.getElementsByTagNameNS(W,'sdt')].find(x=>tag(x).startsWith('bloc.')));)s.replaceWith(...ct(s).childNodes);
    let id=2000;for(const d of [doc,...Object.values(heads)]){for(const s of d.getElementsByTagNameNS(W,'sdt'))kid(pr(s),'id')?.setAttributeNS(W,'w:val',++id);for(const q of d.getElementsByTagNameNS(WP,'docPr'))q.setAttribute('id',++id);for(const q of d.getElementsByTagNameNS(PIC,'cNvPr'))q.setAttribute('id',++id)}
    step('Ajout des photos…');
    const zip=new JSZip,X='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n',ser=d=>X+S.serializeToString(d.documentElement),out={...tr.parts};
    out['word/document.xml']=ser(doc);out['customXml/item1.xml']=ser(cx);for(const n in heads)out[n]=ser(heads[n]);
    out['word/_rels/document.xml.rels']=out['word/_rels/document.xml.rels'].replace('</Relationships>',media.map(m=>`<Relationship Id="${m.id}" Type="${RN}/image" Target="media/${m.name}"/>`).join('')+'</Relationships>');
    out['docProps/core.xml']=out['docProps/core.xml'].replace(/(<dcterms:(created|modified)[^>]*>)[^<]*/g,(_,a)=>a+new Date().toISOString().slice(0,19)+'Z');
    for(const n of Object.keys(out).sort((a,b)=>(b==='[Content_Types].xml')-(a==='[Content_Types].xml')))zip.file(n,out[n],{createFolders:false});
    await Promise.all(Object.entries(tr.bin).map(async([n,u])=>zip.file(n,await get(u),{compression:'STORE',createFolders:false})));
    for(const f of tr.fonts){const b=new Uint8Array((await get(f.src)).slice(0)),k=f.key.replace(/-/g,'').match(/../g).map(x=>parseInt(x,16)).reverse();for(let i=0;i<32;i++)b[i]^=k[i%16];zip.file(f.path,b,{createFolders:false})}
    for(const m of media)zip.file('word/media/'+m.name,m.blob,{compression:'STORE',createFolders:false});
    step('Création du fichier Word…');
    return zip.generateAsync({type:'blob',compression:'DEFLATE',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});
  }
  return {build,iso};
})();
