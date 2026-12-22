/* ECORES Radargrammes : lecture des fichiers et traitement du signal. Aucune dépendance, aucune fonction d'affichage. */
/* ---------- lecture des fichiers bruts de géoradar ----------
   Chaque lecteur rend {name,nt,dx (m, 0 si inconnu),d0,er,info,chans:[{ns,dt (ns),t0 (échantillon du sol) ou null,data (Float32Array, trace par trace)}]}. */
const extOf=n=>(String(n).match(/\.([^.]+)$/)||['',''])[1].toLowerCase(),baseOf=n=>String(n).replace(/\.[^.]+$/,'');
const RAW=['dzt','rd3','rd7','dt1','sgy','segy'],SIDE=['rad','hd'];
const plaus=p=>{if(!(p.nt>1&&p.nt<1e6&&p.chans.every(c=>c.ns>8&&p.nt*c.ns<2.5e8&&c.dt>0&&Number.isFinite(c.dt))))throw new Error('fichier illisible ou incomplet');return p};
function readDZT(buf,name){const v=new DataView(buf),u=o=>v.getUint16(o,true),f=o=>v.getFloat32(o,true);
 const ns=u(4),bits=u(6),nch=Math.max(1,u(52)),off=u(2)<1024?1024*u(2):1024*nch,by=bits/8;
 if(![8,16,32].includes(bits)||!ns||nch>16)throw new Error('format GSSI non reconnu');
 const nt=Math.floor((buf.byteLength-off)/(by*ns)/nch),chans=[],ant=[];
 for(let c=0;c<nch;c++){const data=new Float32Array(nt*ns),h=1024*c<off?1024*c:0; // un en-tête de 1024 octets par voie
  for(let t=0;t<nt;t++){const o=off+(t*nch+c)*ns*by;for(let i=0;i<ns;i++){const q=o+i*by;data[t*ns+i]=bits===16?v.getUint16(q,true)-32768:bits===32?v.getInt32(q,true):v.getUint8(q)-128}
   data[t*ns]=data[t*ns+1]=data[t*ns+2]} // les deux premiers échantillons sont des repères
  const range=f(h+26)>0?f(h+26):f(26);let a='';for(let i=0;i<14;i++){const k=v.getUint8(h+98+i);if(k>31&&k<127)a+=String.fromCharCode(k)}ant.push(a.trim());
  chans.push({ns,dt:range/ns,t0:null,data})}
 const spm=f(14),er=f(54);
 return plaus({name,nt,chans,dx:spm>0?1/spm:0,d0:0,er:er>1&&er<=81?er:0,info:'GSSI DZT · '+bits+' bits'+(nch>1?' · '+nch+' voies':'')+(ant[0]?' · '+ant.filter(Boolean).join(' / '):'')})}
const kv=(txt,sep)=>{const o={};txt.split(/\r?\n/).forEach(l=>{const i=l.indexOf(sep);if(i>0)o[l.slice(0,i).trim().toUpperCase()]=l.slice(i+1).trim()});return o};
const nf=s=>parseFloat(String(s==null?'':s).replace(',','.'));
function readMALA(buf,rad,name,ext){const h=kv(rad,':'),ns=nf(h['SAMPLES']),by=ext==='rd7'?4:2,nt=Math.floor(buf.byteLength/by/ns),v=new DataView(buf),n=nt*ns;
 if(!(ns>0))throw new Error('en-tête .rad illisible');
 const data=new Float32Array(n);for(let i=0;i<n;i++)data[i]=by===4?v.getInt32(i*4,true):v.getInt16(i*2,true);
 const fr=nf(h['FREQUENCY']),dt=fr>0?1000/fr:nf(h['TIMEWINDOW'])/ns;
 return plaus({name,nt,chans:[{ns,dt,t0:null,data}],dx:nf(h['DISTANCE INTERVAL'])>0?nf(h['DISTANCE INTERVAL']):0,d0:0,er:0,info:'MALÅ '+ext.toUpperCase()+(h['ANTENNAS']?' · '+h['ANTENNAS']:'')})}
