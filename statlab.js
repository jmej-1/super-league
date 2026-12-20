<style>
/* Stat Lab + the Advanced section on player pages */
.slc{display:grid;grid-template-columns:1fr 1fr;gap:14px 18px;background:var(--paper);border-top:2px solid var(--ink);padding:16px 16px 18px}
.slc .slf{display:flex;flex-direction:column;gap:6px;min-width:0}
.slc .slf>span,.sladv .slf>span{font:600 13px var(--body);color:var(--mute)}
.slc .wide{grid-column:1/-1}
.slsel{appearance:none;-webkit-appearance:none;font:700 15px/1.2 var(--body);color:var(--ink);background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%230B1A36' stroke-width='2' fill='none'/%3E%3C/svg%3E") no-repeat right 12px center;border:1px solid var(--rule);border-radius:8px;padding:10px 34px 10px 12px;min-width:0;width:100%}
.slsel:focus-visible,.slseg button:focus-visible,.slwk button:focus-visible,.slin:focus-visible,.slsw:focus-visible{outline:2px solid var(--flag);outline-offset:2px}
.slax{display:flex;gap:8px;align-items:center}.slax .slsel{flex:1}
.slax b{font:800 22px/1 var(--disp);color:var(--turf);width:18px;text-align:center}
.slsw{border:1px solid var(--rule);background:#fff;border-radius:8px;padding:9px 12px;font:600 14px var(--body);color:var(--turf);cursor:pointer;align-self:end}
.slseg{display:inline-flex;flex-wrap:wrap;background:var(--chalk);border-radius:999px;padding:3px;gap:2px;width:max-content;max-width:100%}
.slseg button{border:0;background:none;font:600 14px var(--body);color:var(--mute);padding:7px 13px;border-radius:999px;cursor:pointer}
.slseg button[aria-pressed=true]{background:var(--turf);color:#fff}
.slrow{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.slwk{display:flex;flex-wrap:wrap;gap:5px}
.slwk button{border:1px solid var(--rule);background:#fff;font:600 13px var(--body);color:var(--mute);min-width:36px;padding:6px 8px;border-radius:6px;cursor:pointer}
.slwk button[aria-pressed=true]{background:var(--flag);border-color:var(--flag);color:var(--turf)}
.slwk button.po{border-style:dashed}
.slin{font:600 15px var(--body);border:1px solid var(--rule);border-radius:8px;padding:9px 12px;background:#fff;color:var(--ink);min-width:0;width:100%}
.slmin{width:76px}
.slq{font:600 13px var(--body);color:var(--turf);background:none;border:0;padding:4px 2px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.slacts{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin:-4px 0 6px}
.slact{border:1px solid var(--rule);background:#fff;color:var(--turf);font:700 14px var(--body);padding:8px 14px;border-radius:999px;cursor:pointer}
.slact[data-act=new]{background:var(--turf);color:#fff;border-color:var(--turf)}
.slact:hover{border-color:var(--turf)}
.slact:focus-visible,.slp:focus-visible,.slp2:focus-visible{outline:2px solid var(--flag);outline-offset:2px}
.slsent{font:800 clamp(24px,3.4vw,36px)/1.35 var(--disp);color:var(--ink);margin:6px 0 2px;max-width:30em}
.slp{font:inherit;color:var(--turf);background:none;border:0;padding:0 2px;margin:0;cursor:pointer;text-decoration:underline;text-decoration-color:var(--flag);text-decoration-thickness:3px;text-underline-offset:6px;border-radius:4px}
.slp:hover,.slp.on{background:#FFF1C9}
.slp2{font:600 14px var(--body);color:var(--mute);background:none;border:1px dashed var(--rule);border-radius:999px;padding:5px 12px;cursor:pointer;vertical-align:middle}
.slhint{font:500 13px var(--body);color:var(--mute);margin:4px 0 12px}
.slpanel{background:#fff;border:1px solid var(--rule);border-top:3px solid var(--flag);border-radius:0 0 12px 12px;padding:14px 16px 12px;margin:0 0 14px;box-shadow:0 10px 28px rgba(11,26,54,.08)}
.slpanel h4{font:700 13px var(--body);color:var(--mute);margin:12px 0 8px;display:flex;gap:10px;align-items:center}
.slpanel h4:first-child{margin-top:2px}
.slpanel .sldesc{font:500 13.5px/1.45 var(--body);color:var(--mute);margin:10px 0 0;min-height:20px}
.slpdone{display:flex;justify-content:flex-end;margin-top:10px}.slpdone .slbig{font-size:17px;padding:9px 18px}
.slmore2{margin:6px 0 0}
.slideas .slh3{margin-top:30px}
.slmin{width:70px;display:inline-block;margin:0 4px}
.slhome .slstart{background:var(--turf);color:#fff;padding:26px 24px 24px;border-top:4px solid var(--flag)}
.slhome .slstart h2{color:#fff;font-size:clamp(34px,5vw,46px)}
.slhome .slstart p{color:#C9D1E0;max-width:56ch;margin:4px 0 18px}
.slbig{border:0;background:var(--flag);color:var(--turf);font:800 20px/1 var(--disp);letter-spacing:.01em;padding:13px 22px;border-radius:999px;cursor:pointer}
.slbig.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 2px currentColor}
.slstart .slbig.ghost{color:#fff}
.slbig:disabled{opacity:.4;cursor:default}
.slbig:focus-visible,.slqc:focus-visible,.slopt:focus-visible,.slchip:focus-visible,.slrc:focus-visible,.slprog button:focus-visible,.pt:focus-visible{outline:2px solid var(--flag);outline-offset:2px}
.slh3{font:800 24px/1.1 var(--disp);margin:26px 0 10px;color:var(--ink)}
.slqs{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.slqc{text-align:left;background:var(--paper);border:1px solid var(--rule);border-left:4px solid var(--flag);padding:14px 14px 13px;cursor:pointer;display:flex;flex-direction:column;gap:4px;color:var(--ink)}
.slqc b{font:800 21px/1.05 var(--disp)}.slqc span{font:500 14px/1.4 var(--body);color:var(--mute)}
.slqc:hover{border-color:var(--turf);border-left-color:var(--flag)}
.slbld{background:var(--paper);border-top:2px solid var(--ink);padding:0 0 18px}
.slprog{display:flex;overflow-x:auto;border-bottom:1px solid var(--rule)}
.slprog button{flex:1;min-width:max-content;display:flex;gap:8px;align-items:center;justify-content:center;border:0;background:none;padding:12px 10px;font:600 13px var(--body);color:var(--mute);cursor:pointer;border-bottom:3px solid transparent}
.slprog button i{font-style:normal;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:var(--chalk);font:800 14px var(--disp);color:var(--mute)}
.slprog button.on{color:var(--ink);border-bottom-color:var(--flag)}.slprog button.on i{background:var(--turf);color:#fff}
.slprog button.done i{background:var(--flag);color:var(--turf)}
.slprog button:disabled{opacity:.45;cursor:default}
.slrec{margin:14px 18px 0;display:flex;flex-wrap:wrap;gap:6px;font:600 13px var(--body);min-height:24px}
.slrec span{background:var(--chalk);color:var(--mute);padding:4px 10px;border-radius:999px}.slrec span.now{background:#FFF1C9;color:var(--turf)}
.slstep{padding:6px 18px 0}
.slstep h2{font-size:clamp(28px,4vw,38px);margin:10px 0 4px}
.slsub{color:var(--mute);margin:0 0 14px;max-width:62ch}
.slstep h4{font:700 13px var(--body);color:var(--mute);margin:16px 0 8px;display:flex;gap:10px;align-items:center}
.slgt{margin:4px 0 2px}
.slchips{display:flex;flex-wrap:wrap;gap:7px}
.slchip{border:1px solid var(--rule);background:#fff;color:var(--ink);font:600 14px var(--body);padding:8px 13px;border-radius:999px;cursor:pointer;display:inline-flex;gap:6px;align-items:center}
.slchip:hover{border-color:var(--turf)}
.slchip[aria-pressed=true]{background:var(--turf);border-color:var(--turf);color:#fff}
.slchip[aria-pressed=true] small{color:#C9D1E0}
.slchip:disabled{opacity:.5;cursor:default}.slchip small{color:var(--mute);font-weight:600}
.slchip i{width:10px;height:10px;border-radius:50%;display:inline-block}
.sldesc{min-height:20px}
.slopts{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:8px}
.slopt{text-align:left;border:1px solid var(--rule);background:#fff;padding:12px 14px;cursor:pointer;display:flex;flex-direction:column;gap:3px;border-radius:10px;color:var(--ink)}
.slopt b{font:800 22px/1 var(--disp)}.slopt span{font:500 13.5px/1.35 var(--body);color:var(--mute)}
.slopt[aria-pressed=true]{border-color:var(--turf);box-shadow:inset 0 0 0 2px var(--turf);background:#F6F8FC}
.slopt:disabled{opacity:.5;cursor:default}
.slwkbox{margin-top:14px}.slpart{margin-top:4px}
.slnav{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:20px 18px 0}
.slres .slnav{padding:0}
.slbld .slbig.ghost{color:var(--turf)}
.slres .slbig.ghost{color:var(--turf)}
.slrecipe{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:10px}
.slrc{border:1px solid var(--rule);background:#fff;font:600 14px var(--body);color:var(--ink);padding:7px 12px 7px 13px;border-radius:999px;cursor:pointer}
.slrc::after{content:'';display:inline-block;width:6px;height:6px;margin-left:8px;border-right:1.5px solid var(--mute);border-bottom:1.5px solid var(--mute);transform:rotate(45deg) translateY(-2px)}
.slrc:hover{border-color:var(--turf)}
.sltipb{display:flex;gap:6px;margin-top:8px}.sltipb button{font:700 12px var(--body);padding:5px 9px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:transparent;color:#fff;cursor:pointer}.sltipb button:first-child{background:#E8C55A;color:#0B1A3A;border-color:#E8C55A}.sltip.stuck{pointer-events:auto}.sltools{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-top:10px}
.slmut{font:600 13px var(--body);color:var(--mute);display:inline-flex;gap:8px;align-items:center}
.slnotes{background:var(--paper);border-left:4px solid var(--flag);padding:2px 18px 10px;margin-top:16px}
.slnotes .slh3{margin-top:14px}
.slnotes ul{margin:0;padding-left:18px}.slnotes li{margin:0 0 7px;line-height:1.5}
.slmore{margin-top:2px}
.slmore>summary{cursor:pointer;list-style:none;font:600 14px var(--body);color:var(--turf);background:var(--paper);padding:10px 16px;border-top:1px solid var(--rule)}
.slmore>summary::-webkit-details-marker{display:none}
.slmore>summary::after{content:' +';color:var(--mute)}.slmore[open]>summary::after{content:' −'}
.slc2{border-top:0;padding-top:4px}
.slpace{display:flex;gap:8px;align-items:center;font:600 14px var(--body);color:var(--ink);margin-top:10px;cursor:pointer}
.slpace input{width:18px;height:18px;accent-color:var(--turf)}
.slpace input:disabled+span{color:var(--mute)}
.sldef{margin:0 10px 6px;font:500 13.5px/1.45 var(--body);color:var(--mute);display:flex;flex-direction:column;gap:2px}.sldef b{color:var(--ink);font-weight:700}
.slh{font:800 26px/1.1 var(--disp);margin:8px 10px 2px;color:var(--turf)}
.slchart{position:relative;background:#fff;border-top:2px solid var(--ink);margin-top:14px;padding:6px 6px 0}
.slchart svg{display:block;width:100%;height:auto}
.slchart .pt{cursor:pointer;transition:r .12s}
.slchart .pt:hover{stroke:var(--ink);stroke-width:2}
.sltip{position:absolute;pointer-events:none;background:var(--turf);color:#fff;font:500 13px/1.35 var(--body);padding:8px 10px;border-radius:8px;max-width:230px;z-index:3;box-shadow:0 6px 18px rgba(11,26,54,.25)}
.sltip b{display:block;font:800 17px/1.1 var(--disp)}
.sltip small{color:#B8C2D6}
.slsum{font:500 15px/1.5 var(--body);color:var(--ink);margin:12px 2px 0}
.slsum b{font-weight:700}
.slkey{display:flex;flex-wrap:wrap;gap:12px;margin:10px 2px 0;font:600 13px var(--body);color:var(--mute)}
.slkey i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;vertical-align:-1px}
.sltb th[data-s]{cursor:pointer}.sltb th[aria-sort]{color:var(--ink)}
.sltb td.r,.sltb th.r{text-align:right}
.sltb tr.hl td{background:#FFF6DC}
.slnote{font:500 13px/1.5 var(--body);color:var(--mute);margin:8px 2px 0}
.awc.awxtra{cursor:pointer;font:inherit;font-weight:700;background:transparent;border:1px dashed rgba(184,194,214,.7);color:inherit}
.slrk{color:inherit;text-decoration:none;border-bottom:1px dotted var(--rule)}.slrk:hover{border-bottom-color:var(--turf);color:var(--turf)}
.sladvh{font:700 15px var(--body);color:var(--ink);margin:18px 0 8px}
.sladvd>summary{cursor:pointer;list-style:none;font:600 14px var(--body);color:var(--mute);padding:10px 0;border-top:1px solid var(--rule);display:flex;align-items:center;gap:8px}
.sladvd>summary::-webkit-details-marker{display:none}
.sladvd>summary::before{content:'';width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(-45deg);transition:transform .15s}
.sladvd[open]>summary::before{transform:rotate(45deg)}
.sladvd>summary:hover{color:var(--ink)}
.sladvd>summary:focus-visible{outline:2px solid var(--flag);outline-offset:2px}
.sladv .slbar{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;margin:4px 0 12px}
.sladv table td.r,.sladv table th.r{text-align:right}
.sladv tr.slsub td{color:var(--mute);font-size:14px}
.sladv tr.slsub td:first-child{padding-left:26px}
.sladv tr.sltot td{font-weight:700;border-top:2px solid var(--rule)}
.sladv th .tip{border-bottom:1px dotted var(--rule)}
@media (max-width:700px){.slc{grid-template-columns:1fr}.slseg button{padding:7px 10px}}
</style>
<script>
(function(){
  var C_=window.SLC, g=C_.g, dv=C_.dv, S=C_.S, SK=C_.SK, agg=C_.agg, CNT=C_.CNT, LOWGOOD=C_.LOWGOOD, SIGNED=C_.SIGNED, SD=C_.SD, F=C_.F, onlyAll=C_.onlyAll, yrsOf=C_.yrsOf, weeksOf=C_.weeksOf, rowsFor=C_.rowsFor, nmOf=C_.nmOf;      // shared with the link-preview image: statlab_core.js
  var D=null, Q=[];
  function load(cb){ if(D) return cb(D); Q.push(cb); if(Q.length>1) return;
    fetch('/gp/statlab.json?v='+(window.SLV||'')).then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(d){ D=d; var q=Q; Q=[]; q.forEach(function(f){ f(d); }); })
      .catch(function(){ var q=Q; Q=[]; q.forEach(function(f){ f(null); }); }); }
  function esc(x){ return String(x==null?'':x).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  // ---- every stat: [key, label, group, value from the sums, kind (n = number, p = percent, i = whole number), decimals, per-game base (g = games, s = starts, '' = already a rate), what it means]
  var GROUPS=['Fantasy','Value','Touchdowns'];      // box-score yards and catches stay out: they're a search away anywhere; touchdowns stay in
  var PCOL={QB:'#B6412E',RB:'#1F7A52',WR:'#2F6DB5',TE:'#C98A12',K:'#7A5AA6',DEF:'#5D6576'};
  var POSG={QB:['Fantasy','Value','Passing','Rushing'],RB:['Fantasy','Value','Rushing','Receiving','Scrimmage'],WR:['Fantasy','Value','Receiving','Rushing','Scrimmage'],TE:['Fantasy','Value','Receiving','Scrimmage'],K:['Fantasy','Value','Kicking'],DEF:['Fantasy','Value','Defense']};

  // a stat's value for a set of sums; per game divides counting stats by games (or starts, for start-only stats)
  function val(k,A,per,scope){ var s=SK[k], v=s[3](A); if(v==null) return null;
    if(per&&s[6]){ var d=(s[6]==='s'||scope==='st')?A.st:A.gp; return d?v/d:null; } return v; }
  function fmt(k,v,per){ if(v==null||isNaN(v)) return '-'; var s=SK[k], dp=s[5];
    if(s[4]==='p') return (v*100).toFixed(dp)+'%';
    if(per&&s[6]) dp=Math.max(dp,s[4]==='i'?1:dp);
    if(s[4]==='i'&&!(per&&s[6])) return String(Math.round(v));
    return v.toFixed(dp); }
  function sgn(k,v,per){ var t=fmt(k,v,per); return (v>0&&['par','war','paa','wpa','cpa','poa','clu','pjd'].indexOf(k)>=0?'+':'')+t; }
  function wlab(w){ return (typeof WKN!=='undefined'&&WKN[w])||('Week '+w); }
  function wshort(w){ var n=(typeof WKN!=='undefined'&&WKN[w]); return n?n.replace('Wild Card','WC').replace('Semifinals','Semis').replace('Championship','Final'):'W'+w; }
  function stOpts(sel){ return GROUPS.map(function(gr){ return '<optgroup label="'+gr+'">'+S.filter(function(s){return s[2]===gr;}).map(function(s){ return '<option value="'+s[0]+'"'+(s[0]===sel?' selected':'')+'>'+esc(s[1])+'</option>'; }).join('')+'</optgroup>'; }).join(''); }

  // ---------------------------------------------------------------- Stat Lab page
  // A stat key is a stat, or a stat with "-pg" on the end for its per-game version.

  // questions worth asking: the landing page cards and "Surprise me"
  var QS=[
    ['Who got lucky?','Points above average against Clutch: did his points land when they mattered?','paa','clu','',''],
    ['Did the projections know?','Projected points against what actually happened.','pj','fp','','all'],
    ['Boom or bust','Points per game against how much they swing week to week.','ppg','sd','',''],
    ['Who moved the title race?','Championship odds added, ranked.','cpa','','',''],
    ['Bench regrets','Points left on benches, ranked.','bn','','','all'],
    ['Free agent gold','Points scored while nobody had him, ranked.','fa','','','all'],
    ['Right place, right time','Win probability added against title odds added.','wpa','cpa','',''],
    ['Starter-level machines','Share of his weeks good enough to start in this league, ranked.','swr','','',''],
    ['Living on touchdowns','Points per game against touchdowns per game: who needs the end zone?','ppg','ttd-pg','',''],
    ['Elite or just steady?','Elite weeks against starter-level rate.','swr','el','',''],
    ['Beating the projections','Points over projection, ranked.','pjd','','','all'],
    ['Rank against value','Average weekly rank against WAR. Lower rank is better.','rk','war','',''],
    ['Winning player','Points per start against his team\'s win rate when he starts.','ppg','wpct','','st'],
    ['Week-winners','Weeks as the #1 at his position against PAR.','t1','par','','']];
  var AUTOPOS={Passing:'QB',Kicking:'K',Defense:'DEF'};
  var TCOL=['#0B1F44','#C9A227','#1E7B4A','#B03A2E','#3A6EA5','#8E44AD','#E67E22','#16A085','#7F8C8D','#D35480'];

  var DEF_={unit:'pl',a:'ppg',b:'war',mode:'yr',yr:null,wk:{},part:'all',scope:'st',pace:0,teams:{},split:0,pos:{},min:null,col:'pos',low:0,focus:''};
  var ST=JSON.parse(JSON.stringify(DEF_)), find='';
  var ENC=[['u','unit'],['a','a'],['b','b'],['m','mode'],['yr','yr'],['p','part'],['s','scope'],['pc','pace'],['sp','split'],['mn','min'],['c','col'],['lo','low'],['f','focus']];
  function enc(){ var a=[]; ENC.forEach(function(e){ var v=ST[e[1]]; if(v!=null&&String(v)!==String(DEF_[e[1]])) a.push(e[0]+'.'+v); });
    if(ST.mode==='wks') a.push('w.'+Object.keys(ST.wk).join('-'));
    if(Object.keys(ST.teams).length) a.push('t.'+Object.keys(ST.teams).join('-'));
    if(Object.keys(ST.pos).length) a.push('ps.'+Object.keys(ST.pos).join('-'));
    return a.join('~'); }
  function dec(str){ (str||'').split('~').forEach(function(kv){ var i=kv.indexOf('.'); if(i<0) return; var k=kv.slice(0,i), v=kv.slice(i+1);
      if(k==='w'||k==='t'||k==='ps'){ var o={}; v.split('-').forEach(function(x){ if(x) o[k==='w'?+x:x]=1; }); ST[k==='w'?'wk':k==='t'?'teams':'pos']=o; return; }
      var e=ENC.filter(function(z){return z[0]===k;})[0]; if(!e) return;
      ST[e[1]]=(['pace','split','low'].indexOf(e[1])>=0)?+v:(e[1]==='min'?(v===''?null:+v):v); });
    if(!SD(ST.a)) ST.a=DEF_.a; if(ST.b&&!SD(ST.b)) ST.b=''; }
  function urlState(){ var p=location.pathname.replace(/\/+$/,''), m=/^\/statlab\/(.+)$/.exec(p)||/^#\/statlab\/(.+)$/.exec(location.hash); return m?decodeURIComponent(m[1]):null; }
  // opened from the menu: a fresh chart. Opened from a shared link (or Back): that chart.
  window.SLgo=function(pg){ if(pg.getAttribute('data-p')!=='statlab') return; var box=pg.querySelector('#sl'); if(!box) return;
    if(box._lab){ box._lab.open(urlState()); return; } if(box._on) return; box._on=1;
    load(function(d){ if(!d){ box._on=0; box.innerHTML='<p class="muted">Couldn\'t load the stats. <a href="">Try again</a></p>'; return; }
      ST.yr=d.cur; DEF_.yr=d.cur; box._lab=lab(box,d); box._lab.open(urlState()); }); };


  function lab(box,d){
    var ys=yrsOf(d), multi=ys.length>1, OPEN=null, PTS=[], PACED=0, BARN=0, LAST=null, tapped=null, lastW=null;
    var sel=function(q){ return box.querySelector(q); };
    function teamsFor(){ var o={}; ys.forEach(function(y){ if(ST.mode==='yr'||ST.mode==='wks'){ if(y!==ST.yr) return; } for(var r in d.y[y].tm) o[r]=d.y[y].tm[r]; }); return o; }
    function paceG(y){ return Math.max(1,(d.y[y||d.cur].reg||14)-1); }        // a regular season less his bye week
    function paceOK(){ return (ST.mode==='one'||ST.mode==='yr')&&ST.part!=='po'; }
    function lc(l){ return /^[A-Z]{2}/.test(l)?l:l.charAt(0).toLowerCase()+l.slice(1); }
    function wkText(){ var w=Object.keys(ST.wk).map(Number).sort(function(a,b){return a-b;}); if(!w.length) return 'no weeks of '+ST.yr;
      var run=w.every(function(x,i){ return !i||x===w[i-1]+1; }); return (w.length===1?wshort(w[0]):run?'Weeks '+w[0]+' to '+w[w.length-1]:w.length+' picked weeks')+' of '+ST.yr; }
    function tf(){ var p=ST.part==='reg'?' regular season':ST.part==='po'?' playoffs':'';
      return ST.mode==='car'?['over','their careers'+p.replace(' regular season',' (regular season)').replace(' playoffs',' (playoffs)')]:ST.mode==='one'?['across','every single season'+(p?' ('+p.trim()+')':'')]:ST.mode==='wks'?['in',wkText()]:['in',ST.yr+p]; }
    function who(){ var t=Object.keys(ST.teams), p=Object.keys(ST.pos), tm=teamsFor(); var ps=p.length?p.map(function(x){ return x==='DEF'?'defenses':x+'s'; }).join(' and ').replace(/ and (?=[^,]* and )/g,', '):'all players';
      return ps+(t.length?' on '+(t.length>2?t.length+' teams':t.map(function(r){ return tm[r]?tm[r][1]:r; }).join(' or ')):'')+(ST.split?', split by team':''); }
    function games(){ return (ST.scope==='st'?'Super League starts':'every NFL game')+(ST.min?', '+ST.min+' or more':''); }
    function pill(k,l){ return '<button type="button" class="slp'+(OPEN===k?' on':'')+'" data-pop="'+k+'" aria-expanded="'+(OPEN===k)+'">'+esc(l)+'</button>'; }
    function sentence(){ var A_=SD(ST.a), B_=ST.b?SD(ST.b):null, t=tf();
      var U_={pl:'players',game:'single games',play:'single plays'}[ST.unit||'pl'];
      sel('.slsent').innerHTML=(B_?'Compare '+pill('u',U_)+' by '+pill('a',A_.label)+' and '+pill('b',B_.label):'Rank '+pill('u',U_)+' by '+pill('a',A_.label))
        +' '+t[0]+' '+pill('t',t[1]+(ST.pace&&paceOK()?', on pace':''))+(ST.unit==='play'?'':', counting '+pill('g',games()))+', for '+pill('w',who())+'.'
        +(B_?'':' <button type="button" class="slp2" data-pop="b">Compare with a second stat</button>'); }

    // ---------- the little panels that open under the sentence: one question each
    function chipsFor(slot){ var cur=slot==='a'?ST.a:ST.b, other=slot==='a'?ST.b:ST.a, g0=(SD(cur||other||'fp')||{group:'Fantasy'}).group, h='';
      if(slot==='b') h+='<div class="slchips" style="margin-bottom:10px"><button type="button" class="slchip" data-k=""'+(ST.b?'':' aria-pressed="true"')+'>No second stat: rank by '+esc(SD(ST.a).label)+'</button></div>';
      var GR_=ST.unit==='play'?['Play']:GROUPS; if(ST.unit==='play') g0='Play';
      h+='<div class="slseg slgt" data-k="grp">'+GR_.map(function(gr){ return '<button type="button" data-v="'+gr+'"'+(gr===g0?' aria-pressed="true"':'')+'>'+gr+'</button>'; }).join('')+'</div>';
      GR_.forEach(function(gr){ var L=S.filter(function(s){ return s[2]===gr&&['sfp','spg'].indexOf(s[0])<0; }), tot=L.filter(function(s){ return s[6]!==''||CNT.indexOf(s[0])>=0; }), per=L.filter(function(s){ return s[6]!==''&&['fp','sfp'].indexOf(s[0])<0; }), rate=L.filter(function(s){ return s[6]===''&&CNT.indexOf(s[0])<0; });
        var chips=function(arr,pg){ return arr.map(function(s){ var k=s[0]+(pg?'-pg':''); return '<button type="button" class="slchip" data-k="'+k+'"'+(k===cur?' aria-pressed="true"':'')+(k===other?' disabled':'')+(s[7]?' data-t="'+esc(s[7])+'"':'')+'>'+esc(s[1])+'</button>'; }).join(''); };
        h+='<div class="slgp" data-g="'+gr+'"'+(gr===g0?'':' hidden')+'>'+(tot.length?'<h4>Totals</h4><div class="slchips">'+chips(tot)+'</div>':'')+(per.length?'<h4>Per game</h4><div class="slchips">'+chips(per,1)+'</div>':'')+(rate.length?'<h4>Rates and averages</h4><div class="slchips">'+chips(rate)+'</div>':'')+'</div>'; });
      return h+'<p class="sldesc">Point at a stat to see what it means.</p>'; }
    function seg2(k,opts,cur){ return '<div class="slseg" data-k="'+k+'">'+opts.map(function(o){ return '<button type="button" data-v="'+o[0]+'"'+(String(cur)===o[0]?' aria-pressed="true"':'')+'>'+esc(o[1])+'</button>'; }).join('')+'</div>'; }
    function panel(){ var P=sel('.slpanel'); if(!OPEN){ P.hidden=true; P.innerHTML=''; return; } var h='', tm=teamsFor();
      if(OPEN==='a'||OPEN==='b') h=chipsFor(OPEN);
      if(OPEN==='u') h='<div class="slchips">'+[['pl','Players'],['game','Single games'],['play','Single plays']].map(function(o){ return '<button type="button" class="slchip" data-unit="'+o[0]+'"'+(o[0]===(ST.unit||'pl')?' aria-pressed="true"':'')+'>'+o[1]+'</button>'; }).join('')+'</div>'
        +'<p class="sldesc">'+(ST.unit==='game'?'Every game a player played is its own dot: his best and worst weeks against everyone else\'s.':ST.unit==='play'?'Every scoring play by a rostered player: what it was worth in points, win chance and title odds.':'One dot per player (or player-season), everything he did added up.')+'</p>'
        ;
      if(OPEN==='t'){ var m=ST.mode==='yr'?'yr:'+ST.yr:ST.mode;
        h='<div class="slchips">'+[['car','Career'],['one','Single seasons']].concat(ys.slice().reverse().map(function(y){ return ['yr:'+y,y]; })).concat([['wks','Pick weeks']]).map(function(o){ return '<button type="button" class="slchip" data-mode="'+o[0]+'"'+(o[0]===m?' aria-pressed="true"':'')+'>'+o[1]+'</button>'; }).join('')+'</div>'
          +'<p class="sldesc">'+(ST.mode==='car'?'Every season added up, one dot per player.':ST.mode==='one'?'Every player-season is its own dot, so a big year from any season can stand next to this one.':ST.mode==='wks'?'Any weeks you want from one season. Shift-click fills a range.':'Just this season.')+'</p>';
        if(ST.mode==='wks'){ var reg=d.y[ST.yr].reg||14;
          h+=(multi?'<select autocomplete="off" class="slsel slyr" style="width:auto;margin-bottom:8px">'+ys.slice().reverse().map(function(y){return '<option'+(y===ST.yr?' selected':'')+'>'+y+'</option>';}).join('')+'</select>':'')
            +'<div class="slwk">'+weeksOf(d,ST.yr).map(function(x){ return '<button type="button" data-w="'+x+'" class="'+(x>reg?'po':'')+'" aria-pressed="'+(ST.wk[x]?'true':'false')+'" title="'+esc(wlab(x))+'">'+esc(wshort(x))+'</button>'; }).join('')+'</div>'
            +'<div class="slrow" style="margin-top:6px"><button type="button" class="slq" data-wq="all">All</button><button type="button" class="slq" data-wq="none">None</button><button type="button" class="slq" data-wq="l4">Last 4</button><button type="button" class="slq" data-wq="h1">First half</button><button type="button" class="slq" data-wq="h2">Second half</button></div>'; }
        else h+=seg2('part',[['all','Whole season'],['reg','Regular season'],['po','Playoffs']],ST.part);
        if(paceOK()) h+='<label class="slpace"><input type="checkbox" class="slpc2"'+(ST.pace?' checked':'')+'> <span>Put everyone on a '+paceG(ST.mode==='yr'?ST.yr:d.cur)+'-game pace (a regular season less a bye). Players with fewer games show as hollow dots.</span></label>'; }
      if(OPEN==='g'){ var dis=onlyAll(ST.a)||onlyAll(ST.b);
        h='<div class="slchips"><button type="button" class="slchip" data-scope="st"'+(ST.scope==='st'?' aria-pressed="true"':'')+(dis?' disabled':'')+'>Super League starts</button><button type="button" class="slchip" data-scope="all"'+(ST.scope==='all'?' aria-pressed="true"':'')+'>Every NFL game</button></div>'
          +'<p class="sldesc">'+(dis?'Bench and free agent points only exist outside starts, so this chart counts every game.':ST.scope==='st'?'Only weeks a manager put him in the lineup. WAR, WPA, CPA and Clutch only exist here.':'Every game he played: started, benched or unrostered.')+'</p>'
          +'<label class="slmut">Only players with at least <input class="slin slmin" type="number" min="1" step="1" placeholder="any" value="'+(ST.min||'')+'"> '+(ST.scope==='st'?'starts':'games')+'</label>'; }
      if(OPEN==='w'){ var rs=Object.keys(tm);
        h='<h4>Positions</h4><div class="slchips">'+['QB','RB','WR','TE','K','DEF'].map(function(p){ return '<button type="button" class="slchip slpc" data-p="'+p+'"'+(ST.pos[p]?' aria-pressed="true"':'')+'><i style="background:'+PCOL[p]+'"></i>'+p+'</button>'; }).join('')+'</div>'
          +'<h4>Teams <button type="button" class="slq" data-tall="1">All</button><button type="button" class="slq" data-tnone="1">None</button></h4><div class="slchips">'
          +rs.map(function(r){ return '<button type="button" class="slchip sltc" data-r="'+r+'"'+(ST.teams[r]?' aria-pressed="true"':'')+'><i style="background:'+TCOL[(+r-1)%10]+'"></i>'+esc(tm[r][1])+'</button>'; }).join('')+'</div>'
          +'<p class="sldesc">Nothing picked means everyone. Picking teams counts only the weeks a player spent on them.</p>'
          +'<label class="slpace"><input type="checkbox" class="slsplit"'+(ST.split?' checked':'')+'> <span>Give a player who changed teams a separate dot for each team.</span></label>'; }
      P.innerHTML=h+'<div class="slpdone"><button type="button" class="slbig" data-done="1">Done</button></div>'; P.hidden=false; }

    // ---------- chart
    function draw(){
      if(ST.focus){ var sg_=JSON.stringify(Object.assign({},ST,{focus:''})); if(box._fsig==null) box._fsig=sg_; else if(box._fsig!==sg_){ ST.focus=''; box._fsig=null; } }      // the player you came from: marked on the chart you landed on, let go once you change it
      var u=enc(); try{ if(/^\/statlab/.test(location.pathname)) history.replaceState(history.state,'','/statlab'+(u?'/'+u:'')); }catch(_){} LAST_U=u;
      sentence();
      var A_=SD(ST.a), B_=ST.b?SD(ST.b):null, tm=teamsFor(), R_=C_.points(d,ST); PTS=R_.P; PACED=R_.paced; LAST={mn:R_.mn};
      PTS.forEach(function(p){ p.hl=!!((find&&p.n.toLowerCase().indexOf(find)>=0)||(ST.focus&&p.id===ST.focus)); });      // focus: the player you came from
      var col=function(p){ return ST.col==='team'?(p.tm&&p.tm!=='0'?TCOL[(+p.tm-1)%10]:'#B8C2D6'):(PCOL[p.p]||'#888'); };
      sel('.sldef').innerHTML=[A_,B_].filter(function(x){ return x&&x.tip; }).map(function(x){ return '<span><b>'+esc(x.label)+':</b> '+esc(x.tip)+(x.pg?' Per game here.':'')+'</span>'; }).join('');
      var keys=ST.col==='team'?Object.keys(tm).map(function(r){ return '<span><i style="background:'+TCOL[(+r-1)%10]+'"></i>'+esc(tm[r][1])+'</span>'; }).join('')+(ST.scope==='all'?'<span><i style="background:#B8C2D6"></i>Free agent</span>':'')
        :Object.keys(PCOL).filter(function(p){ return !Object.keys(ST.pos).length||ST.pos[p]; }).map(function(p){return '<span><i style="background:'+PCOL[p]+'"></i>'+p+'</span>';}).join('');
      sel('.slkey').innerHTML=keys+(PACED?'<span><i style="background:#fff;box-shadow:inset 0 0 0 2px var(--mute)"></i>Hollow: on pace</span>':'')+(B_?'<span>Dashed lines: the middle player. Gold line: best fit.</span>':'');
      sel('.sltools').innerHTML='<div class="slrow"><span class="slmut">Color by</span>'+seg2('col',[['pos','Position'],['team','Team']],ST.col)
        +(B_?'<button type="button" class="slq" data-swap="1">Swap the axes</button>':'<button type="button" class="slq" data-flip="1">'+(ST.low?'Show the top':'Show the bottom')+'</button>')
        +(B_?'<span class="slmut">Names</span>'+seg2('lab',[['auto','Some'],['all','All'],['none','None']],ST.lab||'auto')+((Object.keys(box._pin||{}).length||Object.keys(box._hide||{}).length)?'<button type="button" class="slq" data-clrpin="1">Reset names</button>':''):'')+'</div>'
        +'<input class="slin slfind" type="search" placeholder="Find a player" autocomplete="off" value="'+esc(find)+'" style="max-width:220px">';
      var svg=sel('.slsvg'), sm=sel('.slchart').clientWidth<600;
      if(!PTS.length){ svg.setAttribute('viewBox','0 0 600 200'); svg.innerHTML='<text x="300" y="100" text-anchor="middle" font-size="15" fill="var(--mute)">Nobody fits. Try more teams, positions or weeks.</text>'; sel('.slnotes').innerHTML=''; sel('.slmore2').innerHTML=''; return; }
      if(B_) scatter(svg,sm,col,A_,B_); else bars(svg,sm,col,A_);
      if(ST.focus&&!box._scrolled){ box._scrolled=1; setTimeout(function(){ var f=PTS.filter(function(p){ return p.id===ST.focus; })[0], el=f&&svg.querySelector('.pt[data-k="'+f.k+'"]'); if(el){ var r=el.getBoundingClientRect(); window.scrollTo({top:scrollY+r.top-innerHeight/2,behavior:'smooth'}); showTip(el); } },150); }
      sel('.slmore2').innerHTML=(!B_&&BARN>(sm?15:25))?'<button type="button" class="slq" data-all="1">'+(box._all?'Show the top '+(sm?15:25)+' only':'Show all '+BARN)+'</button>':'';
      fixFind(); }
    function fixFind(){ var f=sel('.slfind'); if(f&&document.activeElement!==f&&f._wasFocused){ f.focus(); f.setSelectionRange(f.value.length,f.value.length); } }
    function scatter(svg,sm,col,A_,B_){
      var W=sm?400:760, H=sm?440:480, L=sm?50:64, R=sm?12:20, T=16, B=52; svg.setAttribute('viewBox','0 0 '+W+' '+H); svg.setAttribute('aria-label',B_.label+' against '+A_.label);
      function ext(k){ var a=PTS.map(function(p){return p[k];}), lo=Math.min.apply(null,a), hi=Math.max.apply(null,a); if(lo===hi){ lo-=1; hi+=1; } var pad=(hi-lo)*0.07; return [lo-pad,hi+pad]; }
      var ex=ext('x'), ey=ext('y'), X=function(v){ return L+(W-L-R)*(v-ex[0])/(ex[1]-ex[0]); }, Y=function(v){ return H-B-(H-T-B)*(v-ey[0])/(ey[1]-ey[0]); };
      function ticks(e){ var span=e[1]-e[0], st=Math.pow(10,Math.floor(Math.log10(span/5))), m=span/5/st; st*=m>5?10:m>2?5:m>1?2:1; var a=[], v=Math.ceil(e[0]/st)*st; for(;v<=e[1]+1e-9;v+=st) a.push(+v.toFixed(10)); return a; }
      var tf=function(s,v){ return s.kind==='p'?(v*100).toFixed(Math.abs(v)<0.1&&s.dp>1?1:0)+'%':(Math.abs(v)>=100?Math.round(v):+v.toFixed(2)); };
      var o='';
      var n=PTS.length, sx=0, sy=0, sxx=0, syy=0, sxy=0; PTS.forEach(function(p){ sx+=p.x; sy+=p.y; sxx+=p.x*p.x; syy+=p.y*p.y; sxy+=p.x*p.y; });
      var med=function(k){ var a=PTS.map(function(p){return p[k];}).sort(function(a,b){return a-b;}); return a[Math.floor(a.length/2)]; }, mx=med('x'), my=med('y');
      // the corner where both stats are good gets a soft gold wash
      var gx=A_.low?[X(ex[0]),X(mx)]:[X(mx),X(ex[1])], gy=B_.low?[Y(my),Y(ey[0])]:[Y(ey[1]),Y(my)];
      o+='<rect x="'+gx[0].toFixed(1)+'" y="'+gy[0].toFixed(1)+'" width="'+(gx[1]-gx[0]).toFixed(1)+'" height="'+(gy[1]-gy[0]).toFixed(1)+'" fill="#E2AE2A" opacity=".08"/>';
      o+='<text x="'+(A_.low?L+8:W-R-8)+'" y="'+(T+14)+'" text-anchor="'+(A_.low?'start':'end')+'" font-size="11.5" font-weight="700" fill="#B08A1E">Good at both</text>';
      ticks(ex).forEach(function(v){ o+='<line x1="'+X(v).toFixed(1)+'" x2="'+X(v).toFixed(1)+'" y1="'+T+'" y2="'+(H-B)+'" stroke="#EDF0F5"/><text x="'+X(v).toFixed(1)+'" y="'+(H-B+18)+'" text-anchor="middle" font-size="12" fill="var(--mute)">'+tf(A_,v)+'</text>'; });
      ticks(ey).forEach(function(v){ o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" stroke="#EDF0F5"/><text x="'+(L-8)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end" font-size="12" fill="var(--mute)">'+tf(B_,v)+'</text>'; });
      if(ex[0]<0&&ex[1]>0) o+='<line x1="'+X(0)+'" x2="'+X(0)+'" y1="'+T+'" y2="'+(H-B)+'" stroke="#B8C2D6"/>';
      if(ey[0]<0&&ey[1]>0) o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="#B8C2D6"/>';
      o+='<line x1="'+X(mx).toFixed(1)+'" x2="'+X(mx).toFixed(1)+'" y1="'+T+'" y2="'+(H-B)+'" stroke="#9AA3B5" stroke-dasharray="4 4"/><line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(my).toFixed(1)+'" y2="'+Y(my).toFixed(1)+'" stroke="#9AA3B5" stroke-dasharray="4 4"/>';
      var vx=sxx-sx*sx/n, vy=syy-sy*sy/n, cv=sxy-sx*sy/n, r=(vx>0&&vy>0)?cv/Math.sqrt(vx*vy):null, b=vx>0?cv/vx:0, a=sy/n-b*sx/n;
      if(r!=null&&n>=5) o+='<clipPath id="slcp"><rect x="'+L+'" y="'+T+'" width="'+(W-L-R)+'" height="'+(H-T-B)+'"/></clipPath><line clip-path="url(#slcp)" x1="'+X(ex[0]).toFixed(1)+'" y1="'+Y(a+b*ex[0]).toFixed(1)+'" x2="'+X(ex[1]).toFixed(1)+'" y2="'+Y(a+b*ex[1]).toFixed(1)+'" stroke="var(--flag)" stroke-width="2.5" opacity=".9"/>';
      o+='<text x="'+((L+W-R)/2)+'" y="'+(H-10)+'" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">'+esc(A_.label)+'</text>';
      o+='<text transform="translate(16 '+((T+H-B)/2)+') rotate(-90)" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">'+esc(B_.label)+'</text>';
      var zx=Math.sqrt(vx/n)||1, zy=Math.sqrt(vy/n)||1;
      PTS.forEach(function(p,k){ p.k=k; p.z=Math.pow((p.x-sx/n)/zx,2)+Math.pow((p.y-sy/n)/zy,2); p.res=(r!=null&&n>=5)?p.y-(a+b*p.x):0; });
      var mode_=ST.lab||'auto', PIN=box._pin||{}, HID=box._hide||{}, key_=function(p){ return p.id+'|'+(p.yr||'')+'|'+(p.tm||''); };
      var lab_=mode_==='all'?PTS.slice():mode_==='none'?[]:PTS.slice().sort(function(a,b){ return (b.hl-a.hl)||(b.z-a.z); }).slice(0,find?(sm?8:14):(sm?6:10));
      PTS.forEach(function(p){ if(PIN[key_(p)]&&lab_.indexOf(p)<0) lab_.push(p); }); lab_=lab_.filter(function(p){ return !HID[key_(p)]; });
      var boxes=[], lbl=''; box._shown={};
      lab_.forEach(function(p){ var px=X(p.x), py=Y(p.y), w=p.lb.length*6.6+6, left=px+8+w>W-R, bx=left?px-8-w:px+8, by=py-8, hit=boxes.some(function(q){ return bx<q[0]+q[2]&&bx+w>q[0]&&by<q[1]+16&&by+16>q[1]; });
        if(hit&&!p.hl&&mode_!=='all'&&!PIN[key_(p)]) return; boxes.push([bx,by,w]); box._shown[key_(p)]=1;
        lbl+='<text class="ptl" data-k="'+p.k+'" x="'+(left?px-9:px+9).toFixed(1)+'" y="'+(py+4).toFixed(1)+'" text-anchor="'+(left?'end':'start')+'" font-size="12" font-weight="700" fill="var(--ink)" paint-order="stroke" stroke="#fff" stroke-width="3" style="cursor:pointer">'+esc(p.lb)+'</text>'; });
      PTS.slice().sort(function(a,b){ return a.hl-b.hl; }).forEach(function(p){ var c=col(p), fo=find&&!p.hl?.22:.85;
        o+='<circle class="pt" tabindex="0" data-k="'+p.k+'" cx="'+X(p.x).toFixed(1)+'" cy="'+Y(p.y).toFixed(1)+'" r="'+(p.hl?8:5.5)+'" fill="'+(p.pd?'#fff':c)+'" fill-opacity="'+(p.pd?1:fo)+'" stroke="'+(p.hl?'var(--ink)':(p.pd?c:'#fff'))+'" stroke-opacity="'+(p.pd?Math.min(1,fo+.15):1)+'" stroke-width="'+(p.hl?2.5:(p.pd?2:1))+'"/>'; });
      svg.innerHTML=o+lbl;
      notes2(A_,B_,r,n); }
    function bars(svg,sm,col,A_){
      var sorted=PTS.slice().sort(function(p,q){ return (A_.low?p.x-q.x:q.x-p.x); }); if(ST.low) sorted.reverse();
      var lim_=sm?15:25, fi_=ST.focus?sorted.findIndex(function(p){ return p.id===ST.focus; }):-1; if(fi_>=lim_) box._all=1;      // the player you came from is always on it
      var top=box._all?sorted:sorted.slice(0,lim_); BARN=sorted.length; PTS.forEach(function(p,k){ p.k=k; });
      var RK={}; sorted.forEach(function(p,i){ RK[p.k]=(i&&F(ST.a,p.x)===F(ST.a,sorted[i-1].x))?RK[sorted[i-1].k]:i+1; });      // ties share a rank: 1, 2, 3, 3, 5
      var MD=medOf(sorted), W=sm?400:760, rh=sm?22:20, T=26, H=T+top.length*rh+8, Lb=sm?150:190, R=sm?44:60; svg.setAttribute('viewBox','0 0 '+W+' '+H); svg.setAttribute('aria-label',A_.label+' ranked');
      var lo=Math.min(0,MD,Math.min.apply(null,top.map(function(p){return p.x;}))), hi=Math.max(0,MD,Math.max.apply(null,top.map(function(p){return p.x;}))); if(lo===hi) hi=lo+1;
      var gut=Math.max.apply(null,[0].concat(top.filter(function(p){ return p.x<0; }).map(function(p){ return F(ST.a,p.x).length*7.4+8; })));      // a negative bar's number sits left of it: keep that clear of the names
      var X=function(v){ return Lb+gut+(W-Lb-gut-R)*(v-lo)/(hi-lo); }, o='';
      if(lo<0) o+='<line x1="'+X(0)+'" x2="'+X(0)+'" y1="'+T+'" y2="'+(H-6)+'" stroke="#B8C2D6"/>';
      top.forEach(function(p,i){ var y=T+i*rh, x0=X(Math.min(0,p.x)), x1=X(Math.max(0,p.x)), c=col(p), rank=RK[p.k];
        o+='<g class="pt" tabindex="0" data-k="'+p.k+'"><rect x="0" y="'+y+'" width="'+W+'" height="'+rh+'" fill="'+(p.hl?'#FFF6DC':'transparent')+'"/>'
          +'<text x="'+(Lb-8)+'" y="'+(y+rh/2+4)+'" text-anchor="end" font-size="12.5" font-weight="'+(p.hl?800:600)+'" fill="var(--ink)">'+(ST.low?'':rank+'. ')+esc(p.lb.length>(sm?17:26)?p.lb.slice(0,sm?16:25)+'…':p.lb)+'</text>'
          +'<rect x="'+x0.toFixed(1)+'" y="'+(y+3)+'" width="'+Math.max(1,x1-x0).toFixed(1)+'" height="'+(rh-6)+'" rx="3" fill="'+(p.pd?'#fff':c)+'" stroke="'+c+'" stroke-width="'+(p.pd?2:0)+'"/>'
          +'<text x="'+(p.x<0?x0-5:x1+5).toFixed(1)+'" y="'+(y+rh/2+4)+'" text-anchor="'+(p.x<0?'end':'start')+'" font-size="12" font-weight="700" fill="var(--ink)">'+F(ST.a,p.x)+'</text></g>'; });
      // the median of everyone on the chart (halfway between the middle two when the count is even): a quiet dashed line, its value on top
      var xm=X(MD), ml=F(ST.a,MD), mw=(ml.length+7)*6.2, mx_=Math.max(mw/2+2,Math.min(W-mw/2-2,xm));
      o+='<line x1="'+xm.toFixed(1)+'" x2="'+xm.toFixed(1)+'" y1="'+(T-6)+'" y2="'+(H-6)+'" stroke="#5B6478" stroke-width="1.2" stroke-dasharray="3 3" opacity=".75" pointer-events="none"/>'
        +'<text x="'+mx_.toFixed(1)+'" y="'+(T-10)+'" text-anchor="middle" font-size="10.5" fill="var(--mute)" pointer-events="none">Median <tspan font-weight="700" fill="var(--ink)">'+ml+'</tspan></text>';
      svg.innerHTML=o; notes1(A_,sorted); }
    function medOf(arr){ var v=arr.map(function(p){ return p.x; }).sort(function(a,b){ return a-b; }), n=v.length; return !n?0:n%2?v[(n-1)/2]:(v[n/2-1]+v[n/2])/2; }
    // ---------- what jumps out: a few plain-English findings, worked out fresh for every chart
    function lc(l){ return /^[A-Z]{2}/.test(l)?l:l.charAt(0).toLowerCase()+l.slice(1); }
    function nm(p){ return '<a href="#/player/'+esc(p.id)+(p.yr?'/'+p.yr:'')+'">'+esc(p.lb)+'</a>'; }
    function notes2(A_,B_,r,n){ var N=[], tm=teamsFor();
      if(r!=null&&n>=5){ var s=Math.abs(r)>=.7?'move together strongly':Math.abs(r)>=.4?'move together a fair bit':Math.abs(r)>=.2?'barely move together':'have almost nothing to do with each other';
        if(r<=-.2) s=Math.abs(r)>=.7?'pull hard in opposite directions':Math.abs(r)>=.4?'tend to go opposite ways':'lean slightly opposite ways';
        N.push('Across '+n+' '+(ST.mode==='one'?'player-seasons':'players')+', these two '+s+' (r = '+r.toFixed(2)+'). '+(Math.abs(r)>=.2?'Knowing one explains about '+Math.round(r*r*100)+'% of the other.':'Knowing one tells you very little about the other.'));
        var byr=PTS.slice().sort(function(a,b){ return b.res-a.res; }), up=byr[0], dn=byr[byr.length-1], sdr=Math.sqrt(PTS.reduce(function(t,p){ return t+p.res*p.res; },0)/n)||1;
        var hi=B_.low?dn:up, lo_=B_.low?up:dn;
        if(Math.abs(hi.res)/sdr>1.5) N.push('<b>Beat the line:</b> '+nm(hi)+'. For his '+esc(lc(A_.label))+', you\'d expect '+F(ST.b,hi.y-hi.res)+' '+esc(lc(B_.label))+'. He got '+F(ST.b,hi.y)+'.');
        if(Math.abs(lo_.res)/sdr>1.5) N.push('<b>Fell short of it:</b> '+nm(lo_)+', with '+F(ST.b,lo_.y)+' where '+F(ST.b,lo_.y-lo_.res)+' was expected.'); }
      var good=function(arr,s,k){ return arr.slice().sort(function(a,b){ return s.low?a[k]-b[k]:b[k]-a[k]; })[0]; }, gx=good(PTS,A_,'x'), gy=good(PTS,B_,'y');
      if(gx===gy) N.push('<b>Best at both:</b> '+nm(gx)+' leads in '+esc(lc(A_.label))+' and '+esc(lc(B_.label))+'.');
      else N.push('<b>The leaders:</b> '+nm(gx)+' in '+esc(lc(A_.label))+' ('+F(ST.a,gx.x)+'), '+nm(gy)+' in '+esc(lc(B_.label))+' ('+F(ST.b,gy.y)+').');
      var mx=PTS.map(function(p){return p.x;}).sort(function(a,b){return a-b;})[Math.floor(n/2)], my=PTS.map(function(p){return p.y;}).sort(function(a,b){return a-b;})[Math.floor(n/2)];
      var gb=PTS.filter(function(p){ return (A_.low?p.x<mx:p.x>mx)&&(B_.low?p.y<my:p.y>my); }); teamNote(N,gb,'in the gold corner (better than the middle at both)');
      if(PACED) N.push(PACED+' '+(PACED===1?'is':'are')+' on a '+paceG(ST.mode==='yr'?ST.yr:d.cur)+'-game pace (hollow).');
      sel('.slnotes').innerHTML='<h3 class="slh3">What jumps out</h3><ul>'+N.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>'; }
    function notes1(A_,sorted){ var N=[], n=sorted.length; if(ST.low) sorted=sorted.slice().reverse();
      var who=ST.mode==='one'?'player-seasons':ST.unit==='game'?'games':'players', unit=ST.scope==='st'?'start':'game', fa=function(v){ return F(ST.a,v); }, lab=esc(lc(A_.label));
      var xs=sorted.map(function(p){ return p.x; }), mean=xs.reduce(function(t,v){ return t+v; },0)/(n||1), sd=Math.sqrt(xs.reduce(function(t,v){ return t+(v-mean)*(v-mean); },0)/(n||1))||0, MD=medOf(sorted);
      var rk=[]; sorted.forEach(function(p,i){ rk[i]=(i&&fa(p.x)===fa(sorted[i-1].x))?rk[i-1]:i+1; });
      var better=function(a,b){ return A_.low?a<b:a>b; }, ordn=function(k){ var s_=['th','st','nd','rd'], v=k%100; return k+(s_[(v-20)%10]||s_[v]||s_[0]); };
      var a=sorted[0], b=sorted[1];
      // the leader, and how far clear he is
      if(a&&b){ var gap=Math.abs(a.x-b.x), sp=Math.abs(sorted[0].x-sorted[Math.min(n-1,9)].x)||1, z=sd?Math.abs(a.x-mean)/sd:0;
        if(rk[1]===1) N.push('<b>A tie at the top:</b> '+nm(a)+' and '+nm(b)+' both have '+fa(a.x)+'.');
        else N.push('<b>'+nm(a)+'</b> leads with '+fa(a.x)+'. '+(gap/sp>.25?'That is a big gap: '+nm(b)+' is next at '+fa(b.x)+'.':'It\'s close: '+nm(b)+' has '+fa(b.x)+'.'));
        if(n>=8&&z>=2) N.push('That is '+z.toFixed(1)+' standard deviations from the average, '+(z>=3?'a true outlier.':'the clearest standout on the chart.')); }
      // where the top tier ends: the biggest drop in the top 10, if it stands out
      if(n>=8){ var tt=Math.min(10,n), dr=[]; for(var i=1;i<tt;i++) dr.push([Math.abs(sorted[i].x-sorted[i-1].x),i]);
        var ds=dr.map(function(q){ return q[0]; }).sort(function(x,y){ return x-y; }), dmd=ds[Math.floor(ds.length/2)]||0, big=dr.slice().sort(function(x,y){ return y[0]-x[0]; })[0];
        if(big&&big[1]>=2&&big[1]<=6&&big[0]>dmd*2.5&&big[0]>0) N.push('<b>A tier of '+big[1]+':</b> the biggest drop in the top 10 comes after '+nm(sorted[big[1]-1])+' ('+fa(sorted[big[1]-1].x)+'), down to '+nm(sorted[big[1]])+' at '+fa(sorted[big[1]].x)+'.'); }
      // the middle, and which way the average leans
      if(n>=3){ var even=n%2===0, m1=sorted[n/2-1], m2=sorted[n/2];
        N.push('The median of '+n+' '+who+' is '+fa(MD)+(even&&m1&&m2&&fa(m1.x)!==fa(m2.x)?', halfway between '+nm(m1)+' ('+fa(m1.x)+') and '+nm(m2)+' ('+fa(m2.x)+')':'')+'.');
        if(n>=8&&sd&&Math.abs(mean-MD)>sd*.2) N.push('The average ('+fa(mean)+') sits '+(mean>MD?'above':'below')+' the median: '+(mean>MD?'a few big numbers pull it up':'a few low numbers drag it down')+'. The median is the better read on a typical one.'); }
      // above or below zero, for the stats that can go either way
      if(A_.signed&&n>=4){ var pos=xs.filter(function(v){ return v>0; }).length, wd=/war/i.test(A_.short)?'better than replacement':/paa/i.test(A_.short)?'better than the average starter':'above zero';
        N.push(pos===n?'Every one of them is '+wd+'.':pos===0?'Not one of them is '+wd+'.':(pos<=n/2?'Only ':'')+pos+' of '+n+' '+(pos===1?'is':'are')+' '+wd+'.'); }
      // a counting stat: how much of it the top few hold, and who was best per start
      if(A_.count&&n>=8&&xs.every(function(v){ return v>=0; })){ var tot=xs.reduce(function(t,v){ return t+v; },0), k3=Math.min(3,n), t3=xs.slice(0,k3).reduce(function(t,v){ return t+v; },0);
        if(tot>0&&!A_.low){ var sh=t3/tot, fair=k3/n; if(sh>=fair*1.5) N.push('The top '+k3+' hold '+Math.round(sh*100)+'% of all the '+lab+' here, '+(sh>=fair*2.5?'far':'well')+' more than their share ('+Math.round(fair*100)+'%).'); }
        var gm=sorted.map(function(p){ return p.g||0; }).sort(function(x,y){ return x-y; })[Math.floor(n/2)]||0, el=sorted.filter(function(p){ return p.g&&p.g>=gm&&gm>0; });
        if(el.length>=3){ var bp=el.slice().sort(function(p,q){ return A_.low?p.x/p.g-q.x/q.g:q.x/q.g-p.x/p.g; })[0];
          if(bp&&bp!==a) N.push('<b>Per '+unit+'</b>, '+nm(bp)+' is the best of anyone with '+gm+'+ '+unit+'s: '+(bp.x/bp.g).toFixed(A_.kind==='i'?1:2)+' a '+unit+', '+ordn(sorted.indexOf(bp)+1)+' in the total only because of fewer '+unit+'s ('+bp.g+').');
          else if(bp===a&&a.g&&a.g<gm*1.2) N.push(nm(a)+' also has the best rate: he did it in '+a.g+' '+unit+'s.'); } }
      // ties in the top 10
      var tg={}; sorted.slice(0,10).forEach(function(p,i){ if(i&&rk[i]===rk[i-1]&&rk[i]>1){ (tg[rk[i]]=tg[rk[i]]||[sorted[i-1]]).push(p); } });
      Object.keys(tg).slice(0,2).forEach(function(r){ var L=tg[r]; N.push('<b>Tied for '+ordn(+r)+':</b> '+L.map(nm).join(L.length===2?' and ':', ')+', each with '+fa(L[0].x)+'.'); });
      // the best rookie on the board
      var rr=sorted.filter(function(p){ return /\(R\)/.test(p.lb); }); if(rr.length&&rr[0]!==a&&n>=6) N.push('<b>Best rookie:</b> '+nm(rr[0])+', '+ordn(rk[sorted.indexOf(rr[0])])+' of '+n+(rr.length>1?' ('+rr.length+' rookies on the board)':'')+'.');
      // the one you came from (or searched for)
      var me=sorted.filter(function(p){ return p.hl; }); if(me.length===1&&n>=4){ var mi=sorted.indexOf(me[0]), pc=Math.round((1-mi/(n-1||1))*100), dv_=me[0].x-MD;
        N.push('<b>'+nm(me[0])+'</b> is '+ordn(rk[mi])+' of '+n+', better than '+pc+'% of them, '+(Math.abs(dv_)<1e-9?'right at the median':fa(Math.abs(dv_)).replace(/^[+-]/,'')+' '+(better(me[0].x,MD)?'better':'worse')+' than the median')+'.'); }
      // positions and teams at the top, and who brings up the rear
      var bp_={}; sorted.slice(0,10).forEach(function(p){ bp_[p.p]=(bp_[p.p]||0)+1; }); var tp=Object.keys(bp_).sort(function(x,y){return bp_[y]-bp_[x];})[0];
      if(tp&&bp_[tp]>=5&&Object.keys(ST.pos).length!==1) N.push(bp_[tp]+' of the top 10 are '+tp+'s.');
      teamNote(N,sorted.slice(0,10),'in the top 10');
      if(n>=10){ var z_=sorted[n-1]; N.push('<b>Last:</b> '+nm(z_)+' at '+fa(z_.x)+(sd&&Math.abs(z_.x-mean)/sd>=2?', '+(Math.abs(z_.x-mean)/sd).toFixed(1)+' standard deviations off the average':'')+'.'); }
      if(PACED) N.push(PACED+' on a '+paceG(ST.mode==='yr'?ST.yr:d.cur)+'-game pace (hollow bars).');
      sel('.slnotes').innerHTML='<h3 class="slh3">What jumps out</h3><ul>'+N.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>'; }
    function teamNote(N,arr,where){ var tm=teamsFor(), c={}; arr.forEach(function(p){ if(p.tm&&p.tm!=='0') c[p.tm]=(c[p.tm]||0)+1; }); var k=Object.keys(c).sort(function(a,b){return c[b]-c[a];});
      if(k.length&&c[k[0]]>=3&&tm[k[0]]) N.push('<b>'+esc(tm[k[0]][1])+'</b> has the most '+where+': '+c[k[0]]+' of '+arr.length+'.'); }
    function showTip(c,stick){ var p=PTS[+c.getAttribute('data-k')]; if(!p) return; var tp=sel('.sltip'), A_=SD(ST.a), B_=ST.b?SD(ST.b):null, tm=teamsFor();
      tp.innerHTML='<b>'+esc(p.n)+'</b><small>'+p.p+(p.yr&&ST.mode!=='yr'?', '+p.yr:'')+(p.tm&&p.tm!=='0'&&tm[p.tm]?', '+esc(tm[p.tm][1]):'')+(p.w!=null?', Week '+p.w:', '+p.g+' '+(ST.scope==='st'?'start':'game')+(p.g===1?'':'s'))+(p.pd?', on pace':'')+'</small>'+(p.play?'<small style="display:block;margin-top:3px;font-style:italic">'+esc(p.play)+'</small>':'')+'<br>'+(B_?esc(B_.label)+': '+F(ST.b,p.y)+'<br>':'')+esc(A_.label)+': '+F(ST.a,p.x);
      if(stick&&B_){ var kk=p.id+'|'+(p.yr||'')+'|'+(p.tm||''), on_=(box._shown||{})[kk]; tp.innerHTML+='<div class="sltipb"><button type="button" data-open="'+c.getAttribute('data-k')+'">Open his page</button><button type="button" data-pin="'+c.getAttribute('data-k')+'">'+(on_?'Hide name':'Show name')+'</button></div>'; }
      tp.classList.toggle('stuck',!!stick);
      tp.hidden=false; var bb=sel('.slchart').getBoundingClientRect(), cb=c.getBoundingClientRect(), x=cb.left-bb.left+(B_?cb.width/2:Math.min(cb.width,200)), y=cb.top-bb.top;
      tp.style.left=Math.max(4,Math.min(bb.width-236,x-115))+'px'; tp.style.top=Math.max(4,y-(B_?92:86))+'px'; }

    function ideas(){ var pick=QS.slice(); for(var i=pick.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=pick[i]; pick[i]=pick[j]; pick[j]=t; }
      sel('.slideas').innerHTML='<h3 class="slh3">Ideas to try</h3><div class="slqs">'+pick.slice(0,6).map(function(q){ return '<button type="button" class="slqc" data-q="'+QS.indexOf(q)+'"><b>'+esc(q[0])+'</b><span>'+esc(q[1])+'</span></button>'; }).join('')+'</div>'; }
    function useQ(q){ ST=JSON.parse(JSON.stringify(DEF_)); ST.a=q[2]; ST.b=q[3]; if(q[4]) q[4].split(',').forEach(function(p){ ST.pos[p]=1; }); if(q[5]) ST.scope=q[5]; OPEN=null; box._all=0; panel(); draw(); window.scrollTo({top:box.getBoundingClientRect().top+scrollY-90,behavior:'smooth'}); }
    function fresh(){ ST=JSON.parse(JSON.stringify(DEF_)); find=''; OPEN=null; box._all=0; panel(); draw(); ideas(); }

    box.innerHTML='<div class="slacts"><button type="button" class="slact" data-act="new">New chart</button><button type="button" class="slact" data-act="dice">Surprise me</button><button type="button" class="slact" data-act="copy">Copy link</button></div>'
      +'<p class="slsent"></p><p class="slhint">Tap any underlined part to change it.</p><div class="slpanel" hidden></div>'
      +'<div class="slchart"><p class="sldef"></p><svg class="slsvg" viewBox="0 0 760 470" role="img"></svg><div class="sltip" hidden></div></div>'
      +'<div class="slmore2"></div><div class="sltools"></div><div class="slkey"></div><div class="slnotes"></div><div class="slideas"></div>';
    var LAST_U=null;
    var STK=null;          // a clicked dot keeps its card open: click it again (or Open his page) to go to him
    box.addEventListener('mousemove',function(e){ if(STK) return; var c=e.target.closest&&e.target.closest('.slsvg .pt'), tp=sel('.sltip'); if(!c){ tp.hidden=true; return; } showTip(c); });
    box.addEventListener('mouseleave',function(){ if(!STK) sel('.sltip').hidden=true; });
    box.addEventListener('focusin',function(e){ var c=e.target.closest&&e.target.closest('.slsvg .pt'); if(c) showTip(c); });
    box.addEventListener('keydown',function(e){ var c=e.target.closest&&e.target.closest('.slsvg .pt'); if(c&&e.key==='Enter'){ var p=PTS[+c.getAttribute('data-k')]; if(p) location.hash='#/player/'+p.id+(p.yr?'/'+p.yr:''); }
      if(e.key==='Escape'&&OPEN){ OPEN=null; panel(); sentence(); } });
    box.addEventListener('mouseover',function(e){ var c=e.target.closest&&e.target.closest('.slchip[data-k]'), dsc=sel('.slpanel .sldesc'); if(dsc&&c&&(OPEN==='a'||OPEN==='b')) dsc.textContent=c.getAttribute('data-t')||c.textContent; });
    box.addEventListener('click',function(e){ var b=e.target.closest('button'), c=e.target.closest&&e.target.closest('.slsvg .pt');
      var lt=e.target.closest&&e.target.closest('.slsvg .ptl'); if(lt) c=sel('.slsvg .pt[data-k="'+lt.getAttribute('data-k')+'"]');      // a name picks its dot
      if(c){ var p=PTS[+c.getAttribute('data-k')]; if(!p) return;
        if(!ST.b){ if(matchMedia('(hover: none)').matches&&tapped!==c){ tapped=c; showTip(c); return; } location.hash='#/player/'+p.id+(p.yr?'/'+p.yr:''); return; }
        if(STK===c.getAttribute('data-k')){ location.hash='#/player/'+p.id+(p.yr?'/'+p.yr:''); return; }
        STK=c.getAttribute('data-k'); showTip(c,1); return; }
      if(b&&b.hasAttribute('data-open')){ var po=PTS[+b.getAttribute('data-open')]; if(po) location.hash=po.u?'#/'+po.u.replace(/\.html$/,''):'#/player/'+po.id+(po.yr?'/'+po.yr:''); return; }
      if(b&&b.hasAttribute('data-pin')){ var pp=PTS[+b.getAttribute('data-pin')]; if(!pp) return; var kp=pp.id+'|'+(pp.yr||'')+'|'+(pp.tm||''); box._pin=box._pin||{}; box._hide=box._hide||{};
        if((box._shown||{})[kp]){ delete box._pin[kp]; box._hide[kp]=1; } else { delete box._hide[kp]; box._pin[kp]=1; }
        var keep=b.getAttribute('data-pin'); draw(); var c2=sel('.slsvg .pt[data-k="'+keep+'"]'); if(c2){ STK=keep; showTip(c2,1); } return; }
      if(b&&b.hasAttribute('data-clrpin')){ box._pin={}; box._hide={}; STK=null; sel('.sltip').hidden=true; draw(); return; }
      if(STK&&!(e.target.closest&&e.target.closest('.sltip'))){ STK=null; sel('.sltip').hidden=true; }
      if(!b) return; tapped=null; var A=b.getAttribute('data-act');
      if(A==='new'){ fresh(); return; }
      if(A==='dice'){ var cur=ST.a+'|'+ST.b, q; do{ q=QS[Math.floor(Math.random()*QS.length)]; } while(q[2]+'|'+q[3]===cur); useQ(q); return; }
      if(A==='copy'){ var u=location.origin+'/statlab'+(enc()?'/'+enc():''); try{ navigator.clipboard.writeText(u).then(function(){ b.textContent='Copied'; setTimeout(function(){ b.textContent='Copy link'; },1600); }); }catch(_){ prompt('Copy this link',u); } return; }
      if(b.hasAttribute('data-pop')){ var k=b.getAttribute('data-pop'); OPEN=OPEN===k?null:k; panel(); sentence(); return; }
      if(b.hasAttribute('data-done')){ OPEN=null; panel(); sentence(); return; }
      if(b.classList.contains('slqc')){ useQ(QS[+b.getAttribute('data-q')]); return; }
      if(b.hasAttribute('data-all')){ box._all=box._all?0:1; draw(); return; }
      if(b.hasAttribute('data-swap')){ var t=ST.a; ST.a=ST.b; ST.b=t; draw(); return; }
      if(b.hasAttribute('data-flip')){ ST.low=ST.low?0:1; draw(); return; }
      if(b.classList.contains('slchip')&&b.hasAttribute('data-k')){ var k2=b.getAttribute('data-k');
        if(OPEN==='a'){ ST.a=k2; if(ST.b===k2) ST.b=''; } else ST.b=k2;
        if(onlyAll(k2)) ST.scope='all'; OPEN=null; box._all=0; panel(); draw(); return; }
      if(b.hasAttribute('data-unit')){ var un=b.getAttribute('data-unit'), wasP=ST.unit==='play'; ST.unit=un;
        if(un==='play'&&!/^ply_/.test(ST.a)){ ST.a='ply_wpa'; ST.b=''; } else if(un!=='play'&&wasP){ ST.a='fp'; ST.b=''; }
        if(un==='game'&&/-pg$/.test(ST.a)) ST.a=ST.a.replace(/-pg$/,''); OPEN=null; box._all=0; panel(); draw(); return; }
      if(b.hasAttribute('data-mode')){ var m=b.getAttribute('data-mode'); if(m.indexOf('yr:')===0){ ST.mode='yr'; ST.yr=m.slice(3); } else ST.mode=m;
        if(m==='wks'&&!Object.keys(ST.wk).length) weeksOf(d,ST.yr).forEach(function(w){ ST.wk[w]=1; }); if(!paceOK()) ST.pace=0;
        var tm2=teamsFor(); Object.keys(ST.teams).forEach(function(r){ if(!tm2[r]) delete ST.teams[r]; }); panel(); draw(); return; }
      if(b.hasAttribute('data-scope')){ ST.scope=b.getAttribute('data-scope'); panel(); draw(); return; }
      if(b.classList.contains('sltc')){ var r=b.getAttribute('data-r'); if(ST.teams[r]) delete ST.teams[r]; else ST.teams[r]=1; panel(); draw(); return; }
      if(b.hasAttribute('data-tall')){ ST.teams={}; Object.keys(teamsFor()).forEach(function(r){ ST.teams[r]=1; }); panel(); draw(); return; }
      if(b.hasAttribute('data-tnone')){ ST.teams={}; panel(); draw(); return; }
      if(b.classList.contains('slpc')){ var p_=b.getAttribute('data-p'); if(ST.pos[p_]) delete ST.pos[p_]; else ST.pos[p_]=1; panel(); draw(); return; }
      if(b.hasAttribute('data-w')){ var w=+b.getAttribute('data-w');
        if(e.shiftKey&&lastW!=null){ var lo=Math.min(lastW,w), hi=Math.max(lastW,w); weeksOf(d,ST.yr).forEach(function(x){ if(x>=lo&&x<=hi) ST.wk[x]=1; }); }
        else if(ST.wk[w]) delete ST.wk[w]; else ST.wk[w]=1; lastW=w; panel(); draw(); return; }
      if(b.hasAttribute('data-wq')){ var q2=b.getAttribute('data-wq'), Wk=weeksOf(d,ST.yr), reg=d.y[ST.yr].reg||14, Rg=Wk.filter(function(w){return w<=reg;}); ST.wk={};
        (q2==='all'?Wk:q2==='none'?[]:q2==='l4'?Wk.slice(-4):q2==='h1'?Rg.slice(0,Math.ceil(Rg.length/2)):Rg.slice(Math.ceil(Rg.length/2))).forEach(function(w){ ST.wk[w]=1; }); panel(); draw(); return; }
      var sg=b.closest('.slseg');
      if(sg){ var k3=sg.getAttribute('data-k'), v=b.getAttribute('data-v');
        if(k3==='grp'){ [].forEach.call(sg.children,function(x){ x.setAttribute('aria-pressed',x===b?'true':'false'); }); [].forEach.call(box.querySelectorAll('.slgp'),function(g){ g.hidden=g.getAttribute('data-g')!==v; }); return; }
        ST[k3]=v; if(k3==='part'&&!paceOK()) ST.pace=0; if(OPEN) panel(); draw(); } });
    box.addEventListener('change',function(e){ var t=e.target;
      if(t.matches('.slpc2')){ ST.pace=t.checked?1:0; draw(); }
      else if(t.matches('.slsplit')){ ST.split=t.checked?1:0; draw(); }
      else if(t.matches('.slyr')){ ST.yr=t.value; ST.wk={}; weeksOf(d,ST.yr).forEach(function(w){ ST.wk[w]=1; }); panel(); draw(); } });
    box.addEventListener('input',function(e){ var t=e.target;
      if(t.matches('.slmin')){ ST.min=t.value===''||+t.value<=1?null:Math.round(+t.value); draw(); }
      if(t.matches('.slfind')){ find=t.value.toLowerCase().trim(); t._wasFocused=1; var pos=t.selectionStart; draw(); var f=sel('.slfind'); f.focus(); try{ f.setSelectionRange(pos,pos); }catch(_){} } });
    var rz=null; window.addEventListener('resize',function(){ clearTimeout(rz); rz=setTimeout(function(){ if(box.offsetParent) draw(); },200); });
    return {open:function(u){ box._scrolled=0; if(u&&u!=='go'){ if(u===LAST_U) return; ST=JSON.parse(JSON.stringify(DEF_)); dec(u); ['a','b'].forEach(function(z){ var m=/^(sfp|spg)(-pg)?$/.exec(ST[z]||''); if(m){ ST[z]=(m[1]==='sfp'?'fp':'ppg')+(m[2]||''); ST.scope='st'; } }); if(onlyAll(ST.a)||onlyAll(ST.b)) ST.scope='all'; if(!d.y[ST.yr]) ST.yr=d.cur; OPEN=null; panel(); draw(); if(!sel('.slqc')) ideas(); } else fresh(); }}; }

  // ---------------------------------------------------------------- honors chips: a long list stays one tidy row
  // Order is already biggest honor first (titles, MVP, awards, then 2nd/3rd places, then Weekly/Game MVP counts).
  // The first 6 always show; past that, "+N more" opens the rest in place. 7 total just shows all 7.
  var CHIP_SHOW=6;
  window.chipFold=function(root){ [].forEach.call((root||document).querySelectorAll('.awl'),function(L){ if(L._folded) return; L._folded=1;
      var cs=[].filter.call(L.children,function(c){ return c.classList.contains('awc'); });
      if(cs.length<=CHIP_SHOW+1) return;
      cs.slice(CHIP_SHOW).forEach(function(c){ c.hidden=true; });
      var b=document.createElement('button'); b.type='button'; b.className='awc awxtra'; b.textContent='+'+(cs.length-CHIP_SHOW)+' more';
      b.addEventListener('click',function(){ var open=b.getAttribute('aria-expanded')==='true'; cs.slice(CHIP_SHOW).forEach(function(c){ c.hidden=open; }); b.setAttribute('aria-expanded',open?'false':'true'); b.textContent=open?'+'+(cs.length-CHIP_SHOW)+' more':'Show fewer'; L.appendChild(b); });
      b.setAttribute('aria-expanded','false'); L.appendChild(b); }); };
  if(document.readyState!=='loading') chipFold(); else document.addEventListener('DOMContentLoaded',function(){ chipFold(); });

  // ---------------------------------------------------------------- Advanced stats on a player page
  // Only the league's own numbers (points, ranks, WAR, WPA...). Box scores are a search away anywhere else; they live in the Stat Lab.
  var ADV=[['Fantasy',['fp','ppg','st','ros','srt','sfp','spg','bn','fa','mx','sd','rk','t1','el','sw','swr','pj','pjd']],['Value',['par','war','paa','wpa','cpa','poa','clu','won','lost','wpct']]];
  var ALLONLY=['st','ros','srt','sfp','spg','bn','fa'];
  window.SLadv=function(el){ var sec=el.querySelector('section.sladv'); if(!sec) return;
    var id=sec.getAttribute('data-id'), y0=sec.getAttribute('data-y')||null;
    sec.innerHTML='<h2>Advanced stats</h2><div class="sladvb"><p class="muted">Loading...</p></div>';
    var go=function(){ if(sec._on) return; sec._on=1; fill(); };
    if('IntersectionObserver' in window){ var io=new IntersectionObserver(function(es){ if(es.some(function(e){ return e.isIntersecting; })){ io.disconnect(); go(); } },{rootMargin:'400px'}); io.observe(sec); } else go();
    function fill(){ var box=sec.querySelector('.sladvb');
    load(function(d){ if(!d||!sec.isConnected){ box.innerHTML='<p class="muted">Couldn\'t load these.</p>'; sec._on=0; return; }
      var ys=yrsOf(d).filter(function(y){ return d.y[y].r[id]&&(!y0||y===y0); }); if(!ys.length){ sec.hidden=true; return; }
      var st={scope:'st',per:0};
      function lines(){ var L=[];      // [label, rows, class]
        ys.slice().reverse().forEach(function(y){ var reg=d.y[y].reg||14, all=rowsFor(d,id,y,null,'all',st.scope,''), po=all.filter(function(x){return x[0]>reg;});
          L.push([y0?'Season':y, all, '', y, 'all']);
          if(po.length){ L.push(['Regular season', all.filter(function(x){return x[0]<=reg;}), 'slsub', y, 'reg']); L.push(['Playoffs', po, 'slsub', y, 'po']); } });
        if(!y0&&ys.length>1) L.push(['Career', rowsFor(d,id,null,null,'all',st.scope,''), 'sltot', null, 'all']);
        return L; }
      // Boom or bust: how much his weekly points swing next to his own average (standard deviation / average), as a percentile
      // among every player at his position over the same stretch with 4+ games. 99th swings the most; 1st is the steadiest.
      var BOB={}, pos=sec.getAttribute('data-pos'), cv=function(A){ var n=A.gp; if(n<4) return null; var m=(A.fp||0)/n; if(m<=0) return null; var v=Math.max(0,A.fp2/n-m*m); return Math.sqrt(v)/m; };
      function bob(l){ if(l[4]==='po') return null; var me=cv(agg(l[1])); if(me==null) return null;
        var k=(l[3]||'car')+'|'+l[4]+'|'+st.scope;
        if(!BOB[k]){ var arr=[], ids={}; yrsOf(d).forEach(function(y){ if(l[3]&&y!==l[3]) return; for(var j in d.y[y].r) if((d.y[y].n[j]||[])[1]===pos) ids[j]=1; });
          Object.keys(ids).forEach(function(j){ var c=cv(agg(rowsFor(d,j,l[3]||null,null,l[4],st.scope,''))); if(c!=null) arr.push(c); });
          BOB[k]=arr.sort(function(a,b){return a-b;}); }
        var A_=BOB[k]; if(A_.length<5) return null; var below=0; A_.forEach(function(c){ if(c<me) below++; }); return Math.max(1,Math.min(99,Math.round(100*below/(A_.length-1||1)))); }
      // the ranking of everyone for that stat, same stretch and games, with him highlighted
      function rankUrl(k,l){ var key=k+(st.per&&SK[k]&&SK[k][6]?'-pg':''), q=['a.'+key,'b.'];
        if(l[3]) q.push('yr.'+l[3]); else q.push('m.car'); if(l[4]!=='all') q.push('p.'+l[4]); if(st.scope!=='st') q.push('s.'+st.scope); q.push('f.'+id);
        return '#/statlab/'+q.join('~'); }
      var ordn=function(n){ var sfx=['th','st','nd','rd'], v=n%100; return n+(sfx[(v-20)%10]||sfx[v]||sfx[0]); };
      function render(){ var LN=lines();
        var tb=ADV.map(function(g){ var cols=g[1].filter(function(k){ return !(st.scope==='st'&&ALLONLY.indexOf(k)>=0); }).map(function(k){ return SK[k]; });
          var head='<tr><th></th><th class="r">'+(st.scope==='st'?'Starts':'Games')+'</th>'+cols.map(function(s){ var lb=s[0]==='sd'?'Boom or bust':s[1], tp=s[0]==='sd'?'Percentile among '+pos+'s: how much his weekly points swing next to his own average. 99th swings the most (boom or bust), 1st is the steadiest. Needs 4+ games.':s[7]; return '<th class="r">'+(tp?'<span class="tip" tabindex="0" data-tip="'+esc(tp)+'">'+esc(lb)+'</span>':esc(lb))+'</th>'; }).join('')+'</tr>';
          var body=LN.map(function(l){ var A=agg(l[1]); return '<tr class="'+l[2]+'"><td>'+esc(l[0])+'</td><td class="r">'+(st.scope==='st'?A.st:A.gp)+'</td>'+cols.map(function(s){ if(s[0]==='sd'){ var b_=bob(l); return '<td class="r">'+(b_==null?'-':ordn(b_))+'</td>'; } var v=val(s[0],A,st.per,st.scope), u_=rankUrl(s[0],l); return '<td class="r'+((SIGNED.indexOf(s[0])>=0&&v)?(v>0?' pos':' neg'):'')+'">'+'<a class="slrk" href="'+u_+'" title="See everyone ranked">'+sgn(s[0],v,st.per)+'</a>'+'</td>'; }).join('')+'</tr>'; }).join('');
          return '<h3 class="sladvh">'+(g[0]==='Fantasy'?'Fantasy production':'Value to his team')+'</h3><div class="scroll"><table style="min-width:0"><thead>'+head+'</thead><tbody>'+body+'</tbody></table></div>'; }).join('');
        box.querySelector('.sladvt').innerHTML=tb;
        [].forEach.call(box.querySelectorAll('.slseg'),function(s){ var k=s.getAttribute('data-k'); [].forEach.call(s.children,function(b){ b.setAttribute('aria-pressed',String(st[k])===b.getAttribute('data-v')?'true':'false'); }); }); }
      box.innerHTML='<div class="slbar"><div class="slseg" data-k="scope"><button type="button" data-v="st">His starts</button><button type="button" data-v="all">Every game</button></div>'
        +'<div class="slseg" data-k="per"><button type="button" data-v="0">Totals</button><button type="button" data-v="1">Per game</button></div>'
        +'<a href="#/statlab" class="slq" style="margin-left:auto">Compare him with anyone in the Stat Lab</a></div><div class="sladvt"></div>'
        +'<p class="slnote">Hover a column name for what it means. WAR, WPA, CPA and Clutch only count weeks he was started.</p>';
      box.addEventListener('click',function(e){ var b=e.target.closest('.slseg button'); if(!b) return; var k=b.parentNode.getAttribute('data-k'), v=b.getAttribute('data-v'); st[k]=k==='per'?+v:v; render(); });
      render(); }); } };
})();
</script>
