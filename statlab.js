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
.sltools{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px;margin-top:10px}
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
    ['t1','Weeks as the #1','Fantasy',function(A){return A.t1;},'i',0,'','Weeks he scored the most at his position, among every NFL player.'],
    ['el','Elite weeks','Fantasy',function(A){return g(A,'el');},'i',0,'','Weeks in the top quarter of the league\'s starters at his position (QB: top 3 of the 10 started).'],
    ['sw','Starter-level weeks','Fantasy',function(A){return g(A,'sw');},'i',0,'','Weeks he finished inside however many players at his position the league started that week (10 QBs, around 24 RBs with flex).'],
    ['swr','Starter-level rate','Fantasy',function(A){return dv(g(A,'sw'),A.rkn);},'p',0,'','Share of his games at a starter level for this league.'],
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
    ['pass_td','Passing TD','Touchdowns',function(A){return g(A,'pass_td');},'i',0,'g'],
    ['pass_int','Interceptions thrown','Passing',function(A){return g(A,'pass_int');},'i',0,'g'],
    ['ypa','Yards per attempt','Passing',function(A){return dv(g(A,'pass_yd'),g(A,'pass_att'));},'n',1,''],
    ['tdp','TD rate','Passing',function(A){return dv(g(A,'pass_td'),g(A,'pass_att'));},'p',1,'','Touchdown passes per attempt.'],
    ['intp','INT rate','Passing',function(A){return dv(g(A,'pass_int'),g(A,'pass_att'));},'p',1,'','Interceptions per attempt.'],
    ['pass_2pt','Passing 2-pt','Passing',function(A){return g(A,'pass_2pt');},'i',0,'g'],
    ['rush_att','Carries','Rushing',function(A){return g(A,'rush_att');},'i',0,'g'],
    ['rush_yd','Rushing yards','Rushing',function(A){return g(A,'rush_yd');},'i',0,'g'],
    ['ypc','Yards per carry','Rushing',function(A){return dv(g(A,'rush_yd'),g(A,'rush_att'));},'n',1,''],
    ['rush_td','Rushing TD','Touchdowns',function(A){return g(A,'rush_td');},'i',0,'g'],
    ['rush_2pt','Rushing 2-pt','Rushing',function(A){return g(A,'rush_2pt');},'i',0,'g'],
    ['rec_tgt','Targets','Receiving',function(A){return g(A,'rec_tgt');},'i',0,'g'],
    ['rec','Catches','Receiving',function(A){return g(A,'rec');},'i',0,'g'],
    ['ctch','Catch rate','Receiving',function(A){return dv(g(A,'rec'),g(A,'rec_tgt'));},'p',0,'','Catches per target.'],
    ['rec_yd','Receiving yards','Receiving',function(A){return g(A,'rec_yd');},'i',0,'g'],
    ['ypr','Yards per catch','Receiving',function(A){return dv(g(A,'rec_yd'),g(A,'rec'));},'n',1,''],
    ['ypt','Yards per target','Receiving',function(A){return dv(g(A,'rec_yd'),g(A,'rec_tgt'));},'n',1,''],
    ['rec_td','Receiving TD','Touchdowns',function(A){return g(A,'rec_td');},'i',0,'g'],
    ['rec_2pt','Receiving 2-pt','Receiving',function(A){return g(A,'rec_2pt');},'i',0,'g'],
    ['ttd','Total TD','Touchdowns',function(A){return g(A,'pass_td')+g(A,'rush_td')+g(A,'rec_td');},'i',0,'g','Passing, rushing and receiving touchdowns together.'],
    ['tch','Touches','Scrimmage',function(A){return g(A,'rush_att')+g(A,'rec');},'i',0,'g','Carries plus catches.'],
    ['scy','Scrimmage yards','Scrimmage',function(A){return g(A,'rush_yd')+g(A,'rec_yd');},'i',0,'g','Rushing plus receiving yards.'],
    ['ypto','Yards per touch','Scrimmage',function(A){return dv(g(A,'rush_yd')+g(A,'rec_yd'),g(A,'rush_att')+g(A,'rec'));},'n',1,''],
    ['std','Scrimmage TD','Touchdowns',function(A){return g(A,'rush_td')+g(A,'rec_td');},'i',0,'g','Rushing plus receiving touchdowns.'],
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
    ['dtd','Defense and return TD','Touchdowns',function(A){return g(A,'def_td')+g(A,'def_st_td')+g(A,'st_td');},'i',0,'g'],
    ['safe','Safeties','Defense',function(A){return g(A,'safe');},'i',0,'g'],
    ['blk_kick','Blocked kicks','Defense',function(A){return g(A,'blk_kick');},'i',0,'g'],
    ['pag','Points allowed per game','Defense',function(A){return dv(g(A,'pts_allow'),A.gp);},'n',1,''],
    ['yag','Yards allowed per game','Defense',function(A){return dv(g(A,'yds_allow'),A.gp);},'n',1,'']
  ];
  var SK={}; S.forEach(function(x){ SK[x[0]]=x; });
  var GROUPS=['Fantasy','Value','Touchdowns'];      // box-score yards and catches stay out: they're a search away anywhere; touchdowns stay in
  var PCOL={QB:'#B6412E',RB:'#1F7A52',WR:'#2F6DB5',TE:'#C98A12',K:'#7A5AA6',DEF:'#5D6576'};
  var POSG={QB:['Fantasy','Value','Passing','Rushing'],RB:['Fantasy','Value','Rushing','Receiving','Scrimmage'],WR:['Fantasy','Value','Receiving','Rushing','Scrimmage'],TE:['Fantasy','Value','Receiving','Scrimmage'],K:['Fantasy','Value','Kicking'],DEF:['Fantasy','Value','Defense']};

  function agg(rows){
    var A={gp:0,st:0,n:0,fp2:0,mx:null,rkn:0,rks:0,t1:0,lng:0,pjn:0,pjd:0,sfp:0};
    rows.forEach(function(x){ var v=x[3]; A.n++; if(x[2]){ A.st++; A.sfp+=v.fp||0; }
      for(var k in v){ if(k==='fgm_lng'){ A.lng=Math.max(A.lng,v[k]); continue; } if(k==='rk'||k==='gp') continue; A[k]=(A[k]||0)+v[k]; }
      if(v.gp){ A.gp++; var f=v.fp||0; A.fp2+=f*f; A.mx=A.mx==null?f:Math.max(A.mx,f); }
      if(v.rk){ A.rkn++; A.rks+=v.rk; if(v.rk===1) A.t1++; }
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
  // A stat key is a stat, or a stat with "-pg" on the end for its per-game version.
  var CNT=['gp','st','t1','el','sw','won','lost'];
  var LOWGOOD=['rk','pag','yag','intp','pass_int','fum_lost','lost','sd'];
  var SIGNED=['par','war','paa','wpa','cpa','clu','pjd'];
  function SD(key){ var pg=/-pg$/.test(key), b=SK[key.replace(/-pg$/,'')]; if(!b) return null;
    return {key:key, base:b[0], pg:pg, label:b[1]+(pg?' per game':''), short:b[1], group:b[2], kind:b[4], dp:pg&&b[4]==='i'?1:b[5], den:b[6], tip:b[7]||'',
            count:!pg&&b[6]!=='', low:LOWGOOD.indexOf(b[0])>=0, signed:SIGNED.indexOf(b[0])>=0,
            v:function(A,scope){ var v=b[3](A); if(v==null) return null; if(pg){ var d=(b[6]==='s'||scope==='st')?A.st:A.gp; return d?v/d:null; } return v; }}; }
  function F(key,v){ var s=SD(key); if(v==null||isNaN(v)) return '-'; var t=s.kind==='p'?(v*100).toFixed(s.dp)+'%':(s.kind==='i'&&!s.pg&&Math.abs(v-Math.round(v))<1e-9?String(Math.round(v)):v.toFixed(Math.max(s.dp,s.kind==='i'?0:s.dp)));
    return (s.signed&&v>0?'+':'')+t; }
  function onlyAll(k){ return k&&['bn','fa'].indexOf(k.replace(/-pg$/,''))>=0; }       // bench and free-agent points don't exist in starts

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
    ['Winning player','Points per start against his team\'s win rate when he starts.','spg','wpct','',''],
    ['Week-winners','Weeks as the #1 at his position against PAR.','t1','par','','']];
  var AUTOPOS={Passing:'QB',Kicking:'K',Defense:'DEF'};
  var TCOL=['#0B1F44','#C9A227','#1E7B4A','#B03A2E','#3A6EA5','#8E44AD','#E67E22','#16A085','#7F8C8D','#D35480'];

  var DEF_={a:'ppg',b:'war',mode:'yr',yr:null,wk:{},part:'all',scope:'st',pace:0,teams:{},split:0,pos:{},min:null,col:'pos',low:0};
  var ST=JSON.parse(JSON.stringify(DEF_)), find='', srt={k:'y',d:-1};
  var ENC=[['a','a'],['b','b'],['m','mode'],['yr','yr'],['p','part'],['s','scope'],['pc','pace'],['sp','split'],['mn','min'],['c','col'],['lo','low']];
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
  window.SLgo=function(pg){ if(pg.getAttribute('data-p')!=='statlab') return; var box=pg.querySelector('#sl'); if(!box||box._on) return; box._on=1;
    load(function(d){ if(!d){ box._on=0; box.innerHTML='<p class="muted">Couldn\'t load the stats. <a href="">Try again</a></p>'; return; }
      ST.yr=d.cur; DEF_.yr=d.cur; var u=urlState(); if(u) dec(u); if(!d.y[ST.yr]) ST.yr=d.cur; lab(box,d,u!=null); }); };

  function yrsOf(d){ return Object.keys(d.y).sort(); }
  function weeksOf(d,y){ var s={}; var R=d.y[y].r; for(var i in R) R[i].forEach(function(x){ s[x[0]]=1; }); return Object.keys(s).map(Number).sort(function(a,b){return a-b;}); }
  function rowsFor(d,id,y0,wk,part,scope,tm){ var out=[];
    Object.keys(d.y).forEach(function(y){ if(y0&&y!==y0) return; var Y=d.y[y], R=Y.r[id]; if(!R) return; var reg=Y.reg||14;
      R.forEach(function(x){ if(wk&&!wk[x[0]]) return; if(part==='reg'&&x[0]>reg) return; if(part==='po'&&x[0]<=reg) return;
        if(scope==='st'&&!x[2]) return; if(tm&&(typeof tm==='object'?!tm[x[1]]:String(x[1])!==String(tm))) return; out.push(x); }); });
    return out; }

  function lab(box,d,direct){
    var ys=yrsOf(d), multi=ys.length>1, step=0, view=direct?'res':'home';
    var sel=function(q){ return box.querySelector(q); };
    function teamsFor(){ var o={}; ys.forEach(function(y){ if(ST.mode==='yr'||ST.mode==='wks'){ if(y!==ST.yr) return; } for(var r in d.y[y].tm) o[r]=d.y[y].tm[r]; }); return o; }
    function paceG(y){ return Math.max(1,(d.y[y||d.cur].reg||14)-1); }        // a regular season less his bye week
    function paceOK(){ return (ST.mode==='one'||ST.mode==='yr')&&ST.part!=='po'; }
    function tfText(){ return ST.mode==='car'?'Careers':ST.mode==='one'?'Every single season':ST.mode==='wks'?(Object.keys(ST.wk).length+' week'+(Object.keys(ST.wk).length===1?'':'s')+' of '+ST.yr):ST.yr+(ST.part==='reg'?' regular season':ST.part==='po'?' playoffs':''); }
    function whoText(){ var t=Object.keys(ST.teams), p=Object.keys(ST.pos), tm=teamsFor();
      return (p.length?p.join(', '):'All players')+(t.length?' on '+(t.length>2?t.length+' teams':t.map(function(r){ return tm[r]?tm[r][1]:r; }).join(' and ')):'')+(ST.split?', split by team':''); }
    function recipe(){ return [[0,ST.a?SD(ST.a).label:'Pick a stat'],[1,ST.b?SD(ST.b).label:(step>1||view==='res'?'Ranked on its own':'Pick a second stat')],[2,tfText()+(ST.pace&&paceOK()?', on pace':'')],[3,ST.scope==='st'?'Super League starts':'Every NFL game'],[4,whoText()]]; }

    // ---------- the landing page: start a build, or open a question
    function home(){ var pick=QS.slice(); for(var i=pick.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)); var t=pick[i]; pick[i]=pick[j]; pick[j]=t; }
      box.innerHTML='<div class="slhome"><div class="slstart"><h2>Build a chart</h2><p>Pick a stat or two, a stretch of time, the games that count and whose numbers you want. Every dot is a player.</p>'
        +'<div class="slrow"><button type="button" class="slbig" data-go="build">Start building</button><button type="button" class="slbig ghost" data-go="surprise">Surprise me</button></div></div>'
        +'<h3 class="slh3">Or start from a question</h3><div class="slqs">'+pick.slice(0,6).map(function(q){ var i=QS.indexOf(q); return '<button type="button" class="slqc" data-q="'+i+'"><b>'+esc(q[0])+'</b><span>'+esc(q[1])+'</span></button>'; }).join('')+'</div></div>'; }
    function useQ(q){ ST=JSON.parse(JSON.stringify(DEF_)); ST.a=q[2]; ST.b=q[3]; if(q[4]) q[4].split(',').forEach(function(p){ ST.pos[p]=1; }); if(q[5]) ST.scope=q[5]; srt={k:ST.b?'y':'x',d:-1}; view='res'; render(); }

    // ---------- the builder, one question at a time
    var STEPS=['First stat','Second stat','Time frame','Games','Players'];
    function picker(slot){ var cur=slot===0?ST.a:ST.b, other=slot===0?ST.b:ST.a, g0=(SD(cur||other||'fp')||{group:'Fantasy'}).group, h='';
      h+='<div class="slseg slgt" data-k="grp">'+GROUPS.map(function(gr){ return '<button type="button" data-v="'+gr+'"'+(gr===g0?' aria-pressed="true"':'')+'>'+gr+'</button>'; }).join('')+'</div>';
      GROUPS.forEach(function(gr){ var L=S.filter(function(s){ return s[2]===gr; }), tot=L.filter(function(s){ return s[6]!==''||CNT.indexOf(s[0])>=0; }), per=L.filter(function(s){ return s[6]!==''&&['fp','sfp'].indexOf(s[0])<0; }), rate=L.filter(function(s){ return s[6]===''&&CNT.indexOf(s[0])<0; });
        var chips=function(arr,pg){ return arr.map(function(s){ var k=s[0]+(pg?'-pg':''), on=k===cur, dis=k===other; return '<button type="button" class="slchip" data-k="'+k+'"'+(on?' aria-pressed="true"':'')+(dis?' disabled title="Already your other stat"':'')+(s[7]?' data-t="'+esc(s[7])+'"':'')+'>'+esc(s[1])+(dis?' <small>'+(slot===0?'2':'1')+'</small>':'')+'</button>'; }).join(''); };
        h+='<div class="slgp" data-g="'+gr+'"'+(gr===g0?'':' hidden')+'>'
          +(tot.length?'<h4>Totals</h4><div class="slchips">'+chips(tot)+'</div>':'')
          +(per.length?'<h4>Per game</h4><div class="slchips">'+chips(per,1)+'</div>':'')
          +(rate.length?'<h4>Rates and averages</h4><div class="slchips">'+chips(rate)+'</div>':'')+'</div>'; });
      return h+'<p class="slnote sldesc"></p>'; }
    function stepBody(){ var tm=teamsFor();
      if(step===0) return '<h2>What do you want to look at?</h2><p class="slsub">Pick your first stat. It goes across the bottom.</p>'+picker(0);
      if(step===1){ var la=ST.a?esc(SD(ST.a).label):'it'; return '<h2>Compare it with...</h2><p class="slsub">Your second stat goes up the side. Or skip it and rank everyone by <b>'+la+'</b> alone.</p>'
        +'<button type="button" class="slq" data-solo="1">Just rank '+la+'</button>'+picker(1); }
      if(step===2) return '<h2>Over what stretch?</h2><p class="slsub">'+(multi?'A single season puts every player-season on the chart, so a great year from any season can stand next to this one.':'Career covers every season there is. Single seasons gives each player-season its own dot.')+'</p>'
        +'<div class="slopts">'+[['car','Career','Everything he has done, all seasons added up'],['one','Single seasons','One dot per player per season']].concat(ys.slice().reverse().map(function(y){ return ['yr:'+y,y,'Just the '+y+' season']; })).concat([['wks','Pick weeks','Any weeks you want from one season']]).map(function(o){
          var on=o[0]===ST.mode||(o[0]==='yr:'+ST.yr&&ST.mode==='yr'); return '<button type="button" class="slopt" data-mode="'+o[0]+'"'+(on?' aria-pressed="true"':'')+'><b>'+esc(o[1])+'</b><span>'+esc(o[2])+'</span></button>'; }).join('')+'</div>'
        +'<div class="slwkbox"'+(ST.mode==='wks'?'':' hidden')+'>'+(multi?'<select class="slsel slyr" style="width:auto;margin-bottom:8px">'+ys.slice().reverse().map(function(y){return '<option'+(y===ST.yr?' selected':'')+'>'+y+'</option>';}).join('')+'</select>':'')+'<div class="slwk"></div><div class="slrow" style="margin-top:6px"><button type="button" class="slq" data-wq="all">All</button><button type="button" class="slq" data-wq="none">None</button><button type="button" class="slq" data-wq="l4">Last 4</button><button type="button" class="slq" data-wq="h1">First half</button><button type="button" class="slq" data-wq="h2">Second half</button><span class="slnote" style="margin:0">Shift-click fills a range.</span></div></div>'
        +'<div class="slpart"'+(ST.mode==='wks'?' hidden':'')+'><h4>Which part of the season</h4>'+segH('part',[['all','Whole season'],['reg','Regular season'],['po','Playoffs']])+'</div>'
        +'<label class="slpace"'+(paceOK()?'':' hidden')+'><input type="checkbox"'+(ST.pace?' checked':'')+'> <span>Put everyone on a '+paceG(ST.mode==='yr'?ST.yr:d.cur)+'-game pace. Players with fewer games get their numbers scaled up to a full regular season (less a bye) and show as hollow dots.</span></label>';
      if(step===3) return '<h2>Which games count?</h2><p class="slsub">Most of the league\'s own stats (WAR, WPA, CPA) only exist when he was started.</p><div class="slopts">'
        +[['st','Super League starts','Only weeks a manager put him in the lineup'],['all','Every NFL game','Every game he played, started, benched or unrostered']].map(function(o){ var dis=o[0]==='st'&&(onlyAll(ST.a)||onlyAll(ST.b)); return '<button type="button" class="slopt" data-scope="'+o[0]+'"'+(ST.scope===o[0]?' aria-pressed="true"':'')+(dis?' disabled':'')+'><b>'+o[1]+'</b><span>'+(dis?'Bench and free agent points only exist outside starts':o[2])+'</span></button>'; }).join('')+'</div>';
      if(step===4){ var rs=Object.keys(tm);
        return '<h2>Whose numbers?</h2><p class="slsub">Everyone, or only the weeks players spent on the teams you pick.</p>'
          +'<h4>Teams <button type="button" class="slq" data-tall="1">Select all</button> <button type="button" class="slq" data-tnone="1">Clear</button></h4><div class="slchips">'
          +rs.map(function(r){ return '<button type="button" class="slchip sltc" data-r="'+r+'"'+(ST.teams[r]?' aria-pressed="true"':'')+'><i style="background:'+TCOL[(+r-1)%10]+'"></i>'+esc(tm[r][0])+' <small>'+esc(tm[r][1])+'</small></button>'; }).join('')+'</div>'
          +'<p class="slnote">No teams picked means every player, whoever had him.</p>'
          +'<label class="slpace"><input type="checkbox" class="slsplit"'+(ST.split?' checked':'')+'> <span>Split players who changed teams: a separate dot for each team he played for.</span></label>'
          +'<h4>Positions</h4><div class="slchips">'+['QB','RB','WR','TE','K','DEF'].map(function(p){ return '<button type="button" class="slchip slpc" data-p="'+p+'"'+(ST.pos[p]?' aria-pressed="true"':'')+'><i style="background:'+PCOL[p]+'"></i>'+p+'</button>'; }).join('')+'</div><p class="slnote">None picked means every position.</p>'; }
      return ''; }
    function segH(k,opts){ return '<div class="slseg" data-k="'+k+'">'+opts.map(function(o){ return '<button type="button" data-v="'+o[0]+'"'+(String(ST[k])===o[0]?' aria-pressed="true"':'')+'>'+esc(o[1])+'</button>'; }).join('')+'</div>'; }
    function wkChips(){ var w=sel('.slwk'); if(!w) return; var reg=d.y[ST.yr].reg||14; w.innerHTML=weeksOf(d,ST.yr).map(function(x){ return '<button type="button" data-w="'+x+'" class="'+(x>reg?'po':'')+'" aria-pressed="'+(ST.wk[x]?'true':'false')+'" title="'+esc(wlab(x))+'">'+esc(wshort(x))+'</button>'; }).join(''); }
    function builder(){ var R=recipe();
      box.innerHTML='<div class="slbld"><div class="slprog">'+STEPS.map(function(s,i){ return '<button type="button" data-step="'+i+'" class="'+(i===step?'on':(i<step?'done':''))+'"'+(i===1&&!ST.a?' disabled':'')+'><i>'+(i+1)+'</i><span>'+s+'</span></button>'; }).join('')+'</div>'
        +'<p class="slrec">'+R.slice(0,step+1).map(function(x,i){ return '<span'+(i===step?' class="now"':'')+'>'+esc(x[1])+'</span>'; }).join('')+'</p>'
        +'<div class="slstep">'+stepBody()+'</div>'
        +'<div class="slnav"><button type="button" class="slq" data-back="1">'+(step?'Back':'Cancel')+'</button><span style="flex:1"></span>'
        +(step>=1?'<button type="button" class="slbig ghost" data-show="1">Show chart</button>':'')+(step<4?'<button type="button" class="slbig" data-next="1"'+(step===0&&!ST.a?' disabled':'')+'>Next</button>':'<button type="button" class="slbig" data-show="1">Build it</button>')+'</div></div>';
      wkChips(); }

    // ---------- the result
    var PTS=[], PACED=0, LAST=null;
    function results(){ var R=recipe();
      box.innerHTML='<div class="slres"><div class="slrecipe">'+R.map(function(x){ return '<button type="button" class="slrc" data-edit="'+x[0]+'" title="Change this">'+esc(x[1])+'</button>'; }).join('')+'</div>'
        +'<div class="slchart"><h3 class="slh"></h3><p class="sldef"></p><svg class="slsvg" viewBox="0 0 760 470" role="img"></svg><div class="sltip" hidden></div></div>'
        +'<div class="sltools"><div class="slrow">'+(ST.b?'<button type="button" class="slq" data-swap="1">Swap the axes</button>':'<button type="button" class="slq" data-flip="1">'+(ST.low?'Show the top':'Show the bottom')+'</button>')
        +'<span class="slmut">Color by</span>'+segH('col',[['pos','Position'],['team','Team']])+'</div>'
        +'<div class="slrow"><input class="slin slfind" type="search" placeholder="Find a player" autocomplete="off" value="'+esc(find)+'" style="max-width:220px"><label class="slmut">Fewest '+(ST.scope==='st'?'starts':'games')+' <input class="slin slmin" type="number" min="0" step="1" placeholder="auto" value="'+(ST.min==null?'':ST.min)+'"></label></div></div>'
        +'<div class="slkey"></div><div class="slnotes"></div>'
        +'<section style="padding-top:18px"><div class="scroll"><table class="sltb" style="min-width:0"><thead></thead><tbody></tbody></table></div><p class="slnote slpn"></p></section>'
        +'<div class="slnav" style="margin-top:18px"><button type="button" class="slbig" data-go="build">Build a new chart</button><button type="button" class="slbig ghost" data-go="surprise">Surprise me</button><button type="button" class="slq" data-copy="1">Copy a link to this chart</button></div></div>';
      draw(); }
    function ents(){ var out=[], wk=ST.mode==='wks'?ST.wk:null, part=ST.mode==='wks'?'all':ST.part, tsel=Object.keys(ST.teams).length?ST.teams:null;
      var yl=ST.mode==='car'?[null]:ST.mode==='one'?ys:[ST.yr];
      yl.forEach(function(y){ var ids={}; ys.forEach(function(z){ if(y&&z!==y) return; for(var i in d.y[z].r) ids[i]=1; });
        Object.keys(ids).forEach(function(id){ var nm=nmOf(d,id); if(Object.keys(ST.pos).length&&!ST.pos[nm[1]]) return;
          var rows=rowsFor(d,id,y,wk,part,ST.scope,tsel); if(!rows.length) return;
          if(ST.split){ var by={}; rows.forEach(function(x){ (by[x[1]]=by[x[1]]||[]).push(x); }); Object.keys(by).forEach(function(r){ if(r!=='0'||!tsel) out.push({id:id,yr:y,tm:r,rows:by[r],nm:nm}); }); }
          else { var tc={}; rows.forEach(function(x){ if(x[1]) tc[x[1]]=(tc[x[1]]||0)+1; }); var top=Object.keys(tc).sort(function(a,b){return tc[b]-tc[a];})[0]; out.push({id:id,yr:y,tm:top||'0',rows:rows,nm:nm,ntm:Object.keys(tc).length}); } }); });
      return out; }
    function draw(){ box._all=0;
      try{ if(/^\/statlab/.test(location.pathname)){ var e_=enc(); history.replaceState(history.state,'','/statlab/'+(e_||'go')); } }catch(_){}
      var A_=SD(ST.a), B_=ST.b?SD(ST.b):null, tm=teamsFor();
      var nW=ST.mode==='wks'?Object.keys(ST.wk).length:(ST.mode==='car'?99:weeksOf(d,ST.mode==='yr'?ST.yr:d.cur).filter(function(w){ var reg=d.y[ST.mode==='yr'?ST.yr:d.cur].reg||14; return ST.part==='all'||(ST.part==='reg'?w<=reg:w>reg); }).length);
      var mn=ST.min!=null?ST.min:Math.max(1,Math.min(4,Math.ceil(nW/3))); LAST={mn:mn};
      var pace=ST.pace&&paceOK(); PTS=[]; PACED=0;
      ents().forEach(function(e){ var A=agg(e.rows), n=ST.scope==='st'?A.st:A.gp; if(!n||n<mn) return;
        var xv=A_.v(A,ST.scope), yv=B_?B_.v(A,ST.scope):0; if(xv==null||!isFinite(xv)||(B_&&(yv==null||!isFinite(yv)))) return;
        if(xv===0&&(!B_||yv===0)&&(A_.den==='g'||(B_&&B_.den==='g'))) return;        // a receiver's passing line: nothing there
        var pd=0, G=paceG(e.yr);
        if(pace&&n<G){ var f=G/n; if(A_.count){ xv*=f; pd=1; } if(B_&&B_.count){ yv*=f; pd=1; } }
        if(pd) PACED++;
        var lb=e.nm[0]+(ST.mode==='one'&&multi?" '"+String(e.yr).slice(2):'')+(ST.split&&e.tm!=='0'&&tm[e.tm]?' ('+tm[e.tm][1]+')':'');
        PTS.push({id:e.id,yr:e.yr,tm:e.tm,ntm:e.ntm||1,n:e.nm[0],lb:lb,p:e.nm[1],x:xv,y:yv,g:n,pd:pd}); });
      PTS.forEach(function(p){ p.hl=!!(find&&p.n.toLowerCase().indexOf(find)>=0); });
      var col=function(p){ return ST.col==='team'?(p.tm&&p.tm!=='0'?TCOL[(+p.tm-1)%10]:'#B8C2D6'):(PCOL[p.p]||'#888'); };
      sel('.slh').textContent=B_?B_.label+' vs '+A_.label:A_.label+(ST.low?', lowest':', highest')+' first';
      sel('.sldef').innerHTML=[A_,B_].filter(function(x){ return x&&x.tip; }).map(function(x){ return '<span><b>'+esc(x.label)+':</b> '+esc(x.tip)+(x.pg?' Per game here.':'')+'</span>'; }).join('');
      var keys=ST.col==='team'?Object.keys(tm).map(function(r){ return '<span><i style="background:'+TCOL[(+r-1)%10]+'"></i>'+esc(tm[r][1])+'</span>'; }).join('')+(ST.scope==='all'?'<span><i style="background:#B8C2D6"></i>Free agent</span>':'')
        :Object.keys(PCOL).filter(function(p){ return !Object.keys(ST.pos).length||ST.pos[p]; }).map(function(p){return '<span><i style="background:'+PCOL[p]+'"></i>'+p+'</span>';}).join('');
      sel('.slkey').innerHTML=keys+(PACED?'<span><i style="background:#fff;box-shadow:inset 0 0 0 2px var(--mute)"></i>Hollow: on pace</span>':'')+(B_?'<span>Dashed lines: the middle player. Gold line: best fit.</span>':'');
      var svg=sel('.slsvg'), sm=sel('.slchart').clientWidth<600;
      if(!PTS.length){ svg.setAttribute('viewBox','0 0 600 200'); svg.innerHTML='<text x="300" y="100" text-anchor="middle" font-size="15" fill="var(--mute)">Nobody fits. Try fewer games, more teams or a wider time frame.</text>'; sel('.slnotes').innerHTML=''; table(); return; }
      if(B_) scatter(svg,sm,col,A_,B_); else bars(svg,sm,col,A_);
      table(); }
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
      var lab_=PTS.slice().sort(function(a,b){ return (b.hl-a.hl)||(b.z-a.z); }).slice(0,find?(sm?8:14):(sm?6:10)), boxes=[], lbl='';
      lab_.forEach(function(p){ var px=X(p.x), py=Y(p.y), w=p.lb.length*6.6+6, left=px+8+w>W-R, bx=left?px-8-w:px+8, by=py-8, hit=boxes.some(function(q){ return bx<q[0]+q[2]&&bx+w>q[0]&&by<q[1]+16&&by+16>q[1]; });
        if(hit&&!p.hl) return; boxes.push([bx,by,w]); lbl+='<text x="'+(left?px-9:px+9).toFixed(1)+'" y="'+(py+4).toFixed(1)+'" text-anchor="'+(left?'end':'start')+'" font-size="12" font-weight="700" fill="var(--ink)" paint-order="stroke" stroke="#fff" stroke-width="3" pointer-events="none">'+esc(p.lb)+'</text>'; });
      PTS.slice().sort(function(a,b){ return a.hl-b.hl; }).forEach(function(p){ var c=col(p), fo=find&&!p.hl?.22:.85;
        o+='<circle class="pt" tabindex="0" data-k="'+p.k+'" cx="'+X(p.x).toFixed(1)+'" cy="'+Y(p.y).toFixed(1)+'" r="'+(p.hl?8:5.5)+'" fill="'+(p.pd?'#fff':c)+'" fill-opacity="'+(p.pd?1:fo)+'" stroke="'+(p.hl?'var(--ink)':(p.pd?c:'#fff'))+'" stroke-opacity="'+(p.pd?Math.min(1,fo+.15):1)+'" stroke-width="'+(p.hl?2.5:(p.pd?2:1))+'"/>'; });
      svg.innerHTML=o+lbl;
      notes2(A_,B_,r,n); }
    function bars(svg,sm,col,A_){
      var sorted=PTS.slice().sort(function(p,q){ return (A_.low?p.x-q.x:q.x-p.x); }); if(ST.low) sorted.reverse();
      var top=sorted.slice(0,sm?15:25); PTS.forEach(function(p,k){ p.k=k; });
      var W=sm?400:760, rh=sm?22:20, T=8, H=T+top.length*rh+8, Lb=sm?150:190, R=sm?44:60; svg.setAttribute('viewBox','0 0 '+W+' '+H); svg.setAttribute('aria-label',A_.label+' ranked');
      var lo=Math.min(0,Math.min.apply(null,top.map(function(p){return p.x;}))), hi=Math.max(0,Math.max.apply(null,top.map(function(p){return p.x;}))); if(lo===hi) hi=lo+1;
      var X=function(v){ return Lb+(W-Lb-R)*(v-lo)/(hi-lo); }, o='';
      if(lo<0) o+='<line x1="'+X(0)+'" x2="'+X(0)+'" y1="'+T+'" y2="'+(H-6)+'" stroke="#B8C2D6"/>';
      top.forEach(function(p,i){ var y=T+i*rh, x0=X(Math.min(0,p.x)), x1=X(Math.max(0,p.x)), c=col(p), rank=sorted.indexOf(p)+1;
        o+='<g class="pt" tabindex="0" data-k="'+p.k+'"><rect x="0" y="'+y+'" width="'+W+'" height="'+rh+'" fill="'+(p.hl?'#FFF6DC':'transparent')+'"/>'
          +'<text x="'+(Lb-8)+'" y="'+(y+rh/2+4)+'" text-anchor="end" font-size="12.5" font-weight="'+(p.hl?800:600)+'" fill="var(--ink)">'+(ST.low?'':rank+'. ')+esc(p.lb.length>(sm?17:26)?p.lb.slice(0,sm?16:25)+'…':p.lb)+'</text>'
          +'<rect x="'+x0.toFixed(1)+'" y="'+(y+3)+'" width="'+Math.max(1,x1-x0).toFixed(1)+'" height="'+(rh-6)+'" rx="3" fill="'+(p.pd?'#fff':c)+'" stroke="'+c+'" stroke-width="'+(p.pd?2:0)+'"/>'
          +'<text x="'+(p.x<0?x0-5:x1+5).toFixed(1)+'" y="'+(y+rh/2+4)+'" text-anchor="'+(p.x<0?'end':'start')+'" font-size="12" font-weight="700" fill="var(--ink)">'+F(ST.a,p.x)+'</text></g>'; });
      svg.innerHTML=o; notes1(A_,sorted); }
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
      var a=sorted[0], b=sorted[1];
      if(a&&b){ var gap=Math.abs(a.x-b.x), sp=Math.abs(sorted[0].x-sorted[Math.min(n-1,9)].x)||1;
        N.push('<b>'+nm(a)+'</b> leads with '+F(ST.a,a.x)+'. '+(gap/sp>.25?'That is a big gap: '+nm(b)+' is next at '+F(ST.a,b.x)+'.':'It\'s close: '+nm(b)+' has '+F(ST.a,b.x)+'.')); }
      var md=sorted[Math.floor(n/2)]; if(md) N.push('The middle of '+n+' '+(ST.mode==='one'?'player-seasons':'players')+' is '+F(ST.a,md.x)+'.');
      var bp={}; sorted.slice(0,10).forEach(function(p){ bp[p.p]=(bp[p.p]||0)+1; }); var tp=Object.keys(bp).sort(function(x,y){return bp[y]-bp[x];})[0];
      if(tp&&bp[tp]>=5&&Object.keys(ST.pos).length!==1) N.push(bp[tp]+' of the top 10 are '+tp+'s.');
      teamNote(N,sorted.slice(0,10),'in the top 10');
      if(PACED) N.push(PACED+' on a '+paceG(ST.mode==='yr'?ST.yr:d.cur)+'-game pace (hollow bars).');
      sel('.slnotes').innerHTML='<h3 class="slh3">What jumps out</h3><ul>'+N.map(function(x){return '<li>'+x+'</li>';}).join('')+'</ul>'; }
    function teamNote(N,arr,where){ var tm=teamsFor(), c={}; arr.forEach(function(p){ if(p.tm&&p.tm!=='0') c[p.tm]=(c[p.tm]||0)+1; }); var k=Object.keys(c).sort(function(a,b){return c[b]-c[a];});
      if(k.length&&c[k[0]]>=3&&tm[k[0]]) N.push('<b>'+esc(tm[k[0]][1])+'</b> has the most '+where+': '+c[k[0]]+' of '+arr.length+'.'); }
    function table(){ var B_=ST.b?SD(ST.b):null, A_=SD(ST.a), th=function(k,l,c){ return '<th data-s="'+k+'"'+(c?' class="'+c+'"':'')+(srt.k===k?' aria-sort="'+(srt.d>0?'ascending':'descending')+'"':'')+'>'+l+'</th>'; }, tm=teamsFor();
      sel('thead').innerHTML='<tr><th></th>'+th('n','Player')+th('p','Pos')+(B_?th('y',esc(B_.label),'r'):'')+th('x',esc(A_.label),'r')+th('g',ST.scope==='st'?'Starts':'Games','r')+'</tr>';
      var key=srt.k==='y'&&!B_?'x':srt.k, a=PTS.slice().sort(function(p,q){ var u=p[key], v=q[key]; return (typeof u==='string'?u.localeCompare(v):u-v)*srt.d; });
      var pm='<sup class="muted" title="On pace">*</sup>', lim=box._all?1e9:25;
      sel('tbody').innerHTML=a.slice(0,lim).map(function(p,i){ var t=p.tm&&p.tm!=='0'&&tm[p.tm]?tm[p.tm][1]+(p.ntm>1&&!ST.split?' +'+(p.ntm-1):''):'';
        return '<tr'+(p.hl?' class="hl"':'')+'><td class="muted">'+(i+1)+'</td><td><a href="#/player/'+esc(p.id)+(p.yr?'/'+p.yr:'')+'"><b>'+esc(p.n)+'</b></a>'+(ST.mode==='one'&&multi?' <small class="muted">'+p.yr+'</small>':'')+(t?' <small class="muted">'+esc(t)+'</small>':'')+'</td><td><span style="color:'+(PCOL[p.p]||'inherit')+';font-weight:700">'+p.p+'</span></td>'
          +(B_?'<td class="r">'+F(ST.b,p.y)+(p.pd&&B_.count?pm:'')+'</td>':'')+'<td class="r">'+F(ST.a,p.x)+(p.pd&&A_.count?pm:'')+'</td><td class="r">'+p.g+'</td></tr>'; }).join('');
      if(a.length>lim) sel('tbody').innerHTML+='<tr><td colspan="6" style="text-align:center"><button type="button" class="slq" data-all="1">Show all '+a.length+'</button></td></tr>';
      sel('.slpn').textContent=(PACED?'* On pace: his rate stretched over a full regular season, less a bye. ':'')+'At least '+(LAST?LAST.mn:1)+' '+(ST.scope==='st'?'start':'game')+((LAST&&LAST.mn===1)?'':'s')+' to make the chart. Touchdowns count every week of anyone who has been on a Super League roster, free-agent weeks included.'; }

    function render(){ if(view==='home') home(); else if(view==='build') builder(); else results(); }
    var lastW=null, tip=null, tapped=null;
    function showTip(c){ var p=PTS[+c.getAttribute('data-k')]; if(!p) return; var tp=sel('.sltip'), A_=SD(ST.a), B_=ST.b?SD(ST.b):null, tm=teamsFor();
      tp.innerHTML='<b>'+esc(p.n)+'</b><small>'+p.p+(p.yr&&ST.mode!=='yr'?', '+p.yr:'')+(p.tm&&p.tm!=='0'&&tm[p.tm]?', '+esc(tm[p.tm][1]):'')+', '+p.g+' '+(ST.scope==='st'?'start':'game')+(p.g===1?'':'s')+(p.pd?', on pace':'')+'</small><br>'+(B_?esc(B_.label)+': '+F(ST.b,p.y)+'<br>':'')+esc(A_.label)+': '+F(ST.a,p.x);
      tp.hidden=false; var bb=sel('.slchart').getBoundingClientRect(), cb=c.getBoundingClientRect(), x=cb.left-bb.left+(B_?cb.width/2:Math.min(cb.width,200)), y=cb.top-bb.top;
      tp.style.left=Math.max(4,Math.min(bb.width-236,x-115))+'px'; tp.style.top=Math.max(4,y-(B_?92:86))+'px'; }
    box.addEventListener('mousemove',function(e){ if(view!=='res') return; var c=e.target.closest&&e.target.closest('.slsvg .pt'); var tp=sel('.sltip'); if(!tp) return; if(!c){ tp.hidden=true; return; } showTip(c); });
    box.addEventListener('mouseleave',function(){ var tp=sel('.sltip'); if(tp) tp.hidden=true; });
    box.addEventListener('focusin',function(e){ var c=e.target.closest&&e.target.closest('.slsvg .pt'); if(c) showTip(c); });
    box.addEventListener('keydown',function(e){ var c=e.target.closest&&e.target.closest('.slsvg .pt'); if(c&&e.key==='Enter'){ var p=PTS[+c.getAttribute('data-k')]; if(p) location.hash='#/player/'+p.id+(p.yr?'/'+p.yr:''); } });
    box.addEventListener('click',function(e){ var b=e.target.closest('button'), c=e.target.closest&&e.target.closest('.slsvg .pt');
      if(c){ var p=PTS[+c.getAttribute('data-k')]; if(!p) return; if(matchMedia('(hover: none)').matches&&tapped!==c){ tapped=c; showTip(c); return; } location.hash='#/player/'+p.id+(p.yr?'/'+p.yr:''); return; }
      if(!b) return; tapped=null;
      var go=b.getAttribute('data-go');
      if(go==='build'){ ST=JSON.parse(JSON.stringify(DEF_)); ST.a=''; ST.b=''; step=0; view='build'; render(); window.scrollTo({top:box.getBoundingClientRect().top+scrollY-80,behavior:'smooth'}); return; }
      if(go==='surprise'){ var cur=ST.a+'|'+ST.b, q; do{ q=QS[Math.floor(Math.random()*QS.length)]; } while(q[2]+'|'+q[3]===cur&&QS.length>1); useQ(q); return; }
      if(b.hasAttribute('data-q')&&b.classList.contains('slqc')){ useQ(QS[+b.getAttribute('data-q')]); return; }
      if(b.hasAttribute('data-edit')){ step=+b.getAttribute('data-edit'); view='build'; render(); return; }
      if(b.hasAttribute('data-step')){ step=+b.getAttribute('data-step'); render(); return; }
      if(b.hasAttribute('data-back')){ if(step) { step--; render(); } else { view=ST.a&&enc()?'res':'home'; if(!ST.a){ ST=JSON.parse(JSON.stringify(DEF_)); } render(); } return; }
      if(b.hasAttribute('data-next')){ step++; render(); return; }
      if(b.hasAttribute('data-show')){ if(onlyAll(ST.a)||onlyAll(ST.b)) ST.scope='all'; srt={k:ST.b?'y':'x',d:-1}; view='res'; render(); return; }
      if(b.hasAttribute('data-solo')){ ST.b=''; step=2; render(); return; }
      if(b.hasAttribute('data-all')){ box._all=1; table(); return; }
      if(b.hasAttribute('data-swap')){ var t=ST.a; ST.a=ST.b; ST.b=t; render(); return; }
      if(b.hasAttribute('data-flip')){ ST.low=ST.low?0:1; render(); return; }
      if(b.hasAttribute('data-copy')){ var u=location.origin+'/statlab/'+(enc()||'go'); try{ navigator.clipboard.writeText(u).then(function(){ b.textContent='Link copied'; setTimeout(function(){ b.textContent='Copy a link to this chart'; },1800); }); }catch(_){ prompt('Copy this link',u); } return; }
      if(b.classList.contains('slchip')&&b.hasAttribute('data-k')){ var k=b.getAttribute('data-k');
        if(step===0){ ST.a=k; if(ST.b===k) ST.b=''; } else ST.b=k;
        var gp=AUTOPOS[SD(k).group]; if(gp&&!Object.keys(ST.pos).length) { ST.pos={}; ST.pos[gp]=1; }
        if(onlyAll(k)) ST.scope='all';
        step++; render(); return; }
      if(b.classList.contains('sltc')){ var r=b.getAttribute('data-r'); if(ST.teams[r]) delete ST.teams[r]; else ST.teams[r]=1; b.setAttribute('aria-pressed',ST.teams[r]?'true':'false'); recUpd(); return; }
      if(b.hasAttribute('data-tall')){ ST.teams={}; Object.keys(teamsFor()).forEach(function(r){ ST.teams[r]=1; }); render(); return; }
      if(b.hasAttribute('data-tnone')){ ST.teams={}; render(); return; }
      if(b.classList.contains('slpc')){ var p_=b.getAttribute('data-p'); if(ST.pos[p_]) delete ST.pos[p_]; else ST.pos[p_]=1; b.setAttribute('aria-pressed',ST.pos[p_]?'true':'false'); recUpd(); return; }
      if(b.classList.contains('slopt')&&b.hasAttribute('data-mode')){ var m=b.getAttribute('data-mode'); if(m.indexOf('yr:')===0){ ST.mode='yr'; ST.yr=m.slice(3); } else ST.mode=m;
        if(m==='wks'&&!Object.keys(ST.wk).length) weeksOf(d,ST.yr).forEach(function(w){ ST.wk[w]=1; }); if(!paceOK()) ST.pace=0; ST.teams={}; render(); return; }
      if(b.classList.contains('slopt')&&b.hasAttribute('data-scope')){ ST.scope=b.getAttribute('data-scope'); render(); return; }
      if(b.hasAttribute('data-w')){ var w=+b.getAttribute('data-w');
        if(e.shiftKey&&lastW!=null){ var lo=Math.min(lastW,w), hi=Math.max(lastW,w); weeksOf(d,ST.yr).forEach(function(x){ if(x>=lo&&x<=hi) ST.wk[x]=1; }); }
        else if(ST.wk[w]) delete ST.wk[w]; else ST.wk[w]=1; lastW=w; wkChips(); recUpd(); return; }
      if(b.hasAttribute('data-wq')){ var q2=b.getAttribute('data-wq'), Wk=weeksOf(d,ST.yr), reg=d.y[ST.yr].reg||14, Rg=Wk.filter(function(w){return w<=reg;}); ST.wk={};
        (q2==='all'?Wk:q2==='none'?[]:q2==='l4'?Wk.slice(-4):q2==='h1'?Rg.slice(0,Math.ceil(Rg.length/2)):Rg.slice(Math.ceil(Rg.length/2))).forEach(function(w){ ST.wk[w]=1; }); wkChips(); recUpd(); return; }
      var sg=b.closest('.slseg');
      if(sg){ var k2=sg.getAttribute('data-k'), v=b.getAttribute('data-v');
        if(k2==='grp'){ [].forEach.call(sg.children,function(x){ x.setAttribute('aria-pressed',x===b?'true':'false'); }); [].forEach.call(box.querySelectorAll('.slgp'),function(g){ g.hidden=g.getAttribute('data-g')!==v; }); return; }
        ST[k2]=v; if(k2==='part'&&!paceOK()) ST.pace=0; render(); return; } });
    box.addEventListener('mouseover',function(e){ var c=e.target.closest&&e.target.closest('.slchip[data-t]'), dsc=sel('.sldesc'); if(dsc) dsc.textContent=c?c.getAttribute('data-t'):''; });
    function recUpd(){ var p=sel('.slrec'); if(!p) return; var R=recipe(); p.innerHTML=R.slice(0,step+1).map(function(x,i){ return '<span'+(i===step?' class="now"':'')+'>'+esc(x[1])+'</span>'; }).join(''); }
    box.addEventListener('change',function(e){ var t=e.target;
      if(t.matches('.slpace input:not(.slsplit)')){ ST.pace=t.checked?1:0; recUpd(); }
      else if(t.matches('.slsplit')){ ST.split=t.checked?1:0; recUpd(); }
      else if(t.matches('.slyr')){ ST.yr=t.value; ST.wk={}; weeksOf(d,ST.yr).forEach(function(w){ ST.wk[w]=1; }); wkChips(); recUpd(); } });
    box.addEventListener('input',function(e){ var t=e.target;
      if(t.matches('.slmin')){ ST.min=t.value===''?null:Math.max(0,+t.value); draw(); }
      if(t.matches('.slfind')){ find=t.value.toLowerCase().trim(); draw(); } });
    box.addEventListener('click',function(e){ var th=e.target.closest&&e.target.closest('.sltb th[data-s]'); if(!th) return; var k=th.getAttribute('data-s'); if(srt.k===k) srt.d=-srt.d; else { srt.k=k; srt.d=(k==='n'||k==='p')?1:-1; } table(); });
    var rz=null; window.addEventListener('resize',function(){ clearTimeout(rz); rz=setTimeout(function(){ if(box.offsetParent&&view==='res') draw(); },200); });
    render(); }

  // ---------------------------------------------------------------- honors chips: repeats fold into "2x", and a long list stays one tidy row
  // Order is already biggest honor first (titles, MVP, awards, then 2nd/3rd places, then Weekly/Game MVP counts).
  // The first 6 always show; past that, "+N more" opens the rest in place. 7 total just shows all 7.
  var CHIP_SHOW=6;
  window.chipFold=function(root){ [].forEach.call((root||document).querySelectorAll('.awl'),function(L){ if(L._folded) return; L._folded=1;
      var seen={};
      [].forEach.call(L.querySelectorAll('.awc.awr'),function(c){ var t=c.lastChild&&c.lastChild.nodeType===3?c.lastChild:null; if(!t) return; var m=/^(\d{4}) (.+)$/.exec(t.nodeValue); if(!m) return;
        var k=c.className+'|'+m[2]; if(!seen[k]){ seen[k]={c:c,t:t,ys:[m[1]],name:m[2]}; return; } seen[k].ys.push(m[1]); c.remove(); });
      Object.keys(seen).forEach(function(k){ var o=seen[k]; if(o.ys.length>1){ o.t.nodeValue=o.ys.length+'x '+o.name; o.c.title=o.ys.sort().join(', '); } });
      var cs=[].filter.call(L.children,function(c){ return c.classList.contains('awc'); });
      if(cs.length<=CHIP_SHOW+1) return;
      cs.slice(CHIP_SHOW).forEach(function(c){ c.hidden=true; });
      var b=document.createElement('button'); b.type='button'; b.className='awc awxtra'; b.textContent='+'+(cs.length-CHIP_SHOW)+' more';
      b.addEventListener('click',function(){ var open=b.getAttribute('aria-expanded')==='true'; cs.slice(CHIP_SHOW).forEach(function(c){ c.hidden=open; }); b.setAttribute('aria-expanded',open?'false':'true'); b.textContent=open?'+'+(cs.length-CHIP_SHOW)+' more':'Show fewer'; L.appendChild(b); });
      b.setAttribute('aria-expanded','false'); L.appendChild(b); }); };
  if(document.readyState!=='loading') chipFold(); else document.addEventListener('DOMContentLoaded',function(){ chipFold(); });

  // ---------------------------------------------------------------- Advanced stats on a player page
  // Only the league's own numbers (points, ranks, WAR, WPA...). Box scores are a search away anywhere else; they live in the Stat Lab.
  var ADV=[['Fantasy',['fp','ppg','st','sfp','spg','bn','fa','mx','sd','rk','t1','el','sw','swr','pj','pjd']],['Value',['par','war','paa','wpa','cpa','clu','won','lost','wpct']]];
  var ALLONLY=['st','sfp','spg','bn','fa'];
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
          L.push([y0?'Season':y, all, '']);
          if(po.length){ L.push(['Regular season', all.filter(function(x){return x[0]<=reg;}), 'slsub']); L.push(['Playoffs', po, 'slsub']); } });
        if(!y0&&ys.length>1) L.push(['Career', rowsFor(d,id,null,null,'all',st.scope,''), 'sltot']);
        return L; }
      function render(){ var LN=lines();
        var tb=ADV.map(function(g){ var cols=g[1].filter(function(k){ return !(st.scope==='st'&&ALLONLY.indexOf(k)>=0); }).map(function(k){ return SK[k]; });
          var head='<tr><th></th><th class="r">'+(st.scope==='st'?'Starts':'Games')+'</th>'+cols.map(function(s){ return '<th class="r">'+(s[7]?'<span class="tip" tabindex="0" data-tip="'+esc(s[7])+'">'+esc(s[1])+'</span>':esc(s[1]))+'</th>'; }).join('')+'</tr>';
          var body=LN.map(function(l){ var A=agg(l[1]); return '<tr class="'+l[2]+'"><td>'+esc(l[0])+'</td><td class="r">'+(st.scope==='st'?A.st:A.gp)+'</td>'+cols.map(function(s){ var v=val(s[0],A,st.per,st.scope); return '<td class="r'+((SIGNED.indexOf(s[0])>=0&&v)?(v>0?' pos':' neg'):'')+'">'+sgn(s[0],v,st.per)+'</td>'; }).join('')+'</tr>'; }).join('');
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
