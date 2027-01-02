// Builds game/map.js from Natural Earth (public domain) provinces. Run: node tools/buildmap.js ne/a1.json game/map.js
const fs=require('fs'),ts=require('topojson-server'),tc=require('topojson-client'),tsi=require('topojson-simplify');const polylabel=require('polylabel').default||require('polylabel');
const [,,IN,OUT]=process.argv;
// id|name|owner|industry|manpower|oil|terrain|provinces (ISO country = all of it that is left, XX:AA,BB = provinces). First line that matches wins.
const R=`
BER|Brandenburg|GER|14|9|0|plains|DE:BB,BE,SN,TH,ST,MV
HAM|Lower Saxony|GER|6|4|1|plains|DE:NI,HB,HH,SH
RHI|Rhineland|GER|12|7|0|hills|DE:NW,RP,SL,HE
BAV|Bavaria|GER|5|6|0|hills|DE:BY,BW
SIL|Silesia and Pomerania|GER|5|4|0|plains|PL:ZP,LB,DS,OP
EPR|East Prussia|GER|1|2|0|forest|RU:KGD;PL:WN
POZ|Posen and the Corridor|POL|1.5|4|0|plains|PL:WP,KP,PM
WAR|Warsaw|POL|2.5|6|0|plains|PL:MZ,LD,PD,LU
KRA|Kraków|POL|2.5|4|0|hills|PL:SL,MA,SK,PK
LWO|Lwów|POL|.8|3|1|plains|UA:46,07,56,61,26
WIL|Wilno|POL|.4|2|0|forest|BY:HR,BR;LT:VL
PAR|Paris|FRA|8|5|0|plains|FR:75,92,93,95,78,91,77,60,02,80,62,59,27,76,28,45,10,89
LOR|Lorraine|FRA|3.5|3|0|hills|FR:08,55,54,57,67,68,90,88,52,51,70,25,39,21
BRE|Brittany|FRA|2|3|0|plains|FR:22,29,35,56,50,14,61,53,72,49,44,85,79,86,37,41,36,18,58
LYO|Southern France|FRA|3|4|0|hills|FR:01,03,04,05,06,07,09,11,12,13,15,16,17,19,23,24,26,30,31,32,33,34,38,40,42,43,46,47,48,63,64,65,66,69,71,73,74,81,82,83,84,87
COR|Corsica|FRA|0|.3|0|mountain|FR:2A,2B
ALG|Algeria and Tunisia|FRA|.8|2|0|desert|DZA;TUN
MOR|Morocco|FRA|.3|2|0|mountain|MAR;SAH
SYR|Syria|FRA|.2|1|0|desert|SYR;LBN
WAF|French West Africa|FRA|.3|2|0|desert|MRT;GNB;MLI;SEN;GIN;CIV;BFA;BEN;NER;TGO
EQA|French Equatorial Africa|FRA|.2|1|0|jungle|TCD;CAF;COG;GAB;CMR
MAD|Madagascar|FRA|.1|1|0|jungle|MDG
IDC|Indochina|FRA|.5|3|0|jungle|VNM;LAO;KHM
LON|London|GBR|14|8|0|city|GB:KEN,MDW,ESX,BNH,WSX,HAM,POR,STH,SRY,WND,MRT,WSM,KEC,HNS,EAL,HMF,RIC,LND,TWH,ENF,HRT,BNE,WFT,RDB,HAV,CAM,BEX,STN,MIK,BKM,HIL,BEN,LUT,HRW,CBF,BDF,CMD,ISL,PTE,LBH,SWK,CRY,LEW,HRY,KTT,NWM,GRE,HCK,BDG,OXF,WBK,WOK,BRC,WNM,SLG,RDG,NFK,SFK,ESS,SOS,THR,BRY,IOW,DOR,BMH,POL,DEV,TOB,PLY,CON,SOM,NSM,BST,SGC,BAS,WIL,SWD,GLS,IOS
SCO|Scotland and Ulster|GBR|4|2|0|hills|GB:SCB,DGY,CLK,STG,FAL,WLN,EDH,MLN,ELN,SAY,NAY,IVC,RFW,WDU,AGB,HLD,MRY,ABD,ABE,ANS,DND,PKN,FIF,ELS,ORK,ZET,NLK,EDU,GLG,ERW,EAY,SLK,DRY,STB,FER,DGN,ARM,NYM,LMV,CLR,MYL,LRN,CKF,NTA,BFS,NDN,ARD,DOW,MFT,OMH,CKT,CGV,BNB,ANT,LSB,BLY,BLA,CSR
MID|Northern England|GBR|10|6|0|hills|GBR;IMN
GIB|Gibraltar|GBR|0|.1|0|mountain|GIB
MLT|Malta|GBR|0|.1|0|city|MLT
CYP|Cyprus|GBR|0|.1|0|hills|CYP;CYN;ESB;WSB
EGY|Egypt|GBR|.5|2|0|desert|EGY
SUD|Sudan|GBR|.1|1|0|desert|SDN;SDS
PAL|Palestine and Iraq|GBR|.4|1|3|desert|ISR;PSX;JOR;IRQ;KWT
KEN|British East Africa|GBR|.3|2|0|plains|KEN;UGA;TZA;MWI
NIG|Nigeria and Gold Coast|GBR|.3|3|0|jungle|NGA;GHA;SLE;GMB
RSA|South Africa|GBR|1.5|2|0|plains|ZAF;LSO;SWZ;NAM;BWA;ZWE;ZMB
DEL|Northern India|GBR|1.5|9|0|plains|IN:LA,PB,RJ,GJ,HP,JK,UT,UP,HR,DL,CH,BR;PAK;NPL;KAS
BOM|Southern India|GBR|1|8|0|jungle|LKA;IN:AP,MH,GA,KA,KL,PY,TN,TG,OR,MP,CT,JH,DH
BUR|Burma and Bengal|GBR|.5|5|1|jungle|MMR;BGD;BTN;IND
MAL|Malaya and Singapore|GBR|.5|1|1|jungle|MYS;SGP;BRN
AUS|Australia|GBR|2|2|0|desert|AUS
NZL|New Zealand|GBR|.5|.5|0|hills|NZL
QUE|Eastern Canada|GBR|4|2|0|forest|CA:ON,QC,NB,NS,PE,NL
VAN|Western Canada|GBR|1|1|0|forest|CAN
NYC|New York and New England|USA|34|12|1|plains|US:PA,NY,VT,NH,ME,NJ,CT,RI,MA,DE,MD,DC,VA,WV
CHI|Great Lakes|USA|34|11|1|plains|US:MI,OH,IN,IL,WI,MN,IA,MO,ND,SD,NE,KS,KY
TEX|The South|USA|11|9|10|plains|US:TX,OK,AR,LA,MS,AL,FL,GA,SC,NC,TN
CAL|The West|USA|10|4|5|mountain|US:WA,ID,MT,OR,CA,NV,UT,WY,CO,AZ,NM
ALA|Alaska|USA|.1|.2|0|forest|US:AK
HAW|Hawaii|USA|.3|.2|0|hills|US:HI
PHI|Philippines|USA|.4|3|0|jungle|PHL
TOK|Tokyo|JAP|9|8|0|city|JP:02,03,04,05,06,07,08,09,10,11,12,13,14,15,16,17,18,19,20,22,01
OSA|Western Japan|JAP|6|7|0|hills|JPN
KOR|Korea|JAP|1|4|0|mountain|KOR;PRK
MAN|Manchuria|JAP|2.5|3|0|plains|CN:HL,JL,LN
TAI|Formosa|JAP|.3|1|0|mountain|TWN
PAC|Pacific Mandate|JAP|0|.1|0|jungle|FSM;PLW;MNP;MHL;GUM
PEK|Peking|CHN|1|9|0|plains|CN:HE,BJ,TJ,SX,SD
NAN|Nanking|CHN|3.5|10|0|plains|CN:JS,SH,ZJ,AH,JX,FJ
WUH|Wuhan|CHN|1.5|9|0|hills|CN:HB,HN,HA
CAN|Canton|CHN|1|8|0|jungle|CN:GD,GX,HI
CHU|Chungking|CHN|.8|8|0|mountain|CN:SC,CQ,GZ,YN
XIA|Xi'an|CHN|.3|4|0|mountain|CN:SN,GS,NX,QH
SIN|Sinkiang|CHN|.1|1|0|desert|CN:XJ
INM|Inner Mongolia|CHN|.1|1|0|desert|CN:NM
MOW|Moscow|SOV|10|10|0|forest|RU:MOW,MOS,SMO,BRY,KLU,TUL,RYA,VLA,IVA,YAR,KOS,TVE,ORL,KRS,BEL,VOR,LIP,TAM
LEN|Leningrad|SOV|4|4|0|forest|RU:LEN,SPE,PSK,NGR,KR,VLG
ARK|Arctic North|SOV|.4|1|0|forest|RU:MUR,ARK,NEN,KO
MIN|Belarus|SOV|.8|3|0|forest|BLR
KIE|Ukraine|SOV|4|8|0|plains|UA:74,18,32,30,05,68,35,71,53,51,48
DON|Donbas and Crimea|SOV|5|5|0|plains|UA:59,63,09,14,65,23,12,43,40
CAU|Caucasus|SOV|1.5|4|8|mountain|GEO;ARM;AZE;RU:KDA,KC,KB,SE,IN,CE,DA,STA,AD,ROS
VOL|Volga|SOV|2.5|5|1|plains|RU:SAR,AST,VGG,KL,PNZ,ULY,SAM,MO,CU,TA,NIZ,ME,KIR,UD
URA|Urals|SOV|3|4|0|hills|RU:SVE,PER,CHE,BA,ORE,KGN,TYU,KHM,YAN
KAZ|Central Asia|SOV|.6|4|1|desert|KAZ;KAB;UZB;TKM;KGZ;TJK
NOV|Western Siberia|SOV|1|2|0|forest|RU:OMS,NVS,ALT,AL,TOM,KEM,KK,KYA,TY
IRK|Lake Baikal|SOV|.4|1|0|forest|RU:IRK,BU,ZAB
YAK|Yakutia|SOV|.1|.2|0|forest|RU:SA,MAG,CHU,KAM
VLA|Far East|SOV|.5|1|0|forest|RUS
MIL|Northern Italy|ITA|7|5|0|plains|IT:AO,VB,VA,CO,SO,BZ,IM,CN,TO,RN,BL,UD,GO,TS,VE,PD,RO,FE,RA,FC,SP,GE,SV,AT,BG,BS,CR,MN,MI,LC,MB,LO,VC,PV,NO,AL,TN,VI,VR,TV,PC,PR,RE,MO,BO,PN,BI,MS,LU,PT,PO
ROM|Rome|ITA|2.2|5|0|hills|IT:PU,AN,MC,FM,AP,TE,PE,CH,CB,FG,LT,RM,VT,GR,LI,PI,SI,AR,FI,RI,TR,PG,FR,AQ,IS,CE,NA,AV,BN,SA,BT,BA,BR,LE,TA,MT,PZ,CS,KR,CZ,RC,VV;VAT;SMR
SIC|Sicily|ITA|.5|2|0|hills|IT:TP,ME,PA,AG,CL,RG,SR,CT,EN
SAR|Sardinia|ITA|.1|.5|0|hills|ITA
LBY|Libya|ITA|.1|.3|0|desert|LBY
SOM|Italian East Africa|ITA|.1|.5|0|desert|ERI;SOM;SOL
ETH|Ethiopia|ETH|.1|3|0|mountain|ETH;DJI
AUT|Austria|AUT|2|2|0|mountain|AUT;LIE
CZE|Bohemia|CZE|5|3|0|hills|CZE
SVK|Slovakia|CZE|.8|1|0|mountain|SVK;UA:21
HUN|Hungary|HUN|1.3|2|0|plains|HUN
ROU|Romania|ROU|1.2|4|4|plains|ROU;MDA;UA:77
YUG|Yugoslavia|YUG|1|4|0|mountain|SRB;HRV;BIH;SVN;MNE;MKD;KOS
BUL|Bulgaria|BUL|.5|2|0|hills|BGR
GRE|Greece|GRE|.6|2|0|mountain|GRC
ALB|Albania|ALB|.1|.5|0|mountain|ALB
TUR|Turkey|TUR|.8|5|0|mountain|TUR
SPA|Spain|SPA|2.5|7|0|hills|ESP;AND
POR|Portugal|POR|.5|2|0|hills|PRT
AGO|Angola|POR|.1|1|0|plains|AGO
MOZ|Mozambique|POR|.1|1|0|plains|MOZ
BEL|Belgium|BEL|4|2|0|plains|BEL;LUX
CGO|Belgian Congo|BEL|.4|2|0|jungle|COD;RWA;BDI
NED|Netherlands|NED|3|2|0|plains|NLD
INW|Sumatra and Java|NED|.5|8|5|jungle|ID:AC,SU,SB,RI,JA,SS,BE,LA,BB,KR,BT,JK,JB,JT,YO,JI,BA
INE|Borneo and New Guinea|NED|.2|2|3|jungle|IDN;TLS;PNG;SLB
SWI|Switzerland|SWI|2|1|0|mountain|CHE
DEN|Denmark|DEN|1.2|1|0|plains|DNK;FRO
ICE|Iceland|DEN|0|.1|0|mountain|ISL
GRL|Greenland|DEN|0|.1|0|mountain|GRL
NOR|Norway|NOR|.8|1|0|mountain|NOR;ALD
SWE|Sweden|SWE|2.5|2|0|forest|SWE
FIN|Finland|FIN|.8|1.5|0|forest|FIN
BAL|Baltic States|BAL|.7|2|0|forest|EST;LVA;LTU
IRL|Ireland|IRL|.4|1|0|hills|IRL
PER|Persia|PER|.3|4|4|mountain|IRN
AFG|Afghanistan|AFG|.1|2|0|mountain|AFG
ARA|Arabia|ARA|.1|1|1|desert|SAU;YEM;OMN;ARE;QAT;BHR
SIA|Siam|SIA|.3|3|0|jungle|THA
MON|Mongolia|MON|.1|.3|0|desert|MNG
TIB|Tibet|TIB|0|.5|0|mountain|CHN
MEX|Mexico|MEX|1|4|3|mountain|MEX
CEN|Central America|CAM|.2|2|0|jungle|GTM;BLZ;HND;SLV;NIC;CRI;PAN
CUB|Caribbean|CAR|.3|2|0|jungle|CUB;HTI;DOM;JAM;BHS;PRI
VEN|Venezuela and Colombia|VEN|.4|3|6|jungle|VEN;COL;GUY;SUR;FR:GF;TTO
AND|Andes|PRU|.4|3|1|mountain|PER;ECU;BOL
BRA|Brazil|BRA|1.5|8|0|jungle|BRA
ARG|Argentina and Chile|ARG|2|4|1|plains|ARG;CHL;URY;PRY;FLK`.trim().split('\n').map(l=>{const[id,name,o,ind,mp,oil,t,sp]=l.split('|');return{id,name,o,ind:+ind,mp:+mp,oil:+oil,t,sp}});
const LANES='LON-PAR LON-BRE LON-NED LON-BEL SCO-NOR SCO-IRL MID-IRL SCO-ICE ICE-GRL GRL-QUE ICE-NOR LON-GIB GIB-MOR GIB-SPA GIB-MLT GIB-ALG MLT-SIC MLT-LBY MLT-EGY CYP-EGY CYP-TUR CYP-SYR CYP-PAL GIB-POR BRE-MOR LYO-ALG LYO-COR COR-SAR COR-ROM SAR-SIC SAR-ROM SIC-ROM SIC-LBY SIC-ALG ROM-ALB ROM-GRE GRE-EGY GRE-TUR HAM-DEN DEN-SWE DEN-NOR HAM-NOR HAM-LON EPR-SWE FIN-BAL SWE-BAL SWE-SIL SWE-FIN LYO-MIL MIL-YUG SPA-MOR POR-BRA WAF-BRA NIG-BRA NIG-RSA GIB-WAF LON-QUE LON-NYC BRE-NYC POR-NYC NYC-CUB TEX-CUB TEX-MEX CUB-VEN CUB-CEN VAN-ALA CAL-HAW ALA-YAK ALA-HAW CAL-AND CHI-QUE HAW-PAC HAW-TOK HAW-PHI HAW-NZL PAC-PHI PAC-TOK PAC-INE PAC-AUS TOK-VLA OSA-KOR OSA-TAI OSA-NAN TAI-NAN TAI-CAN TAI-PHI PHI-INE PHI-IDC PHI-CAN MAL-INW MAL-INE INW-INE INW-AUS INE-AUS AUS-NZL AUS-RSA INW-BOM BOM-MAL BOM-ARA BOM-KEN BOM-SOM SOM-ARA EGY-ARA ETH-ARA KEN-MAD MOZ-MAD RSA-MAD MAD-BOM RSA-ARG IDC-MAL IDC-INW KOR-PEK MIN-BAL PER-ARA TUR-DON DON-ROU'.split(' ').map(x=>x.split('-'));
const W=3600,S=W/2/Math.PI,rad=Math.PI/180,my=la=>1.25*Math.log(Math.tan(Math.PI/4+.4*la*rad)),Y0=my(79);
const P=([x,y])=>[+(x*rad*S+W/2).toFixed(2),+((Y0-my(Math.max(-57,Math.min(83,y))))*S).toFixed(2)];
const g=JSON.parse(fs.readFileSync(IN)),spec={},ctry={};
R.forEach((r,i)=>r.sp.split(';').forEach(s=>{const[c,l]=s.split(':');if(l)l.split(',').forEach(p=>spec[c+'-'+p]??=i);else ctry[c]??=i}));
const used=new Set(),feats=[];
for(const f of g.features){const p=f.properties,i=spec[p.iso_3166_2]??ctry[p.adm0_a3];if(spec[p.iso_3166_2]!=null)used.add(p.iso_3166_2);if(i==null||!f.geometry)continue;
 // every island is its own feature, so specks can be dropped
 const ps=f.geometry.type=='Polygon'?[f.geometry.coordinates]:f.geometry.coordinates;
 feats.push({type:'Feature',properties:{i},geometry:{type:'MultiPolygon',coordinates:ps.map(q=>q.map(rg=>rg.map(P)))}})}