function readSNS(buf,hd,name){const h=kv(hd,'='),ns=nf(h['NUMBER OF PTS/TRC']),v=new DataView(buf);if(!(ns>0))throw new Error('en-tête .hd illisible');
 const by=v.getFloat32(20,true)===4?4:2,rec=128+ns*by,nt=Math.floor(buf.byteLength/rec),data=new Float32Array(nt*ns);
 for(let t=0;t<nt;t++)for(let i=0,o=t*rec+128;i<ns;i++)data[t*ns+i]=by===4?v.getFloat32(o+i*4,true):v.getInt16(o+i*2,true);
 const k=/^(f|ft)/i.test(h['POSITION UNITS']||'')?.3048:1,st=nf(h['STEP SIZE USED']);
 return plaus({name,nt,chans:[{ns,dt:nf(h['TOTAL TIME WINDOW'])/ns,t0:nf(h['TIMEZERO AT POINT'])>0?nf(h['TIMEZERO AT POINT']):null,data}],dx:st>0?st*k:0,d0:(nf(h['STARTING POSITION'])||0)*k,er:0,
  info:'Sensors & Software'+(nf(h['NOMINAL FREQUENCY'])?' · '+nf(h['NOMINAL FREQUENCY'])+' MHz':'')})}
const ibm=(b)=>{const s=b>>>31?-1:1,e=(b>>>24)&127,m=(b&0xffffff)/16777216;return m?s*m*Math.pow(16,e-64):0};
function readSEGY(buf,name){const v=new DataView(buf),ok=[1,2,3,5,8];let le=false;if(!ok.includes(v.getInt16(3224,false))){le=true;if(!ok.includes(v.getInt16(3224,true)))throw new Error('format SEG-Y non reconnu')}
 const fmt=v.getInt16(3224,le),by={1:4,2:4,3:2,5:4,8:1}[fmt],ext=Math.max(0,v.getInt16(3504,le)),st=3600+3200*ext,ns=v.getUint16(3220,le)||v.getUint16(st+114,le);
 const rec=240+ns*by,nt=Math.floor((buf.byteLength-st)/rec),data=new Float32Array(Math.max(0,nt)*ns);
 for(let t=0;t<nt;t++)for(let i=0,o=st+t*rec+240;i<ns;i++){const q=o+i*by;data[t*ns+i]=fmt===1?ibm(v.getUint32(q,le)):fmt===2?v.getInt32(q,le):fmt===3?v.getInt16(q,le):fmt===5?v.getFloat32(q,le):v.getInt8(q)}
 const dt=(v.getUint16(3216,le)||v.getUint16(st+116,le))/1000; // géoradar : pas de temps noté en picosecondes
 return plaus({name,nt,chans:[{ns,dt,t0:null,data}],dx:0,d0:0,er:0,info:'SEG-Y'})}
/* Sol : première arrivée de la trace moyenne, au-dessus de « seuil » (part du maximum). */
function pickGround(c,nt,seuil){const ns=c.ns,m=new Float64Array(ns);for(let t=0;t<nt;t++)for(let i=0;i<ns;i++)m[i]+=c.data[t*ns+i]/nt;
 const n0=Math.max(4,Math.round(ns*.01)),half=ns/2;let b=0;for(let i=0;i<n0;i++)b+=m[i]/n0;let mx=0;for(let i=0;i<half;i++)mx=Math.max(mx,Math.abs(m[i]-b));
 if(!mx)return 0;for(let i=0;i<half;i++)if(Math.abs(m[i]-b)>mx*(seuil||.15))return Math.max(0,i-1);return 0}
