/* Woke Watch overview findings: one entry per tile, with its mini chart, sources and counterpoint.
   Shared by index.html (the dashboard) and card.html (the share-image template), so a shared image
   always shows the same figure, caption and chart as the site. Needs common.js loaded first. */
(function(){
  var R=window.WOKEWATCH;
  var NAVY='#15171C', MID='#8B95A1', SOFT='#C5CBD3', LINE='#E2E5E9', FAINT='#5A636E', RED='#A8432B';
  function t(x,y,txt,anchor){ return '<text x="'+x+'" y="'+y+'" font-size="9"'+(anchor?' text-anchor="'+anchor+'"':'')+' fill="'+FAINT+'" font-family="Archivo, Arial, sans-serif">'+txt+'</text>'; }

  /* ---------- mini visuals (SVG strings, viewBox 240x46) ---------- */
  function bars(vals, labels, colors, max, valLabels){
    max = max || Math.max.apply(null, vals.map(Math.abs));
    var n=vals.length, w=240/n, s='';
    vals.forEach(function(v,i){
      var h=Math.max(2, Math.abs(v)/max*(valLabels?20:28)), x=i*w+w*0.2, bw=w*0.6, c=colors[i];
      s+='<rect x="'+x.toFixed(1)+'" y="'+(32-h).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'" fill="'+c+'"/>';
      s+=t((x+bw/2).toFixed(1),44,labels[i],'middle');
      if(valLabels) s+='<text x="'+(x+bw/2).toFixed(1)+'" y="'+(30-h).toFixed(1)+'" font-size="9" font-weight="700" text-anchor="middle" fill="'+NAVY+'" font-family="Archivo, Arial, sans-serif">'+valLabels[i]+'</text>';
    });
    return '<svg viewBox="0 0 240 46" aria-hidden="true">'+s+'</svg>';
  }
  function squares(total, filled, color, hatched){
    var s='', size=9, gap=3, perRow=Math.floor(240/(size+gap));
    for(var i=0;i<total;i++){
      var x=(i%perRow)*(size+gap), y=Math.floor(i/perRow)*(size+gap)+4;
      var fill = i<filled ? color : LINE;
      if(hatched && i>=filled-hatched && i<filled) fill='url(#hatch)';
      s+='<rect x="'+x+'" y="'+y+'" width="'+size+'" height="'+size+'" fill="'+fill+'"/>';
    }
    return '<svg viewBox="0 0 240 46" aria-hidden="true">'+s+'</svg>';
  }
  function progress(frac, label, color){
    return '<svg viewBox="0 0 240 46" aria-hidden="true"><rect x="0" y="12" width="240" height="14" fill="'+LINE+'"/><rect x="0" y="12" width="'+(240*frac).toFixed(1)+'" height="14" fill="'+color+'"/>'+t(0,44,label)+'</svg>';
  }
  function timeline(la, lb){
    return '<svg viewBox="0 0 240 46" aria-hidden="true"><rect x="8" y="15" width="224" height="6" fill="'+SOFT+'"/><circle cx="8" cy="18" r="6" fill="'+NAVY+'"/><circle cx="232" cy="18" r="7" fill="'+RED+'"/>'+t(2,42,la)+t(238,42,lb,'end')+'</svg>';
  }
  function num(id,period){ var r=period?R.row(id,'US',period):R.latest(id); return r?r.value:null; }
  function caNum(id){ var r=R.latest(id,'CA'); return r?r.value:null; }

  /* ---------- sources ---------- */
  var S={
    langbert16:['Langbert, Quain & Klein, Econ Journal Watch (2016): faculty voter registration at 40 leading universities','https://econjwatch.org/articles/faculty-voter-registration-in-economics-history-journalism-communications-law-and-psychology'],
    langbert18:['Langbert, Academic Questions (2018): faculty at 51 elite liberal arts colleges','https://academicquestions.org/homogenous-the-political-affiliations-of-elite-liberal-arts-college-faculty/'],
    fire:['FIRE 2026 College Free Speech Rankings','https://rankings.thefire.org/rank'],
    sffa:['NAICU: Supreme Court rules on race-conscious admissions (SFFA v. Harvard / UNC)','https://naicu.edu/news-events/washington-update/2023/july-7/supreme-court-guts-college-affirmative-action-programs'],
    hbr:['Dobbin & Kalev, “Why Diversity Programs Fail,” Harvard Business Review (2016)','https://ofew.berkeley.edu/sites/default/files/why_diversity_programs_fail_dobbin_kalev.pdf'],
    ames:['Dechert: Supreme Court unanimously rejects heightened standard (Ames v. Ohio)','https://www.dechert.com/knowledge/onpoint/2025/6/supreme-court-unanimously-rejects-heightened-pleading-requiremen.html'],
    bud:['NBC News: Bud Light sales plunged after boycott, company reveals','https://www.nbcnews.com/business/business-news/bud-light-sales-plunged-boycott-campaign-transgender-influencer-compan-rcna97944'],
    target:['Associated Press: Target posts weak sales, hurt by reaction to Pride merchandise and inflation','https://www.news4jax.com/business/2023/08/16/target-posts-weak-sales-in-2q-hurt-by-negative-reaction-to-pride-merchandise-inflation/'],
    cass:['New Statesman: the Cass Review into children’s gender care (Apr 2024)','https://www.newstatesman.com/politics/health/2024/04/the-cass-review-into-childrens-gender-care-should-shame-us-all'],
    hhs:['KFF: the 2025 HHS report on pediatric gender dysphoria','https://www.kff.org/lgbtq/u-s-department-of-health-and-human-services-report-on-pediatric-gender-dysphoria-and-gender-conversion-efforts/'],
    kff:['KFF: implications of the Skrmetti ruling','https://www.kff.org/lgbtq/what-are-the-implications-of-the-skrmetti-ruling-for-minors-access-to-gender-affirming-care/'],
    kffTrack:['KFF gender-affirming care policy tracker','https://www.kff.org/other/dashboard/gender-affirming-care-policy-tracker/'],
    ncaa:['NPR: NCAA limits women’s competition to athletes assigned female at birth','https://www.stlpr.org/npr/2025-02-06/ncaa-bars-transgender-athletes-from-womens-sports-after-trump-order'],
    mcnabb:['Carolina Journal: Payton McNabb testifies to Congress','https://www.carolinajournal.com/mcnabb-testifies-before-doge-subcommittee/'],
    pew:['Pew Research Center: what we know about the increase in U.S. murders in 2020','https://pewresearch.org/short-reads/2021/10/27/what-we-know-about-the-increase-in-u-s-murders-in-2020/'],
    fbi24:['PBS NewsHour: murders dropped nearly 15% in 2024, FBI data shows','https://www.pbs.org/newshour/nation/murders-dropped-nearly-15-last-year-fbi-data-shows'],
    ccj:['Council on Criminal Justice: crime trends in U.S. cities, year-end 2025','https://counciloncj.org/crime-trends-in-u-s-cities-year-end-2025-update/'],
    prop36:['KQED: Proposition 36 results (AP)','https://kqed.org/elections/results/california/proposition-36'],
    prop36cbs:['CBS Sacramento: what Proposition 36 does','https://www.cbsnews.com/amp/sacramento/news/california-proposition-36-increase-penalties-drug-theft-crimes-2024-election'],
    boudin:['2022 San Francisco District Attorney recall election (certified results)','https://en.wikipedia.org/wiki/2022_San_Francisco_District_Attorney_recall_election'],
    waukesha:['WPR: Darrell Brooks Jr. sentenced for the Waukesha parade attack','https://www.wpr.org/justice/darrell-brooks-jr-waukesha-parade-sentenced-multiple-life-sentences'],
    bail:['CBS 58: Milwaukee DA explains the low bail','https://cbs58.com/news/this-is-your-deepest-fear-milwaukee-da-explains-mistakes-that-led-to-waukesha-suspects-low-bail'],
    gallup:['Axios on Gallup: media trust hits new low (Oct 2025)','https://www.axios.com/2025/10/02/media-trust-new-low'],
    newsroom:['Mediaite on the Syracuse Newhouse “American Journalist” survey (2022)','https://www.mediaite.com/news/study-finds-that-just-3-4-of-american-journalists-are-republicans/'],
    bennet:['NBC News: New York Times opinion editor resigns amid fallout over op-ed','https://www.nbcnews.com/news/us-news/new-york-times-opinion-editor-resigns-amid-fallout-over-op-n1227081']
  };

  var A=R.data.academia||{top:{}}, FS=(A.top&&A.top.free_speech)||{national_stats:{}}, NS=FS.national_stats||{};
  var SD=NS.shouting_down_acceptable_at_least_rarely_pct||71, BE=NS.blocking_entry_acceptable_at_least_rarely_pct||54, VI=NS.violence_acceptable_at_least_rarely_pct||34;

  /* ---------- tiles ---------- */
  var TILES=[
    {id:'faculty',area:'campus',k:'Faculty',fig:'11.5 : 1',cap:'Registered Democrats per Republican among professors at 40 leading universities',
     viz:function(){return bars([11.5,33.5,20,17.4],['All 5 fields','History','Journalism','Psychology'],[NAVY,RED,RED,RED],35,['11.5','33.5','20','17.4']);},
     title:'One side of the debate in the faculty lounge',
     body:['11.5 to 1: registered Democrats to Republicans among 7,243 professors at 40 leading universities (3,623 to 314), used here as a measure of viewpoint range. In history the ratio was 33.5 to 1; in journalism, 20 to 1. Students in these departments are taught almost entirely from one side of the debate.','At 39% of elite liberal arts colleges (20 of 51), a 2018 follow-up found effectively no Republican professors. Students there had no faculty from the other side to learn from.'],
     facts:[['All five fields','11.5 : 1'],['History','33.5 : 1'],['Journalism and communications','20 : 1'],['Psychology','17.4 : 1'],['Elite liberal arts colleges with effectively no Republicans','20 of 51']],
     crit:'Party registration is a rough proxy for what is taught, and many professors are not registered with either party. Economics was the most balanced field at 4.5 to 1.',
     src:['langbert16','langbert18'],page:'academia.html'},
    {id:'speech',area:'campus',k:'Free speech',fig:SD+'%',cap:'Of college students who say shouting down a campus speaker is acceptable at least rarely',
     viz:function(){return bars([SD,BE,VI],['Shouting down','Blocking entry','Violence'],[RED,RED,RED],100,[SD+'%',BE+'%',VI+'%']);},
     title:'Students who would silence a speaker',
     body:[SD+'% of college students said shouting down a speaker to stop them talking is acceptable at least rarely. '+BE+'% said the same of blocking other students from attending a talk, and '+VI+'% said the same of using violence. FIRE surveyed 68,510 undergraduates at 257 schools in 2025 for its 2026 rankings.','Columbia and Barnard ranked last of 257. Harvard ranked 245th.'],
     facts:[['Shouting down a speaker',SD+'%'],['Blocking entry to a talk',BE+'%'],['Using violence',VI+'%'],['Columbia / Barnard rank','256 / 257 of 257']],
     crit:'FIRE is a free-speech advocacy group, and the figures are self-reported survey answers, not counts of incidents.',
     src:['fire'],page:'academia.html'},
    {id:'sffa',area:'campus',k:'Admissions',fig:'6–3',cap:'Supreme Court strikes down race-conscious admissions at Harvard and UNC, June 29, 2023',
     viz:function(){return squares(9,6,NAVY);},
     title:'Racial preferences ruled unconstitutional',
     body:['Applicants to Harvard and the University of North Carolina were judged in part by race. In Students for Fair Admissions v. Harvard and v. University of North Carolina, the Supreme Court ruled 6–3 that both programs violated the Equal Protection Clause, finding their goals too vague to review, harmful to some applicants, and without an end point.','The classes that entered in fall 2025 were among the first chosen without racial preferences. The Campus page shows their makeup.'],
     facts:[['Decision','June 29, 2023'],['Vote','6–3'],['Schools','Harvard, UNC']],
     crit:'Supporters of the programs say they widened opportunity; the ruling still allows applicants to write about how race affected their lives.',
     src:['sffa'],page:'academia.html'},
    {id:'training',area:'work',k:'DEI training',fig:'−9%',cap:'Black women in management, five years after firms made diversity training mandatory',
     viz:function(){return bars([-9,-4.5,11],['Black women','Asian Am.','Voluntary*'],[RED,RED,NAVY],12,['−9%','−4–5%','+9–13%']);},
     title:'Mandatory diversity training, fewer Black women managers',
     body:['Five years after companies made diversity training mandatory, the share of Black women in management had fallen 9% on average, and of Asian-American men and women 4–5%. Harvard sociologist Frank Dobbin and Tel Aviv University’s Alexandra Kalev tracked more than 800 U.S. firms over three decades.','Formal grievance systems had a similar effect: managerial ranks of white women and most minority groups fell 3–11% five years after they were adopted.'],
     facts:[['Black women in management, mandatory training','−9%'],['Asian-American managers','−4% to −5%'],['*Voluntary training: Black, Hispanic and Asian-American men','+9% to +13%'],['Firms studied','800+']],
     crit:'Dobbin and Kalev object to compulsion and blame, not to diversity as a goal. Their figures for voluntary programs are listed above.',
     src:['hbr']},
    {id:'ames',area:'work',k:'Courts',fig:'9–0',cap:'Ames v. Ohio (June 5, 2025): one legal standard for every employee claiming discrimination',
     viz:function(){return squares(9,9,NAVY);},
     title:'No extra hurdle for majority-group workers',
     body:['Workers from a majority group, such as straight or white employees, faced a higher bar to bring a discrimination claim in several federal appeals courts: they had to show extra “background circumstances” before the case could proceed. The Supreme Court struck that rule down 9–0.','Writing for the Court, Justice Ketanji Brown Jackson said Title VII protects “any individual” and does not allow special requirements for majority-group plaintiffs alone.'],
     facts:[['Decided','June 5, 2025'],['Vote','9–0'],['Author','Justice Jackson']],
     crit:'The ruling changes what a worker must show to bring a case, not who wins it.',
     src:['ames'],page:'dei.html'},
    {id:'bud',area:'work',k:'Business',fig:'−10.5%',cap:'Anheuser-Busch InBev U.S. revenue, April–June 2023, after the Bud Light campaign backlash',
     viz:function(){return bars([10.5],['U.S. revenue, Q2 2023'],[RED],12,['−10.5%']);},
     title:'Bud Light revenue falls after a boycott',
     body:['Anheuser-Busch InBev’s U.S. revenue fell 10.5% in the second quarter of 2023, after Bud Light’s promotion with a transgender influencer set off a boycott. The company attributed the fall mainly to lower Bud Light volume.','Bud Light, the best-selling beer in the United States for more than two decades, fell to No. 2 behind Modelo Especial in June 2023.'],
     facts:[['U.S. revenue, Q2 2023','−10.5%'],['Bud Light rank, June 2023','No. 2 (behind Modelo)']],
     crit:'A boycott measures customer reaction to a marketing choice, not the effect of any law or policy.',
     src:['bud'],page:'media.html'},
    {id:'target',area:'work',k:'Retail',fig:'−5.4%',cap:'Target comparable sales, Q2 2023: its first quarterly drop in six years',
     viz:function(){return bars([5.4],['Comparable sales, Q2 2023'],[RED],7,['−5.4%']);},
     title:'Target’s first sales drop in six years',
     body:['Target’s comparable sales fell 5.4% in the second quarter of 2023, its first quarterly sales drop in six years. Executives listed the negative reaction to its Pride merchandise among the reasons.'],
     facts:[['Comparable sales, Q2 2023','−5.4%'],['Last quarterly drop before this','Six years earlier']],
     crit:'Target said it could not measure how much the Pride reaction cost, and also blamed inflation, high interest rates and shoppers spending on experiences.',
     src:['target'],page:'media.html'},
    {id:'cass',area:'gender',k:'Medicine',fig:'“Weak”',cap:'England’s Cass Review on the evidence for medical transition in minors, April 2024',
     viz:function(){return timeline('2020 · review ordered','Apr 2024 · final report');},
     title:'“An area of remarkably weak evidence”',
     body:['Minors were treated medically for gender-related distress on what the independent review commissioned by England’s National Health Service called “an area of remarkably weak evidence.” It found “no good evidence on the long-term outcomes of interventions to manage gender-related distress.”','A 2025 U.S. federal evidence review also rated the evidence for medical transition in minors as low quality and favored psychotherapy first.'],
     facts:[['Commissioned','2020, by NHS England'],['Final report','April 2024']],
     crit:'Major U.S. medical associations, including the American Academy of Pediatrics, still support access to this care and have criticized the reviews’ methods.',
     src:['cass','hhs'],page:'dei.html'},
    {id:'minors',area:'gender',k:'Minors',fig:'27',cap:'States that limit medical gender transition for minors',
     viz:function(){return squares(50,27,NAVY,2);},
     title:'Limits on medical transition for minors',
     body:['By June 2025, 27 states had enacted limits on medical transition for minors; 25 are in effect, while Montana’s and Arkansas’s are blocked by courts (hatched). In United States v. Skrmetti (June 18, 2025) the Supreme Court upheld Tennessee’s law 6–3.'],
     facts:[['States with laws','27'],['In effect','25'],['Skrmetti vote','6–3']],
     crit:'Supporters of these treatments say the laws take decisions away from families and doctors.',
     src:['kff','kffTrack'],page:'dei.html'},
    {id:'sports',area:'gender',k:'Women’s sports',fig:'500,000+',cap:'NCAA athletes. Until Feb 6, 2025, women among them could face male-born competitors in women’s events',
     viz:function(){return timeline('Before · case-by-case rules','Feb 6, 2025 · NCAA rule');},
     title:'Injured in a women’s game',
     body:['Payton McNabb, a North Carolina high-school volleyball player, suffered a brain injury in 2022 when a ball spiked by a transgender opponent hit her in the face. She has never played again. She testified to Congress in May 2025.','Until February 6, 2025, eligibility for NCAA women’s events was decided under case-by-case rules. On that date the NCAA limited women’s competition to athletes assigned female at birth, for its more than 500,000 athletes.'],
     facts:[['NCAA rule change','Feb 6, 2025'],['NCAA athletes covered','500,000+'],['Transgender athletes cited by the NCAA president','About 10']],
     crit:'The NCAA president had put the number of transgender athletes at about 10. For the women who lost a race, a podium or their health, the number was not the point.',
     src:['ncaa','mcnabb'],page:'memorial.html'},
    {id:'murder2020',area:'crime',k:'Homicide',fig:'+29%',cap:'Rise in U.S. murders in 2020, the largest one-year increase on record',
     viz:function(){return bars([num('murders','2019')||16669,num('murders','2020')||21570],['2019','2020'],[MID,RED],23000,['16,669','21,570']);},
     title:'2020: the largest one-year rise in murder on record',
     body:['21,570 people were murdered in the United States in 2020, up 29% from 16,669 in 2019, the largest single-year increase since national records began (FBI). The rise came in the year of calls to defund the police after George Floyd’s death.'],
     facts:[['Murders, 2019','16,669'],['Murders, 2020','21,570'],['Change','+29%']],
     crit:'Murder fell nearly 15% in 2024 (FBI) and 21% in large cities in 2025. Researchers also point to the pandemic and a surge in gun sales as causes of the 2020 rise.',
     src:['pew','fbi24','ccj'],page:'crime.html'},
    {id:'prop36',area:'crime',k:'California',fig:(caNum('ca_prop36_yes')||68.5)+'%',cap:'Of California voters backed Prop 36 in 2024, rolling back much of the 2014 Prop 47',
     viz:function(){return progress((caNum('ca_prop36_yes')||68.5)/100,'Yes 68.5% · No 31.4%',NAVY);},
     title:'California reverses Proposition 47',
     body:['68.5% of California voters approved Proposition 36 in November 2024. Proposition 47 (2014) had raised the felony theft threshold to $950 and reduced some drug crimes to misdemeanors. Prop 36 which makes repeat theft a felony again and creates a treatment-mandated felony for some drug possession.'],
     facts:[['Prop 36, yes','68.5%'],['Prop 36, no','31.4%'],['Prop 47 theft threshold','$950']],
     crit:'The state’s Legislative Analyst projected Prop 36 would add a few thousand prisoners and cost tens to hundreds of millions of dollars a year.',
     src:['prop36','prop36cbs'],page:'crime.html'},
    {id:'boudin',area:'crime',k:'San Francisco',fig:'55%',cap:'Of San Francisco voters recalled District Attorney Chesa Boudin, June 2022',
     viz:function(){return progress(0.5503,'Yes 55.0% · No 45.0% (certified)',NAVY);},
     title:'San Francisco recalls its district attorney',
     body:['San Francisco voters recalled District Attorney Chesa Boudin on June 7, 2022, by 55.0% to 45.0% (122,588 to 100,177).'],
     facts:[['Recall, yes','55.03%'],['Recall, no','44.97%'],['Date','June 7, 2022']],
     crit:'A recall shows what voters thought of a prosecutor, not by itself what his policies did to crime.',
     src:['boudin'],page:'crime.html'},
    {id:'waukesha',area:'crime',k:'Bail',fig:'$1,000',cap:'Bail that freed the driver days before he killed six people, including an 8-year-old, at the Waukesha parade, November 2021',
     viz:function(){return squares(6,6,RED);},
     title:'Waukesha: six killed after a $1,000 bail',
     body:['Six people were killed, including 8-year-old Jackson Sparks, when Darrell Brooks Jr. drove through the Waukesha, Wisconsin, Christmas parade on November 21, 2021. Days earlier he had been released on $1,000 cash bail in a case where he was accused of trying to run down the mother of his child.','He was convicted on six counts of first-degree intentional homicide and sentenced to six consecutive life terms on November 16, 2022.'],
     facts:[['Killed','6'],['Bail posted','$1,000 cash'],['Sentence','Six consecutive life terms']],
     crit:'Milwaukee County DA John Chisholm called the bail “inappropriately low” and blamed an error by an assistant prosecutor rather than office policy.',
     src:['waukesha','bail'],page:'memorial.html'},
    {id:'trust',area:'media',k:'Trust',fig:(num('media_trust','2025')||28)+'%',cap:'Of Americans trust the mass media, a record low (Gallup, 2025)',
     viz:function(){return bars([68,28],['1972','2025'],[MID,RED],70,['68%','28%']);},
     title:'Trust in the news at a record low',
     body:['28% of Americans told Gallup in 2025 that they trust the mass media a great deal or a fair amount, a record low for the third year running. In 1972 it was 68%.'],
     facts:[['1972','68%'],['2025','28%'],['Republicans, 2025','8%'],['Independents, 2025','27%'],['Democrats, 2025','51%']],
     crit:'Trust has fallen across the spectrum and over five decades, so it has many causes besides newsroom ideology.',
     src:['gallup'],page:'media.html'},
    {id:'newsroom',area:'media',k:'Newsrooms',fig:'3.4%',cap:'Of U.S. journalists identify as Republicans (2022), down from 25.7% in 1971',
     viz:function(){return bars([25.7,18,7.1,3.4],['1971','2002','2013','2022'],[MID,MID,MID,RED],27,['25.7%','18%','7.1%','3.4%']);},
     title:'One outlook in the newsroom',
     body:['3.4% of U.S. journalists identified as Republicans in a 2022 Syracuse University survey of 1,600 journalists, against 36.4% Democrats and 51.7% independents. In 1971, 25.7% were Republicans. Party identity is used here as a measure of viewpoint range, not as a judgment of either party.','When one outlook dominates a newsroom, it shapes what counts as news and which views are fit to print.'],
     facts:[['Republicans, 1971','25.7%'],['Republicans, 2022','3.4%'],['Democrats, 2022','36.4%'],['Independents, 2022','51.7%']],
     crit:'Most journalists call themselves independents, and party identity does not by itself show bias in coverage.',
     src:['newsroom'],page:'media.html'},
    {id:'bennet',area:'media',k:'Op-eds',fig:'4 days',cap:'From an op-ed in The New York Times to the resignation of the editor who ran it, June 2020',
     viz:function(){return timeline('Wed Jun 3 · op-ed runs','Sun Jun 7 · editor out');},
     title:'An op-ed, a staff revolt, a resignation',
     body:['Four days after The New York Times ran an op-ed calling for the military to quell violent riots, editorial page editor James Bennet resigned. The op-ed, “Send in the Troops,” by a U.S. senator, ran on June 3, 2020. Staff publicly protested that it endangered Black colleagues, the Times said it did not meet its standards, and Bennet resigned on June 7.'],
     facts:[['Op-ed published','June 3, 2020'],['Editor resigns','June 7, 2020']],
     crit:'The Times said the problem was a rushed editing process, and Bennet reportedly told staff he had not read the piece before it ran.',
     src:['bennet'],page:'media.html'}
  ];

  R.TILES=TILES; R.SOURCES=S;
})();
