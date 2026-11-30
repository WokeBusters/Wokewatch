/* Woke Watch share button.
   One small button per finding. On a phone it hands that finding's ready-made image
   (share/<id>-portrait.jpg, drawn by the "Render share images" workflow) to the system share sheet,
   where Instagram shows up as Story, Feed post and Message. The caption is copied quietly first,
   because Instagram drops shared text. Where a browser can't share files, it shares the link instead,
   or copies the caption and link. */
(function(){
  var R=window.WOKEWATCH; if(!R) return;
  var SITE='wokebusters.github.io/Wokewatch', URL='https://'+SITE+'/';
  var built='';
  try{ built=(R.data.manifest.built||'').slice(0,10).replace(/-/g,''); }catch(e){}
  function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function tile(id){ return (R.SHARE_ITEMS||R.TILES||[]).filter(function(t){return t.id===id;})[0]; }
  function srcName(x){ var S=R.SOURCES||{}, k=x.src&&x.src[0]; return (k&&S[k])?S[k][0].split(':')[0]:''; }
  function caption(x){
    var s=srcName(x);
    return x.fig+': '+x.cap+'.'+(s?'\nSource: '+s+'.':'')+'\nEvery figure and its source: '+SITE+'\n#WokeWatch';
  }
  function copy(t){
    try{ if(navigator.clipboard&&navigator.clipboard.writeText) return navigator.clipboard.writeText(t).then(function(){return true;},function(){return false;}); }catch(e){}
    return Promise.resolve(false);
  }
  var canFiles=(function(){
    try{ return !!(navigator.canShare && navigator.canShare({files:[new File([new Blob(['x'],{type:'image/jpeg'})],'t.jpg',{type:'image/jpeg'})]})); }catch(e){ return false; }
  })();

  var st=document.createElement('style');
  st.textContent='.share-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;padding:0;background:var(--white);color:var(--ink);border:2px solid var(--ink);cursor:pointer;flex:none}'+
    '.share-btn:hover,.share-btn:focus-visible{background:var(--hi)}'+
    '.share-btn svg{width:18px;height:18px}'+
    '.share-btn[aria-busy="true"]{opacity:.5}'+
    '.share-btn .sb-tip{position:absolute;right:0;bottom:calc(100% + 6px);background:var(--ink);color:#fff;font:600 11.5px var(--mono);white-space:nowrap;padding:4px 8px;pointer-events:none}'+
    '.has-share{position:relative;padding-bottom:58px!important}'+
    '.share-btn.corner{position:absolute;right:10px;bottom:10px;z-index:1}';
  document.head.appendChild(st);
  var ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v7h14v-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>';

  function tip(b,t){
    var old=b.querySelector('.sb-tip'); if(old) old.remove(); if(!t) return;
    var s=document.createElement('span'); s.className='sb-tip'; s.setAttribute('role','status'); s.textContent=t; b.appendChild(s);
    setTimeout(function(){ if(s.parentNode) s.remove(); },2200);
  }
  function share(id,b){
    var x=tile(id); if(!x) return;
    var cap=caption(x), cp=copy(cap);
    b.setAttribute('aria-busy','true');
    var done=function(){ b.removeAttribute('aria-busy'); };
    if(canFiles){
      fetch('share/'+id+'-portrait.jpg'+(built?'?v='+built:'')).then(function(r){ if(!r.ok) throw new Error('missing'); return r.blob(); }).then(function(blob){
        var file=new File([blob],'woke-watch-'+id+'.jpg',{type:'image/jpeg'});
        var data={files:[file],text:cap};
        if(!navigator.canShare(data)) data={files:[file]};
        return cp.then(function(){ return navigator.share(data); });
      }).then(function(){ tip(b,'Caption copied'); },function(err){
        if(!(err&&err.name==='AbortError')) tip(b,'Couldn’t share. Try again.');
      }).then(done);
    } else if(navigator.share){
      navigator.share({title:'Woke Watch: '+x.k,text:cap,url:URL}).catch(function(){}).then(done);
    } else {
      cp.then(function(ok){ tip(b,ok?'Caption and link copied':'Couldn’t copy'); }).then(done);
    }
  }
  R.shareButton=function(id,x){
    var t=x||tile(id), name=t?t.k:'';
    return '<button type="button" class="share-btn" data-share="'+esc(id)+'" aria-label="Share '+esc(name)+'" title="Share">'+ICON+'</button>';
  };
  /* Any element marked data-share-card="<finding id>" gets the same small bottom-right share button.
     Pages re-render some cards, so new or rebuilt cards are picked up as they appear. */
  function attach(){
    var els=document.querySelectorAll('[data-share-card]');
    for(var i=0;i<els.length;i++){
      var el=els[i], id=el.getAttribute('data-share-card'), has=false;
      for(var c=el.firstElementChild;c;c=c.nextElementSibling){ if(c.classList.contains('corner')){ has=true; break; } }
      if(has||!tile(id)) continue;
      el.classList.add('has-share');
      el.insertAdjacentHTML('beforeend',R.shareButton(id).replace('class="share-btn"','class="share-btn corner"'));
    }
  }
  var pending=false;
  function schedule(){ if(pending) return; pending=true; setTimeout(function(){ pending=false; attach(); },0); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',attach); else attach();
  if(window.MutationObserver) new MutationObserver(schedule).observe(document.documentElement,{childList:true,subtree:true});

  document.addEventListener('click',function(e){
    var b=e.target.closest('[data-share]'); if(!b) return;
    e.preventDefault(); e.stopPropagation();
    if(b.getAttribute('aria-busy')!=='true') share(b.getAttribute('data-share'),b);
  },true);
})();