/* Enregistrement : JSON {nt,chans:[{ns,kind,b64}]}, 30 Mo au plus ; au-delà, traces voisines moyennées. */
const b64of=u8=>{let s='';for(let i=0;i<u8.length;i+=32768)s+=String.fromCharCode.apply(null,u8.subarray(i,i+32768));return btoa(s)};
const u8of=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
function packRadar(p){const MAX=21e6,tot=p.chans.reduce((s,c)=>s+c.data.length,0);
 const inf=p.chans.map(c=>{let big=0,int=true;for(let i=0;i<c.data.length;i++){const x=c.data[i],a=Math.abs(x);if(a>big)big=a;if(int&&x!==Math.floor(x))int=false}return {big,int:int&&big<32768}});
 const allInt=inf.every(x=>x.int),f32=!allInt&&tot*4<=MAX,f=Math.ceil(tot*(f32?4:2)/MAX);
 if(f>1){const nt=Math.floor(p.nt/f);p={...p,nt,dx:p.dx*f,chans:p.chans.map(c=>{const d=new Float32Array(nt*c.ns);for(let t=0;t<nt;t++)for(let j=0;j<f;j++)for(let i=0;i<c.ns;i++)d[t*c.ns+i]+=c.data[(t*f+j)*c.ns+i]/f;return {...c,data:d}})}}
 const o={format:'ecores-radargramme',nt:p.nt,chans:p.chans.map((c,k)=>{const a=f32?c.data:inf[k].int?Int16Array.from(c.data,Math.round):Int16Array.from(c.data,x=>Math.round(x/inf[k].big*32767));
  return {ns:c.ns,kind:f32?'f32':'i16',b64:b64of(new Uint8Array(a.buffer,a.byteOffset,a.byteLength))}})};
 return {p,binned:f,blob:new Blob([JSON.stringify(o)],{type:'application/json'})}}
function unpackRadar(o){const nt=+o.nt;if(!(nt>1)||!Array.isArray(o.chans))throw new Error('fichier abîmé');
 return {nt,chans:o.chans.map(c=>{const u=u8of(c.b64),a=c.kind==='f32'?new Float32Array(u.buffer):new Int16Array(u.buffer);if(a.length<nt*c.ns)throw new Error('fichier abîmé');return {ns:c.ns,data:Float32Array.from(a)}})}}
/* Radargramme simulé à deux voies (800 et 300 MHz), pour essayer l'outil. */
function sample(){const nt=520,dx=.04;let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647-.5;
 const T=[[3.6,.62,5200],[8.9,1.12,4300],[10.4,.78,3600],[16.2,1.65,3800]],v=.1;
 const mk=(ns,dt,per,t0,att)=>{const data=new Float32Array(nt*ns),w=per/dt/2.2;
  const add=(t,c,a)=>{const R=Math.ceil(w*3.4);for(let i=Math.max(0,Math.floor(c-R));i<Math.min(ns,c+R+1);i++){const u=(i-c)/w,g=u*u;data[t*ns+i]+=a*(1-2*g)*Math.exp(-g)}};
  for(let t=0;t<nt;t++){const x=t*dx,s=d=>t0+2*d/v/dt,A=d=>Math.exp(-att*d);add(t,t0+w*1.1,15000);add(t,t0+w*3.2,-8200);add(t,s(.34+.03*Math.sin(x/2.1)),2600);if(x>12.4)add(t,s(1.95+.05*Math.sin(x)),3600*A(1.9));
   for(const [x0,d,a] of T){const r=Math.hypot(d,x-x0);add(t,s(r),1.7*a*Math.pow(d/r,2.2)*A(d))}
   let n=0;for(let i=0;i<ns;i++){n=n*.7+rnd()*260;data[t*ns+i]+=n}}
  return {ns,dt,t0:Math.round(t0),data}};
 return {name:'Exemple simulé',nt,dx,d0:0,er:9,info:'données simulées · 2 voies',chans:[mk(420,.1,1.25,20,.75),mk(420,.18,3.3,24,.3)]}}

/* ---------- traitement du signal ---------- */
function fft(re,im,inv){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
 for(let len=2;len<=n;len<<=1){const h=len>>1,ang=(inv?2:-2)*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang);
  for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<h;k++){const a=i+k,b=a+h,xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t}}}
 if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}}
