/* Woke Watch: findings shown as cards on the section pages that have no tile of their own on the overview.
   Each entry gets a share button on its card and a share image (card.html, share/<id>-<format>.jpg).
   Cards that repeat an overview finding share that tile's id and image instead.
   Needs common.js and tiles.js loaded first. R.SHARE_ITEMS = overview tiles + these, in that order. */
(function(){
  var R=window.WOKEWATCH; if(!R||!R.TILES) return;
  var S=R.SOURCES, RED='#A8432B', MID='#8B95A1', NAVY='#15171C';
  function add(k,name,url){ S[k]=[name,url]; }
  add('skrmetti','KFF: implications of the Skrmetti ruling','https://www.kff.org/lgbtq/what-are-the-implications-of-the-skrmetti-ruling-for-minors-access-to-gender-affirming-care/');
  add('bestcolleges','BestColleges: anti-DEI legislation tracker','https://www.bestcolleges.com/news/anti-dei-legislation-tracker/');
  add('jsm','Journal of Sexual Medicine 2025;22:645–651 (summary)','https://www.mims.com/vietnam/news-updates/topic/mental-health-issues-may-persist-after-gender-affirming-surgery');
  add('dhejne','Dhejne et al., PLOS ONE 2011','https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3043071/');
  add('ajp','American Journal of Psychiatry: correction, 2020','https://psychiatryonline.org/doi/10.1176/appi.ajp.2020.1778correction');
  add('finland','BMJ Mental Health, 2024: Finnish national registry study','https://mentalhealth.bmj.com/content/27/1/e300940');
  add('appleby','Appleby review for the UK government, July 2024','https://gov.uk/government/publications/review-of-suicides-and-gender-dysphoria-at-the-tavistock-and-portman-nhs-foundation-trust/review-of-suicides-and-gender-dysphoria-at-the-tavistock-and-portman-nhs-foundation-trust-independent-report');
  add('trevor','Nature Human Behaviour, 2024 (Trevor Project brief)','https://www.thetrevorproject.org/research-briefs/state-level-anti-transgender-laws-increase-past-year-suicide-attempts-among-transgender-and-non-binary-young-people-in-the-usa/');
  add('iryna','Carolina Journal: the lasting impact of Iryna Zarutska’s murder','https://www.carolinajournal.com/1-year-later-the-lasting-impact-of-iryna-zarutskas-murder/');

  var A=(R.data.academia||{}), M=A.majors||{}, O=M.roi||{};
  if(M.degrees_source) add('degrees',M.degrees_source_name||'NCES Digest of Education Statistics',M.degrees_source);
  if(M.pay_source) add('pay',M.pay_source_name||'Federal Reserve Bank of New York',M.pay_source);
  if(O.source) add('roi',(O.source_name||'FREOPP')+(O.programs?' ('+R.fmt(O.programs,0)+' programs)':''),O.source);
  function pick(list,name){ var r=(list||[]).filter(function(d){return d[0]===name;})[0]; return r?r[1]:null; }
  var gs=pick(M.degrees_2020_21,'Area, ethnic, cultural and gender studies'), eng=pick(M.degrees_2020_21,'Engineering');
  var pce=pick(M.early_career_pay,'Computer engineering'), pfl=pick(M.early_career_pay,'Foreign language');
  var m24=R.row('murder_change','US','2024');

  var EXTRA=[
    {id:'skrmetti',area:'gender',k:'Courts',fig:'6–3',cap:'United States v. Skrmetti (June 18, 2025) upholds Tennessee’s ban on medical transition for minors',src:['skrmetti']},
    {id:'antidei',area:'campus',k:'DEI laws',fig:'17',cap:'States with anti-DEI measures for public colleges (15 laws, 2 executive orders), May 2025',src:['bestcolleges']},
    {id:'surgery',area:'gender',k:'After surgery',fig:'25.4%',cap:'Of males with gender dysphoria had depression in the two years after surgery, against 11.5% of matched patients who did not have surgery. Anxiety: 12.8% against 2.6%. U.S., 107,583 patients, 2025',
     viz:function(){ return R.bars([25.4,11.5,12.8,2.6],['Depr. surgery','Depr. none','Anx. surgery','Anx. none'],[RED,MID,RED,MID],27,['25.4%','11.5%','12.8%','2.6%']); },src:['jsm']},
    {id:'sweden',area:'gender',k:'Sweden, 30 years',fig:'~19×',cap:'Suicide death rate of 324 people who had sex-reassignment surgery in Sweden (1973–2003), compared with the general population',src:['dhejne']},
    {id:'correction',area:'gender',k:'Corrected study',fig:'No advantage',cap:'A 2019 Swedish study claimed surgery reduced later mental-health treatment. The 2020 correction found no advantage of surgery for mood or anxiety visits, prescriptions, or hospitalization after suicide attempts',src:['ajp']},
    {id:'finland',area:'gender',k:'Finland, registry',fig:'2,083',cap:'Gender-referred young people followed up to 26 years against 16,643 controls. Medical transition did not appear to change suicide risk',src:['finland']},
    {id:'england',area:'gender',k:'England',fig:'5 and 7',cap:'Deaths in the three years before and after England restricted puberty blockers in 2020. The government’s adviser called the claimed surge in suicides unsupported',src:['appleby']},
    {id:'hhsreview',area:'gender',k:'U.S. review',fig:'Low quality',cap:'The 2025 federal evidence review’s rating of the evidence for medical transition in minors. It flagged significant risks and favored psychotherapy first',src:['hhs']},
    {id:'trevor',area:'gender',k:'The other side',fig:'7–72%',cap:'Estimated rise in self-reported suicide attempts among trans and nonbinary youth after state laws, from survey data, not deaths (2024 study)',src:['trevor']},
    {id:'hb307',area:'crime',k:'North Carolina',fig:'HB 307',cap:'Iryna Zarutska, 23, was stabbed to death on a Charlotte light-rail train in August 2025. Iryna’s Law (signed Oct 3, 2025) limits pretrial release for violent and repeat offenders',src:['iryna']}
  ];
  if(m24) EXTRA.push({id:'murder2024',area:'crime',k:'Homicide',fig:'−'+Math.abs(m24.value)+'%',cap:'Change in murders nationally in 2024 (FBI). Researchers also tie the 2020 spike to the pandemic and record gun sales',src:['fbi24']});
  if(gs&&eng) EXTRA.push({id:'degrees',area:'campus',k:'Degrees',fig:R.fmt(gs,0),cap:'Bachelor’s degrees in area, ethnic, cultural and gender studies, 2020–21, against '+R.fmt(eng,0)+' in engineering',
     viz:function(){ return R.bars([eng,gs],['Engineering','Gender & ethnic studies'],[MID,RED],eng,[R.fmt(eng,0),R.fmt(gs,0)]); },src:['degrees']});
  if(pce&&pfl) EXTRA.push({id:'pay',area:'campus',k:'Pay by major',fig:'$'+R.fmt(pfl,0),cap:'Early-career median pay for foreign-language graduates, against $'+R.fmt(pce,0)+' in computer engineering',
     viz:function(){ return R.bars([pce,pfl],['Computer engineering','Foreign language'],[MID,RED],pce,['$'+R.fmt(pce/1000,0)+'K','$'+R.fmt(pfl/1000,0)+'K']); },src:['pay']});
  if(O.bachelors_negative_pct!=null) EXTRA.push({id:'roi',area:'campus',k:'College value',fig:O.bachelors_negative_pct+'%',cap:'Of bachelor’s programs leave students worse off than not going to college at all',
     viz:function(){ return R.bars([O.bachelors_negative_pct],['Programs with a negative return'],[RED],100,[O.bachelors_negative_pct+'%']); },src:['roi']});

  R.EXTRA=EXTRA;
  R.SHARE_ITEMS=R.TILES.concat(EXTRA);
})();
