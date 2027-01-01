  // ==== the Record Book (/records): a book is one page: its Game, Season and Career chapters in one scroll, split into topics, every record the same size. Keys are the stable record IDs from BOOK; this only says where each one lives.
  var RT={
    team:{g:[['scoring','Scoring','g_high g_low g_hiloss g_lowin g_comb g_comblo g_bentot'],['margins','Margins & upsets','g_blow g_close g_upset'],['comebacks','Comebacks & collapses','g_down g_blown g_improb g_choke'],['drama','Game drama','g_excite g_dull g_flips'],['plays','Single play','t_ppts t_wpa t_cpa']],
      s:[['record','Record & scoring','s_pct s_pctlo s_wins s_pf s_pflow s_ppg s_ppglo s_pa s_palo s_bentot'],['streaks','Streaks','s_wstreak s_lstreak s_unbeat s_winless'],['luck','Expected wins & luck','s_xw s_lucky s_unlucky'],['race','Playoff race','s_clinch s_byecl s_topcl s_elim s_pctmiss s_pctmake s_pfmiss s_pfmake'],['odds','Playoff & bye odds','s_pomiss s_pomake s_byemiss s_byemake']],
      c:[['record','Record & scoring','c_s_pct c_s_pctlo c_s_wins c_s_pf c_s_pflow c_s_ppg c_s_pa c_s_palo c_s_bentot'],['streaks','Streaks','c_s_wstreak c_s_lstreak c_s_unbeat c_s_winless'],['luck','Expected wins & luck','c_s_xw c_s_lucky c_s_unlucky']]},
    player:{g:[['scoring','Scoring & value','p_start p_startlo p_pm p_pmlo p_war1 p_war1lo'],['impact','Impact on odds','p_gwpa p_gpoa p_gcpa'],['bench','Bench & free agents','p_bench p_fa p_fawar'],['plays','Single play','p_ppts p_wpa p_cpa']],
      s:[['scoring','Scoring','# pts ptslo ppg ppglo ptd std'],['value','Player value','# pm pmlo war warlo tmwar'],['impact','Impact on odds','# wpa poa cpa'],['awards','Awards & starts','# gmvp top gs'],['wins','Wins & streaks','# wins loss wpct wpctlo wstreak lstreak unbeat winless abvstreak'],['startsit','Start/sit decisions','# ss sslo'],['bench','Bench & free agents','# ben benppg fa fawar']]},
    mgr:{g:[['moves','Pickups & trades','m_pick m_drop m_besttrade m_heist'],['calls','Start/sit calls','m_stbest m_stworst m_sibest m_siworst'],['weeks','Weekly lineups','g_ss g_sslo g_bench g_missw g_efflo']],
      s:[['overall','Overall & draft','m_total m_gm m_eff m_draft'],['lineups','Lineup decisions','l_eff l_bench m_ss m_sslo m_noshow'],['trades','Trades','m_trader m_treff m_trades'],['waivers','Waivers & drops','m_waiver m_wveff m_dropcost m_moves'],['roster','Roster activity','m_allmv m_starters m_starterslo'],['results','Team results','w_high w_low w_mvp l_over']]}};
  (function(){ var P=RT.player, M=RT.mgr; P.c=P.s; M.c=M.s.map(function(t){ return [t[0],t[1],(t[0]==='results'?'c_titles c_poapp f_pct ':'')+t[2].split(' ').map(function(k){ return 'c_'+k; }).join(' ')]; });
    ['s','c'].forEach(function(s){ P[s]=P[s].map(function(t){ var L=t[2].split(' ').slice(1); return [t[0],t[1],L.map(function(k){ return (s==='s'?'py_':'pc_')+k; }).join(' ')]; }); });
    Object.keys(RT).forEach(function(b){ Object.keys(RT[b]).forEach(function(s){ RT[b][s]=RT[b][s].map(function(t){ return {id:t[0],t:t[1],k:t[2].split(' ')}; }); }); }); })();
  var RGRP={'Single game':'g','Single play':'g','Single move':'g','Single week':'g','Season':'s','Career':'c','All-time':'c'}, RKEY={};          // record ID -> {b: book, s: span, t: topic, n: label}
  Object.keys(BOOK).forEach(function(b){ BOOK[b].forEach(function(g){ var s=RGRP[g[0]]||'g'; g[1].forEach(function(c){ if(RKEY[c[0]]) return; var T=RT[b][s], t=T.filter(function(x){ return x.k.indexOf(c[0])>=0; })[0];
      if(!t){ t=T.filter(function(x){ return x.id==='more'; })[0]; if(!t){ t={id:'more',t:'More records',k:[]}; T.push(t); } t.k.push(c[0]); if(window.console) console.warn('Record Book: no place set for '+c[0]+' ('+c[1]+')'); }
      RKEY[c[0]]={b:b,s:s,t:t.id,n:c[1]}; }); }); });
  var RB0={b:'team',s:'',t:'',sc:'L',held:'',yr:'all',po:0,pos:'ALL',rk:0,q:'',view:0,pg:0,rec:null,fl:0}, RS_=JSON.parse(JSON.stringify(RB0)), RPATH={team:'',player:'/players',mgr:'/managers'}, RVIEW={g:'game',s:'season',c:'career'};
  var ryears=function(D){ return Object.keys(D.L).filter(function(k){ return /^\d+$/.test(k); }).sort(); };
  function rset(D,sc,per){ var X=(D[sc]||{})[per]; return X==='='?(D[sc][ryears(D)[0]]||{}):X||{}; }
  var rper=function(S){ return S.po?['','po','ti'][S.po]+(S.yr==='all'?'':S.yr):S.yr; }, rpos=function(S){ return S.rk?'ROOK'+(S.pos==='ALL'||S.pos==='DEF'?'':S.pos):S.pos; };
  var RQUAL=/^s_(clinch|byecl|topcl|elim|pfmiss|pfmake|pctmiss|pctmake|pomiss|pomake|byemiss|byemake)$/, RMPO=/^(m_(st|si)(best|worst)|g_(ss|sslo|bench|missw|efflo)|(c_)?(l_(eff|bench|over)|m_(ss|sslo|noshow)))$/;
  // what belongs in a view at all: getting to the playoffs is no playoff record, and moves, trades and drafts are judged over whole seasons
  function rfits(k,S){ var x=RKEY[k]; if(S.po===2&&x.s!=='g') return false; if(S.po&&(RQUAL.test(k)||/_g?poa$/.test(k)||(x.b==='mgr'&&!RMPO.test(k)))) return false; return !(x.s==='c'&&(S.yr!=='all'||S.rk)); }
  var rfull=function(k,S){ return RKEY[k].b==='player'?k+'_'+rpos(S):k; };
  var rties=function(L){ var v=tv(L[0]); return L.filter(function(e){ return tv(e)===v; }); };
  // everyone a top entry belongs to: its team, both sides of a shared one, every team a player's total came with. Never the opponent
  function rown(k,e){ var o=[String(e[1])]; if(SYM[k]&&e[3]) o.push(String(e[3])); if(e[2]&&e[10]) o=o.concat(e[10].map(String)); return o; }
  function rlist(k,S,D){ if(!rfits(k,S)) return null; var L=rset(D,S.sc,rper(S))[rfull(k,S)]; if(!L||!L.length) return null; if(S.held&&S.sc==='L'&&!rties(L).some(function(e){ return rown(k,e).indexOf(String(S.held))>=0; })) return null; return L; }
  function rtopics(S,D,s){ return RT[S.b][s].map(function(t){ return {id:t.id,t:t.t,k:t.k.filter(function(k){ return rlist(k,S,D); })}; }).filter(function(t){ return t.k.length; }); }
  var rcount=function(T){ return T.reduce(function(a,t){ return a+t.k.length; },0); };
  var rspan=function(S,s){ return s==='g'?(S.b==='mgr'?'Moves & weeks':'Game'):s==='s'?(S.po?'Playoff run':'Season'):S.po?'Playoff career':'Career'; };
  var RPN={QB:'Quarterbacks',RB:'Running backs',WR:'Wide receivers',TE:'Tight ends',K:'Kickers',DEF:'Defenses'};
  function rname(k,S){ var n=RKEY[k].n; return S.rk||S.pos!=='ALL'?n.replace('the #1 at his position','the #1 '+((S.rk?'rookie ':'')+(S.pos==='ALL'?'':S.pos)).trim()):n; }

  // units, and the few words a number needs to be read right
  var RU=[[/^(t|p|p[yc])_(g?wpa)$/,'win pct. pts'],[/_g?poa$/,'playoff pct. pts'],[/_g?cpa$/,'title pct. pts'],[/^g_upset$/,'pregame win chance'],[/^g_(improb|choke)$/,'in-game win chance'],[/^s_po(miss|make)$/,'playoff odds'],[/^s_bye(miss|make)$/,'bye odds'],[/^g_excite$|^g_dull$/,'excitement'],[/^g_flips$/,'lead changes'],
    [/^(c_)?s_ppg(lo)?$|^p[yc]_ppg(lo)?$|^p[yc]_benppg$/,'pts a game'],[/^p[yc]?_(pm|pmlo)$/,'PAA'],[/^p[yc]?_(war1?|war1?lo|tmwar|fawar)$/,'WAR'],[/^(c_)?s_xw$/,'xWins'],[/^(c_)?s_(un)?lucky$/,'wins vs xWins'],[/^p[yc]_wins$/,'wins in starts'],[/^p[yc]_loss$/,'losses in starts'],[/^p[yc]_wpct(lo)?$/,'of starts won'],[/^p[yc]_(unbeat|winless)$/,'in starts'],[/^p[yc]_abvstreak$/,'starts'],[/^p[yc]_wstreak$/,'wins in starts'],[/^p[yc]_lstreak$/,'losses in starts'],
    [/^(c_)?s_(wins|wstreak)$/,'wins'],[/^(c_)?s_lstreak$/,'losses'],[/_(ptd|std)$/,'TDs'],[/_gmvp$/,'Game MVPs'],[/^p[yc]_top$/,'weeks'],[/_gs$/,'starts'],[/^(c_)?m_eff$|^(c_)?m_wveff$/,'wins a move'],[/^(c_)?m_treff$/,'wins a trade'],[/^(c_)?m_trades$/,'trades'],[/^(c_)?m_(moves|allmv)$/,'moves'],[/^(c_)?m_starters(lo)?$/,'players'],[/^(c_)?m_noshow$/,'no-shows'],[/^(c_)?m_(pick|drop|besttrade|heist|total|gm|draft|trader|waiver|dropcost)$/,'wins'],
    [/^(c_)?w_(high|low)$/,'weeks'],[/^(c_)?w_mvp$/,'Weekly MVPs'],[/^c_poapp$/,'trips'],[/^c_titles$/,'titles'],[/^(g_(efflo)|(c_)?l_eff)$/,'of the best lineup'],[/^(c_)?s_pct(lo)?$|^f_pct$|^s_pct(miss|make)$|^(c_)?s_(unbeat|winless)$|^s_(clinch|byecl|topcl|elim)$/,'']];
  function runit(k,v){ var u=null; RU.some(function(x){ if(x[0].test(k)){ u=x[1]; return true; } }); if(u===null) u='pts'; return v==='1'?u.replace(/losses/,'loss').replace(/^(wins|TDs|Game MVPs|weeks|starts|trades|moves|players|no-shows|Weekly MVPs|trips|titles)/,function(m){ return m.slice(0,-1); }):u; }
  var rval=function(k,v){ return /_g?(wpa|cpa|poa)$/.test(k)?v.replace('%',''):v; };
  var RD_=[[/^g_missw$/,'A loss his best legal lineup would have won, by that lineup\u2019s score minus the opponent\u2019s.'],[/^p[yc]_abvstreak$/,'Starts in a row with a PAA above 0. Weeks he didn\u2019t start don\u2019t count or break it.'],[/^(g|l|c_l)_bench$/,'The best legal lineup his roster could have started, minus what he started.'],[/^(g_efflo|(c_)?l_eff)$/,'Points scored as a share of the best legal lineup his roster could have started.'],[/^((g|s)|c_s)_bentot$/,'Every point scored on the bench, whether or not it would have made the lineup.'],
    [/^[tp]_(ppts|wpa|cpa)$/,'A touchdown and the extra point or two-point try after it count as one play.'],[/^p[yc]?_g?(wpa|cpa|poa)$/,'How far his plays moved the odds, added up in percentage points, so a total can pass 100.'],[/^g_upset$/,'The winner\u2019s chance before kickoff, from the projections as they stood when each player\u2019s game began.'],[/^g_improb$/,'The winner\u2019s lowest chance at any point during the games.'],
    [/^p[yc]?_fawar$/,'What he would have been worth in a starting lineup in weeks nobody had him. No team gets credit for it.'],[/^(c_)?s_(un)?lucky$/,'Wins minus xWins.']];
  function rdef(k){ var d=''; RD_.some(function(x){ if(x[0].test(k)){ d=x[1]; return true; } }); return d; }

  function rctx(c){ RSC=c.sc; RPER=c.per; RPOS=c.pos||'ALL'; }          // hold(), yrOf() and sharp() read these
  function rtext(k,e,c,slim){ var fk=c.pos?k+'_'+c.pos:k, h=hold(fk,e), d=(h.det||'').split('\n')[0], y=yrOf(fk,e)&&!h.ym?String(e[5]):'', a=[]; if(d) a=d.replace(/, (Won|Lost|Tied|Final) /,function(m){ return m.toLowerCase(); }).split(', '); if(h.st) a.push(h.st); if(y&&d.indexOf(y)<0){ var wi=a.findIndex(function(x){ return /^(Week \d|Wild Card|Semifinals|Championship)/.test(x); }); if(wi<0&&/^(Week \d|Wild Card|Semifinals|Championship)/.test(h.main)) a.unshift(y); else a.splice(wi<0?a.length:wi+1,0,y); }
    return {h:h,name:hname(h),sub:(slim?'':esc(a.join(', '))),pl:(h.det||'').split('\n')[1]||''}; }
  function rcell(k,e,c,slim){ var x=rtext(k,e,c,slim); return rlogo(c.pos?k+'_'+c.pos:k,e,x.h)+'<span class="rbh"><b>'+(slim?esc(TM[e[1]][1]):x.name)+'</b>'+nflc(x.h)+(x.sub?'<small>'+x.sub+'</small>':'')+'</span>'; }
  var rvh=function(k,v){ var u=runit(k,v); return '<span class="rbv">'+esc(rval(k,v))+(u?'<small>'+u+'</small>':'')+'</span>'; };
  // one record: its name, who has it, the number. c = {sc, per, pos}
  function rbrow(k,n,L,c,o){ o=o||{}; rctx(c); var S=sharp(L), T=rties(S), h=''; 
    if(T.length>3){ var nm=T.slice(0,2).map(function(e){ var x=hold(c.pos?k+'_'+c.pos:k,e); return esc(x.short); }); h='<span class="rbt"><span class="rbti">'+T.length+' tied</span><small>'+nm.join(', ')+' and '+(T.length-2)+' more</small></span>'; }
    else h=T.map(function(e){ return '<span class="rbc">'+rcell(k,e,c,o.slim)+'</span>'; }).join('');
    return '<button type="button" class="rbr" data-k="'+k+'" data-c="'+esc([c.per,c.sc,c.pos||''].join('.'))+'"><span class="rbn">'+esc(n)+(o.sub?'<small>'+esc(o.sub)+'</small>':'')+'</span><span class="rbw">'+h+'</span>'+rvh(k,S[0][0])+'</button>'; }
  var RPAIR={g_down:'g_blown',g_improb:'g_choke'};
  function rbrows(ks,S,D){ var c={sc:S.sc,per:rper(S),pos:S.b==='player'?rpos(S):''}, h='', i;
    for(i=0;i<ks.length;i++){ var k=ks[i], L=rlist(k,S,D), q=RPAIR[k], M=q&&ks[i+1]===q?rlist(q,S,D):null;
      if(M&&S.sc==='L'&&rties(L).length===1&&rties(M).length===1&&L[0][6]===M[0][6]){          // one game holds both ends: the two records side by side, its score once
        var e=L[0], m=/([\d.]+) to ([\d.]+)/.exec(e[7]||''), a=e[3], ln=wkl(e[4],e[1])+', '+e[5]+(m?', '+TM[e[1]][1]+' '+m[1]+', '+TM[a][1]+' '+m[2]:'');
        h+='<div class="rbp">'+rbrow(k,rname(k,S),L,c,{slim:1})+rbrow(q,rname(q,S),M,c,{slim:1})+'<a class="rbpl" href="'+toHash(e[6])+'">'+esc(ln)+'</a></div>'; i++; continue; }
      h+=rbrow(k,rname(k,S),L,c); }
    return h; }

  // ---- search: every record in all three books
  var RSY=[[/^g_(down|improb|blown|choke)$/,'comeback'],[/^g_(down|improb)$/,'rally miracle trailed behind'],[/^g_(blown|choke)$/,'choke collapse'],[/_(ptd|std)$/,'td tds touchdown score'],[/_ptd$/,'pass throwing'],[/_std$/,'rush rushing receiving'],[/_g?wpa$/,'wpa win probability clutch'],[/_g?cpa$/,'cpa championship title odds'],[/_g?poa$/,'playoff odds'],[/^s_(po|bye)(miss|make)$/,'playoff odds chances'],[/_(pm|pmlo)$/,'paa points above average'],[/war/,'war wins above replacement value'],[/^(g|l|c_l)_bench$/,'most points short of the best lineup optimal missed'],[/eff/,'efficiency percentage'],[/^g_(blow)$/,'margin rout'],[/^g_close$/,'margin nailbiter'],[/^g_missw$/,'optimal best lineup would have won loss bench'],[/abvstreak$/,'paa'],[/xw$|lucky$/,'xwins expected luck'],[/_(fa|fawar)$/,'unrostered waiver wire'],[/noshow/,'dnp injured out zero'],[/gmvp|w_mvp/,'mvp award'],[/_(ss|sslo)$|^m_(st|si)/,'start sit decision'],[/_gs$/,'started games'],[/ppg$|ppglo$/,'ppg average'],[/streak|unbeat|winless/,'streak row'],[/_pct|wpct/,'record percentage'],[/^(c_)?m_(moves|waiver|wveff)/,'pickups adds']], RIX=null, RID=null;
  var rn=function(t){ return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/['\u2019.]/g,'').replace(/%/g,' percent').replace(/#/g,' ').replace(/[^a-z0-9]+/g,' ').trim(); };
  function rwho(k,e,own){ var w=[], d=e[2]&&PD[e[2]], t=function(r,x){ if(!TM[r]) return; w.push(TM[r][1],TM[r][0]); (((window.TMH||{})[r])||[]).forEach(function(n){ w.push(n); }); var a=e[4]&&tmAt(r,e[4],e[5])[0]; if(a) w.push(a); };
    if(d){ var b=d.n.replace(/ \(R\)$/,''); w.push(b,b.replace(/ (Jr\.?|Sr\.?|II|III|IV)$/,'').split(/[^A-Za-z']+/).map(function(x){ return x.charAt(0); }).join(''),(window.RNICK||{})[b.replace(/ (Jr\.?|Sr\.?|II|III|IV)$/,'')]||(window.RNICK||{})[b]||'',e[9]||''); }
    rown(k,e).concat(e[3]&&!own?[String(e[3])]:[]).forEach(function(r){ t(r); }); if(e[4]) w.push('week '+e[4],'wk'+e[4],wkl(e[4],e[1])); w.push(e[5]||''); return rn(w.join(' ')); }
  function rindex(D){ if(RIX&&RID===D) return RIX; RIX=[]; RID=D; [0,1,2].forEach(function(po){ var X=rset(D,'L',['all','po','ti'][po]); Object.keys(RT).forEach(function(b){ ['g','s','c'].forEach(function(s){ RT[b][s].forEach(function(t,ti){ t.k.forEach(function(k,ki){
      (b==='player'?[0,1]:[0]).forEach(function(rk){ (b==='player'?['ALL','QB','RB','WR','TE','K','DEF']:['ALL']).forEach(function(ps){ if(rk&&ps==='DEF') return; var S={b:b,po:po,rk:rk,pos:ps,yr:'all',sc:'L'}; if(!rfits(k,S)) return; var L=X[rfull(k,S)]; if(!L||!L.length) return;
        var sy=''; RSY.forEach(function(x){ if(x[0].test(k)) sy+=' '+x[1]; });
        RIX.push({k:k,S:S,s:s,t:t,L:L,n:rname(k,S),a:rn(RKEY[k].n),y:rn(sy+' '+t.t+' '+{team:'team teams',player:'player players',mgr:'manager managers'}[b]+' '+(t.id==='plays'?'single play':s==='g'?'game single':s==='s'?'season':'career all time')),w:null,o:ti*20+ki}); }); }); }); }); }); }); }); return RIX; }
  // the words that set a filter; each shows as a chip that can be taken off
  function rparse(q){ var w=rn(q).split(' ').filter(Boolean), F={pos:'',rk:0,po:0,c:[],w:[]}, PW={qb:'QB',qbs:'QB',quarterback:'QB',quarterbacks:'QB',rb:'RB',rbs:'RB',wr:'WR',wrs:'WR',receiver:'WR',receivers:'WR',te:'TE',tes:'TE',k:'K',kicker:'K',kickers:'K',def:'DEF',dst:'DEF',defense:'DEF',defenses:'DEF'}, i;
    for(i=0;i<w.length;i++){ var x=w[i], n=w[i+1]||'', two=x+' '+n;
      if(PW[x]&&!F.pos){ F.pos=PW[x]; F.c.push([PW[x],[x]]); continue; }
      if((two==='running back'||two==='running backs'||two==='wide receiver'||two==='wide receivers'||two==='tight end'||two==='tight ends')&&!F.pos){ F.pos={r:'RB',w:'WR',t:'TE'}[x.charAt(0)]; F.c.push([F.pos,[x,n]]); i++; continue; }
      if(two==='title game'||two==='championship game'){ F.po=2; F.c.push(['Title game',[x,n]]); i++; continue; }
      if(/^rookies?$/.test(x)){ F.rk=1; F.c.push(['Rookies',[x]]); continue; }
      if(/^(playoffs?|postseason)$/.test(x)&&!/^(odds|chances?|clinch|race|probability|appearances?)$/.test(n)&&!/(earliest|miss|make|missed|made|the)$/.test(w[i-1]||'')){ if(!F.po) F.po=1; F.c.push(['Playoffs',[x]]); continue; }
      if(/^(vs|v|versus|and|the|of|a|in|by|for|at|with)$/.test(x)) continue; F.w.push(x); }
    return F; }
  var rpre=function(h,w){ return (' '+h).indexOf(' '+w)>=0; }, rwrd=function(h,w){ return (' '+h+' ').indexOf(' '+w+' ')>=0; };
  function rsearch(D){ var S=RS_, q=S.q, F=rparse(q), all=rn(q), out=[], seen={};
    var run=function(deep){ rindex(D).forEach(function(x){ var X=x.S;
        if(S.view){ if(X.b!==S.b||X.po!==S.po) return; if(!F.pos&&X.pos!==S.pos||!F.rk&&!!X.rk!==!!S.rk) return; if(!rfits(x.k,Object.assign({},S,{pos:X.pos,rk:X.rk}))) return; }
        else if(F.po!==X.po) return;
        if(!S.view||F.pos||F.rk){ if(F.pos?X.pos!==F.pos:!S.view&&X.pos!=='ALL'&&!F.w.length) return; if(!S.view&&F.rk!==X.rk) return; if(S.view&&F.rk&&!X.rk) return; }
        if((F.pos||F.rk)&&X.b!=='player') return;
        var L=x.L; if(S.view&&(S.sc!=='L'||S.yr!=='all')) L=rset(D,S.sc,rper(S))[rfull(x.k,X)]; if(!L||!L.length) return; var T=rties(L), ex=x.a===all||x.a===F.w.join(' ');
        var A=F.w.filter(function(w){ return !rpre(x.a,w); }), B=A.filter(function(w){ return !rpre(x.y,w); }), hit=null, sc;
        if(!B.length) sc=ex?0:!A.length?(rpre(x.a,F.w.join(' '))?1:2):3.5-(F.w.length-A.length)*.3;
        else { var P=deep?L:T; hit=P.filter(function(e){ var h=rwho(x.k,e); return B.every(function(w){ return w.length<4||/^\d+$/.test(w)?rwrd(h,w)||w.length>2&&!/^\d+$/.test(w)&&rpre(h,w):rpre(h,w); }); }); if(!hit.length) return; sc=(B.length<F.w.length?4:5)+(deep?3:0); var mine=hit.filter(function(e){ var h=rwho(x.k,e,1); return B.every(function(w){ return rpre(h,w); }); }); if(mine.length) hit=mine; else sc+=.6; }          // holders before opponents
        if(!F.pos&&!S.view&&X.pos!=='ALL'){ if(!hit) return; sc+=1.5; }          // a position's own record: only when its holder is who was asked for
        out.push({x:x,L:L,sc:sc,hit:hit&&hit[0]&&(tv(hit[0])!==tv(L[0])||T.length>3)?hit[0]:null,tn:T.length,id:x.k+'|'+(hit?hit[0][2]+'|'+hit[0][1]+'|'+hit[0][4]:'')}); }); };
    run(0); if(!out.length&&F.w.length) run(1);
    out.sort(function(a,b){ return a.sc-b.sc||['team','player','mgr'].indexOf(a.x.S.b)-['team','player','mgr'].indexOf(b.x.S.b)||'gsc'.indexOf(a.x.s)-'gsc'.indexOf(b.x.s)||a.x.o-b.x.o; });
    out=out.filter(function(r){ if(r.x.S.pos==='ALL'||F.pos||S.view){ seen[r.id]=1; return true; } if(seen[r.id]) return false; seen[r.id]=1; return true; });
    return {F:F,R:out}; }

  // ---- the address: book in the path, the rest as options. Moving around adds to the history, filters replace
  function rurl(){ var S=RS_, q=[], n=function(r){ return encodeURIComponent(TM[r][1].toLowerCase()); };
    if(S.s&&(S.s!=='g'||S.t)) q.push('view='+RVIEW[S.s]); if(S.s&&S.t) q.push('topic='+S.t); if(S.sc!=='L') q.push('team='+n(S.sc)); if(S.held&&S.sc==='L') q.push('held='+n(S.held)); if(S.yr!=='all') q.push('season='+S.yr); if(S.po) q.push('games='+(S.po===2?'title':'playoffs'));
    if(S.b==='player'){ if(S.pos!=='ALL') q.push('pos='+S.pos.toLowerCase()); if(S.rk) q.push('rookies=1'); } if(S.q) q.push('q='+encodeURIComponent(S.q)); if(S.q&&S.view) q.push('in=view'); if(S.q&&S.pg) q.push('page='+(S.pg+1)); if(S.rec) q.push('record='+S.rec.k+(S.rec.pos?'_'+S.rec.pos:'')+(S.rec.per==='all'&&S.rec.sc==='L'?'':'.'+S.rec.per+'.'+S.rec.sc));
    return '/records'+RPATH[S.b]+(q.length?'?'+q.join('&'):''); }
  function rgo(push){ var u=rurl(); if(u===location.pathname+location.search) return; history[push?'pushState':'replaceState'](push?{rec:1}:history.state,'',u); }
  var rkey=function(x){ var m=/^(.*?)_(ALL|QB|RB|WR|TE|K|DEF|ROOK(?:QB|RB|WR|TE|K)?)$/.exec(x); return m&&RKEY[m[1]]&&RKEY[m[1]].b==='player'?[m[1],m[2]]:[x,'']; };
  function rread(D,p){ var Q=new URLSearchParams(location.search), S=JSON.parse(JSON.stringify(RB0)), by=function(n){ n=(Q.get(n)||'').toLowerCase(); return n&&Object.keys(TM).filter(function(r){ return TM[r][1].toLowerCase()===n; })[0]||''; }, v=Q.get('view')||'', g=Q.get('season')||'';
    S.fl=RS_.fl; if(p[1]&&RT[p[1]]) S.b=p[1]; S.s={game:'g',season:'s',career:'c'}[v]||''; S.t=Q.get('topic')||''; if(S.t&&!S.s) S.s='g'; S.sc=by('team')||'L'; if(!D[S.sc]) S.sc='L'; S.held=S.sc==='L'?by('held'):''; if(ryears(D).indexOf(g)>=0) S.yr=g; S.po={playoffs:1,title:2}[Q.get('games')]||0; if(S.po===2&&!(D.L||{}).ti) S.po=1;
    var ps=(Q.get('pos')||'').toUpperCase(); if(RPN[ps]) S.pos=ps; S.rk=Q.get('rookies')==='1'?1:0; if(S.rk&&S.pos==='DEF') S.pos='ALL'; S.q=Q.get('q')||''; S.view=Q.get('in')==='view'?1:0; S.pg=Math.max(0,(+Q.get('page')||1)-1);
    var key=p[2]?rkey(p[2]):null; if(key&&RKEY[key[0]]){ var z=RKEY[key[0]]; S.b=z.b; S.s=z.s; S.t=z.t; S.po=p[3]==='po'?1:0; if(key[1]){ S.rk=key[1].indexOf('ROOK')===0?1:0; S.pos=S.rk?key[1].slice(4)||'ALL':key[1]; } }
    var r=(Q.get('record')||'').split('.'); if(r[0]){ var w=rkey(r[0]); if(RKEY[w[0]]&&rset(D,r[2]||'L',r[1]||'all')[r[0]]) S.rec={k:w[0],pos:w[1],per:r[1]||'all',sc:r[2]||'L'}; }
    RS_=S; return key&&key[0]; }

  // ---- drawing
  var rsel=function(cls,lab,L,on){ return '<label class="rbfl"><span>'+lab+'</span><select class="rbsel '+cls+'" autocomplete="off">'+L.map(function(x){ return '<option value="'+x[0]+'"'+(String(x[0])===String(on)?' selected':'')+'>'+esc(x[1])+'</option>'; }).join('')+'</select></label>'; };
  function rfix(S,D){          // the chapters with something in them, and somewhere real to be: no career inside one season or for rookies
    var C={}, sp=['g','s','c'].filter(function(s){ if(s==='c'&&(S.yr!=='all'||S.rk)) return false; C[s]=rtopics(S,D,s); return C[s].length; });
    if(S.s&&sp.indexOf(S.s)<0){ S.s=''; S.t=''; } if(S.t&&!C[S.s].some(function(t){ return t.id===S.t; })) S.t=''; return {sp:sp,C:C}; }
  function renderRec(pg,o){ o=o||{}; var D=recData(pg), S=RS_, Z=rfix(S,D), ys=ryears(D), ctl=pg.querySelector('.rbctl'), bk=pg.querySelector('.rbbk'), out=pg.querySelector('.rgroups'), nav=pg.querySelector('.rbj'), N=Object.keys(TM).sort(function(a,b){ return TM[a][1]<TM[b][1]?-1:1; }), one=ys.length<2, pl=S.b==='player'; if(!ctl||!out) return;
    if(!ctl.querySelector('.rbq')) ctl.innerHTML='<div class="rbs"><div class="rbqw"><input type="search" class="rbq" placeholder="Search records, players, managers" aria-label="Search the record book" autocomplete="off" enterkeyhint="search"><button type="button" class="rbqx" aria-label="Clear search" hidden>&times;</button></div><button type="button" class="rbfb">Filters</button></div><div class="rbf2" hidden></div><div class="rbch"></div>'+(out.getAttribute('data-live')?'<p class="rbnt">Live statistics are subject to change.</p>':'');
    bk.innerHTML=[['team','Teams'],['player','Players'],['mgr','Managers']].map(function(x){ return '<button type="button" data-v="'+x[0]+'"'+(x[0]===S.b&&!(S.q&&!S.view)?' aria-current="page"':'')+'>'+x[1]+'</button>'; }).join('');
    var qi=ctl.querySelector('.rbq'); if(document.activeElement!==qi||!o.typing) if(qi.value!==S.q) qi.value=S.q; ctl.querySelector('.rbqx').hidden=!S.q;
    var yr=[['all','All seasons']].concat(ys.slice().reverse().map(function(y){ return [y,y]; })), A=[S.po?['po',S.po===2?'Title game':'Playoffs']:0,pl&&S.pos!=='ALL'?['pos',RPN[S.pos]]:0,pl&&S.rk?['rk','Rookies']:0,S.sc!=='L'?['sc',TM[S.sc][1]+'\u2019s franchise records']:0,S.held?['held','Held by '+TM[S.held][1]]:0,S.yr!=='all'?['yr',S.yr]:0].filter(Boolean);
    var fb=ctl.querySelector('.rbfb'), f2=ctl.querySelector('.rbf2'); fb.hidden=!!S.q; fb.setAttribute('aria-expanded',!!S.fl); fb.innerHTML='Filters'+(A.length?'<i>'+A.length+'</i>':''); f2.hidden=!S.fl||!!S.q;
    f2.innerHTML=S.q?'':rsel('rbgm','Games',[[0,'All games'],[1,'Playoffs']].concat(D.L.ti?[[2,'Title game']]:[]),S.po)+(pl?rsel('rbpos','Position',[['ALL','All positions']].concat(Object.keys(RPN).filter(function(p){ return !(S.rk&&p==='DEF'); }).map(function(p){ return [p,RPN[p]]; })),S.pos):'')+rsel('rbyr','Season',yr,S.yr)+rsel('rbsc','Record book',[['L','Whole league']].concat(N.map(function(r){ return [r,TM[r][1]+'\u2019s franchise']; })),S.sc)+(S.sc==='L'?rsel('rbhd','Held by',[['','Anyone']].concat(N.map(function(r){ return [r,TM[r][1]]; })),S.held):'')+(pl?'<button type="button" class="rbrk" role="switch" aria-checked="'+(!!S.rk)+'"><span class="sw" aria-hidden="true"><i></i></span>Rookies only</button>':'');
    if(S.q){ nav.hidden=true; rresults(pg,D); rmod(pg,D); return; }
    ctl.querySelector('.rbch').innerHTML=A.map(function(x){ return '<button type="button" class="rbchip" data-x="'+x[0]+'" aria-label="Remove '+esc(x[1])+'">'+esc(x[1])+'<i>&times;</i></button>'; }).join('');
    var h='';
    if(!Z.sp.length){ var y=S.yr==='all'?ys[ys.length-1]:S.yr, sd=S.po===1&&S.sc!=='L'&&window.SDH&&SDH[y]&&SDH[y].f[S.sc];
      h='<div class="rbno"><p>'+(S.held?esc(TM[S.held][1])+' holds none of these.':sd&&sd[0]>6&&(one||S.yr!=='all')?esc(TM[S.sc][1])+' missed the '+y+' playoffs.':'No '+(S.rk?'rookie ':'')+(S.pos!=='ALL'&&pl?S.pos+' ':'')+(S.po===2?'title game ':S.po?'playoff ':'')+'records here yet.')+'</p>'+(S.po?'<button type="button" class="rbbt" data-x="po">Show all games</button>':'')+(S.held?'<button type="button" class="rbbt" data-x="held">Show everyone</button>':'')+(!S.po&&!S.held&&pl?'<button type="button" class="rbbt" data-x="pos">Show all players</button>':'')+'</div>'; }
    else { if(pl&&!Z.sp.some(function(s){ return Z.C[s].some(function(x){ return x.id!=='bench'; }); })) h+='<p class="rbsm"><b>No qualifying starts</b>Bench and free agent records only</p>';
      if(pl&&Z.C.g.length){ var a=rlist('p_start',S,D), b=rlist('p_startlo',S,D); if(a&&b&&a.length===1&&b.length===1&&a[0][4]===b[0][4]) h+='<p class="rbsm"><b>1 qualifying start</b>'+esc(PD[a[0][2]]?PD[a[0][2]].n:a[0][2])+', '+esc(a[0][0])+' pts</p>'; }
      h+=Z.sp.map(function(s){ var n=rcount(Z.C[s]);
        return '<section class="rbcp" data-s="'+s+'"><header class="rbcd"><h2 tabindex="-1">'+rspan(S,s)+'</h2><span>'+n+' record'+(n===1?'':'s')+'</span></header>'+Z.C[s].map(function(t){ return '<section class="rbtc" data-s="'+s+'" data-t="'+t.id+'"><h3 tabindex="-1">'+esc(t.t)+'</h3><div class="rbl">'+rbrows(t.k,S,D)+'</div></section>'; }).join('')+'</section>'; }).join(''); }
    out.innerHTML=h; if(window.fixLinks) fixLinks(out); nav.hidden=!Z.sp.length; pg._Z=Z; pg._at=''; rnav(pg); rmod(pg,D); }

  // ---- getting around: chapters and topics stay at the top of the screen and follow the scroll
  function rnav(pg,at){ var nav=pg.querySelector('.rbj'), Z=pg._Z; if(!Z||nav.hidden) return; at=at||rspot(pg); var id=at.s+'.'+at.t; if(pg._at===id) return; var ch=pg._at&&pg._at.split('.')[0]===at.s; pg._at=id;
    if(!ch) nav.innerHTML='<div class="wrap"><div class="rbjs">'+Z.sp.map(function(s){ return '<button type="button" data-s="'+s+'"'+(s===at.s?' aria-current="true"':'')+'>'+rspan(RS_,s)+'</button>'; }).join('')+'</div><div class="rbjt">'+Z.C[at.s].map(function(t){ return '<button type="button" data-s="'+at.s+'" data-t="'+t.id+'">'+esc(t.t)+'</button>'; }).join('')+'</div></div>';
    var bar=nav.querySelector('.rbjt'); [].forEach.call(bar.children,function(b){ var on=b.getAttribute('data-t')===at.t; if(on){ b.setAttribute('aria-current','true'); bar.scrollTo({left:b.offsetLeft-bar.offsetLeft-(bar.clientWidth-b.offsetWidth)/2,behavior:ch?'smooth':'instant'}); } else b.removeAttribute('aria-current'); }); }
  function rspot(pg){          // a chapter's first topic starts at the chapter's own title
     var y=pg.querySelector('.rbj').offsetHeight+60, T=pg.querySelectorAll('.rbtc'), r=T[0]; if(window.innerHeight+window.scrollY>=document.documentElement.scrollHeight-4) y=window.innerHeight*.6; [].forEach.call(T,function(x){ if((x.previousElementSibling.classList.contains('rbcd')?x.parentNode:x).getBoundingClientRect().top<=y) r=x; }); return {s:r.getAttribute('data-s'),t:r.getAttribute('data-t')}; }
  function rto(pg,s,t,smooth){ var e=pg.querySelector(t?'.rbtc[data-s="'+s+'"][data-t="'+t+'"]':'.rbcp[data-s="'+s+'"]'); if(!e) return; var y=e.getBoundingClientRect().top+window.scrollY-pg.querySelector('.rbj').offsetHeight+1; window.scrollTo({top:y,left:0,behavior:smooth&&!matchMedia('(prefers-reduced-motion:reduce)').matches?'smooth':'instant'}); }
  var RQ=0, RLK=0; window.addEventListener('scroll',function(){ if(RQ) return; RQ=requestAnimationFrame(function(){ RQ=0; var pg=document.querySelector('.pg[data-p="records"]'); if(!pg||pg.hidden||RS_.q||!pg._Z||!pg._Z.sp.length||Date.now()<RLK) return; rnav(pg); }); },{passive:true});
  function rresults(pg,D){ var S=RS_, Z=rsearch(D), R=Z.R, out=pg.querySelector('.rgroups'), per=8, np=Math.max(1,Math.ceil(R.length/per)); if(S.pg>=np) S.pg=np-1; var w=Z.F.w.join(' ');
    pg.querySelector('.rbch').innerHTML=Z.F.c.map(function(c,i){ return '<button type="button" class="rbchip" data-w="'+esc(c[1].join(' '))+'" aria-label="Remove '+esc(c[0])+'">'+esc(c[0])+'<i>&times;</i></button>'; }).join('')+(w&&Z.F.c.length?'<button type="button" class="rbchip" data-w="*" aria-label="Remove '+esc(w)+'">'+esc(w)+'<i>&times;</i></button>':'')+'<button type="button" class="rbvw" role="switch" aria-checked="'+(!!S.view)+'"><span class="sw" aria-hidden="true"><i></i></span>'+{team:'Teams',player:'Players',mgr:'Managers'}[S.b]+' only</button>';
    out.innerHTML='<div class="rbres"><h2>'+(R.length===1?'1 record':R.length+' records')+'</h2><div class="rbl">'+R.slice(S.pg*per,S.pg*per+per).map(function(r){ var X=r.x.S, v=S.view, c={sc:v?S.sc:'L',per:v?rper(S):['all','po','ti'][X.po],pos:X.b==='player'?rpos(X):''};
        var sub=[{team:'Teams',player:'Players',mgr:'Managers'}[X.b],rspan(X,r.x.s),r.x.t.t].concat(X.pos!=='ALL'?[X.pos]:[],X.rk?['Rookies']:[],X.po?[X.po===2?'Title game':'Playoffs']:[]), L=r.L; if(r.hit){ rctx(c); var p=L.findIndex(function(e){ return tv(e)===tv(r.hit); })+1; sub.push(p===1?r.tn+' tied':'No. '+p); L=[r.hit]; }
        return rbrow(r.x.k,r.x.n,L,c,{sub:sub.join(', ')}); }).join('')+'</div>'+(R.length?'':'<div class="rbno"><p>No records match.</p>'+(S.view?'<button type="button" class="rbbt" data-x="view">Search every book</button>':'')+'</div>')
      +(np>1?'<div class="rbpn"><button type="button" class="rbpp" data-p="'+(S.pg-1)+'"'+(S.pg?'':' disabled')+'>Previous</button><span>'+(S.pg+1)+' of '+np+'</span><button type="button" class="rbpp nx" data-p="'+(S.pg+1)+'"'+(S.pg<np-1?'':' disabled')+'>Next</button></div>':'')+'</div>'; }

  // ---- one record's full rankings
  var rm=document.createElement('div'); rm.className='pcard rmod'; rm.hidden=true; rm.innerHTML='<div class="in" role="dialog" aria-modal="true" aria-label="Full rankings"></div>'; document.body.appendChild(rm); var RBK=null;
  function rmod(pg,D){ var r=RS_.rec, was=!rm.hidden; if(!r||!pg||pg.hidden){ if(was){ rm.hidden=true; if(RBK){ var b=pg&&pg.querySelector('.rbr[data-k="'+RBK.k+'"][data-c="'+RBK.c+'"]'); window.scrollTo({top:RBK.y,left:0,behavior:'instant'}); if(b) b.focus({preventScroll:true}); RBK=null; } } return; }
    var fk=r.k+(r.pos?'_'+r.pos:''), L0=rset(D,r.sc,r.per)[fk]; if(!L0) return; var id=[fk,r.per,r.sc].join('.'); if(was&&rm._id===id) return; rm._id=id; var c={sc:r.sc,per:r.per,pos:r.pos}; rctx(c); var L=sharp(L0), K=RKEY[r.k], po=r.per.indexOf('po')===0?1:r.per.indexOf('ti')===0?2:0, rk=r.pos.indexOf('ROOK')===0, ps=rk?r.pos.slice(4):r.pos==='ALL'?'':r.pos, S={b:K.b,po:po,rk:rk,pos:ps||'ALL'}, y=r.per.replace(/^(po|ti)/,'');
    var km=/^(py|pc)_(ppg|ppglo|ptslo|wpct|wpctlo)$/.exec(r.k), mn=km&&!po&&window.RMIN&&RMIN.a?(rk?RMIN.r:RMIN.a)[km[1]]:0, sub=[r.sc==='L'?'League records':TM[r.sc][1]+'\u2019s franchise records',rspan(S,K.s)].concat(ps?[ps]:[],rk?['Rookies']:[],po?[po===2?'Title game':'Playoffs']:[],y&&y!=='all'?[y]:[],mn>1?['min. '+mn+' starts']:[]), df=rdef(r.k);
    rm.firstChild.innerHTML='<div class="rbmh"><span>'+esc(sub.join(', '))+'</span><b>'+esc(rname(r.k,S))+'</b>'+(df?'<p>'+esc(df)+'</p>':'')+(L.length>10?'<input type="search" class="rbmf" placeholder="Filter by name" aria-label="Filter by name" autocomplete="off">':'')+'</div><ol class="rbml">'
      +L.map(function(e){ var f=L.findIndex(function(x){ return tv(x)===tv(e); }), n=L.filter(function(x){ return tv(x)===tv(e); }).length, x=rtext(r.k,e,c); return '<li data-w="'+esc(rwho(r.k,e))+'"><a href="'+toHash(e[6])+'"><span class="rk">'+(n>1?'T':'')+(f+1)+'</span>'+rcell(r.k,e,c).replace('</small></span>',(x.pl?', '+esc(x.pl):'')+'</small></span>')+rvh(r.k,e[0])+'</a></li>'; }).join('')+'</ol><button type="button" class="x">Close</button>';
    if(window.fixLinks) fixLinks(rm); rm.hidden=false; rm.querySelector('.x').focus({preventScroll:true}); rm.firstChild.scrollTop=0; }
  function rclose(){ if(rm.hidden) return; if(history.state&&history.state.rec===2){ history.back(); return; } RS_.rec=null; rgo(0); var pg=document.querySelector('.pg[data-p="records"]'); rmod(pg,recData(pg)); }

  // ---- arriving, from a link, Back or a refresh
  window.recRoute=function(pg,p){ var D=recData(pg), stay=pg._on, back=RBK, k=rread(D,p); pg._on=pg._done=1; renderRec(pg);
    if(k){ var b=pg.querySelector('.rbr[data-k="'+k+'"]'); if(b){ b.scrollIntoView({block:'center',behavior:'instant'}); b.classList.add('flash'); setTimeout(function(){ b.classList.remove('flash'); },2200); return; } }
    if(back||RS_.rec) return; if(RS_.s&&!RS_.q) rto(pg,RS_.s,RS_.t); else window.scrollTo({top:0,left:0,behavior:'instant'}); };
  window.recDraw=function(pg){ if(pg._done){ RIX=null; renderRec(pg); } };
  window.addEventListener('hashchange',function(){ var pg=document.querySelector('.pg[data-p="records"]'); setTimeout(function(){ if(pg&&pg.hidden){ pg._on=0; rm.hidden=true; RBK=null; } },0); });
  (function(){ var at=function(e,s){ return e.target.closest&&e.target.closest(s); }, page=function(){ return document.querySelector('.pg[data-p="records"]'); };
    function act(f,push,top){ var pg=page(); f(RS_); renderRec(pg); rgo(push); if(top){ var m=pg.querySelector('.rgroups'), y=m.getBoundingClientRect().top; if(y<0) window.scrollTo({top:window.scrollY+y-24,left:0,behavior:'instant'}); } }
    function keep(sel){ var b=page().querySelector(sel); if(b) b.focus({preventScroll:true}); }
    document.addEventListener('click',function(e){ var b;
      if(!rm.hidden){ if(e.target===rm||at(e,'.rmod .x')){ rclose(); return; } if(at(e,'.rmod a')){ RBK=null; rm.hidden=true; RS_.rec=null; } return; }
      if(!at(e,'.pg[data-p="records"]')) return;
      if(b=at(e,'.rbr')){ var c=b.getAttribute('data-c').split('.'); RBK={k:b.getAttribute('data-k'),c:b.getAttribute('data-c'),y:window.scrollY}; RS_.rec={k:RBK.k,per:c[0],sc:c[1],pos:c[2]}; history.pushState({rec:2},'',rurl()); rmod(page(),recData(page())); return; }
      if(b=at(e,'.rbbk button')){ var v=b.getAttribute('data-v'); act(function(S){ S.b=v; S.s=''; S.t=''; S.q=''; S.view=0; S.pg=0; if(v!=='player'){ S.pos='ALL'; S.rk=0; } },1); keep('.rbbk [data-v="'+v+'"]'); return; }
      if(b=at(e,'.rbj button')){ var s=b.getAttribute('data-s'), t_=b.getAttribute('data-t')||'', pg=page(); RS_.s=s; RS_.t=t_; rgo(1); RLK=Date.now()+900; rto(pg,s,t_,1); rnav(pg,{s:s,t:t_||pg._Z.C[s][0].id}); keep('.rbj '+(t_?'.rbjt [data-t="'+t_+'"]':'.rbjs [data-s="'+s+'"]')); return; }
      if(at(e,'.rbrk')){ act(function(S){ S.rk=S.rk?0:1; if(S.rk&&S.pos==='DEF') S.pos='ALL'; },0); keep('.rbrk'); return; }
      if(at(e,'.rbfb')){ act(function(S){ S.fl=S.fl?0:1; },0); keep('.rbfb'); return; }
      if(at(e,'.rbvw')){ act(function(S){ S.view=S.view?0:1; S.pg=0; },0); keep('.rbvw'); return; }
      if(at(e,'.rbqx')){ act(function(S){ S.q=''; S.pg=0; S.view=0; },0); keep('.rbq'); return; }
      if(b=at(e,'.rbpp')){ v=+b.getAttribute('data-p'); act(function(S){ S.pg=v; },1,1); return; }
      if(b=at(e,'.rbchip')){ var x=b.getAttribute('data-x'), w=b.getAttribute('data-w'); act(function(S){ if(x==='sc') S.sc='L'; else if(x==='held') S.held=''; else if(x==='yr') S.yr='all'; else if(x==='po') S.po=0; else if(x==='pos') S.pos='ALL'; else if(x==='rk') S.rk=0; else if(w==='*'){ S.q=rparse(S.q).c.map(function(c){ return c[1].join(' '); }).join(' '); S.pg=0; } else { S.q=rn(S.q).replace(new RegExp('(^| )'+w+'(?= |$)'),' ').trim(); S.pg=0; } },0); return; }
      if(b=at(e,'.rbbt')){ x=b.getAttribute('data-x'); act(function(S){ if(x==='po') S.po=0; else if(x==='held') S.held=''; else if(x==='view') S.view=0; else { S.pos='ALL'; S.rk=0; } },1); } });
    document.addEventListener('change',function(e){ var c=e.target.classList; if(!c||!c.contains('rbsel')||!at(e,'.pg[data-p="records"]')) return; var v=e.target.value, k=['rbgm','rbpos','rbyr','rbsc','rbhd'].filter(function(x){ return c.contains(x); })[0];
      act(function(S){ if(k==='rbgm') S.po=+v; else if(k==='rbpos') S.pos=v; else if(k==='rbyr') S.yr=v; else if(k==='rbsc'){ S.sc=v; if(v!=='L') S.held=''; } else S.held=v; },0); keep('.'+k); });
    var tm=null; document.addEventListener('input',function(e){ var c=e.target.classList; if(!c) return;
      if(c.contains('rbq')){ var v=e.target.value; clearTimeout(tm); tm=setTimeout(function(){ RS_.q=v.trim(); RS_.pg=0; if(!RS_.q) RS_.view=0; renderRec(page(),{typing:1}); rgo(0); },140); }
      else if(c.contains('rbmf')){ var w=rn(e.target.value).split(' ').filter(Boolean); [].forEach.call(rm.querySelectorAll('.rbml li'),function(l){ var h=l.getAttribute('data-w'); l.hidden=!w.every(function(x){ return rpre(h,x); }); }); } });
    document.addEventListener('keydown',function(e){ if(rm.hidden) return; if(e.key==='Escape'){ e.preventDefault(); rclose(); return; }
      if(e.key==='Tab'){ var F=[].filter.call(rm.querySelectorAll('a,button,input'),function(x){ return x.offsetParent; }), a=F[0], z=F[F.length-1]; if(e.shiftKey&&document.activeElement===a){ e.preventDefault(); z.focus(); } else if(!e.shiftKey&&document.activeElement===z){ e.preventDefault(); a.focus(); } } });
  })();