const pow2=n=>{let p=1;while(p<n)p<<=1;return p};
/* Applique une réponse réelle H(f) (phase nulle) à chaque trace ; deux traces par transformée. */
function vfilter(d,nt,ns,H){const n=pow2(Math.ceil(ns*1.5)),re=new Float64Array(n),im=new Float64Array(n),out=new Float32Array(d.length);
 const h=new Float64Array(n);for(let k=0;k<n;k++)h[k]=H(Math.min(k,n-k)/n);
 for(let t=0;t<nt;t+=2){re.fill(0);im.fill(0);const b=t+1<nt;for(let i=0;i<ns;i++){re[i]=d[t*ns+i];if(b)im[i]=d[(t+1)*ns+i]}
  // prolonge les bords pour éviter un écho de repliement
  const ea=re[ns-1],eb=im[ns-1],sa=re[0],sb=im[0],m=n-ns;for(let i=0;i<m;i++){const w=.5+.5*Math.cos(Math.PI*i/m);re[ns+i]=ea*w+sa*(1-w);im[ns+i]=eb*w+sb*(1-w)}
  fft(re,im);for(let k=0;k<n;k++){re[k]*=h[k];im[k]*=h[k]}fft(re,im,true);
  for(let i=0;i<ns;i++){out[t*ns+i]=re[i];if(b)out[(t+1)*ns+i]=im[i]}}return out}
/* Spectre d'amplitude moyen ; f en MHz. */
function spectrum(d,nt,ns,dt,from){from=from||0;const n=pow2(ns),re=new Float64Array(n),im=new Float64Array(n),A=new Float64Array(n/2),step=Math.max(1,Math.floor(nt/200));let c=0;
 for(let t=0;t<nt;t+=step){re.fill(0);im.fill(0);let m=0;for(let i=from;i<ns;i++)m+=d[t*ns+i]/(ns-from);for(let i=from;i<ns;i++)re[i-from]=(d[t*ns+i]-m)*(.5-.5*Math.cos(2*Math.PI*(i-from)/(ns-from)));fft(re,im);for(let k=0;k<n/2;k++)A[k]+=Math.hypot(re[k],im[k]);c++}
 const S=new Float64Array(n/2);for(let k=0;k<n/2;k++){let s=0,q=0;for(let j=-2;j<=2;j++)if(A[k+j]!=null){s+=A[k+j];q++}S[k]=s/q/c}
 let pk=1;for(let k=1;k<n/2;k++)if(S[k]>S[pk])pk=k;return {a:S,df:1000/dt/n,peak:pk*1000/dt/n}}
const taper=(x,a,b)=>x<=a?0:x>=b?1:.5-.5*Math.cos(Math.PI*(x-a)/(b-a));
function dewow(d,nt,ns,w){const out=new Float32Array(d.length),h=Math.max(1,w>>1);for(let t=0;t<nt;t++){const o=t*ns;let s=0,c=0;for(let i=0;i<Math.min(h,ns);i++){s+=d[o+i];c++}
  for(let i=0;i<ns;i++){if(i+h<ns){s+=d[o+i+h];c++}if(i-h-1>=0){s-=d[o+i-h-1];c--}out[o+i]=d[o+i]-s/c}}return out}
/* Moyenne glissante entre traces, fenêtre de w traces (w≥nt : tout le profil). */
function hmean(d,nt,ns,w){const out=new Float32Array(d.length);if(w>=nt){const m=new Float64Array(ns);for(let t=0;t<nt;t++)for(let i=0;i<ns;i++)m[i]+=d[t*ns+i]/nt;for(let t=0;t<nt;t++)for(let i=0;i<ns;i++)out[t*ns+i]=m[i];return out}
 const h=Math.max(1,w>>1),s=new Float64Array(ns);let c=0;const add=(t,k)=>{for(let i=0;i<ns;i++)s[i]+=k*d[t*ns+i];c+=k};for(let t=0;t<Math.min(h,nt);t++)add(t,1);
 for(let t=0;t<nt;t++){if(t+h<nt)add(t+h,1);if(t-h-1>=0)add(t-h-1,-1);for(let i=0;i<ns;i++)out[t*ns+i]=s[i]/c}return out}
