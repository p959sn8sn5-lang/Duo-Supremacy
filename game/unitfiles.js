// Which picture file each realistic unit is in. Made by realistic-units/source/files.py, do not edit by hand.
'use strict';
globalThis.UNITFILES = {}; for (const [n, l] of Object.entries({
  buildart: 'nport nref oref oaa oport oplant nair osilo oair nlab naa orail nfuel olab ncoast nplant ofuel ofort nfort ocoast nsilo nwall nrail owall',
  realmid: 'ualpini2 36par ufrab2 36aag 36bom 36gat upluton ub29 uftiger ujapb1 uchnb1 50bom ubrab1 uspit 36fig ualpini 36eng uuhlan 36att 36roc 50art uchnb2 ufrab1 36inf 36lig 50inf ugbrb1 usovb1 uyugb1 uindb1 36ifv 36sco ucanon75 uspab1 36art 36mor 50gat 36mar utiger 36tan uaulb1 uindb2 uuhlan2 usovb2 ut34 36hvy uitab1 uitab2 upolb2 36atg 50tan ujapb2 ugbrb2 ujade 36sni 50tde 36ff 36tde upolb1 36dd 36am uyamato 36ca 36bb 36cv uusab1 uusab2 ugerb2 36sub ugerb1',
  realart: '2par 2spf 2gat 2sam ualpini3 ub52 2mis 2rdr 2bom uspirit 2dro uturb3 2art uindb3 2eng uchnb3 2hel 2att ugbrb3 ufrab3 2gsh 2inf 2sfi ujapb3 2roc ucaesar 2mor 2fig 2mar usovb3 2sco 50fig umdragon utyphoon usafb3 uuhlan3 2ifv uharrier 2cvd uusab4 2tde uitab3 upolb3 2tan uleopard2 2usv 2sni uleopard ut62 ut90 2ddg 2ff ukrnb3 umikasa umusashi uraijin 2am 2cv uusab3 2uuv 2ssn ugerb3',
  real1: 'a1tra uchx1 uatn1b uspt1 uprx1 ugrm1 urma1 a1hop uaxm1 uctg1b umya1 uctg1 uklg1 umcd1b umgd1 ugls1b a1ele ugls1 umcd1 uspt1b ukmt1b a1swo uksh1 umgd1b a1qui a1tri uatn1 a1bow a1cav a1ram uprx1b uxng1 uscy1 uqin1 a1sct unum1 a1cat uqin1b a1cha ukmt1 urma1b',
  real2: 'a2cog uklg2 a2lon unrs2 uspt2 ukmr2 urma2b uesp2b umcd2 a2maa unrs2b a2hal ufrk2b uctg2b ugls2b uaxm2 umgd2b uchx2 ukhl2b uksh2 uprx2 a2kni umgd2 umli2 uotm2 urma2 uesp2 ufrk2 ugls2 ugrm2 uplc2 urus2 uatn2b uazt2 uymt2b umya2 uqin2b uscy2 uspt2b uinc2 uctg2 ueng2 urus2b unum2 a2ser uprx2b ukhl2 umcd2b uqin2 a2gal ukmt2b uxng2 uymt2 a2xbo ukmt2 umgl2 a2har a2tre ueng2b umgl2b a2bbd uatn2 uotm2b',
  real3: 'a3crv uusx3b undl3 a3fri uatn3 uctg3 a3sol ueng3 unrs3b a3gln uesp3b urma3 a3pik uesp3 ugrm3 umcd3b ufrk3 urus3b uymt3b ukmr3 umgd3b uplc3 umcd3 umgl3 uxng3 uscy3 uqin3 upss3 a3gre uprx3b a3cui uymt3 uazt3 urus3 uhbs3 uotm3b a3hus a3mus ukhl3 unrs3 uatn3b ukmt3 a3can ufrk3b uspt3b uchx3 uqin3b ueng3b uklg3 umgl3b umli3 uusx3 uctg3b uinc3 uotm3 ugls3 uksh3 ukhl3b uaxm3 uprx3 umgd3 uspt3 umya3 a3dra ukmt3b a3mor3 unum3 urma3b ugls3b',
  real4: 'a4bal umya4 uatn4b uinc4 a4stf uqin4b umgl4 a4lan ukhl4 umgd4 uplc4 uotm4 a4bip uymt4b ufrk4b uctg4b a4lin urus4b ueng4 urus4 urma4b uprx4 uscy4 ugls4b unum4 uazt4 ukmt4b a4mgu umgl4b uprx4b upss4 uspt4 uusx4b a4how ufrk4 urma4 umgd4b uusx4 uaxm4 ukmt4 a4aca a4rif ugls4 unrs4 uesp4 ugrm4 umcd4 uqin4 uxng4 a4fgu umli4 uhbs4 uklg4 uymt4 ukhl4b uctg4 ueng4b umcd4b unrs4b uspt4b a4iro uatn4 uchx4 ukmr4 uksh4 a4dre undl4 a4tor uotm4b uesp4b',
  oldbuild: 'aport alab aaa afuel acoast aplant afort awall aref aair arail',
  realfut: 'undlb5 99mis ugbrb5 uchnb4 99par ujapb5 99wlk 99eng uchnb5 ueafb5 usoleil uturb5 99art unoub5 uwalker ubrab4 ualpini5 30swm 99att 99rbt ualpini4 umexb5 99bom ufrab5 uskyd uuhlan4 99las 99gat uindb5 ufrab4 99spf ugbrb4 ustarfall utempest uuhlan5 ulumiere uryujin uindb4 99inf 99sni 30inf 99hel 99rdr 99gsh 30fig uexcalibur uwaub5 99fig usovb4 ujapb4 uswarmd uaulb5 uusab5 uegtb5 uitab4 99dro uitab5 ubear 30dog unoub4 utitan 99osf unightfall 30ugt usovb5 30art 99roc 99tan 99mor 99sco uwolf upolb5 30tde 30tan 99ifv 99mar ugerb5 uidnb5 ugerb4 upolb4'
})) for (const k of l.split(' ')) UNITFILES[k] = n;
// Marching steps and the fallen: unit~1, unit~2 and unit~d are in these files.
for (const [n, f, l] of [
  ['step1', '12d', 'a1bow a1cav a1cha a1ele a1hop a1sct a1swo uatn1b uaxm1 uchx1 uctg1 uctg1b ugls1 ugls1b ugrm1 uklg1 ukmt1 ukmt1b uksh1 umcd1 umcd1b umgd1 umgd1b umya1 unum1 uprx1 uprx1b uqin1 uqin1b urma1 urma1b uscy1 uspt1 uspt1b uxng1'],
  ['step1', '12', 'a1qui a1tra a1tri uatn1'],
  ['step2', '12', 'a2gal a2lon uatn2 uklg2 ukmt2b unrs2 uqin2b'],
  ['step2', '12d', 'a2hal a2har a2kni a2maa a2ser a2xbo uatn2b uaxm2 uazt2 uchx2 uctg2 uctg2b ueng2 ueng2b uesp2 uesp2b ufrk2 ufrk2b ugls2 ugls2b ugrm2 uinc2 ukhl2 ukhl2b ukmr2 ukmt2 uksh2 umcd2 umcd2b umgd2 umgd2b umgl2 umgl2b umli2 umya2 unrs2b unum2 uotm2 uplc2 uprx2 uprx2b uqin2 urma2 urma2b urus2 urus2b uscy2 uspt2 uspt2b uxng2 uymt2 uymt2b'],
  ['step3', '12d', 'a3cui a3dra a3gre a3hus a3mus a3pik uatn3b uaxm3 uazt3 uchx3 uctg3b ueng3b uesp3 ufrk3 ufrk3b ugls3 ugls3b ugrm3 uhbs3 uinc3 ukhl3 ukhl3b uklg3 ukmr3 ukmt3 ukmt3b uksh3 umcd3 umcd3b umgd3 umgd3b umgl3 umli3 umya3 unrs3 unum3 uotm3 uplc3 uprx3 uprx3b upss3 uqin3 uqin3b urma3 urus3 urus3b uscy3 uspt3 uspt3b uusx3 uxng3 uymt3'],
  ['step3', '12', 'unrs3b uotm3b uymt3b'],
  ['step4', '12d', 'a4lan a4lin a4rif uaxm4 ueng4 uesp4 ufrk4 ugls4 ugls4b uhbs4 ukhl4 ukhl4b ukmt4 umcd4 umcd4b umgd4 umgd4b umgl4 umgl4b umli4 unrs4 unum4 uotm4 uplc4 uprx4 uprx4b upss4 uqin4 urma4 urma4b urus4 uscy4 uspt4 uusx4 uusx4b uxng4 uymt4'],
  ['stepmid', '12d', '36att 36eng 36inf 36par 36sni 50inf ualpini ualpini2 uaulb1 uchnb1 uchnb2 ufrab1 ufrab2 ugbrb1 uindb1 uitab1 uitab2 uuhlan uyugb1'],
  ['stepmid', '12', '36mar uindb2'],
  ['stepreal', '12d', '2att 2eng 2inf 2mor 2par 2sni 2spf ualpini3 uchnb3 ufrab3 ugbrb3'],
  ['stepfut', '12d', '30dog 30inf 99att 99inf 99par 99rbt 99sni 99spf ualpini4 ualpini5 uchnb4 uchnb5 ufrab4 ufrab5 ugbrb4 ugbrb5 unoub4 unoub5 uuhlan4'],
  ['stepfut', '12', '99eng 99wlk uindb4 uindb5 ujapb5 uwalker'],
]) for (const k of l.split(' ')) for (const s of f) UNITFILES[k + '~' + s] = n;
