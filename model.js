// ===== Social Assistance Simulator model. ALL numbers are HYPOTHETICAL illustrative weights (see model.html). =====
const IND=[
{k:'eq',n:'Equity & Social Justice',d:'Can the poorest and most remote clients actually receive assistance?'},
{k:'gov',n:'Governance & Responsible Innovation',d:'Accountability, transparency and human oversight of decisions.'},
{k:'sus',n:'Computing & Sustainability',d:'Energy use, hardware burden and long-term maintainability.'},
{k:'pri',n:'Privacy & Security',d:'Protection of client records (R.A. 10173) against misuse and breach.'},
{k:'time',n:'Timeliness',d:'How fast a person in crisis gets help.'},
{k:'int',n:'Integrity',d:'Prevention of duplicate or fraudulent availment.'}];
// fx order: eq, gov, sus, pri, time, int. T1..T6 = IS 201 course topics. ALL point values are HYPOTHETICAL.
const VARS=[
{id:'elig',name:'Eligibility check method',q:'How should the program screen and assess clients?',o:[
 {id:'manual',l:'Manual: document check + caseworker interview',fx:[8,5,8,8,-15,-8],c:'1,3',why:"Typical screening, as in DSWD's AICS guidelines (MC 16 s.2022, Steps 1-2): staff check documents, then a social worker interviews and assesses the client. Human judgement catches unusual crises (Equity, Governance) and needs little data or computing (Privacy, Sustainability). It is slow, and repeat-claim checks rely on paper records (Timeliness, Integrity). Topic 5: AI should augment, not replace, human judgment."},
 {id:'digital',l:'Digital ID + automated crossmatch (staff decide)',fx:[-2,5,-5,-8,8,12],c:'1',why:"Many programs check for repeat claims against past records; DSWD's guidelines (MC 16) list crossmatching against past availments as a screening step. Automating it speeds it up and catches repeat claims (Integrity, Timeliness). It needs ID and stored records, raising privacy exposure (Topic 3: data minimization; Topic 4: confidentiality) and excluding clients without ID (Topic 6: inclusive design)."},
 {id:'auto',l:'Automated scoring decides eligibility',fx:[-10,-8,-12,-12,18,8],c:'8,9',why:"Fast and consistent (Timeliness, Integrity), but Topic 5 lists bias and discrimination, hallucination-type errors and overreliance as core AI risks, and NIST AI RMF calls for managing them. Scoring depends on profile data (Topic 3: profiling) and extra computing (Topic 5: Sustainability)."}]},
{id:'pay',name:'Payout mode',q:'How should assistance be released?',o:[
 {id:'cash',l:'Onsite cash release',fx:[6,-8,4,4,-6,-8],c:'1',why:"Cash relief, as provided in DSWD's AICS guidelines (MC 16), needs no account or phone, so access stays open (Topic 6: inclusive design). It leaves a weaker audit trail and makes duplicate payouts harder to detect (Topic 4: integrity and accountability)."},
 {id:'wallet',l:'E-wallet or bank transfer',fx:[-6,8,-2,-6,8,8],c:'',why:"A transaction trail supports accountability and data integrity (Topic 4: CIA triad; Topic 5: accountability) and speeds release. It requires an account or phone (Topic 6: inclusive design) and ties help to financial identity (Topic 3: data minimization)."}]},
{id:'acc',name:'Access channel',q:'Where should clients be able to apply?',o:[
 {id:'onsite',l:'Onsite at a program office only',fx:[-8,0,4,4,-8,2],c:'1',why:"Many programs, including DSWD's AICS (MC 16), assess clients at program offices. Distance and travel costs exclude remote clients (Topic 2, Justice: who bears the burden; Topic 6: users' circumstances), though less data travels over networks."},
 {id:'portal',l:'Online portal and kiosks',fx:[-6,4,-6,-4,10,4],c:'',why:"A portal cuts queues and standardizes records, but excludes clients with limited connectivity, older devices or low digital literacy (Topic 6: inclusive design). It adds always-on systems (Topic 5: Sustainability) and an attack surface (Topic 4: availability)."},
 {id:'out',l:'Mobile outreach teams',fx:[14,2,-4,0,-2,-4],c:'',why:"Taking assessment to isolated communities answers the justice question 'does everyone have a fair opportunity to benefit?' (Topic 2; Topic 6). It is staff- and transport-intensive (Sustainability) and field records are harder to crossmatch (Integrity). Group assumption: the program has the staff and transport for outreach."}]},
{id:'rev',name:'Human review & appeal',q:'What recourse should denied clients have?',o:[
 {id:'none',l:'No review: decision is final',fx:[-6,-14,0,0,8,0],c:'4',why:"Fastest, but Topic 5 (Human Oversight) requires genuine authority to examine, question and override, and Transparency and Explainability require that people can understand and challenge decisions. The ACM Code's duty to avoid harm applies when errors have no remedy."},
 {id:'over',l:'Caseworker may override with written justification',fx:[5,8,0,0,-3,0],c:'1,2',why:"Programs need a way to serve people who cannot produce every document. DSWD's MC 06 s.2023 and MC 16 let the social worker justify assistance in that case, subject to approval by a designated senior official. This is human oversight with real override authority and a named approver (Topic 5)."},
 {id:'appeal',l:'Formal appeal to a senior official with written reasons',fx:[10,14,0,0,-10,0],c:'4',why:"Written reasons and an appeal route make decisions explainable and challengeable (Topic 5: Transparency and Explainability; Topic 2: Justice) and give a clear line of accountability, at the cost of staff time and slower release."}]},
{id:'data',name:'Data handling',q:'How much client data should be collected and shared?',o:[
 {id:'min',l:'Minimal: only the intake form, kept at the local office',fx:[-2,2,4,14,0,-6],c:'2,6',why:"Topic 3: data minimization and the DPA principle of proportionality. As an example, DSWD's MC 06 s.2023 treats the General Intake Sheet and social case study report as confidential under the Philippine Data Privacy Act (R.A. 10173). Less data means less to breach and compute, but weaker detection of repeat claims."},
 {id:'shared',l:'Shared regional/national beneficiary database',fx:[2,0,-2,-6,4,8],c:'1,6',why:"Needed to crossmatch claims across offices (as in DSWD's MC 16). It widens access and secondary-use risk (Topic 3: purpose, access, retention; DPA: transparency and legitimate purpose) and raises confidentiality stakes (Topic 4)."},
 {id:'prof',l:'Full profiling (income, location, behaviour data)',fx:[3,-6,-8,-18,4,10],c:'6',why:"Combining data sharpens targeting and fraud detection, but Topic 3 describes profiling as using inferences to make judgments about a person, and DPA proportionality warns against excessive collection. People in crisis cannot freely refuse (Topic 3: meaningful consent). More data also means more storage and processing (Topic 5: Sustainability)."}]},
{id:'host',name:'Hosting & infrastructure',q:'Where should the systems run?',o:[
 {id:'cloud',l:'Central cloud data centre',fx:[0,0,-8,-4,6,2],c:'10',why:"Easy to scale and update, supporting availability for connected offices (Topic 4). Continuous data-centre energy use (Topic 5: Sustainability) and a concentrated breach target (Topic 4: confidentiality); third-party components need review (Topic 6; NIST SSDF)."},
 {id:'local',l:'Local office servers',fx:[-2,0,4,6,-5,-2],c:'11',why:"Keeps working through outages and keeps data near the office (Topic 4: availability), with lower energy use. Ageing hardware and patching gaps are technical debt (Topic 6: Maintenance; OWASP: update dependencies) and backups are weaker."},
 {id:'hybrid',l:'Hybrid: local cache, sync to central',fx:[2,2,8,2,-4,-3],c:'',why:"Offices keep working offline (availability) while central sync gives oversight. More complex systems need more testing and maintenance (Topic 6: testing, staged deployment, rollback), and sync delays or conflicts can create stale or duplicate records."}]}];