/* Migration de Kirchhoff simplifiée : somme le long de l'hyperbole, t compté depuis le sol t0. */
function kirchhoff(d,nt,ns,dt,dx,v,t0,ap){const out=new Float32Array(d.length),z=Math.max(0,Math.round(t0)),n=ns-z;
 for(let j=-ap;j<=ap;j++){const q=2*j*dx/v/dt,q2=q*q,wx=.5+.5*Math.cos(Math.PI*j/(ap+1)),k0=new Int32Array(n),fr=new Float32Array(n),w=new Float32Array(n);let m=n;
  for(let i=0;i<n;i++){const r=Math.sqrt(i*i+q2),k=Math.floor(r);if(k+1>=n){m=i;break}k0[i]=k;fr[i]=r-k;w[i]=wx*(r?i/r:j?0:1)}
  for(let t=Math.max(0,-j);t<Math.min(nt,nt-j);t++){const a=t*ns+z,b=(t+j)*ns+z;for(let i=0;i<m;i++){const k=b+k0[i];out[a+i]+=w[i]*(d[k]*(1-fr[i])+d[k+1]*fr[i])}}}
 for(let t=0;t<nt;t++)for(let i=0;i<z;i++)out[t*ns+i]=0;const g=1/Math.sqrt(ap+1);for(let i=0;i<out.length;i++)out[i]*=g;return out}
/* Migration FK de Stolt, vitesse constante. */
function stolt(d,nt,ns,dt,dx,v,t0){const z=Math.max(0,Math.round(t0)),n=ns-z,N=pow2(n*2),M=pow2(Math.ceil(nt*1.25));if(N*M>2**23)throw new Error('profil trop long pour la méthode FK, choisissez Kirchhoff');
 const R=[],I=[];for(let m=0;m<M;m++){const a=new Float64Array(N),b=new Float64Array(N);if(m<nt)for(let i=0;i<n;i++)a[i]=d[m*ns+z+i];fft(a,b);R.push(a);I.push(b)}
 const cr=new Float64Array(M),ci=new Float64Array(M),half=N/2,col=(k,inv)=>{for(let m=0;m<M;m++){cr[m]=R[m][k];ci[m]=I[m][k]}fft(cr,ci,inv);for(let m=0;m<M;m++){R[m][k]=cr[m];I[m][k]=ci[m]}};
 for(let k=0;k<N;k++)col(k,false);
 const ph=Math.PI*n/N,C=new Float64Array(N),Q=new Float64Array(N);for(let k=0;k<N;k++){const s=k<half?k:k-N;C[k]=Math.cos(ph*s);Q[k]=Math.sin(ph*s)}
 const dw=2*Math.PI/(N*dt),dk=2*Math.PI/(M*dx),ve=v/2;
 for(let m=0;m<M;m++){const kx=dk*(m<M/2?m:m-M),a=R[m],b=I[m],oa=new Float64Array(N),ob=new Float64Array(N);
  for(let k=0;k<N;k++){const s=k<half?k:k-N;if(!s&&m){continue}const wz=s*dw,w=Math.sign(s||1)*Math.sqrt(wz*wz+ve*ve*kx*kx),p=w/dw,f=Math.floor(p),e=p-f;if(Math.abs(p)>=half-1)continue;
   const i0=(f+N)%N,i1=(f+1+N)%N,j=w?Math.abs(wz/w):1;
   // interpolation du spectre après centrage de la fenêtre (temps n/2), sinon il oscille trop vite
   const r0=C[i0],q0=Q[i0],r1=C[i1],q1=Q[i1],A0=a[i0]*r0-b[i0]*q0,B0=a[i0]*q0+b[i0]*r0,A1=a[i1]*r1-b[i1]*q1,B1=a[i1]*q1+b[i1]*r1,
    xr=(A0*(1-e)+A1*e)*j,xi=(B0*(1-e)+B1*e)*j,h=-ph*p,co=Math.cos(h),si=Math.sin(h);oa[k]=xr*co-xi*si;ob[k]=xr*si+xi*co}
  R[m]=oa;I[m]=ob}
 for(let k=0;k<N;k++)col(k,true);
 const out=new Float32Array(d.length);for(let m=0;m<nt;m++){fft(R[m],I[m],true);for(let i=0;i<n;i++)out[m*ns+z+i]=R[m][i]}return out}
