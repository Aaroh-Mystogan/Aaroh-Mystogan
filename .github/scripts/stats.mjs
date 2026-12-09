import fs from 'fs';
const user=process.env.GH_USER||'Aaroh-Mystogan';
const token=process.env.GITHUB_TOKEN;
let d;
if(process.env.MOCK){d={followers:{totalCount:12},repositories:{totalCount:18,nodes:[{stargazerCount:3},{stargazerCount:1}]},pullRequests:{totalCount:14},issues:{totalCount:5},contributionsCollection:{totalCommitContributions:310,totalPullRequestContributions:9,totalIssueContributions:2,totalRepositoriesWithContributedCommits:8,restrictedContributionsCount:40},createdAt:'2021-08-01T00:00:00Z'};}
else{
const q=`query($u:String!){user(login:$u){createdAt followers{totalCount} repositories(ownerAffiliations:OWNER,isFork:false,first:100){totalCount nodes{stargazerCount}} pullRequests{totalCount} issues{totalCount} contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions totalRepositoriesWithContributedCommits restrictedContributionsCount}}}`;
const r=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:{u:user}})});
const j=await r.json(); if(!j.data) throw new Error(JSON.stringify(j)); d=j.data.user;}
const stars=d.repositories.nodes.reduce((a,n)=>a+n.stargazerCount,0);
const c=d.contributionsCollection;
const commits=c.totalCommitContributions+c.restrictedContributionsCount;
const years=Math.max(0,new Date().getFullYear()-new Date(d.createdAt).getFullYear());
const F='ui-monospace,SFMono-Regular,Menlo,Consolas,monospace';
const css=`text{font-family:${F}}.s{fill:#bfe9ff;animation:tw var(--d,4s) ease-in-out infinite;animation-delay:var(--l,0s)}@keyframes tw{0%,100%{opacity:.15}50%{opacity:1}}@keyframes fl{from{transform:translateY(0)}to{transform:translateY(-3px)}}.tr{animation:fl 3s ease-in-out infinite alternate}@media (prefers-reduced-motion:reduce){.s,.tr{animation:none}}`;
const defs=`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3dffa0"/><stop offset=".6" stop-color="#22e6c8"/><stop offset="1" stop-color="#38b6ff"/></linearGradient></defs>`;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const sky=(w,h,n)=>Array.from({length:n},()=>`<text class="s" x="${(rnd()*(w-10)+4).toFixed(0)}" y="${(rnd()*(h-6)+8).toFixed(0)}" font-size="10" style="--l:${(rnd()*6).toFixed(1)}s;--d:${(3+rnd()*4).toFixed(1)}s">${['.','·','+','*'][Math.floor(rnd()*4)]}</text>`).join('');
// stats card
const rows=[['Total commits (past year)',commits],['Pull requests',d.pullRequests.totalCount],['Issues',d.issues.totalCount],['Stars earned',stars],['Repositories',d.repositories.totalCount],['Followers',d.followers.totalCount]];
const W=495,H=190;
let s=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><style>${css}.k{fill:#a7d9d0;font-size:13px}.v{fill:#f0fff8;font-size:14px;font-weight:700}.t{fill:url(#g);font-size:15px;font-weight:700;letter-spacing:2px}</style>${defs}<rect width="${W}" height="${H}" rx="6" fill="#040b14" stroke="#12303a"/>${sky(W,H,22)}<text class="t" x="24" y="30">AURORA LOG // ${user.toUpperCase()}</text><line x1="24" y1="40" x2="${W-24}" y2="40" stroke="#12303a"/>`;
rows.forEach(([k,v],i)=>{const y=66+i*20;s+=`<text class="k" x="24" y="${y}">› ${k}</text><text class="v" x="${W-24}" y="${y}" text-anchor="end">${v}</text>`});
s+='</svg>';fs.mkdirSync('dist',{recursive:true});fs.writeFileSync('dist/stats.svg',s);
// trophies
const tier=(v,t)=>{let i=0;t.forEach((x,k)=>{if(v>=x)i=k+1});return i};
const names=['—','C','B','A','S'];
const tr=[['Commits',commits,[1,100,500,1000]],['Pull Reqs',d.pullRequests.totalCount,[1,10,50,200]],['Issues',d.issues.totalCount,[1,10,50,200]],['Stars',stars,[1,10,50,200]],['Repos',d.repositories.totalCount,[1,10,30,60]],['Followers',d.followers.totalCount,[1,10,50,200]],['Years',years,[1,2,4,7]]];
const TW=7*130,TH=150;
let t=`<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}" viewBox="0 0 ${TW} ${TH}"><style>${css}.k{fill:#a7d9d0;font-size:12px}.n{fill:#f0fff8;font-size:13px;font-weight:700}.r{font-size:26px;font-weight:700}</style>${defs}`;
tr.forEach(([n,v,th],i)=>{const k=tier(v,th),x=i*130+8,col=['#2a4a55','#3dffa0','#22e6c8','#38b6ff','#d86bff'][k];
t+=`<g class="tr" style="animation-delay:${(i*.4).toFixed(1)}s"><rect x="${x}" y="8" width="114" height="128" rx="6" fill="#040b14" stroke="${col}" stroke-opacity=".6"/><text x="${x+57}" y="28" text-anchor="middle" class="k">${n}</text><text x="${x+57}" y="66" text-anchor="middle" class="r" fill="${col}">${names[k]}</text><text x="${x+57}" y="86" text-anchor="middle" fill="${col}" font-size="11">${'*'.repeat(Math.max(k,0))||'-'}</text><text x="${x+57}" y="116" text-anchor="middle" class="n">${v}</text></g>`});
t+='</svg>';fs.writeFileSync('dist/trophies.svg',t);
console.log('ok');
