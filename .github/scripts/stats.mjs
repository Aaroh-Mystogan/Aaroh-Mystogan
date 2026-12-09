import fs from 'fs';
const user=process.env.GH_USER||'Aaroh-Mystogan';
const token=process.env.GITHUB_TOKEN;
let d;
if(process.env.MOCK){d={followers:{totalCount:12},repositories:{totalCount:18,nodes:[{stargazerCount:3},{stargazerCount:1}]},pullRequests:{totalCount:14},issues:{totalCount:5},contributionsCollection:{totalCommitContributions:310,totalPullRequestContributions:9,totalIssueContributions:2,totalRepositoriesWithContributedCommits:8,restrictedContributionsCount:40},createdAt:'2021-08-01T00:00:00Z'};d.contributionsCollection.contributionCalendar={totalContributions:458};d.osPrs={issueCount:4};}
else{
const q=`query($u:String!,$s:String!){user(login:$u){createdAt followers{totalCount} repositories(ownerAffiliations:OWNER,isFork:false,first:100){totalCount nodes{stargazerCount}} pullRequests{totalCount} issues{totalCount} contributionsCollection{totalCommitContributions totalPullRequestContributions totalIssueContributions totalRepositoriesWithContributedCommits restrictedContributionsCount contributionCalendar{totalContributions}}} osPrs:search(query:$s,type:ISSUE,first:1){issueCount}}`;
const r=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`bearer ${token}`,'Content-Type':'application/json'},body:JSON.stringify({query:q,variables:{u:user,s:`author:${user} type:pr -user:${user} is:public created:>=${new Date(Date.now()-365*864e5).toISOString().slice(0,10)}`}})});
const j=await r.json(); if(!j.data) throw new Error(JSON.stringify(j)); d=j.data.user; d.osPrs=j.data.osPrs;}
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
// telemetry tile: refresh the two live numbers
let year=c.contributionCalendar.totalContributions+c.restrictedContributionsCount; const osPrs=d.osPrs.issueCount;
try{const h=await (await fetch(`https://github.com/users/${user}/contributions`)).text();const m=h.match(/([\d,]+)\s+contributions\s+in\s+the\s+last\s+year/);if(m)year=Number(m[1].replace(/,/g,''));}catch(e){console.log('profile count unavailable',e.message)}
let tel=fs.readFileSync('assets/telemetry.svg','utf8');
tel=tel.replace(/(<text class="n" x="474" y="76">)[^<]*</,`$1${year}<`).replace(/(<text class="n" x="[0-9]+" y="76">)3</,`$1${osPrs}<`);
fs.writeFileSync('dist/telemetry.svg',tel);
console.log('ok');