/* Enveloppe : module du signal analytique, trace par trace. */
function envelope(d,nt,ns){const n=pow2(ns),re=new Float64Array(n),im=new Float64Array(n),out=new Float32Array(d.length);
 for(let t=0;t<nt;t++){re.fill(0);im.fill(0);for(let i=0;i<ns;i++)re[i]=d[t*ns+i];fft(re,im);for(let k=1;k<n/2;k++){re[k]*=2;im[k]*=2}for(let k=n/2+1;k<n;k++){re[k]=0;im[k]=0}fft(re,im,true);for(let i=0;i<ns;i++)out[t*ns+i]=Math.hypot(re[i],im[i])}return out}
const pct=(d,p,from,ns)=>{const a=[],st=Math.max(1,Math.floor(d.length/40000));for(let i=0;i<d.length;i+=st)if(!ns||i%ns>=from)a.push(Math.abs(d[i]));a.sort((x,y)=>x-y);return a[Math.floor((a.length-1)*p)]||1};
/* Chaîne : DC, dewow, retrait de fond, passe-bande, filtres horizontaux, déconvolution, migration. o = réglages, g = {nt,dx,v}. */
function processChan(c,o,g){const {ns,dt}=c,nt=g.nt,t0=c.t0||0;let d=Float32Array.from(c.data);
 if(o.dc!==false)for(let t=0;t<nt;t++){let m=0;for(let i=0;i<ns;i++)m+=d[t*ns+i]/ns;for(let i=0;i<ns;i++)d[t*ns+i]-=m}
 if(o.dewow)d=dewow(d,nt,ns,Math.max(3,Math.round((o.dewowNs||8)/dt)));
 if(o.bg){const w=o.bg===1?nt:Math.max(5,Math.round(nt*(o.bg===2?.25:.08))),m=hmean(d,nt,ns,w),k=(o.bgp==null?100:o.bgp)/100;for(let i=0;i<d.length;i++)d[i]-=k*m[i]}
 const F=1000/dt;if(o.hp||o.lp)d=vfilter(d,nt,ns,f=>{const q=f*F;return (o.hp?taper(q,o.hp*.7,o.hp*1.15):1)*(o.lp?1-taper(q,o.lp*.85,o.lp*1.3):1)});
 if(o.hhp){const m=hmean(d,nt,ns,o.hhp);for(let i=0;i<d.length;i++)d[i]-=m[i]}
 if(o.hlp)d=hmean(d,nt,ns,o.hlp);
 if(o.decon){const S=spectrum(d,nt,ns,dt,Math.min(ns-16,Math.round(t0))),pk=Math.max(...S.a),e=pk*(.6-.55*(o.deconP==null?50:o.deconP)/100);
  d=vfilter(d,nt,ns,f=>{const q=f*F/S.df,k=Math.min(S.a.length-1,Math.floor(q)),a=S.a[k]||0;return a<pk*.06?a/pk/.06*(pk/(a+e)):pk/(a+e)})}
 if(o.mig&&g.dx>0){d=o.mig==='fk'?stolt(d,nt,ns,dt,g.dx,g.v,t0):kirchhoff(d,nt,ns,dt,g.dx,g.v,t0,Math.max(2,Math.min(400,o.migAp||40)))}
 return d}
/* Courbe de gain par échantillon : exponentiel (puissance %, départ m) puis courbe manuelle (multiplicateurs à profondeur égale). */
function gainCurve(c,o,v){const g=new Float32Array(c.ns),t0=c.t0||0,L=Math.max(1,c.ns-t0),s=t0+2*(o.expZ||0)/v/c.dt,m=Array.isArray(o.man)&&o.man.length>1?o.man:null;
 for(let i=0;i<c.ns;i++){let k=1;if(o.exp)k*=Math.pow(10,(o.exp/100)*2.4*Math.max(0,i-s)/L);if(m){const p=Math.max(0,Math.min(1,(i-t0)/L))*(m.length-1),j=Math.min(m.length-2,Math.floor(p)),e=p-j;k*=Math.exp(Math.log(m[j])*(1-e)+Math.log(m[j+1])*e)}g[i]=k}return g}
