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
  var D=null, Q=[];
  function load(cb){ if(D) return cb(D); Q.push(cb); if(Q.length>1) return;
    fetch('/gp/statlab.json?v='+(window.SLV||'')).then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(d){ D=d; var q=Q; Q=[]; q.forEach(function(f){ f(d); }); })
      .catch(function(){ var q=Q; Q=[]; q.forEach(function(f){ f(null); }); }); }
  function esc(x){ return String(x==null?'':x).replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function g(A,k){ return A[k]||0; }
  function dv(a,b){ return b?a/b:null; }

  // ---- every stat: [key, label, group, value from the sums, kind (n = number, p = percent, i = whole number), decimals, per-game base (g = games, s = starts, '' = already a rate), what it means]
  var S=[
    ['fp','Points','Fantasy',function(A){return g(A,'fp');},'n',1,'g','Fantasy points by league scoring, every game he played.'],
    ['ppg','Points per game','Fantasy',function(A){return dv(g(A,'fp'),A.gp);},'n',1,'','Points divided by games played.'],
    ['gp','Games played','Fantasy',function(A){return A.gp;},'i',0,'','NFL games he played in.'],
    ['st','Starts','Fantasy',function(A){return A.st;},'i',0,'','Weeks a Super League manager started him.'],
    ['sfp','Points in starts','Fantasy',function(A){return g(A,'sfp');},'n',1,'s','Points in weeks he was started.'],
    ['spg','Points per start','Fantasy',function(A){return dv(g(A,'sfp'),A.st);},'n',1,'','Points in starts divided by starts.'],
    ['bn','Bench points','Fantasy',function(A){return g(A,'bn');},'n',1,'g','Points while on a roster but not started.'],
    ['fa','Free agent points','Fantasy',function(A){return g(A,'fa');},'n',1,'g','Points while nobody rostered him.'],
    ['pj','Projected points','Fantasy',function(A){return g(A,'pj');},'n',1,'g','What the projections said before each game.'],
    ['pjd','Points over projection','Fantasy',function(A){return A.pjn?A.pjd:null;},'n',1,'g','Actual points minus projected, in games with a projection.'],
    ['mx','Best game','Fantasy',function(A){return A.mx;},'n',1,'','His highest single-game score.'],
    ['sd','Week-to-week swing','Fantasy',function(A){ if(A.gp<2) return null; var m=g(A,'fp')/A.gp; return Math.sqrt(Math.max(0,A.fp2/A.gp-m*m)); },'n',1,'','Standard deviation of his weekly points. Higher means boom or bust.'],
    ['rk','Average weekly rank','Fantasy',function(A){return dv(A.rks,A.rkn);},'n',1,'','Average finish at his position each week, among every NFL player. Lower is better.'],
    ['t1','Weeks as the #1','Fantasy',function(A){return A.t1;},'i',0,'','Weeks he scored the most at his position.'],
    ['t5','Top-5 weeks','Fantasy',function(A){return A.t5;},'i',0,'','Weeks in the top 5 at his position.'],
    ['t12','Top-12 weeks','Fantasy',function(A){return A.t12;},'i',0,'','Weeks in the top 12 at his position.'],
    ['t12r','Top-12 rate','Fantasy',function(A){return dv(A.t12,A.rkn);},'p',0,'','Share of his games in the top 12 at his position.'],
    ['par','PAR','Value',function(A){return g(A,'par');},'n',1,'s','Points above replacement in his starts.'],
    ['war','WAR','Value',function(A){return g(A,'war');},'n',2,'s','Wins above replacement in his starts.'],
    ['paa','PAA','Value',function(A){return g(A,'paa');},'n',1,'s','Points above the average starter at his position, in his starts.'],
    ['wpa','WPA','Value',function(A){return g(A,'wpa');},'p',1,'s','Win probability his plays added in his starts.'],
    ['cpa','CPA','Value',function(A){return g(A,'cpa');},'p',2,'s','Title odds his plays added in his starts.'],
    ['clu','Clutch','Value',function(A){return g(A,'clu');},'p',1,'s','WPA beyond what his points alone would predict: when the points came and how close the game was.'],
    ['won','Wins','Value',function(A){return g(A,'won');},'i',0,'','His team\'s wins in his starts.'],
    ['lost','Losses','Value',function(A){return g(A,'lost');},'i',0,'','His team\'s losses in his starts.'],
    ['wpct','Win %','Value',function(A){return dv(g(A,'won')+g(A,'tie')/2,g(A,'won')+g(A,'lost')+g(A,'tie'));},'p',0,'','His team\'s win rate in his starts.'],
    ['pass_cmp','Completions','Passing',function(A){return g(A,'pass_cmp');},'i',0,'g'],
    ['pass_att','Pass attempts','Passing',function(A){return g(A,'pass_att');},'i',0,'g'],
    ['cmpp','Completion %','Passing',function(A){return dv(g(A,'pass_cmp'),g(A,'pass_att'));},'p',1,''],
    ['pass_yd','Passing yards','Passing',function(A){return g(A,'pass_yd');},'i',0,'g'],
    ['pass_td','Passing TD','Passing',function(A){return g(A,'pass_td');},'i',0,'g'],
    ['pass_int','Interceptions thrown','Passing',function(A){return g(A,'pass_int');},'i',0,'g'],
    ['ypa','Yards per attempt','Passing',function(A){return dv(g(A,'pass_yd'),g(A,'pass_att'));},'n',1,''],
    ['tdp','TD rate','Passing',function(A){return dv(g(A,'pass_td'),g(A,'pass_att'));},'p',1,'','Touchdown passes per attempt.'],
    ['intp','INT rate','Passing',function(A){return dv(g(A,'pass_int'),g(A,'pass_att'));},'p',1,'','Interceptions per attempt.'],
    ['pass_2pt','Passing 2-pt','Passing',function(A){return g(A,'pass_2pt');},'i',0,'g'],
    ['rush_att','Carries','Rushing',function(A){return g(A,'rush_att');},'i',0,'g'],
    ['rush_yd','Rushing yards','Rushing',function(A){return g(A,'rush_yd');},'i',0,'g'],
    ['ypc','Yards per carry','Rushing',function(A){return dv(g(A,'rush_yd'),g(A,'rush_att'));},'n',1,''],
    ['rush_td','Rushing TD','Rushing',function(A){return g(A,'rush_td');},'i',0,'g'],
    ['rush_2pt','Rushing 2-pt','Rushing',function(A){return g(A,'rush_2pt');},'i',0,'g'],
    ['rec_tgt','Targets','Receiving',function(A){return g(A,'rec_tgt');},'i',0,'g'],
    ['rec','Catches','Receiving',function(A){return g(A,'rec');},'i',0,'g'],
    ['ctch','Catch rate','Receiving',function(A){return dv(g(A,'rec'),g(A,'rec_tgt'));},'p',0,'','Catches per target.'],
    ['rec_yd','Receiving yards','Receiving',function(A){return g(A,'rec_yd');},'i',0,'g'],
    ['ypr','Yards per catch','Receiving',function(A){return dv(g(A,'rec_yd'),g(A,'rec'));},'n',1,''],
    ['ypt','Yards per target','Receiving',function(A){return dv(g(A,'rec_yd'),g(A,'rec_tgt'));},'n',1,''],
    ['rec_td','Receiving TD','Receiving',function(A){return g(A,'rec_td');},'i',0,'g'],
    ['rec_2pt','Receiving 2-pt','Receiving',function(A){return g(A,'rec_2pt');},'i',0,'g'],
    ['tch','Touches','Scrimmage',function(A){return g(A,'rush_att')+g(A,'rec');},'i',0,'g','Carries plus catches.'],
    ['scy','Scrimmage yards','Scrimmage',function(A){return g(A,'rush_yd')+g(A,'rec_yd');},'i',0,'g','Rushing plus receiving yards.'],
    ['ypto','Yards per touch','Scrimmage',function(A){return dv(g(A,'rush_yd')+g(A,'rec_yd'),g(A,'rush_att')+g(A,'rec'));},'n',1,''],
    ['std','Scrimmage TD','Scrimmage',function(A){return g(A,'rush_td')+g(A,'rec_td');},'i',0,'g','Rushing plus receiving touchdowns.'],
    ['fum_lost','Fumbles lost','Scrimmage',function(A){return g(A,'fum_lost');},'i',0,'g'],
    ['fgm','Field goals made','Kicking',function(A){return g(A,'fgm');},'i',0,'g'],
    ['fga','Field goal tries','Kicking',function(A){return g(A,'fga');},'i',0,'g'],
    ['fgp','Field goal %','Kicking',function(A){return dv(g(A,'fgm'),g(A,'fga'));},'p',0,''],
    ['lng','Longest field goal','Kicking',function(A){return A.lng||null;},'i',0,''],
    ['xpm','Extra points made','Kicking',function(A){return g(A,'xpm');},'i',0,'g'],
    ['xpa','Extra point tries','Kicking',function(A){return g(A,'xpa');},'i',0,'g'],
    ['xpp','Extra point %','Kicking',function(A){return dv(g(A,'xpm'),g(A,'xpa'));},'p',0,''],
    ['sack','Sacks','Defense',function(A){return g(A,'sack');},'n',1,'g'],
    ['int','Interceptions','Defense',function(A){return g(A,'int');},'i',0,'g'],
    ['fum_rec','Fumble recoveries','Defense',function(A){return g(A,'fum_rec');},'i',0,'g'],
    ['dtd','Defensive and return TD','Defense',function(A){return g(A,'def_td')+g(A,'def_st_td')+g(A,'st_td');},'i',0,'g'],
    ['safe','Safeties','Defense',function(A){return g(A,'safe');},'i',0,'g'],
    ['blk_kick','Blocked kicks','Defense',function(A){return g(A,'blk_kick');},'i',0,'g'],
    ['pag','Points allowed per game','Defense',function(A){return dv(g(A,'pts_allow'),A.gp);},'n',1,''],
    ['yag','Yards allowed per game','Defense',function(A){return dv(g(A,'yds_allow'),A.gp);},'n',1,'']
  ];
  var SK={}; S.forEach(function(x){ SK[x[0]]=x; });
  var GROUPS=['Fantasy','Value','Passing','Rushing','Receiving','Scrimmage','Kicking','Defense'];
  var PCOL={QB:'#B6412E',RB:'#1F7A52',WR:'#2F6DB5',TE:'#C98A12',K:'#7A5AA6',DEF:'#5D6576'};
  var POSG={QB:['Fantasy','Value','Passing','Rushing'],RB:['Fantasy','Value','Rushing','Receiving','Scrimmage'],WR:['Fantasy','Value','Receiving','Rushing','Scrimmage'],TE:['Fantasy','Value','Receiving','Scrimmage'],K:['Fantasy','Value','Kicking'],DEF:['Fantasy','Value','Defense']};

  function agg(rows){
    var A={gp:0,st:0,n:0,fp2:0,mx:null,rkn:0,rks:0,t1:0,t5:0,t12:0,lng:0,pjn:0,pjd:0,sfp:0};
    rows.forEach(function(x){ var v=x[3]; A.n++; if(x[2]){ A.st++; A.sfp+=v.fp||0; }
      for(var k in v){ if(k==='fgm_lng'){ A.lng=Math.max(A.lng,v[k]); continue; } if(k==='rk'||k==='gp') continue; A[k]=(A[k]||0)+v[k]; }
      if(v.gp){ A.gp++; var f=v.fp||0; A.fp2+=f*f; A.mx=A.mx==null?f:Math.max(A.mx,f); }
      if(v.rk){ A.rkn++; A.rks+=v.rk; if(v.rk===1) A.t1++; if(v.rk<=5) A.t5++; if(v.rk<=12) A.t12++; }
      if(v.pj!=null&&v.gp){ A.pjn++; A.pjd+=(v.fp||0)-v.pj; } });
    return A; }
  // a stat's value for a set of sums; per game divides counting stats by games (or starts, for start-only stats)
  function val(k,A,per,scope){ var s=SK[k], v=s[3](A); if(v==null) return null;
    if(per&&s[6]){ var d=(s[6]==='s'||scope==='st')?A.st:A.gp; return d?v/d:null; } return v; }
  function fmt(k,v,per){ if(v==null||isNaN(v)) return '-'; var s=SK[k], dp=s[5];
    if(s[4]==='p') return (v*100).toFixed(dp)+'%';
    if(per&&s[6]) dp=Math.max(dp,s[4]==='i'?1:dp);
    if(s[4]==='i'&&!(per&&s[6])) return String(Math.round(v));
    return v.toFixed(dp); }
  function sgn(k,v,per){ var t=fmt(k,v,per); return (v>0&&['par','war','paa','wpa','cpa','clu','pjd'].indexOf(k)>=0?'+':'')+t; }
  function wlab(w){ return (typeof WKN!=='undefined'&&WKN[w])||('Week '+w); }
  function wshort(w){ var n=(typeof WKN!=='undefined'&&WKN[w]); return n?n.replace('Wild Card','WC').replace('Semifinals','Semis').replace('Championship','Final'):'W'+w; }
  function stOpts(sel){ return GROUPS.map(function(gr){ return '<optgroup label="'+gr+'">'+S.filter(function(s){return s[2]===gr;}).map(function(s){ return '<option value="'+s[0]+'"'+(s[0]===sel?' selected':'')+'>'+esc(s[1])+'</option>'; }).join('')+'</optgroup>'; }).join(''); }
  function nmOf(d,id){ var y=Object.keys(d.y).sort().reverse(); for(var k=0;k<y.length;k++){ var n=d.y[y[k]].n[id]; if(n) return n; } return [id,'']; }

  // ---------------------------------------------------------------- Stat Lab page
  var ST={x:'ppg',y:'war',mode:'sea',yr:null,wk:{},part:'all',scope:'all',per:0,pos:'All',tm:'',min:null,find:'',sort:'y',dir:-1};
  var PRE=[['Pick a matchup...','',''],['Points per game vs WAR','ppg','war'],['Projected vs actual points','pj','fp'],['Boom or bust: PPG vs weekly swing','ppg','sd'],['Points vs clutch','paa','clu'],
           ['Volume vs efficiency: targets vs yards per target','rec_tgt','ypt'],['Workload: carries vs yards per carry','rush_att','ypc'],['Passing: attempts vs yards per attempt','pass_att','ypa'],['WPA vs CPA','wpa','cpa'],['Bench points vs points in starts','bn','sfp']];
  window.SLgo=function(pg){ if(pg.getAttribute('data-p')!=='statlab') return; var box=pg.querySelector('#sl'); if(!box||box._on) return; box._on=1;
    load(function(d){ if(!d){ box._on=0; box.innerHTML='<p class="muted">Couldn\'t load the stats. <a href="">Try again</a></p>'; return; } ST.yr=d.cur; lab(box,d); }); };

  function yrsOf(d){ return Object.keys(d.y).sort(); }
  function weeksOf(d,y){ var s={}; var R=d.y[y].r; for(var i in R) R[i].forEach(function(x){ s[x[0]]=1; }); return Object.keys(s).map(Number).sort(function(a,b){return a-b;}); }
  function rowsFor(d,id,y0,wk,part,scope,tm){ var out=[];
    Object.keys(d.y).forEach(function(y){ if(y0&&y!==y0) return; var Y=d.y[y], R=Y.r[id]; if(!R) return; var reg=Y.reg||14;
      R.forEach(function(x){ if(wk&&!wk[x[0]]) return; if(part==='reg'&&x[0]>reg) return; if(part==='po'&&x[0]<=reg) return;
        if(scope==='st'&&!x[2]) return; if(tm&&String(x[1])!==String(tm)) return; out.push(x); }); });
    return out; }

  function lab(box,d){
    var ys=yrsOf(d);
    var h='<div class="slc">'
      +'<label class="slf"><span>Up the side (Y)</span><span class="slax"><b>Y</b><select class="slsel" data-k="y">'+stOpts(ST.y)+'</select></span></label>'
      +'<label class="slf"><span>Across the bottom (X)</span><span class="slax"><b>X</b><select class="slsel" data-k="x">'+stOpts(ST.x)+'</select><button type="button" class="slsw" title="Swap X and Y">Swap</button></span></label>'
      +'<div class="slf wide"><span>Time frame</span><div class="slrow"><div class="slseg" data-k="mode"><button type="button" data-v="car">Career</button><button type="button" data-v="sea">Season</button><button type="button" data-v="wks">Pick weeks</button></div>'
      +'<select class="slsel slyr" style="width:auto" aria-label="Season">'+ys.slice().reverse().map(function(y){return '<option>'+y+'</option>';}).join('')+'</select>'
      +'<div class="slseg" data-k="part"><button type="button" data-v="all">Whole season</button><button type="button" data-v="reg">Regular season</button><button type="button" data-v="po">Playoffs</button></div></div>'
      +'<div class="slwkbox" hidden><div class="slwk"></div><div class="slrow" style="margin-top:6px"><button type="button" class="slq" data-q="all">All</button><button type="button" class="slq" data-q="none">None</button><button type="button" class="slq" data-q="l4">Last 4</button><button type="button" class="slq" data-q="h1">First half</button><button type="button" class="slq" data-q="h2">Second half</button><span class="slnote" style="margin:0">Click weeks to add or remove them. Shift-click to fill a range.</span></div></div></div>'
      +'<div class="slf"><span>Which games</span><div class="slseg" data-k="scope"><button type="button" data-v="all">Every NFL game</button><button type="button" data-v="st">Super League starts only</button></div></div>'
      +'<div class="slf"><span>Count</span><div class="slseg" data-k="per"><button type="button" data-v="0">Totals</button><button type="button" data-v="1">Per game</button></div></div>'
      +'<div class="slf wide"><span>Position</span><div class="slseg" data-k="pos">'+['All','QB','RB','WR','TE','K','DEF'].map(function(p){return '<button type="button" data-v="'+p+'">'+p+'</button>';}).join('')+'</div></div>'
      +'<label class="slf"><span>Only his weeks on</span><select class="slsel sltm"><option value="">Any team, or none</option>'+Object.keys(d.y[d.cur].tm).map(function(r){ var t=d.y[d.cur].tm[r]; return '<option value="'+r+'">'+esc(t[0])+' ('+esc(t[1])+')</option>'; }).join('')+'</select></label>'
      +'<div class="slrow" style="align-items:end"><label class="slf"><span>Fewest games</span><input class="slin slmin" type="number" min="0" step="1" placeholder="auto"></label>'
      +'<label class="slf" style="flex:1"><span>Find a player</span><input class="slin slfind" type="search" placeholder="Name" autocomplete="off"></label></div>'
      +'<label class="slf wide"><span>Quick looks</span><select class="slsel slpre">'+PRE.map(function(p,i){return '<option value="'+i+'">'+esc(p[0])+'</option>';}).join('')+'</select></label>'
      +'</div><div class="slchart"><svg class="slsvg" viewBox="0 0 760 470" role="img" aria-label="Scatter chart"></svg><div class="sltip" hidden></div></div>'
      +'<div class="slkey">'+Object.keys(PCOL).map(function(p){return '<span><i style="background:'+PCOL[p]+'"></i>'+p+'</span>';}).join('')+'<span>Dashed lines: the middle player on each axis. Click a dot to open his page.</span></div>'
      +'<p class="slsum"></p>'
      +'<section style="padding-top:22px"><div class="scroll"><table class="sltb" style="min-width:0"><thead></thead><tbody></tbody></table></div><p class="slnote">Box-score stats cover every week of every player who has been on a Super League roster, free-agent weeks included. PAR, WAR, PAA, WPA, CPA and Clutch only exist in weeks he was started.</p></section>';
    box.innerHTML=h;
    var sel=function(q){ return box.querySelector(q); };
    function seg(){ [].forEach.call(box.querySelectorAll('.slseg'),function(s){ var k=s.getAttribute('data-k'); [].forEach.call(s.children,function(b){ b.setAttribute('aria-pressed',String(ST[k])===b.getAttribute('data-v')?'true':'false'); }); });
      sel('.slyr').value=ST.yr; sel('.slyr').hidden=ST.mode==='car'; sel('.slwkbox').hidden=ST.mode!=='wks';
      box.querySelector('.slseg[data-k="part"]').hidden=ST.mode==='wks';
      var wks=weeksOf(d,ST.yr), reg=d.y[ST.yr].reg||14;
      sel('.slwk').innerHTML=wks.map(function(w){ return '<button type="button" data-w="'+w+'" class="'+(w>reg?'po':'')+'" aria-pressed="'+(ST.wk[w]?'true':'false')+'" title="'+esc(wlab(w))+'">'+esc(wshort(w))+'</button>'; }).join(''); }
    var lastW=null;
    box.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return;
      var sg=b.closest('.slseg'); if(sg){ var k=sg.getAttribute('data-k'), v=b.getAttribute('data-v'); ST[k]=(k==='per')?+v:v;
        if(k==='mode'&&v==='wks'&&!Object.keys(ST.wk).length) weeksOf(d,ST.yr).forEach(function(w){ ST.wk[w]=1; });
        seg(); draw(); return; }
      if(b.classList.contains('slsw')){ var t=ST.x; ST.x=ST.y; ST.y=t; sel('[data-k="x"]').value=ST.x; sel('[data-k="y"]').value=ST.y; draw(); return; }
      if(b.hasAttribute('data-w')){ var w=+b.getAttribute('data-w');
        if(e.shiftKey&&lastW!=null){ var a=Math.min(lastW,w), z=Math.max(lastW,w); weeksOf(d,ST.yr).forEach(function(x){ if(x>=a&&x<=z) ST.wk[x]=1; }); }
        else if(ST.wk[w]) delete ST.wk[w]; else ST.wk[w]=1;
        lastW=w; seg(); draw(); return; }
      if(b.hasAttribute('data-q')){ var q=b.getAttribute('data-q'), W=weeksOf(d,ST.yr), reg=d.y[ST.yr].reg||14, R=W.filter(function(w){return w<=reg;}); ST.wk={};
        var pick=q==='all'?W:q==='none'?[]:q==='l4'?W.slice(-4):q==='h1'?R.slice(0,Math.ceil(R.length/2)):R.slice(Math.ceil(R.length/2));
        pick.forEach(function(w){ ST.wk[w]=1; }); seg(); draw(); } });
    box.addEventListener('change',function(e){ var t=e.target;
      if(t.matches('.slsel[data-k]')){ ST[t.getAttribute('data-k')]=t.value; draw(); }
      else if(t.matches('.slyr')){ ST.yr=t.value; ST.wk={}; if(ST.mode==='wks') weeksOf(d,ST.yr).forEach(function(w){ ST.wk[w]=1; }); seg(); draw(); }
      else if(t.matches('.sltm')){ ST.tm=t.value; draw(); }
      else if(t.matches('.slpre')){ var p=PRE[+t.value]; if(p[1]){ ST.x=p[1]; ST.y=p[2]; sel('[data-k="x"]').value=ST.x; sel('[data-k="y"]').value=ST.y; draw(); } t.value='0'; } });
    box.addEventListener('input',function(e){ var t=e.target;
      if(t.matches('.slmin')){ ST.min=t.value===''?null:Math.max(0,+t.value); draw(); }
      if(t.matches('.slfind')){ ST.find=t.value.toLowerCase().trim(); draw(); } });
    box.querySelector('thead').addEventListener('click',function(e){ var th=e.target.closest('th[data-s]'); if(!th) return; var k=th.getAttribute('data-s'); if(ST.sort===k) ST.dir=-ST.dir; else { ST.sort=k; ST.dir=(k==='n'||k==='p')?1:-1; } table(); });
    var PTS=[];
    function draw(){
      var wk=ST.mode==='wks'?ST.wk:null, y0=ST.mode==='car'?null:ST.yr, part=ST.mode==='wks'?'all':ST.part;
      var nW=ST.mode==='wks'?Object.keys(ST.wk).length:(ST.mode==='car'?99:weeksOf(d,ST.yr).filter(function(w){ var reg=d.y[ST.yr].reg||14; return part==='all'||(part==='reg'?w<=reg:w>reg); }).length);
      var mn=ST.min!=null?ST.min:Math.max(1,Math.min(4,Math.ceil(nW/3)));
      var ids={}; Object.keys(d.y).forEach(function(y){ if(y0&&y!==y0) return; for(var i in d.y[y].r) ids[i]=1; });
      PTS=[];
      Object.keys(ids).forEach(function(id){ var nm=nmOf(d,id); if(ST.pos!=='All'&&nm[1]!==ST.pos) return;
        var rows=rowsFor(d,id,y0,wk,part,ST.scope,ST.tm); if(!rows.length) return; var A=agg(rows), n=ST.scope==='st'?A.st:A.gp; if(n<mn||!n) return;
        var xv=val(ST.x,A,ST.per,ST.scope), yv=val(ST.y,A,ST.per,ST.scope); if(xv==null||yv==null||!isFinite(xv)||!isFinite(yv)) return;
        PTS.push({id:id,n:nm[0],p:nm[1],x:xv,y:yv,g:n}); });
      var svg=sel('.slsvg'), sm=sel('.slchart').clientWidth<600, W=sm?400:760, H=sm?440:470, L=sm?50:62, R=sm?12:20, T=16, B=52; svg.setAttribute('viewBox','0 0 '+W+' '+H);
      if(!PTS.length){ svg.innerHTML='<text x="'+(W/2)+'" y="'+(H/2)+'" text-anchor="middle" font-size="15" fill="var(--mute)">Nobody fits these filters. Try fewer games or a wider time frame.</text>'; sel('.slsum').textContent=''; table(); return; }
      function ext(k){ var a=PTS.map(function(p){return p[k];}), lo=Math.min.apply(null,a), hi=Math.max.apply(null,a); if(lo===hi){ lo-=1; hi+=1; } var pad=(hi-lo)*0.06; return [lo-pad,hi+pad]; }
      var ex=ext('x'), ey=ext('y'), X=function(v){ return L+(W-L-R)*(v-ex[0])/(ex[1]-ex[0]); }, Y=function(v){ return H-B-(H-T-B)*(v-ey[0])/(ey[1]-ey[0]); };
      function ticks(e){ var span=e[1]-e[0], st=Math.pow(10,Math.floor(Math.log10(span/5))), m=span/5/st; st*=m>5?10:m>2?5:m>1?2:1; var a=[], v=Math.ceil(e[0]/st)*st; for(;v<=e[1]+1e-9;v+=st) a.push(+v.toFixed(10)); return a; }
      var tf=function(k,v){ var s=SK[k]; return s[4]==='p'?(v*100).toFixed(Math.abs(v)<0.1&&s[5]>1?1:0)+'%':(Math.abs(v)>=100?Math.round(v):+v.toFixed(2)); };
      var o='';
      ticks(ex).forEach(function(v){ o+='<line x1="'+X(v).toFixed(1)+'" x2="'+X(v).toFixed(1)+'" y1="'+T+'" y2="'+(H-B)+'" stroke="#EDF0F5"/><text x="'+X(v).toFixed(1)+'" y="'+(H-B+18)+'" text-anchor="middle" font-size="12" fill="var(--mute)">'+tf(ST.x,v)+'</text>'; });
      ticks(ey).forEach(function(v){ o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'" stroke="#EDF0F5"/><text x="'+(L-8)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end" font-size="12" fill="var(--mute)">'+tf(ST.y,v)+'</text>'; });
      if(ex[0]<0&&ex[1]>0) o+='<line x1="'+X(0)+'" x2="'+X(0)+'" y1="'+T+'" y2="'+(H-B)+'" stroke="#B8C2D6"/>';
      if(ey[0]<0&&ey[1]>0) o+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(0)+'" y2="'+Y(0)+'" stroke="#B8C2D6"/>';
      var med=function(k){ var a=PTS.map(function(p){return p[k];}).sort(function(a,b){return a-b;}); return a[Math.floor(a.length/2)]; }, mx=med('x'), my=med('y');
      o+='<line x1="'+X(mx).toFixed(1)+'" x2="'+X(mx).toFixed(1)+'" y1="'+T+'" y2="'+(H-B)+'" stroke="#9AA3B5" stroke-dasharray="4 4"/><line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(my).toFixed(1)+'" y2="'+Y(my).toFixed(1)+'" stroke="#9AA3B5" stroke-dasharray="4 4"/>';
      var n=PTS.length, sx=0, sy=0, sxx=0, syy=0, sxy=0; PTS.forEach(function(p){ sx+=p.x; sy+=p.y; sxx+=p.x*p.x; syy+=p.y*p.y; sxy+=p.x*p.y; });
      var vx=sxx-sx*sx/n, vy=syy-sy*sy/n, cv=sxy-sx*sy/n, r=(vx>0&&vy>0)?cv/Math.sqrt(vx*vy):null;
      if(r!=null&&n>=5){ var b=cv/vx, a=sy/n-b*sx/n, x1=ex[0], x2=ex[1], y1=a+b*x1, y2=a+b*x2;
        var cl=function(xa,ya,xb,yb){ return [xa,ya,xb,yb]; }; o+='<clipPath id="slcp"><rect x="'+L+'" y="'+T+'" width="'+(W-L-R)+'" height="'+(H-T-B)+'"/></clipPath><line clip-path="url(#slcp)" x1="'+X(x1).toFixed(1)+'" y1="'+Y(y1).toFixed(1)+'" x2="'+X(x2).toFixed(1)+'" y2="'+Y(y2).toFixed(1)+'" stroke="var(--flag)" stroke-width="2.5" opacity=".9"/>'; }
      o+='<text x="'+((L+W-R)/2)+'" y="'+(H-10)+'" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">'+esc(SK[ST.x][1]+(ST.per&&SK[ST.x][6]?' per game':''))+'</text>';
      o+='<text transform="translate(16 '+((T+H-B)/2)+') rotate(-90)" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">'+esc(SK[ST.y][1]+(ST.per&&SK[ST.y][6]?' per game':''))+'</text>';
      // labels: the most unusual players (furthest from the middle on both axes), plus anyone searched for
      var zx=Math.sqrt(vx/n)||1, zy=Math.sqrt(vy/n)||1;
      PTS.forEach(function(p){ p.z=Math.pow((p.x-sx/n)/zx,2)+Math.pow((p.y-sy/n)/zy,2); p.hl=!!(ST.find&&p.n.toLowerCase().indexOf(ST.find)>=0); });
      var lab_=PTS.slice().sort(function(a,b){ return (b.hl-a.hl)||(b.z-a.z); }).slice(0,ST.find?(sm?8:14):(sm?6:10)), boxes=[], lbl='';
      lab_.forEach(function(p){ var px=X(p.x), py=Y(p.y), w=p.n.length*6.6+6, left=px+8+w>W-R, bx=left?px-8-w:px+8, by=py-8, hit=boxes.some(function(q){ return bx<q[0]+q[2]&&bx+w>q[0]&&by<q[1]+16&&by+16>q[1]; });
        if(hit&&!p.hl) return; boxes.push([bx,by,w]); lbl+='<text x="'+(left?px-9:px+9).toFixed(1)+'" y="'+(py+4).toFixed(1)+'" text-anchor="'+(left?'end':'start')+'" font-size="12" font-weight="700" fill="var(--ink)" paint-order="stroke" stroke="#fff" stroke-width="3" pointer-events="none">'+esc(p.n)+'</text>'; });
      PTS.slice().sort(function(a,b){ return a.hl-b.hl; }).forEach(function(p){ o+='<circle class="pt" data-id="'+esc(p.id)+'" cx="'+X(p.x).toFixed(1)+'" cy="'+Y(p.y).toFixed(1)+'" r="'+(p.hl?8:5.5)+'" fill="'+(PCOL[p.p]||'#888')+'" fill-opacity="'+(ST.find&&!p.hl?.25:.85)+'" stroke="'+(p.hl?'var(--ink)':'#fff')+'" stroke-width="'+(p.hl?2.5:1)+'"/>'; });
      svg.innerHTML=o+lbl; svg._X=X; svg._Y=Y;
      var str=r==null?'':(Math.abs(r)>=.7?'strong':Math.abs(r)>=.4?'moderate':Math.abs(r)>=.2?'weak':'little to no');
      var tfx=ST.mode==='car'?'over their careers':ST.mode==='sea'?('in '+ST.yr+(part==='reg'?"'s regular season":part==='po'?"'s playoffs":'')):(Object.keys(ST.wk).length+' week'+(Object.keys(ST.wk).length===1?'':'s')+' of '+ST.yr);
      sel('.slsum').innerHTML='<b>'+n+' player'+(n===1?'':'s')+'</b> '+tfx+(ST.scope==='st'?', Super League starts only':'')+', with at least '+mn+' '+(ST.scope==='st'?'start':'game')+(mn===1?'':'s')+'. '
        +(r==null||n<5?'':'The two stats have '+str+' '+(r>0?'positive ':r<0?'negative ':'')+'correlation (r = '+r.toFixed(2)+'); the gold line is the best fit.');
      table(); }
    function table(){ var th=function(k,l,c){ return '<th data-s="'+k+'"'+(c?' class="'+c+'"':'')+(ST.sort===k?' aria-sort="'+(ST.dir>0?'ascending':'descending')+'"':'')+'>'+l+'</th>'; };
      box.querySelector('thead').innerHTML='<tr><th></th>'+th('n','Player')+th('p','Pos')+th('y',esc(SK[ST.y][1]),'r')+th('x',esc(SK[ST.x][1]),'r')+th('g',ST.scope==='st'?'Starts':'Games','r')+'</tr>';
      var a=PTS.slice().sort(function(p,q){ var k=ST.sort, u=p[k], v=q[k]; return (typeof u==='string'?u.localeCompare(v):u-v)*ST.dir; });
      box.querySelector('tbody').innerHTML=a.map(function(p,i){ var o=(window.PD&&PD[p.id]&&PD[p.id].o)?PD[p.id].o:0;
        return '<tr'+(p.hl?' class="hl"':'')+'><td class="muted">'+(i+1)+'</td><td><a href="#/player/'+esc(p.id)+'"><b>'+esc(p.n)+'</b></a>'+(o&&window.TM&&TM[o]?' <small class="muted">'+esc(TM[o][1])+'</small>':'')+'</td><td><span style="color:'+(PCOL[p.p]||'inherit')+';font-weight:700">'+p.p+'</span></td><td class="r">'+sgn(ST.y,p.y,ST.per)+'</td><td class="r">'+sgn(ST.x,p.x,ST.per)+'</td><td class="r">'+p.g+'</td></tr>'; }).join(''); }
    var tip=sel('.sltip'), svg=sel('.slsvg');
    svg.addEventListener('mousemove',function(e){ var c=e.target.closest&&e.target.closest('.pt'); if(!c){ tip.hidden=true; return; }
      var p=PTS.filter(function(q){return q.id===c.getAttribute('data-id');})[0]; if(!p) return;
      tip.innerHTML='<b>'+esc(p.n)+'</b><small>'+p.p+', '+p.g+' '+(ST.scope==='st'?'start':'game')+(p.g===1?'':'s')+'</small><br>'+esc(SK[ST.y][1])+': '+sgn(ST.y,p.y,ST.per)+'<br>'+esc(SK[ST.x][1])+': '+sgn(ST.x,p.x,ST.per);
      tip.hidden=false; var bb=sel('.slchart').getBoundingClientRect(), cb=c.getBoundingClientRect(), x=cb.left-bb.left+cb.width/2, y=cb.top-bb.top;
      tip.style.left=Math.max(4,Math.min(bb.width-236,x-115))+'px'; tip.style.top=Math.max(4,y-92)+'px'; });
    svg.addEventListener('mouseleave',function(){ tip.hidden=true; });
    svg.addEventListener('click',function(e){ var c=e.target.closest&&e.target.closest('.pt'); if(c) location.hash='#/player/'+c.getAttribute('data-id'); });
    var rz=null; window.addEventListener('resize',function(){ clearTimeout(rz); rz=setTimeout(function(){ if(box.offsetParent) draw(); },200); });
    seg(); draw(); }

  // ---------------------------------------------------------------- Advanced stats on a player page
  window.SLadv=function(el){ var sec=el.querySelector('section.sladv'); if(!sec) return;
    var id=sec.getAttribute('data-id'), y0=sec.getAttribute('data-y')||null, pos=sec.getAttribute('data-pos');
    load(function(d){ if(!d||!sec.isConnected) return; var ys=yrsOf(d).filter(function(y){ return d.y[y].r[id]&&(!y0||y===y0); }); if(!ys.length) return;
      var gs=(POSG[pos]||['Fantasy','Value']).filter(function(gr){ return gr==='Fantasy'||gr==='Value'||ys.some(function(y){ var A=agg(rowsFor(d,id,y,null,'all','all','')); return S.some(function(s){ return s[2]===gr&&s[6]==='g'&&(s[3](A)||0)!==0; }); }); });
      var st={g:gs[0],scope:'all',per:0};
      function lines(){ var L=[];      // [label, rows, class]
        ys.slice().reverse().forEach(function(y){ var reg=d.y[y].reg||14, all=rowsFor(d,id,y,null,'all',st.scope,''), po=all.filter(function(x){return x[0]>reg;});
          L.push([y0?y+' season':y, all, '']);
          if(po.length){ L.push(['Regular season', all.filter(function(x){return x[0]<=reg;}), 'slsub']); L.push(['Playoffs', po, 'slsub']); } });
        if(!y0&&ys.length>1) L.push(['Career', rowsFor(d,id,null,null,'all',st.scope,''), 'sltot']);
        return L; }
      function render(){ var cols=S.filter(function(s){ return s[2]===st.g; });
        cols=cols.filter(function(s){ return s[0]!=='gp'&&!(st.g==='Fantasy'&&st.scope==='st'&&['st','sfp','spg','bn','fa'].indexOf(s[0])>=0); });
        var head='<tr><th></th><th class="r">'+(st.scope==='st'?'Starts':'G')+'</th>'+cols.map(function(s){ return '<th class="r">'+(s[7]?'<span class="tip" tabindex="0" data-tip="'+esc(s[7])+'">'+esc(s[1])+'</span>':esc(s[1]))+'</th>'; }).join('')+'</tr>';
        var body=lines().map(function(l){ var A=agg(l[1]); return '<tr class="'+l[2]+'"><td>'+esc(l[0])+'</td><td class="r">'+(st.scope==='st'?A.st:A.gp)+'</td>'+cols.map(function(s){ var v=val(s[0],A,st.per,st.scope); return '<td class="r'+((['par','war','paa','wpa','cpa','clu','pjd'].indexOf(s[0])>=0&&v)?(v>0?' pos':' neg'):'')+'">'+sgn(s[0],v,st.per)+'</td>'; }).join('')+'</tr>'; }).join('');
        sec.querySelector('table').innerHTML='<thead>'+head+'</thead><tbody>'+body+'</tbody>';
        [].forEach.call(sec.querySelectorAll('.slseg'),function(s){ var k=s.getAttribute('data-k'); [].forEach.call(s.children,function(b){ b.setAttribute('aria-pressed',String(st[k])===b.getAttribute('data-v')?'true':'false'); }); }); }
      sec.innerHTML='<h2>Advanced stats</h2><div class="slbar"><div class="slseg" data-k="g">'+gs.map(function(gr){ return '<button type="button" data-v="'+gr+'">'+gr+'</button>'; }).join('')+'</div>'
        +'<div class="slseg" data-k="scope"><button type="button" data-v="all">Every game</button><button type="button" data-v="st">His starts</button></div>'
        +'<div class="slseg" data-k="per"><button type="button" data-v="0">Totals</button><button type="button" data-v="1">Per game</button></div>'
        +'<a href="#/statlab" class="slq" style="margin-left:auto">Compare anyone in the Stat Lab</a></div><div class="scroll"><table style="min-width:0"></table></div>';
      sec.addEventListener('click',function(e){ var b=e.target.closest('.slseg button'); if(!b) return; var k=b.parentNode.getAttribute('data-k'), v=b.getAttribute('data-v'); st[k]=k==='per'?+v:v; render(); });
      render(); }); };
})();
</script>