const INTER=[
{a:['elig','auto'],b:['rev','none'],fx:[-10,-12,0,0,0,0],c:'8,9',t:'Automated eligibility + no review',why:"Topic 5's rubber-stamp and overreliance warnings apply in full: with no human able to examine or override, biased or mistaken scores become permanent exclusion and nobody is answerable ('AI assists. Humans remain accountable.')."},
{a:['acc','portal'],b:['pay','wallet'],fx:[-8,0,0,0,10,0],c:'',t:'Online portal + e-wallet payout',why:"Fast end to end, but clients need a device and connectivity to apply and an account or phone to be paid, so barriers compound (Topic 6: inclusive design; Topic 2: Justice)."},
{a:['data','prof'],b:['host','cloud'],fx:[0,0,0,-14,0,0],c:'7,10',t:'Full profiling + central cloud',why:"Rich profiles of vulnerable people in one place are a concentrated breach target. Topic 4: duty of care means taking reasonable measures against foreseeable harm, and unauthorized access is an offense under R.A. 10175. Topic 3: combining data reveals more than any single item."},
{a:['elig','digital'],b:['data','min'],fx:[0,0,0,0,-4,-10],c:'1',t:'Digital crossmatch + minimal data',why:"Crossmatching (as in DSWD's MC 16) needs records to match against. With minimal, office-held data it cannot detect claims at other offices, so the digital step adds cost without the integrity benefit."},
{a:['acc','out'],b:['host','cloud'],fx:[-8,0,0,0,-6,0],c:'',t:'Mobile outreach + cloud-only hosting',why:"Field teams in remote areas often have limited connectivity (Topic 6: inclusive design), and cloud-only systems then fail where outreach is needed most (Topic 4: availability)."}];
const SRC=[
"DSWD (2022). Memorandum Circular No. 16, s.2022: Revised Guidelines on the Implementation of the Assistance to Individuals in Crisis Situation (screening, crossmatching, interview and assessment, documentary requirements, assistance types).",
"DSWD (2023). Memorandum Circular No. 06, s.2023: Amendment to MC 16 s.2022 (definitions, documentary requirements, justified exceptions, confidential documents under R.A. 10173).",
"DSWD (2022). Memorandum Circular No. 15, s.2022: Updated Guidelines for the Implementation of the Assistance to Individuals in Crisis Situation Program.",
"Association for Computing Machinery (2018). ACM Code of Ethics and Professional Conduct. https://www.acm.org/code-of-ethics",
"ACM & IEEE Computer Society (1999). Software Engineering Code of Ethics and Professional Practice. https://www.computer.org/education/code-of-ethics",
"Republic of the Philippines (2012). Republic Act No. 10173, Data Privacy Act of 2012. National Privacy Commission. https://privacy.gov.ph/data-privacy-act/",
"Republic of the Philippines (2012). Republic Act No. 10175, Cybercrime Prevention Act of 2012. https://elibrary.judiciary.gov.ph/thebookshelf/showdocs/2/50264",
"UNESCO (2021). Recommendation on the Ethics of Artificial Intelligence. https://unesdoc.unesco.org/ark:/48223/pf0000381137",
"National Institute of Standards and Technology (2023). Artificial Intelligence Risk Management Framework (AI RMF 1.0). https://www.nist.gov/itl/ai-risk-management-framework",
"National Institute of Standards and Technology (2022). Secure Software Development Framework (SSDF) Version 1.1, NIST SP 800-218. https://csrc.nist.gov/pubs/sp/800/218/final",
"OWASP Foundation (n.d.). Secure development and integration, OWASP Developer Guide. https://devguide.owasp.org/en/02-foundations/02-secure-development/"];
const lk=x=>x.replace(/(https?:\/\/\S+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
// Four ethical lenses from Topic 2, computed from indicator scores (hypothetical operationalizations)
const LENSES=[
{k:'c',n:'Consequences',q:'What will happen overall?',how:'Average of all six indicators: total benefits and harms.'},
{k:'d',n:'Duties & Rights',q:'What are we obligated to do?',how:'Lower of Governance and Privacy: duties of accountability, oversight and privacy are not offset by gains elsewhere.'},
{k:'v',n:'Virtue & Character',q:'What would a competent, prudent professional do?',how:'100 minus the gap between the best and worst indicator: prudence and proportion mean no value is sacrificed completely.'},
{k:'j',n:'Justice & Fairness',q:'How are benefits and burdens distributed?',how:'The Equity score: who gets access and who is left out.'}];
function lens(s){const v=IND.map(i=>s[i.k]);return{c:Math.round(v.reduce((a,b)=>a+b,0)/v.length),d:Math.min(s.gov,s.pri),v:Math.max(0,100-(Math.max(...v)-Math.min(...v))),j:s.eq}}
function calc(s){const sc={},parts={},fired=[];IND.forEach(i=>{sc[i.k]=50;parts[i.k]=[]});
 VARS.forEach(v=>{const o=v.o.find(x=>x.id===s[v.id]);IND.forEach((i,n)=>{const d=o.fx[n];if(d){sc[i.k]+=d;parts[i.k].push([v.name+': '+o.l.split(':')[0],d])}})});
 INTER.forEach(r=>{if(s[r.a[0]]===r.a[1]&&s[r.b[0]]===r.b[1]){fired.push(r);IND.forEach((i,n)=>{const d=r.fx[n];if(d){sc[i.k]+=d;parts[i.k].push(['Interaction: '+r.t,d])}})}});
 IND.forEach(i=>sc[i.k]=Math.max(0,Math.min(100,sc[i.k])));return{sc,parts,fired}}


// Course-concept tags (IS 201 topics): g = tags per option / interaction
const TOPIC={T1:'Topic 1: Foundations of Computer Ethics',T2:'Topic 2: Ethical Frameworks and Professional Responsibility',T3:'Topic 3: Privacy, Data, and Digital Rights',T4:'Topic 4: Cybersecurity and Cyberethics',T5:'Topic 5: AI Ethics',T6:'Topic 6: Software Development Ethics'};
const TSHORT={T1:'Foundations',T2:'Ethical frameworks',T3:'Privacy & data',T4:'Cybersecurity',T5:'AI ethics',T6:'Software development'};
const TAGS={manual:['T5 Human oversight','T2 Virtue & character'],digital:['T4 Integrity','T3 Data minimization','T6 Inclusive design'],auto:['T5 Bias & fairness','T5 Overreliance','T3 Profiling'],
cash:['T6 Inclusive design','T4 Integrity'],wallet:['T4 Integrity','T3 Data minimization','T6 Inclusive design'],
onsite:['T2 Justice & fairness','T6 Inclusive design'],portal:['T6 Inclusive design','T4 Availability','T5 Sustainability'],out:['T2 Justice & fairness','T6 Inclusive design'],
none:['T5 Human oversight','T5 Transparency','T2 Duties & rights'],over:['T5 Human oversight','T1 Professional responsibility'],appeal:['T5 Transparency','T2 Justice & fairness','T2 Duties & rights'],
min:['T3 Data minimization','T3 Proportionality'],shared:['T3 Purpose & access','T4 Confidentiality'],prof:['T3 Profiling','T3 Consent','T5 Sustainability'],
cloud:['T4 Confidentiality','T4 Availability','T5 Sustainability'],local:['T4 Availability','T6 Maintenance'],hybrid:['T6 Testing & rollout','T6 Maintenance','T4 Availability']};
VARS.forEach(v=>v.o.forEach(o=>o.g=TAGS[o.id]));
const ITAGS=[['T5 Overreliance','T5 Human oversight'],['T6 Inclusive design','T2 Justice & fairness'],['T4 Duty of care','T3 Profiling','T4 Confidentiality'],['T3 Data minimization','T4 Integrity'],['T6 Inclusive design','T4 Availability']];
INTER.forEach((r,i)=>r.g=ITAGS[i]);
const chips=a=>a.map(t=>`<span title="${TOPIC[t.slice(0,2)]}">${t}</span>`).join('');
const vtopics=v=>[...new Set(v.o.flatMap(o=>o.g.map(t=>t.slice(0,2))))].sort().map(k=>`<span title="${TOPIC[k]}">Topic ${k[1]} &middot; ${TSHORT[k]}</span>`).join('');
const PAGES=[['index.html','Home'],['simulator.html','Simulator'],['model.html','How the Model Works'],['references.html','References, AI Use & Contributions']];
document.body.insertAdjacentHTML('afterbegin','<nav><b>Social Assistance Simulator</b>'+PAGES.map(p=>`<a href="${p[0]}"${location.pathname.endsWith(p[0])||(p[0]==='index.html'&&location.pathname.endsWith('/'))?' class="on"':''}>${p[1]}</a>`).join('')+'</nav>');
document.body.insertAdjacentHTML('beforeend','<footer>IS 201 Final Project. Hypothetical values for classroom illustration; not a prediction of real program outcomes.</footer>');