function agc(d,nt,ns,w){const out=new Float32Array(d.length),h=Math.max(2,w>>1),fl=pct(d,.5)*.25+1e-9;for(let t=0;t<nt;t++){const o=t*ns;let s=0,c=0;for(let i=0;i<Math.min(h,ns);i++){s+=d[o+i]**2;c++}for(let i=0;i<ns;i++){if(i+h<ns){s+=d[o+i+h]**2;c++}if(i-h-1>=0){s-=d[o+i-h-1]**2;c--}out[o+i]=d[o+i]/(Math.sqrt(Math.max(0,s)/c)+fl)}}return out}
/* Accroche : extremum le plus fort autour de (x,y) ; pol 0 = les deux, 1 = positif, -1 = négatif. Position au sous-échantillon. */
function snap(d,nt,ns,x,y,rx,ry,pol){let b=null,bv=0;for(let t=Math.max(0,Math.round(x-rx));t<=Math.min(nt-1,Math.round(x+rx));t++)for(let i=Math.max(1,Math.round(y-ry));i<=Math.min(ns-2,Math.round(y+ry));i++){const q=d[t*ns+i],a=pol?q*pol:Math.abs(q);if(a>bv){bv=a;b=[t,i]}}
 if(!b)return [x,y];const o=b[0]*ns+b[1],a=Math.abs(d[o-1]),m=Math.abs(d[o]),c=Math.abs(d[o+1]),q=a-2*m+c;return [b[0],b[1]+(q<0?Math.max(-.5,Math.min(.5,.5*(a-c)/q)):0)]}
/* Suivi d'une couche entre deux points : chemin de plus forte amplitude autour de la droite. */
function follow(d,nt,ns,p,q){let [a,b]=p[0]<=q[0]?[p,q]:[q,p];const x0=Math.max(0,Math.round(a[0])),x1=Math.min(nt-1,Math.round(b[0])),n=x1-x0;if(n<2)return [p,q];
 const R=Math.max(6,Math.round(ns*.03)),W=2*R+1,sg=Math.sign(d[x0*ns+Math.max(0,Math.min(ns-1,Math.round(a[1])))])||1,mid=k=>a[1]+(b[1]-a[1])*k/n;
 let mx=1e-9;for(let k=0;k<=n;k++)for(let j=0;j<W;j++){const y=Math.round(mid(k))+j-R;if(y>=0&&y<ns)mx=Math.max(mx,Math.abs(d[(x0+k)*ns+y]))}
 const bk=[];let c=new Float64Array(W).fill(-1e9);c[R]=0;for(let k=1;k<=n;k++){const m=new Float64Array(W).fill(-1e9),r=new Int16Array(W),sh=Math.round(mid(k))-Math.round(mid(k-1));
  for(let j=0;j<W;j++){const y=Math.round(mid(k))+j-R;if(y<0||y>=ns)continue;const g=sg*d[(x0+k)*ns+y]/mx;for(let e=-2;e<=2;e++){const i=j+sh+e;if(i<0||i>=W)continue;const s=c[i]+g-.12*e*e;if(s>m[j]){m[j]=s;r[j]=i}}}bk.push(r);c=m}
 let j=R;const out=[];for(let k=n;k>=0;k--){out.push([x0+k,Math.round(mid(k))+j-R]);if(k)j=bk[k-1][j]}out.reverse();return p[0]<=q[0]?out:out.reverse()}