console.log('unmatched',Object.keys(spec).filter(k=>!used.has(k)).join(' '));
let t=ts.topology({r:{type:'FeatureCollection',features:feats}},2e5);
t=tsi.simplify(tsi.presimplify(t),.9);
const gs=t.objects.r.geometries,merged=R.map((_,i)=>{const m=gs.filter(x=>x.properties.i==i);if(!m.length)console.log('EMPTY',R[i].id);return tc.mergeArcs(t,m)});
merged.forEach((m,i)=>m.properties={i});
const t2={type:'Topology',arcs:t.arcs,transform:t.transform,objects:{r:{type:'GeometryCollection',geometries:merged}}};
const nb=tc.neighbors(t2.objects.r.geometries);
const area=r=>{let a=0;for(let i=0,j=r.length-1;i<r.length;j=i++)a+=(r[j][0]*r[i][1]-r[i][0]*r[j][1]);return Math.abs(a/2)};
const idx=Object.fromEntries(R.map((r,i)=>[r.id,i]));let pts=0;
const out=R.map((r,i)=>{let ps=tc.feature(t2,t2.objects.r.geometries[i]).geometry.coordinates.map(p=>({a:area(p[0]),p})).sort((a,b)=>b.a-a.a);
 const tiny=ps[0].a<8;ps=ps.filter((x,k)=>k<1||x.a>(tiny?.2:1.5)).slice(0,60);
 const c=polylabel([ps[0].p[0]],.5);const d=ps.map(x=>{pts+=x.p[0].length;let s='',px,py;x.p[0].slice(0,-1).forEach((q,k)=>{const a=Math.round(q[0]*10),b=Math.round(q[1]*10);if(k&&a==px&&b==py)return;s+=(k?'l'+(a-px)+' '+(b-py):'M'+a+' '+b);px=a;py=b});return s+'z'}).join('').replace(/ -/g,'-');
 return{id:r.id,name:r.name,o:r.o,ind:r.ind,mp:r.mp,oil:r.oil,t:r.t,x:Math.round(c[0]),y:Math.round(c[1]),n:nb[i].map(k=>R[k].id),s:[],d}});
for(const[a,b]of LANES){if(idx[a]==null||idx[b]==null){console.log('BAD',a,b);continue}const A=out[idx[a]],B=out[idx[b]];if(A.n.includes(b))continue;A.s.push(b);B.s.push(a)}
out.filter(r=>!r.n.length&&!r.s.length).forEach(r=>console.log('ISOLATED',r.id));
for(const r of out)if(r.n.length)process.stdout.write(r.id+':'+r.n.join(',')+(r.s.length?' ~'+r.s.join(','):'')+'  ');
fs.writeFileSync(OUT,'// Made by tools/buildmap.js from Natural Earth (public domain). Borders are 1936 ones, rounded to today\'s provinces.\n// d is drawn in tenths of a map unit. n: land neighbours. s: sea lanes.\nglobalThis.MAP={W:'+W+',H:'+Math.round((Y0-my(-57))*S)+',R:[\n'+out.map(r=>JSON.stringify(r)).join(',\n')+'\n]};\n');
console.log('\nregions',out.length,'points',pts,'bytes',fs.statSync(OUT).size);
