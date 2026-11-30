/* Woke Watch shared page code: header, nav, region picker, state selector, data helpers, map, memorial ticker, intro. */
(function(){
  var D = window.WOKEWATCH_DATA || {metrics:[],latest:{},state_policies:{},memorial:{cases:[]},manifest:{}};
  var STATES = {US:'Nationwide',AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',DC:'District of Columbia',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming'};
  var GRID = {AK:[0,0],ME:[0,10],WI:[1,5],VT:[1,9],NH:[1,10],WA:[2,0],ID:[2,1],MT:[2,2],ND:[2,3],MN:[2,4],IL:[2,5],MI:[2,6],NY:[2,8],MA:[2,9],OR:[3,0],NV:[3,1],WY:[3,2],SD:[3,3],IA:[3,4],IN:[3,5],OH:[3,6],PA:[3,7],NJ:[3,8],CT:[3,9],RI:[3,10],CA:[4,0],UT:[4,1],CO:[4,2],NE:[4,3],MO:[4,4],KY:[4,5],WV:[4,6],VA:[4,7],MD:[4,8],DE:[4,9],AZ:[5,1],NM:[5,2],KS:[5,3],AR:[5,4],TN:[5,5],NC:[5,6],SC:[5,7],DC:[5,8],OK:[6,3],LA:[6,4],MS:[6,5],AL:[6,6],GA:[6,7],HI:[7,0],TX:[7,3],FL:[7,8]};
  var NAV = [['index.html','Overview'],['academia.html','Campus'],['dei.html','DEI &amp; Gender'],['crime.html','Crime'],['media.html','Media &amp; Business'],['memorial.html','In Memoriam']];
  var KEY='wokewatch.geo', listeners=[];
  function store(get,val){ try{ if(get) return localStorage.getItem(KEY); localStorage.setItem(KEY,val); }catch(e){ return null; } }
  var geo = (function(){ var g=store(true); return STATES[g]?g:'US'; })();

  /* region picker: US, CAN, AUS, NZL, EU27, or an EU country code */
  var RG = D.regions || {regions:[{code:'US',name:'United States'}],eu_countries:[],items:[],not_yet_covered:[]};
  var RNAME = {}; RG.regions.forEach(function(r){ RNAME[r.code]=r.name; }); RG.eu_countries.forEach(function(c){ RNAME[c.code]=c.name; });
  var EUC = {}; RG.eu_countries.forEach(function(c){ EUC[c.code]=1; });
  var RKEY='wokewatch.region', rlisteners=[];
  function rstore(get,val){ try{ if(get) return localStorage.getItem(RKEY); localStorage.setItem(RKEY,val); }catch(e){ return null; } }
  var region = (function(){ var r=rstore(true); return RNAME[r]?r:'US'; })();
  function topRegion(r){ return EUC[r]?'EU27':r; }

  var EYE='<svg viewBox="0 0 32 32"><path d="M2.5 16C6 9.8 10.6 6.8 16 6.8S26 9.8 29.5 16C26 22.2 21.4 25.2 16 25.2S6 22.2 2.5 16Z" fill="none" stroke="currentColor" stroke-width="2.6"/><circle cx="16" cy="16" r="5" fill="currentColor"/></svg>';
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function fmt(n,d){ return Number(n).toLocaleString('en-US',{maximumFractionDigits:d==null?1:d}); }

  function chrome(page, extraTools){
    var top=document.getElementById('chrome-top'), bot=document.getElementById('chrome-bottom');
    var ropts=RG.regions.map(function(r){ return '<option value="'+r.code+'"'+(r.code===topRegion(region)?' selected':'')+'>'+esc(r.name)+'</option>'; }).join('');
    var copts='<option value="EU27"'+(region==='EU27'?' selected':'')+'>EU total</option>'+RG.eu_countries.map(function(c){ return '<option value="'+c.code+'"'+(c.code===region?' selected':'')+'>'+esc(c.name)+'</option>'; }).join('');
    var regionTool='<div class="geo region"><label for="regionSel"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" style="vertical-align:-3px;margin-right:5px"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M2.5 12h19M12 2.5c3 3.2 3 15.8 0 19M12 2.5c-3 3.2-3 15.8 0 19" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>Region</label><select id="regionSel" aria-label="Region">'+ropts+'</select>'+
      '<select id="euSel" aria-label="EU country"'+(topRegion(region)==='EU27'?'':' hidden')+'>'+copts+'</select></div>';
    var opts=Object.keys(STATES).map(function(k){ return '<option value="'+k+'"'+(k===geo?' selected':'')+'>'+STATES[k]+'</option>'; }).join('');
    if(top) top.innerHTML=
      '<div class="strip pad"><div class="wrap"><span>An independent data project. Not a government website.</span><span><span class="live">Data built '+esc((D.manifest.built||'').slice(0,10))+'</span>Every figure links to its source.</span></div></div>'+
      '<div class="stick" id="stick"><header class="site-header pad"><div class="wrap">'+
        '<a class="brand" href="index.html" aria-label="Woke Watch home"><div class="mark" aria-hidden="true">'+EYE+'</div><div><div class="brand-name">Woke <span class="b">Watch</span></div><div class="brand-sub">The effects of woke policy, by the numbers</div></div></a>'+
        '<div class="head-tools">'+(extraTools||'')+regionTool+'<div class="geo" id="stateTool"'+(region==='US'?'':' hidden')+'><label for="geoSel">State</label><select id="geoSel" aria-label="Show figures for">'+opts+'</select></div></div>'+
      '</div></header>'+
      '<nav class="site-nav pad" aria-label="Sections"><div class="wrap">'+NAV.map(function(n){ return '<a href="'+n[0]+'"'+(n[0]===page?' aria-current="page"':'')+'>'+n[1]+'</a>'; }).join('')+'</div></nav></div>';
    if(bot) bot.innerHTML='<footer class="site-footer pad"><div class="wrap"><div style="max-width:620px"><div class="f-brand">Woke Watch</div>An independent project. It is not a government website and is not affiliated with any agency whose data it cites.</div><div class="f-dl">Download the data: <a href="data/csv/metrics.csv">CSV</a> · <a href="data/json/metrics.json">JSON</a> · <a href="data/wokewatch.xlsx">Excel</a></div></div></footer>';
    var sel=document.getElementById('geoSel');
    if(sel) sel.addEventListener('change',function(){ setGeo(sel.value); });
    var rs=document.getElementById('regionSel'), es=document.getElementById('euSel');
    if(rs) rs.addEventListener('change',function(){ setRegion(rs.value); });
    if(es) es.addEventListener('change',function(){ setRegion(es.value); });
    if(top){ var pn=document.createElement('section'); pn.id='regionPanel'; pn.className='region-panel pad'; top.parentNode.insertBefore(pn, top.nextSibling); onRegion(renderRegionPanel); }
    var st=document.getElementById('stick');
    if(st){ var on=false; var chk=function(){ var c=window.scrollY>90; if(c!==on){ on=c; st.classList.toggle('compact',c); } }; window.addEventListener('scroll',chk,{passive:true}); chk(); }
  }
  function setGeo(g){ geo=STATES[g]?g:'US'; store(false,geo); var sel=document.getElementById('geoSel'); if(sel) sel.value=geo; listeners.forEach(function(fn){ fn(geo); }); }
  function onGeo(fn){ listeners.push(fn); fn(geo); }

  function setRegion(r){
    region=RNAME[r]?r:'US'; rstore(false,region);
    var rs=document.getElementById('regionSel'), es=document.getElementById('euSel'), st=document.getElementById('stateTool');
    if(rs) rs.value=topRegion(region);
    if(es){ es.hidden=topRegion(region)!=='EU27'; es.value=EUC[region]?region:'EU27'; }
    if(st) st.hidden=region!=='US';
    rlisteners.forEach(function(fn){ fn(region); });
  }
  function onRegion(fn){ rlisteners.push(fn); fn(region); }

  /* Panel shown under the header when a region other than the US is picked. Every line carries its source. */
  function renderRegionPanel(r){
    var el=document.getElementById('regionPanel'); if(!el) return;
    if(r==='US'){ el.hidden=true; el.innerHTML=''; return; }
    el.hidden=false;
    var name=RNAME[r], h='<div class="wrap"><div class="rp-head"><div class="rp-kicker">Region</div><h2 class="serif">'+esc(name)+'</h2>'+
      '<p>The sections below this box cover the United States. These are the '+esc(name)+' figures sourced so far.</p></div><div class="rp-grid">';
    var trust=D.latest.news_trust||{}, us=trust.US;
    if(r==='EU27'){
      var list=RG.eu_countries.filter(function(c){ return trust[c.code]; }).sort(function(a,b){ return trust[b.code].value-trust[a.code].value; });
      h+='<div class="rp-card wide"><div class="rp-k">Trust in news, 2025</div><div class="rp-bars">'+list.map(function(c){ var t=trust[c.code];
        return '<button type="button" class="rp-bar" data-c="'+c.code+'"><span class="rp-bn">'+esc(c.name)+'</span><span class="rp-bt"><span style="width:'+t.value+'%"></span></span><span class="rp-bv">'+fmt(t.value,0)+'%</span></button>'; }).join('')+
        (us?'<div class="rp-bar us"><span class="rp-bn">United States</span><span class="rp-bt"><span style="width:'+us.value+'%"></span></span><span class="rp-bv">'+fmt(us.value,0)+'%</span></div>':'')+'</div>'+
        '<p class="rp-src">Share who trust most news most of the time, by country. The survey has no EU-wide figure, so none is shown. Source: <a href="https://reutersinstitute.politics.ox.ac.uk/digital-news-report/2025" target="_blank" rel="noopener">Reuters Institute Digital News Report 2025</a>, one page per country. Pick a country for its own page.</p></div>';
    } else if(trust[r]){
      var t=trust[r];
      h+='<div class="rp-card"><div class="rp-k">Trust in news, '+esc(t.period)+'</div><div class="rp-fig">'+fmt(t.value,0)+'%</div><p>'+esc(t.label)+(us&&r!=='NZL'?'. United States: '+fmt(us.value,0)+'%.':'.')+'</p><p class="rp-src">Source: '+src(t)+(t.notes?'. '+esc(t.notes):'')+'</p></div>';
    }
    RG.items.filter(function(it){ return it.region===r; }).forEach(function(it){
      h+='<div class="rp-card"><div class="rp-k">'+esc(it.date)+'</div><h3>'+esc(it.title)+'</h3><p>'+esc(it.text)+'</p><p class="rp-src">Source: <a href="'+esc(it.source_url)+'" target="_blank" rel="noopener">'+esc(it.source_name)+'</a></p></div>';
    });
    h+='</div><p class="rp-gap"><b>Not sourced yet for '+esc(name)+':</b> '+esc(RG.not_yet_covered.join('; '))+'.</p></div>';
    el.innerHTML=h;
    Array.prototype.forEach.call(el.querySelectorAll('button.rp-bar'),function(b){ b.addEventListener('click',function(){ setRegion(b.getAttribute('data-c')); }); });
  }

  function latest(id,g){ var m=D.latest[id]; return m ? (m[g||'US']||null) : null; }
  function rows(id,g){ return D.metrics.filter(function(r){ return r.metric_id===id && r.geo===(g||'US'); }); }
  function row(id,g,period){ for(var i=0;i<D.metrics.length;i++){ var r=D.metrics[i]; if(r.metric_id===id&&r.geo===(g||'US')&&r.period===period) return r; } return null; }
  function policy(code){ return D.state_policies[code]||null; }
  function badge(isState, text){ return '<span class="geo-note'+(isState?' state':'')+'">'+esc(text)+'</span>'; }
  function src(r){ return r ? '<a href="'+esc(r.source_url)+'" target="_blank" rel="noopener">'+esc(r.source_name)+'</a>' : ''; }

  /* tile-grid map. opts: {color(code)->css, label(code)->aria text, selected, onPick(code)} */
  function tileMap(el, opts){
    var cells=[]; for(var r=0;r<8;r++) for(var c=0;c<11;c++) cells.push(null);
    Object.keys(GRID).forEach(function(k){ cells[GRID[k][0]*11+GRID[k][1]]=k; });
    el.className='usmap'; el.setAttribute('role','group'); el.setAttribute('aria-label','Map of U.S. states');
    el.innerHTML=cells.map(function(k){
      if(!k) return '<span aria-hidden="true"></span>';
      var col=opts.color(k), light=/^#(F|E|D|C|B[89A-F])/i.test(col)||col.indexOf('flag')>-1;
      return '<button type="button" data-st="'+k+'" aria-pressed="'+(opts.selected===k)+'" aria-label="'+esc(opts.label(k))+'" title="'+esc(opts.label(k))+'" style="background:'+col+';color:'+(light?'#15171C':'#fff')+'">'+k+'</button>';
    }).join('');
    el.onclick=function(e){ var b=e.target.closest('[data-st]'); if(b&&opts.onPick) opts.onPick(b.getAttribute('data-st')); };
  }


  /* Real U.S. map (d3 + us-atlas, pre-projected Albers), states colored by a data value.
     opts: {dataColor(code)->css, legend(html), label(code), marker(code)->'full'|'half'|'ring'|null,
            markerLegend(html), onPick(code), title}  */
  var FIPS2CODE={}; Object.keys(D.state_policies||{}).forEach(function(k){ FIPS2CODE[D.state_policies[k].fips]=k; });
  function usMap(el, opts){
    opts=opts||{};
    if(!window.d3||!window.topojson||!window.US_ATLAS){ el.innerHTML='<p style="color:#5A636E">Map files not loaded.</p>'; return; }
    var A=window.US_ATLAS, W=975, H=610, path=d3.geoPath();
    var states=topojson.feature(A,A.objects.states).features;
    var html=states.map(function(f){
      var code=FIPS2CODE[f.id]; if(!code) return '';
      var fill = opts.dataColor ? opts.dataColor(code) : '#C5CBD3';
      var c=path.centroid(f), mk=opts.marker?opts.marker(code):null, m='';
      if(mk==='full') m='<circle cx="'+c[0].toFixed(1)+'" cy="'+c[1].toFixed(1)+'" r="7" fill="#fff" stroke="#15171C" stroke-width="2.5"/><circle cx="'+c[0].toFixed(1)+'" cy="'+c[1].toFixed(1)+'" r="3.5" fill="#15171C"/>';
      else if(mk==='half') m='<circle cx="'+c[0].toFixed(1)+'" cy="'+c[1].toFixed(1)+'" r="7" fill="#fff" stroke="#15171C" stroke-width="2.5"/>';
      else if(mk==='ring') m='<circle cx="'+c[0].toFixed(1)+'" cy="'+c[1].toFixed(1)+'" r="7" fill="none" stroke="#15171C" stroke-width="2.5" stroke-dasharray="3 2"/>';
      var lab=esc(opts.label?opts.label(code):STATES[code]), sel=(geo===code);
      return '<g class="st'+(sel?' sel':'')+'" data-st="'+code+'" tabindex="0" role="button" aria-pressed="'+sel+'" aria-label="'+lab+'"><title>'+lab+'</title><path d="'+path(f)+'" fill="'+fill+'" stroke="'+(sel?'#A8432B':'#fff')+'" stroke-width="'+(sel?3:1)+'"/>'+m+'</g>';
    }).join('');
    el.innerHTML='<div class="map-title">'+esc(opts.title||'United States')+'</div><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc(opts.title||'Map of the United States')+'">'+html+'</svg><div class="map-key">'+(opts.legend||'')+(opts.markerLegend||'')+'</div>';
    el.classList.add('geomap');
    el.onclick=function(e){ var t=e.target.closest('[data-st]'); if(t&&opts.onPick) opts.onPick(t.getAttribute('data-st')); };
    el.onkeydown=function(e){ if((e.key==='Enter'||e.key===' ')){ var t=e.target.closest('[data-st]'); if(t&&opts.onPick){ e.preventDefault(); opts.onPick(t.getAttribute('data-st')); } } };
  }

  /* In Memoriam entries: read at load from the hand-edited data/memoriam.json (one entry per person).
     If the file can't be fetched (e.g. a page opened straight from disk), the copy built into
     wokewatch-data.js is used. Calls back with {statement, inclusion_rules, cases}. */
  var MKEYS={id:'id',name:'name',age:'age',date:'date_of_death',city:'city',state:'state',country:'country',line:'summary',status:'case_status',offender_status:'offender_status',outcome:'outcome',policy:'policy_link',group:'case_group',photo:'photo',photo_permission:'photo_permission',family_contacted:'family_contacted',last_verified:'last_verified',kind:'loss_type',note:'note'};
  function slug(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''); }
  function normMemoriam(m){
    var cases=(m.entries||[]).filter(function(e){ return e&&e.name; }).map(function(e){
      var c={}; Object.keys(e).forEach(function(k){ if(MKEYS[k]) c[MKEYS[k]]=e[k]; });
      c.id=c.id||slug(c.name); c.sources=[e.source].concat(e.more_sources||[]).filter(Boolean);
      return c;
    });
    return {statement:m.statement||'', inclusion_rules:m.inclusion_rules||[], cases:cases};
  }
  var memP=null;
  function memoriam(cb){
    if(!memP) memP=(window.fetch ? fetch('data/memoriam.json',{cache:'no-cache'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(normMemoriam)
      : Promise.reject()).catch(function(){ return D.memorial||{cases:[]}; });
    memP.then(cb);
  }

  /* memorial ticker: continuous scroll of names, linking to memorial.html#id */
  function ticker(el){ memoriam(function(M){ tickerRender(el,M); }); }
  function tickerRender(el,M){
    var cases=(M.cases||[]).filter(function(c){ return (c.loss_type||'killed')==='killed'; });
    if(!el||!cases.length) return;
    function item(c){
      var ini=c.name.split(' ').map(function(p){return p[0];}).join('').slice(0,2);
      var ph = (c.photo&&c.photo_permission) ? '<img src="'+esc(c.photo)+'" alt="">' : esc(ini);
      var place=[c.city,c.state||c.country].filter(Boolean).join(', ');
      return '<a href="memorial.html#'+esc(c.id)+'"><span class="ph" aria-hidden="true">'+ph+'</span><span><span class="tn">'+esc(c.name)+'</span><br><span class="tm">'+esc(c.age)+' · '+esc(place)+' · '+esc((c.date_of_death||'').slice(0,4))+'</span></span></a>';
    }
    var one=cases.map(item).join(''), reps=Math.max(2, Math.ceil(8/cases.length));
    var set=''; for(var i=0;i<reps;i++) set+=one;
    el.className='ticker';
    el.innerHTML='<div class="ticker-head">In memoriam</div><div class="ticker-track" style="--dur:'+(cases.length*reps*5)+'s">'+set+set.replace(/<a /g,'<a tabindex="-1" aria-hidden="true" ')+'</div>';
  }

  /* opening animation: shown once per browser session */
  function intro(lines){
    var seen=false; try{ seen=sessionStorage.getItem('wokewatch.intro')==='1'; sessionStorage.setItem('wokewatch.intro','1'); }catch(e){}
    if(seen || (window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    var ov=document.createElement('div'); ov.className='intro'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-label','Introduction');
    ov.innerHTML=lines.map(function(l,i){ return '<div class="l'+(i===lines.length-1?' b':'')+'" aria-hidden="true"></div>'; }).join('')+'<div class="rule"></div><button type="button" class="skip">Skip</button><span class="sr" style="position:absolute;left:-9999px">'+esc(lines.join(' '))+'</span>';
    document.body.appendChild(ov);
    var els=ov.querySelectorAll('.l'), done=false, timers=[];
    function finish(){ if(done) return; done=true; timers.forEach(clearTimeout); ov.classList.add('out'); setTimeout(function(){ ov.remove(); },1300); }
    ov.querySelector('.skip').addEventListener('click',finish);
    document.addEventListener('keydown',function k(e){ if(e.key==='Escape'){ finish(); document.removeEventListener('keydown',k); } });
    var li=0;
    function typeLine(){
      if(li>=lines.length){ ov.querySelector('.rule').classList.add('on'); timers.push(setTimeout(finish,2600)); return; }
      var el=els[li], txt=lines[li], i=0;
      (function step(){
        el.innerHTML=esc(txt.slice(0,i))+'<span class="cur"></span>';
        if(i<txt.length){ i++; timers.push(setTimeout(step, txt[i-1]===' '?60:85)); }
        else { el.innerHTML=esc(txt); li++; timers.push(setTimeout(typeLine,700)); }
      })();
    }
    timers.push(setTimeout(typeLine,500));
  }

  /* small SVG charts shared by pages (viewBox 240x46). colors: 'pre' slate, 'post' hazard stripes, or any css color */
  var FLAGDEF='<defs><pattern id="flagP" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#D9B95B"/><rect width="5" height="10" fill="#15171C"/></pattern></defs>';
  function paint(c){ return c==='pre'?'#8B95A1':c==='post'?'url(#flagP)':c; }
  function bars(vals, labels, colors, max, valLabels){
    max=max||Math.max.apply(null,vals.map(Math.abs)); var n=vals.length, w=240/n, s='';
    vals.forEach(function(v,i){
      var h=Math.max(2,Math.abs(v)/max*(valLabels?20:28)), x=i*w+w*0.2, bw=w*0.6, c=paint(colors[i]);
      s+='<rect x="'+x.toFixed(1)+'" y="'+(32-h).toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+h.toFixed(1)+'" fill="'+c+'"'+(colors[i]==='post'?' stroke="#15171C" stroke-width=".8"':'')+'/>';
      s+='<text x="'+(x+bw/2).toFixed(1)+'" y="44" font-size="9" text-anchor="middle" fill="#5A636E" font-family="Archivo, Arial, sans-serif">'+labels[i]+'</text>';
      if(valLabels) s+='<text x="'+(x+bw/2).toFixed(1)+'" y="'+(30-h).toFixed(1)+'" font-size="9" font-weight="700" text-anchor="middle" fill="#15171C" font-family="Archivo, Arial, sans-serif">'+valLabels[i]+'</text>';
    });
    return '<svg viewBox="0 0 240 46" aria-hidden="true">'+FLAGDEF+s+'</svg>';
  }

  window.WOKEWATCH = {data:D, STATES:STATES, chrome:chrome, region:function(){return region;}, setRegion:setRegion, onRegion:onRegion, onGeo:onGeo, setGeo:setGeo, geo:function(){return geo;},
    latest:latest, rows:rows, row:row, policy:policy, badge:badge, src:src, esc:esc, fmt:fmt,
    tileMap:tileMap, usMap:usMap, ticker:ticker, memoriam:memoriam, intro:intro, bars:bars};
})();