/* Recherche automatique d'hyperboles : cohérence le long de l'hyperbole, pour plusieurs vitesses. */
function findHyper(d,nt,ns,dt,dx,t0,o){const vs=[.06,.07,.08,.09,.1,.11,.12,.135],env=envelope(d,nt,ns),z=Math.round(t0),E=new Float64Array(ns);
 for(let i=0;i<ns;i++){let s=0;for(let t=0;t<nt;t++)s+=env[t*ns+i]/nt;E[i]=s}const Es=E.map((_,i)=>{let s=0,c=0;for(let j=-12;j<=12;j++)if(E[i+j]!=null){s+=E[i+j];c++}return s/c});
 const md=new Float64Array(ns);for(let i=0;i<ns;i++){const q=[];for(let t=0;t<nt;t+=Math.max(1,Math.floor(nt/300)))q.push(env[t*ns+i]);q.sort((a,b)=>a-b);md[i]=q[q.length>>1]}
 const y0=z+Math.max(4,Math.round((o.minNs||4)/dt)),res=[],rx=Math.max(2,Math.round(.08/dx));
 for(let t=rx;t<nt-rx;t++)for(let i=y0;i<ns-4;i++){const q=d[t*ns+i],a=Math.abs(q);if(a<1.35*Es[i]||a<2.6*md[i]||a<Math.abs(d[t*ns+i-1])||a<=Math.abs(d[t*ns+i+1]))continue;
  let top=null;const r=i-z,sg=Math.sign(q);
  for(const v of vs){const half=Math.max(5,Math.min(Math.round(r*dt*v/2*.85/dx),Math.round(1.2/dx)));let s=0,c=0,sl=0,cl=0,sr=0,cr=0,fl=0;
   const st=Math.max(1,Math.floor(half/14));for(let j=-half;j<=half;j+=st){const u=t+j;if(u<0||u>=nt)continue;const y=z+Math.sqrt(r*r+(2*j*dx/v/dt)**2),k=Math.floor(y);if(k+1>=ns)continue;const w=env[u*ns+k]+1e-9,x=(d[u*ns+k]*(1-(y-k))+d[u*ns+k+1]*(y-k))/w*sg;s+=x;fl+=d[u*ns+i]/(env[u*ns+i]+1e-9)*sg;c++;if(j<-half*.25){sl+=x;cl++}if(j>half*.25){sr+=x;cr++}}
   if(c<9||cl<3||cr<3)continue;const co=Math.min(s/c,sl/cl+.12,sr/cr+.12)-Math.max(0,fl/c-.3);if(!top||co>top.s)top={s:co,v,half}}
  if(top&&top.s>(o.min||.62))res.push({x:t,y:i,s:top.s*Math.min(1.3,.7+.3*a/(Es[i]*1.5)),v:top.v,half:top.half})}
 res.sort((a,b)=>b.s-a.s);const keep=[];for(const r of res){const ry=Math.max(8,2.2*(o.perNs||2)/dt),kx=Math.max(rx*3,.3/dx);if(!keep.some(k=>Math.abs(k.x-r.x)<kx&&Math.abs(k.y-r.y)<ry))keep.push(r);if(keep.length>=(o.max||40))break}
 return keep.sort((a,b)=>a.x-b.x)}
/* Limite de signal : profondeur sous laquelle l'enveloppe rejoint le bruit de fond de la trace. */
function noiseFloor(d,nt,ns,t0){const env=hmean(envelope(d,nt,ns),nt,ns,Math.max(5,Math.round(nt*.03))),tail=Math.max(8,Math.round(ns*.08)),out=new Float32Array(nt);let fl=[];for(let t=0;t<nt;t++){let s=0;for(let i=ns-tail-2;i<ns-2;i++)s+=env[t*ns+i]/tail;fl.push(s)}
 const g=[...fl].sort((a,b)=>a-b)[Math.floor(nt/2)];for(let t=0;t<nt;t++){const th=2*Math.max(g*.7,Math.min(fl[t],g*1.6));let i=ns-tail-3,run=0;for(;i>t0;i--){run=env[t*ns+i]>th?run+1:0;if(run>=4)break}out[t]=Math.min(ns-1,i+4)}
 const h=Math.max(2,Math.round(nt*.02)),r=new Float32Array(nt);for(let t=0;t<nt;t++){const w=[];for(let k=Math.max(0,t-h);k<=Math.min(nt-1,t+h);k++)w.push(out[k]);w.sort((a,b)=>a-b);r[t]=w[w.length>>1]}return r}
