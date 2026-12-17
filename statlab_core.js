// The Stat Lab's numbers: stat definitions, adding up a player's weeks, and turning a chart's settings into its dots.
// Used on the page (statlab.js) and by the link-preview image (api/statlab-og.js), so both always agree.
export const SLC = (function(){
  function g(A,k){ return A[k]||0; }
  function dv(a,b){ return b?a/b:null; }
  var S=[
    ['fp','Points','Fantasy',function(A){return g(A,'fp');},'n',1,'g','Fantasy points by league scoring, every game he played.'],
    ['ppg','Points per game','Fantasy',function(A){return dv(g(A,'fp'),A.gp);},'n',1,'','Points divided by games played.'],
    ['gp','Games played','Fantasy',function(A){return A.gp;},'i',0,'','NFL games he played in.'],
    ['st','Starts','Fantasy',function(A){return A.st;},'i',0,'','Weeks a Super League manager started him.'],
    ['ros','Weeks rostered','Fantasy',function(A){return A.ros;},'i',0,'','Weeks he spent on a Super League roster.'],
    ['srt','Start rate','Fantasy',function(A){return dv(A.st,A.ros);},'p',0,'','Share of his rostered weeks he was started.'],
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
    ['ply_pts','Points on the play','Play',function(A){return A.ply_pts;},'n',2,'','Fantasy points the play was worth to him.'],
    ['ply_wpa','Win probability added','Play',function(A){return A.ply_wpa;},'p',1,'','How much the play moved his team\'s chance to win that game.'],
    ['ply_cpa','Championship probability added','Play',function(A){return A.ply_cpa;},'p',2,'','How much the play moved his team\'s title odds.'],
    ['war','WAR','Value',function(A){return g(A,'war');},'n',2,'s','Wins above replacement in his starts.'],
    ['paa','PAA','Value',function(A){return g(A,'paa');},'n',1,'s','Points above the average starter at his position, in his starts.'],
    ['wpa','WPA','Value',function(A){return g(A,'wpa');},'p',1,'s','Win probability his plays added in his starts.'],
    ['cpa','CPA','Value',function(A){return g(A,'cpa');},'p',2,'s','Title odds his plays added in his starts.'],
    ['poa','Playoff odds added','Value',function(A){return g(A,'poa');},'p',1,'s','Playoff odds his plays added in his starts, regular season only. Like CPA, but for making the playoffs.'],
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
  function agg(rows){
    var A={gp:0,st:0,n:0,fp2:0,mx:null,rkn:0,rks:0,t1:0,lng:0,pjn:0,pjd:0,sfp:0,ros:0};
    rows.forEach(function(x){ var v=x[3]; A.n++; if(x[1]&&x[1]!=='0') A.ros++; if(x[2]){ A.st++; A.sfp+=v.fp||0; }
      for(var k in v){ if(k==='fgm_lng'){ A.lng=Math.max(A.lng,v[k]); continue; } if(k==='rk'||k==='gp') continue; A[k]=(A[k]||0)+v[k]; }
      if(v.gp){ A.gp++; var f=v.fp||0; A.fp2+=f*f; A.mx=A.mx==null?f:Math.max(A.mx,f); }
      if(v.rk){ A.rkn++; A.rks+=v.rk; if(v.rk===1) A.t1++; }
      if(v.pj!=null&&v.gp){ A.pjn++; A.pjd+=(v.fp||0)-v.pj; } });
    return A; }
  var CNT=['gp','st','ros','t1','el','sw','won','lost'];
  var LOWGOOD=['rk','pag','yag','intp','pass_int','fum_lost','lost','sd'];
  var SIGNED=['par','war','paa','wpa','cpa','poa','clu','pjd'];
  function SD(key){ var pg=/-pg$/.test(key), b=SK[key.replace(/-pg$/,'')]; if(!b) return null;
    return {key:key, base:b[0], pg:pg, label:b[1]+(pg?' per game':''), short:b[1], group:b[2], kind:b[4], dp:pg&&b[4]==='i'?1:b[5], den:b[6], tip:b[7]||'',
            count:!pg&&b[6]!=='', low:LOWGOOD.indexOf(b[0])>=0, signed:SIGNED.indexOf(b[0])>=0,
            v:function(A,scope){ var v=b[3](A); if(v==null) return null; if(pg){ var d=(b[6]==='s'||scope==='st')?A.st:A.gp; return d?v/d:null; } return v; }}; }
  function F(key,v){ var s=SD(key); if(v==null||isNaN(v)) return '-'; var t=s.kind==='p'?(v*100).toFixed(s.dp)+'%':(s.kind==='i'&&!s.pg&&Math.abs(v-Math.round(v))<1e-9?String(Math.round(v)):v.toFixed(Math.max(s.dp,s.kind==='i'?0:s.dp)));
    return (s.signed&&v>0?'+':'')+t; }
  function onlyAll(k){ return k&&['bn','fa','ros','srt'].indexOf(k.replace(/-pg$/,''))>=0; }       // bench and free-agent points don't exist in starts
  function yrsOf(d){ return Object.keys(d.y).sort(); }
  function weeksOf(d,y){ var s={}; var R=d.y[y].r; for(var i in R) R[i].forEach(function(x){ s[x[0]]=1; }); return Object.keys(s).map(Number).sort(function(a,b){return a-b;}); }
  function rowsFor(d,id,y0,wk,part,scope,tm){ var out=[];
    Object.keys(d.y).forEach(function(y){ if(y0&&y!==y0) return; var Y=d.y[y], R=Y.r[id]; if(!R) return; var reg=Y.reg||14;
      R.forEach(function(x){ if(wk&&!wk[x[0]]) return; if(part==='reg'&&x[0]>reg) return; if(part==='po'&&x[0]<=reg) return;
        if(scope==='st'&&!x[2]) return; if(tm&&(typeof tm==='object'?!tm[x[1]]:String(x[1])!==String(tm))) return; out.push(x); }); });
    return out; }
  function nmOf(d,id){ var y=Object.keys(d.y).sort().reverse(); for(var k=0;k<y.length;k++){ var n=d.y[y[k]].n[id]; if(n) return n; } return [id,'']; }
  var ENC=[['u','unit'],['a','a'],['b','b'],['m','mode'],['yr','yr'],['p','part'],['s','scope'],['pc','pace'],['sp','split'],['mn','min'],['c','col'],['lo','low'],['f','focus']];
  function base(cur){ return {unit:'pl',a:'ppg',b:'war',mode:'yr',yr:cur,wk:{},part:'all',scope:'st',pace:0,teams:{},split:0,pos:{},min:null,col:'pos',low:0,focus:''}; }
  // a chart's settings from the address: /statlab/a.ppg~b.war~...
  function dec(str,cur){ var ST=base(cur);
    (str||'').split('~').forEach(function(kv){ var i=kv.indexOf('.'); if(i<0) return; var k=kv.slice(0,i), v=kv.slice(i+1);
      if(k==='w'||k==='t'||k==='ps'){ var o={}; v.split('-').forEach(function(x){ if(x) o[k==='w'?+x:x]=1; }); ST[k==='w'?'wk':k==='t'?'teams':'pos']=o; return; }
      var e=ENC.filter(function(z){return z[0]===k;})[0]; if(!e) return;
      ST[e[1]]=(['pace','split','low'].indexOf(e[1])>=0)?+v:(e[1]==='min'?(v===''?null:+v):v); });
    if(!SD(ST.a)) ST.a='ppg'; if(ST.b&&!SD(ST.b)) ST.b=''; return ST; }
  function paceG(d,y){ return Math.max(1,(d.y[y||d.cur].reg||14)-1); }        // a regular season less his bye week
  function paceOK(ST){ return (ST.mode==='one'||ST.mode==='yr')&&ST.part!=='po'; }
  function teamsFor(d,ST){ var o={}; yrsOf(d).forEach(function(y){ if(ST.mode==='yr'||ST.mode==='wks'){ if(y!==ST.yr) return; } for(var r in d.y[y].tm) o[r]=d.y[y].tm[r]; }); return o; }
  // every dot (or bar) on a chart: who, his two numbers, games, on pace or not
  function points(d,ST){ var ys=yrsOf(d), multi=ys.length>1, out=[], wk=ST.mode==='wks'?ST.wk:null, part=ST.mode==='wks'?'all':ST.part, tsel=Object.keys(ST.teams).length?ST.teams:null;
    var yl=ST.mode==='car'?[null]:ST.mode==='one'?ys:[ST.yr];
    if(ST.unit==='play'){          // one dot per play: who made it, when, and what it was worth
      var A1=SD(ST.a), B1=ST.b?SD(ST.b):null, P1=[];
      ys.forEach(function(y){ if(ST.mode!=='car'&&ST.mode!=='one'&&y!==ST.yr) return; var Y=d.y[y], reg=Y.reg||14;
        (Y.pl||[]).forEach(function(x,j){ var w=x[0]; if(wk&&!wk[w]) return; if(part==='reg'&&w>reg) return; if(part==='po'&&w<=reg) return; if(tsel&&!tsel[x[1]]) return;
          var nm=nmOf(d,x[2]); if(Object.keys(ST.pos).length&&!ST.pos[nm[1]]) return;
          var A={ply_pts:x[3],ply_wpa:x[4],ply_cpa:x[5]}, xv=A1.v(A), yv=B1?B1.v(A):0; if(xv==null||(B1&&yv==null)) return;
          P1.push({id:x[2],yr:y,tm:String(x[1]),ntm:1,n:nm[0],lb:nm[0].split(' ').slice(-1)[0]+', Wk '+w+(multi?" '"+String(y).slice(2):''),p:nm[1],x:xv,y:yv,g:1,pd:0,play:x[6],u:'game/w'+w+'-'+Math.min(+x[1],+x[7])+'-'+Math.max(+x[1],+x[7])+'.html',w:w}); }); });
      return {P:P1,paced:0,mn:1}; }
    yl.forEach(function(y){ var ids={}; ys.forEach(function(z){ if(y&&z!==y) return; for(var i in d.y[z].r) ids[i]=1; });
      Object.keys(ids).forEach(function(id){ var nm=nmOf(d,id); if(Object.keys(ST.pos).length&&!ST.pos[nm[1]]) return;
        var rows=rowsFor(d,id,y,wk,part,ST.scope,tsel); if(!rows.length) return;
        if(ST.unit==='game'){ rows.forEach(function(x){ out.push({id:id,yr:y||null,tm:String(x[1]),rows:[x],nm:nm,w:x[0],ry:x[4]}); }); return; }      // one dot per game he played
        if(ST.split){ var by={}; rows.forEach(function(x){ (by[x[1]]=by[x[1]]||[]).push(x); }); Object.keys(by).forEach(function(r){ if(r!=='0'||!tsel) out.push({id:id,yr:y,tm:r,rows:by[r],nm:nm}); }); }
        else { var tc={}; rows.forEach(function(x){ if(x[1]) tc[x[1]]=(tc[x[1]]||0)+1; }); var top=Object.keys(tc).sort(function(a,b){return tc[b]-tc[a];})[0]; out.push({id:id,yr:y,tm:top||'0',rows:rows,nm:nm,ntm:Object.keys(tc).length}); } }); });
    var A_=SD(ST.a), B_=ST.b?SD(ST.b):null, tm=teamsFor(d,ST), mn=ST.min||1, pace=ST.pace&&paceOK(ST), P=[], paced=0;
    out.forEach(function(e){ var A=agg(e.rows), n=ST.scope==='st'?A.st:A.gp; if(!n||n<mn) return;
      var xv=A_.v(A,ST.scope), yv=B_?B_.v(A,ST.scope):0; if(xv==null||!isFinite(xv)||(B_&&(yv==null||!isFinite(yv)))) return;
      if(xv===0&&(!B_||yv===0)&&(A_.den==='g'||(B_&&B_.den==='g'))) return;        // a kicker's rushing touchdowns: nothing there
      var pd=0, G=paceG(d,e.yr);
      if(pace&&n<G){ var f=G/n; if(A_.count){ xv*=f; pd=1; } if(B_&&B_.count){ yv*=f; pd=1; } }
      if(pd) paced++;
      var lb=e.w!=null?e.nm[0].split(' ').slice(-1)[0]+', Wk '+e.w:e.nm[0]+(ST.mode==='one'&&multi?" '"+String(e.yr).slice(2):'')+(ST.split&&e.tm!=='0'&&tm[e.tm]?' ('+tm[e.tm][1]+')':'');
      P.push({id:e.id,yr:e.yr,tm:e.tm,ntm:e.ntm||1,n:e.nm[0],lb:lb,p:e.nm[1],x:xv,y:yv,g:n,pd:pd,w:e.w}); });
    return {P:P, paced:paced, mn:mn}; }
  // the chart in words, for a link preview: "Points per game vs WAR" and "2026, Super League starts, RBs"
  function describe(d,ST){ var A_=SD(ST.a), B_=ST.b?SD(ST.b):null, tm=teamsFor(d,ST), t=Object.keys(ST.teams), p=Object.keys(ST.pos), pt=ST.part==='reg'?' regular season':ST.part==='po'?' playoffs':'';
    var when=ST.mode==='car'?'Careers'+pt:ST.mode==='one'?'Single seasons'+pt:ST.mode==='wks'?(Object.keys(ST.wk).length+' picked weeks of '+ST.yr):ST.yr+pt;
    var who=(p.length?p.join(', '):'all players')+(t.length?' on '+(t.length>2?t.length+' teams':t.map(function(r){ return tm[r]?tm[r][1]:r; }).join(' and ')):'');
    return {title:B_?B_.label+' vs '+A_.label:'Ranked: '+A_.label, sub:[when,ST.scope==='st'?'Super League starts':'Every NFL game',who].join(', ')+(ST.pace&&paceOK(ST)?', on pace':'')}; }

  return {g:g, dv:dv, S:S, SK:SK, agg:agg, CNT:CNT, LOWGOOD:LOWGOOD, SIGNED:SIGNED, SD:SD, F:F, onlyAll:onlyAll, yrsOf:yrsOf, weeksOf:weeksOf, rowsFor:rowsFor, nmOf:nmOf, ENC:ENC, base:base, dec:dec, paceG:paceG, paceOK:paceOK, teamsFor:teamsFor, points:points, describe:describe};
})();
