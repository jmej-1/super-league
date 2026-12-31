// Live matchups: the page reads Sleeper (lineups, points) and ESPN (game clocks, scores) itself and redraws this week's games.
// The win chance is the site's own model (superleague.py apply_live / side, pbp.py), number for number. gp/live.json carries what the model needs.
(function(){
  var D=null, S=null, E=null, V=0, busy=false, tS=0, tE=0, tB=0, NB=0, ORD=['QB','RB','WR','TE','K','DEF'], P=1, KSEP='<i class="ksep" aria-hidden="true"></i>';
  var esc=function(t){ return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#x27;'); };
  var rnd=function(v,d){ var k=Math.pow(10,d); return Math.round((v+(v<0?-1e-9:1e-9))*k)/k; };
  var fp=function(v){ var r=rnd(+v,2); return Math.round(r*100)%10?r.toFixed(2):r.toFixed(1); }, f1=function(v){ var q=v*4; if(q===Math.round(q)&&q%2){ var k=Math.floor(v*10); if(k%2) k++; return (k/10).toFixed(1); } return v.toFixed(1); };          // an exact tie rounds to the even digit, as the site's own numbers do
  var pct=function(p){ if(p>=.9995&&p<1) return '&gt;99.9%'; if(p>0&&p<.0005) return '&lt;0.1%'; return String(rnd(p*100,1))+'%'; };
  function erf(x){ var t=1/(1+.5*Math.abs(x)), y=t*Math.exp(-x*x-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277))))))))); return x>=0?1-y:y-1; }
  var N=function(z){ return .5*(1+erf(z/Math.SQRT2)); };
  function pp(p){ var a=-8,b=8,k; for(k=0;k<60;k++){ var m=(a+b)/2; if(N(m)<p) a=m; else b=m; } return (a+b)/2; }

  // ---- the model
  var pl=function(i){ return D.P[i]||[/^\d/.test(i)?((window.PD&&PD[i]||{}).n||'Player'):i+' DEF',(window.PD&&PD[i]||{}).p||'','',(/^\d/.test(i)?(window.PD&&PD[i]||{}).t||'':i),0,'','',''] ; };
  // [0 name, 1 position as shown, 2 fantasy position, 3 NFL team, 4 projection, 5 injury, 6 number, 7 why there's no projection]
  var tmOf=function(i){ return pl(i)[3]||(/^\d/.test(i)?'':i); }, posOf=function(i){ return pl(i)[2]||pl(i)[1]||(/^\d/.test(i)?'':'DEF'); }, pj=function(i){ return pl(i)[4]||0; };
  var tier=function(a){ return a<=0?10:a<=6?7:a<=13?4:a<=20?1:a<=27?0:a<=34?-1:-4; };
  var even=function(x){ var f=Math.floor(x), d=x-f; return d<.5?f:d>.5?f+1:f%2?f+1:f; };
  function expTier(pa,f,mu){ var l=Math.max(0,1-f); if(l<=0) return tier(pa); var s=0; D.z.forEach(function(z){ s+=tier(pa+Math.max(0,even(mu*l+z*D.pasd*Math.sqrt(l)))); }); return s/D.z.length; }
  function defLeft(pa,f,p,dp,cur,mg){ var l=Math.max(0,1-f); if(!dp) return expTier(pa,f,D.paavg)-tier(pa)+(p-expTier(0,0,D.paavg))*l;
    var mu=dp[0], st=dp[1], e0=expTier(0,0,mu), rate=(st*D.dprior+cur)/(D.dprior+f)*(1+D.dtrail*Math.max(-1,Math.min(1,mg/14))); return expTier(pa,f,mu)-tier(pa)+(rate+p-st-e0)*l; }
  function script(pos,mg,f){ if(!D.ss||f<=D.s0||!mg||['QB','WR','TE','RB','K'].indexOf(pos)<0) return 1; var late=Math.min(1,(f-D.s0)/(1-D.s0))*(Math.abs(mg)>16?.5:1)*D.ss;
    return 1+(mg<0?{QB:.2,WR:.2,TE:.2,RB:-.1,K:.1}:{QB:-.1,WR:-.1,TE:-.1,RB:.1,K:0})[pos]*late; }
  function cov(A,B){ var c=0, one=function(x,y){ var a=tmOf(x[0]), b=tmOf(y[0]), K=D.K; if(!K[a]||!K[b]) return; var rl=a===b?'same':K[a][4]===K[b][4]?'opp':null; if(!rl) return; var q=[posOf(x[0]),posOf(y[0])].sort(); c+=(D.rho[rl+'|'+q[0]+'|'+q[1]]||0)*x[1]*y[1]; };
    if(B) A.forEach(function(x){ B.forEach(function(y){ one(x,y); }); }); else A.forEach(function(x,k){ A.slice(k+1).forEach(function(y){ one(x,y); }); }); return c; }
  // team r's week with the lineup set in Sleeper right now, or (best) the highest projected one he could still have. Starters whose NFL game has kicked off stay put
  function side(r,best,ban){ var t=S[r]; if(!t) return null; var n=D.slots.length, ST=t.st.slice(0,n), G=E.g, locked=0, played={}, inp={}, slots=[], open=[], part=0, vr=0, rem=[], adds=[], use={}, k; ban=ban||{};
    for(k=0;k<n;k++){ var i=ST[k]||'0', g=i!=='0'&&G[tmOf(i)];
      if(g&&g.s==='post'){ locked+=t.pp[i]||0; played[i]=t.pp[i]||0; slots[k]=i; }
      else if(g&&g.s==='in'){ var p=t.pp[i]||0, left=1-g.f, m=script(posOf(i),g.mg,g.f), cv=(D.cv[posOf(i)]||.6)*pj(i)*m; locked+=p; part+=/^\d/.test(i)?pj(i)*left*m:defLeft(g.pa,g.f,pj(i),D.dp[i],p-tier(g.pa),g.mg);
        vr+=cv*cv*left; played[i]=p; inp[i]=1; slots[k]=i; rem.push([i,cv*Math.sqrt(left)]); }
      else { open.push(k); if(i!=='0') use[k]=i; } }
    if(best){ var ir=t.ir, mine={}, ros={}; t.pl.forEach(function(i){ mine[i]=1; }); Object.keys(S).forEach(function(q){ S[q].pl.forEach(function(i){ ros[i]=1; }); });
      var can=function(i){ var g=G[tmOf(i)]; return !(i in played)&&!ir[i]&&!ban[i]&&!(g&&g.s!=='pre')&&pj(i)>0; }, pool=t.pl.filter(can).concat(ORD.reduce(function(a,q){ return a.concat(D.fa.filter(function(i){ return posOf(i)===q&&!ros[i]&&can(i); }).slice(0,6)); },[]));
      var now=use, nv=Object.keys(now).map(function(q){ return now[q]; }), nu={};
      [1,0].forEach(function(own){ open.forEach(function(q){ if(nu[q]) return; var b=null; pool.forEach(function(i){ if(!!mine[i]!==!!own||D.slots[q].indexOf(posOf(i))<0) return; var a=rnd(pj(i),2), z=b&&rnd(pj(b),2); if(!b||a>z||(a===z&&nv.indexOf(i)>=0&&nv.indexOf(b)<0)) b=i; }); if(b){ nu[q]=b; pool.splice(pool.indexOf(b),1); } }); });
      var tot=function(u){ return Object.keys(u).reduce(function(a,q){ return a+pj(u[q]); },0); }; use=tot(nu)-tot(now)<.05?now:nu; Object.keys(use).forEach(function(q){ if(!mine[use[q]]) adds.push(use[q]); }); }
    var pu=part; open.forEach(function(q){ var i=use[q]; if(!i) return; slots[q]=i; var v=pj(i); pu+=v; if(v>0){ var x=(D.cv[posOf(i)]||.6)*v; vr+=x*x; rem.push([i,x]); } });
    for(k=0;k<n;k++) if(!slots[k]) slots[k]='0';
    var base=0, sk=0; rem.forEach(function(x){ base+=x[1]*x[1]; sk+=(D.skw[posOf(x[0])]==null?.6:D.skw[posOf(x[0])])*Math.pow(x[1],3); });
    vr=Math.max(vr+2*cov(rem),0);
    return {r:r,locked:locked,played:played,inp:inp,slots:slots,adds:adds,rem:rem,mu:locked+D.f*pu+D.f*(D.res[r]||0)*open.length/n,sd:Math.sqrt(vr)*D.corr*(Object.keys(played).length?D.wsd:1)*D.f,skew:base>0?sk/Math.pow(base,1.5):0}; }
  function win(A,B){ if(!A.sd&&!B.sd) return A.mu>B.mu?1:B.mu>A.mu?0:.5; var c=cov(A.rem,B.rem)*D.corr*D.corr*D.f*D.f; return N((A.mu-B.mu)/Math.sqrt(Math.max(A.sd*A.sd+B.sd*B.sd-2*c,1e-9))); }

  // ---- shared pieces
  var isLive=function(){ return Object.keys(E.g).some(function(t){ return E.g[t].s!=='pre'; }); };
  function toPlay(X){ return X.slots.filter(function(i){ if(i==='0') return false; var t=tmOf(i), g=E.g[t]; if(!D.K[t]||!g||g.s==='post') return false; return g.s==='in'||['Out','O','IR','PUP','Sus','NA','DNR'].indexOf(pl(i)[5])<0; })
    .map(function(i){ var t=tmOf(i); return {i:i,t:t,k:D.K[t][0],on:E.g[t].s==='in',e:E.g[t].s==='in'?E.g[t].f:0}; }).sort(function(x,y){ return (y.on-x.on)||(x.k<y.k?-1:x.k>y.k?1:0); }); }
  function leftTxt(X){ var L=toPlay(X), on=L.filter(function(x){ return x.on; }).length, n=L.length-on, o=[]; if(on) o.push('<span class="onow">'+on+' in play</span>'); if(n) o.push(n+' yet to play'); return o.join(', ')||'All played'; }
  var rope=function(a,b,p,l){ return '<div class="tug'+(p<.5?' favb':'')+'"><div class="rope"><i class="ra" style="--p:'+(p*100).toFixed(1)+'%"></i><i class="rb"></i></div><div class="pc"><b class="pa"><i class="im rl ra_ L'+a+'" aria-hidden="true"></i>'+pct(p)+'</b><span>'+l+'</span><b class="pb">'+pct(1-p)+'<i class="im rl rb_ L'+b+'" aria-hidden="true"></i></b></div></div>'; };
  var stg=function(k,t){ return '<span class="stg '+k+'">'+esc(t)+'</span>'; }, injT=function(x){ return x?stg('inj',D.inj[x]||x):''; };
  var pn=function(i){ return '<a class="pn" href="#/player/'+i+'">'+esc(pl(i)[0])+'</a>'; };
  var nl=function(t,right){ if(!D.C[t]) return esc(t||'FA'); return '<a class="pn nfll" href="#/nfl/'+t+'">'+(right?t+'<i class="nfl nflr N'+t+'" aria-hidden="true"></i>':'<i class="nfl N'+t+'" aria-hidden="true"></i>'+t)+'</a>'; };
  function set(el,h){ if(!el||el._lh===h) return false; setTimeout(function(){ if(window.fixLinks) fixLinks(el); },0); var q='details', o=[].map.call(el.querySelectorAll(q),function(d){ return d.open; }), had=el._lh!==undefined||el.childNodes.length; el._lh=h; el.innerHTML=h; if(had) [].forEach.call(el.querySelectorAll(q),function(d,k){ if(k<o.length) d.open=o[k]; }); return true; }

  // ---- the scoreboard cards on the front page
  function face(c,a,b){ var A=side(a), B=side(b); if(!A||!B) return; var p=win(A,B), lv=isLive(), sa=lv?A.locked:A.mu, sb=lv?B.locked:B.mu, d=rnd(sa-sb,2), T=[toPlay(A),toPlay(B)], over=lv&&!T[0].length&&!T[1].length, num=lv?fp:f1, cl=function(x){ return x>0?'up':x<0?'dn':''; };
    var on=T.map(function(L){ return L.filter(function(x){ return x.on; }).length; }), yt=T.map(function(L,k){ return L.length-on[k]; }), row=function(x,k,y,z){ return '<span class="gbr '+(z||'')+'"><b>'+x+'</b><small>'+k+'</small><b>'+y+'</b></span>'; };
    var h='<span class="gbs'+(over?' fin':'')+'"'+(over||!d?'':' style="--dn:'+(44-Math.min(Math.abs(d),40)/4).toFixed(1)+'px"')+'><b class="'+cl(d)+'">'+num(sa)+'</b><span class="gbm">'+(over&&d?'<small>won by</small><b>'+fp(Math.abs(d))+'</b>':lv&&!d?'<small>tied</small>':lv?'':'<small>projected</small>')+'</span><b class="'+cl(-d)+'">'+num(sb)+'</b></span>';
    if(!over) h+='<span class="gbp"><span class="gbb"><i style="width:'+(p*100).toFixed(1)+'%"></i><i></i></span><span class="gbr w"><b class="pa '+cl(rnd(p-.5,4))+'">'+pct(p)+'</b><small>to win</small><b class="pb '+cl(rnd(.5-p,4))+'">'+pct(1-p)+'</b></span></span>';
    if(lv&&!over){ var x=row(f1(A.mu),'projected',f1(B.mu)); if(on[0]||on[1]) x+=row(on[0],'in play',on[1],'on'); if(yt[0]||yt[1]) x+=row(yt[0],'yet to play',yt[1]); h+='<span class="gbx">'+x+'</span>'; }
    if(c._lh===h) return; c._lh=h; c.classList.toggle('fa',p>.5); c.classList.toggle('fb',p<.5);
    [].forEach.call(c.querySelectorAll('.gbs,.gbp,.gbx'),function(x){ x.remove(); }); c.querySelector('.gbts').insertAdjacentHTML('afterend',h);
    var hd=c.querySelector('.gbh'); if(over&&hd&&!/Final/.test(hd.textContent)) hd.insertAdjacentHTML('beforeend','<span>Final</span>'); }
  // ---- the cards on the schedule
  function card(c,a,b){ var A=side(a), B=side(b); if(!A||!B) return; var p=win(A,B), lv=isLive(), R=c.querySelectorAll('.gr'), k=A.mu+'|'+B.mu+'|'+p+'|'+A.locked+'|'+B.locked+leftTxt(A)+leftTxt(B); if(c._lh===k) return; c._lh=k;
    [A,B].forEach(function(X,n){ R[n].querySelector('.s').innerHTML=lv?fp(X.locked)+'<small>Proj '+f1(X.mu)+'</small>':f1(X.mu); var m=R[n].querySelector('.t small'), l=m.querySelector('.sleft'); if(lv){ if(!l){ m.insertAdjacentHTML('beforeend',KSEP+'<span class="sleft"></span>'); l=m.querySelector('.sleft'); } l.innerHTML=leftTxt(X); } });
    c.querySelector('.gf').innerHTML=rope(a,b,p,'to win'); }

  // ---- a matchup page
  var SHIRT='M35 5Q50 13 65 5L82 12L99 37L84 47L78 39L78 93Q50 97 22 93L22 39L16 47L1 37L18 12Z';
  var ICO=function(d){ return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="'+d+'"/></svg>'; }, SWAP=ICO('M4.5 13V3M4.5 3 2 5.5M4.5 3 7 5.5M11.5 3v10M11.5 13 9 10.5M11.5 13 14 10.5'), UNDO=ICO('M3 6.5h6.5a3.5 3.5 0 0 1 0 7H6M3 6.5 6 3.5M3 6.5l3 3'), OKI=ICO('M3 8.5 6.5 12 13 4.5');
  function shortNm(i){ if(!/^\d/.test(i)) return D.nick[i]||i; var p=pl(i)[0].replace(' (R)','').split(' '); if(p.length>2&&/^(Jr|Sr|II|III|IV|V)\.?$/.test(p[p.length-1])) p.pop(); return p.slice(1).join(' ')||p[0]; }
  function clock(e){ var m=e*60, q=Math.min(3,Math.floor(m/15)); return e>=1?'Final':m===30?'Halftime':m>=59?'Ending':['1st','2nd','3rd','4th'][q]+', '+Math.max(1,Math.round(15*(q+1)-m))+' min left'; }
  function back(i){ var em=function(t){ var s=0; t.split('').forEach(function(c){ s+="I.'-".indexOf(c)>=0?.25:c===' '?.3:'MW'.indexOf(c)>=0?.68:'EFLJ'.indexOf(c)>=0?.4:.49; }); return s; }, n=shortNm(i).toUpperCase(), fit=function(t){ return 54/Math.max(em(t),.1); };
    if(fit(n)<11&&n.indexOf('-')>=0) n=n.charAt(0)+'-'+n.slice(n.indexOf('-')+1); return '<text class="jn" x="50" y="31" font-size="'+Math.max(9,Math.min(16.5,fit(n))).toFixed(1)+'">'+esc(n)+'</text>'; }
  function strip(A,B){ var L=[toPlay(A),toPlay(B)]; if(!L[0].length&&!L[1].length) return '';
    var ps=[A,B].map(function(X,n){ var o=L[n].slice(), h={}; o.forEach(function(x){ h[x.i]=1; }); X.slots.forEach(function(i){ var t=tmOf(i); if(i==='0'||h[i]||!(i in X.played)||!D.K[t]) return; o.push({i:i,t:t,k:D.K[t][0],on:false,e:1}); }); return o; }), all=ps[0].concat(ps[1]);
    var open=all.filter(function(x){ return x.e<1; }).map(function(x){ return x.k; }).filter(function(k,n,z){ return z.indexOf(k)===n; }).sort(), livek={}, any=false; all.forEach(function(x){ if(x.on){ livek[x.k]=1; any=true; } });
    var ord=function(X){ return X.slice().sort(function(x,y){ var a=D.K[x.t][4], b=D.K[y.t][4]; return a<b?-1:a>b?1:(D.K[x.t][3]-D.K[y.t][3])||(pj(y.i)-pj(x.i))||(shortNm(x.i)<shortNm(y.i)?-1:1); }); };
    var facej=function(X,x){ var i=x.i, c=D.C[x.t]||['#22314F','#FFFFFF','#8FA0BC'], st=x.on||x.e>=1, no=/^\d/.test(i)?pl(i)[6]:'', nm=/^\d/.test(i)?pl(i)[0]:D.def[i]||i, v=st?fp(X.played[i]||0)+' points':f1(pj(i))+' projected';
      var tip='<a href="#/'+(/^\d/.test(i)?'player':'nfl')+'/'+i+'">'+esc(nm)+'</a><small>'+esc(pl(i)[1])+', '+x.t+' '+D.K[x.t][2]+'</small><b>'+v+'</b>'+(st?'<em>'+clock(x.e)+'</em>':'');
      return '<span class="jk'+(x.on?' on':x.e>=1?' fin':'')+'" style="--j:'+c[0]+';--n:'+c[1]+';--t:'+c[2]+'" tabindex="0" role="button" aria-label="'+esc(nm)+', '+esc(pl(i)[1])+', '+v+'" data-tip="'+esc(tip)+'"><svg viewBox="-2 1 104 98" aria-hidden="true"><path class="je" d="'+SHIRT+'"/><path class="jb" d="'+SHIRT+'"/><path class="jt" d="M4.5 33.5L19.5 43M95.5 33.5L80.5 43M35 5Q50 13 65 5"/>'
        +back(i)+(no?'<text class="jm" x="50" y="80">'+esc(no)+'</text>':/^\d/.test(i)?'':'<text class="jm" x="50" y="75" style="font-size:31px">DEF</text>')+'</svg>'+(no||!/^\d/.test(i)?'':'<i class="nfl N'+x.t+'"></i>')+'</span>'; };
    var rack=function(X,Q){ var n=Q.length, k=Math.ceil(n/3), e={}, z=0, q; for(q=0;q<k-1;q++){ z+=Math.floor(n/k)+(q<n%k?1:0); e[z]=1; } return Q.map(function(x,j){ return facej(X,x)+(e[j+1]?'<s></s>':''); }).join(''); };
    var rows='', ks=(any?[null]:[]).concat(open.filter(function(k){ return all.some(function(x){ return x.k===k&&!x.on&&x.e<1; }); }));
    ks.forEach(function(k){ var on=k===null, X=ps.map(function(L){ return ord(L.filter(function(x){ return on?(x.on||(x.e>=1&&livek[x.k])):x.k===k&&!x.on&&(x.e<1||!livek[k]); })); }), w=on?'In play':D.when[k];
      rows+='<div class="ln"><div class="cka'+(X[0].length>3?' many':'')+'">'+rack(A,X[0])+'</div><div class="slot'+(on?' on':'')+'">'+w+'</div><div class="ckb'+(X[1].length>3?' many':'')+'">'+rack(B,X[1])+'</div></div>'; });
    var who=function(L){ var on=L.filter(function(x){ return x.on; }).length; return '<div class="who"><b>'+(L.length?L.length+' left':'Done')+'</b>'+(on?'<small>'+on+' in play</small>':'')+'</div>'; };
    var ring=function(L){ var n=L.reduce(function(a,x){ return a+60*(1-x.e); },0), v=n/(60*D.slots.length)*100; return '<span class="lrg"><svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="35"/>'+(v>0?'<circle class="lv" cx="40" cy="40" r="35" pathLength="100" stroke-dasharray="'+v.toFixed(2)+' '+(100-v).toFixed(2)+'"/>':'')+'</svg><b>'+Math.round(n)+'</b></span>'; };
    return '<details class="lft"><summary aria-label="Still to play"><div class="ln"><div class="pl">'+who(L[0])+ring(L[0])+'</div><div class="slot"><span>Min<br>left</span></div><div class="pl right">'+who(L[1])+ring(L[1])+'</div></div></summary><div class="lfd">'+rows+'</div></details>'; }
  function lineups(A,B,g,now){ var lv=isLive(), CD=g._cd||{}, tag=function(X,i){ var x=E.g[tmOf(i)]; return i in X.inp?stg('pk','Live'):i in X.played?stg('fin','Final'):X.adds.indexOf(i)>=0?stg('pk','Pickup'):now&&now[X.r]&&now[X.r].indexOf(i)<0?stg('pk','Swapped in'):injT(pl(i)[5]); };
    var cell=function(X,k,right){ var i=X.slots[k], R=right?' right':' '; if(i==='0') return '<div class="pl'+R+'"><div class="who"><b class="muted">Empty</b></div><div class="pts">0.0</div></div>';
      var t=tmOf(i), K=D.K[t], st=i in X.played, cd=st&&CD[i]; if(!K) return '<div class="pl'+R+'"><div class="who"><b>'+pn(i)+'</b><small>'+nl(t,right)+'</small></div><div class="pts"><span class="byec">BYE</span></div></div>';
      return '<div class="pl'+R+(cd?' tap" data-card="'+esc(cd)+'" tabindex="0" role="button"':'"')+'><div class="who"><b>'+pn(i)+'</b><small>'+nl(t,right)+KSEP+'<span class="kt">'+esc(K[1])+'</span>'+tag(X,i)+'</small></div>'
        +(st?'<div class="pts">'+fp(X.played[i])+'</div>':'<div class="pts pj">'+f1(pj(i))+'<small>proj</small></div>')+'</div>'; };
    var rows=D.slotn.map(function(s,k){ return '<div class="ln">'+cell(A,k,false)+'<div class="slot">'+esc(s)+'</div>'+cell(B,k,true)+'</div>'; }).join(''), tot=function(X){ return lv?fp(X.locked)+'<small>Proj '+f1(X.mu)+'</small>':f1(X.mu); };
    rows+='<div class="ln tot"><div class="pl"><div class="who"><b>Total</b></div><div class="pts">'+tot(A)+'</div></div><div class="slot">PTS</div><div class="pl right"><div class="who"><b>Total</b></div><div class="pts">'+tot(B)+'</div></div></div>';
    var bench=function(X){ var t=S[X.r], L=t.pl.filter(function(i){ return X.slots.indexOf(i)<0; }), on=function(i){ var x=E.g[tmOf(i)]; return x&&x.s!=='pre'?x.s:null; }, v=function(i){ return on(i)?t.pp[i]||0:pj(i); }, o=function(i){ var k=ORD.indexOf(posOf(i)); return k<0?9:k; };
      L.sort(function(x,y){ return (!!t.ir[x]-!!t.ir[y])||(o(x)-o(y))||(v(y)-v(x)); }); var irn=0;
      var r=L.map(function(i){ var s=on(i), tm=tmOf(i), K=D.K[tm], out=!pj(i)&&['Out','O','IR','PUP','Sus','NA','DNR'].indexOf(pl(i)[5])>=0, val, tg='', cd=s&&CD[i];
        if(s){ val=fp(t.pp[i]||0); tg=s==='in'?stg('pk','Live'):stg('fin','Final'); } else if(!K) val='<span class="byec">BYE</span>'; else if(out) val='<span class="byec">OUT</span>'; else { val='<span class="bpj">'+f1(pj(i))+'<small>proj</small></span>'; tg=pl(i)[5]?injT(pl(i)[5]):pl(i)[7]?'<span class="muted">'+esc(pl(i)[7])+'</span>':''; }
        if(t.ir[i]) return '<tr class="ir'+(irn++?'':' irfirst')+'"><td class="bp">'+esc(pl(i)[1])+'</td><td><b>'+pn(i)+'</b><span class="irb">IR</span></td><td class="r big">'+val+'</td><td class="r"></td></tr>';
        return '<tr'+(cd?' data-card="'+esc(cd)+'" tabindex="0" role="button"':'')+' class="'+(cd?'tap':'')+'"><td class="bp">'+esc(pl(i)[1])+'</td><td><b>'+pn(i)+'</b><small class="bsub">'+nl(tm)+(K?' <i class=ksep aria-hidden=true></i> '+esc(K[1]):'')+'</small></td><td class="r big">'+val+'</td><td class="r">'+tg+'</td></tr>'; }).join('');
      var m=D.M[X.r]; return '<section><h3>'+esc(m+(/s$/.test(m)?"'":"'s")+' bench')+'</h3><table class="pt bench"><tbody>'+(r||'<tr><td class=muted>Empty</td></tr>')+'</tbody></table></section>'; };
    return '<section><h2>Lineups</h2><div class="lu">'+strip(A,B)+rows+'</div></section><div class="grid2">'+bench(A)+bench(B)+'</div>'; }
  function dist(A,B){ if(Math.max(A.sd,B.sd)<.5) return ''; var lv=isLive(), p=win(A,B), mg=A.mu-B.mu, z=pp(Math.min(Math.max(p,1e-6),1-1e-6)), sd=Math.abs(z)>.02&&mg/z>0?mg/z:Math.hypot(A.sd,B.sd), st=[3,5,10,15,20].reduce(function(a,v){ return Math.abs(v-.7*sd)<Math.abs(a-.7*sd)?v:a; });
    var over=function(v){ return 1-N((v-mg)/sd); }, un=function(v){ return 1-over(-v); }, X=[over(2*st),over(st)-over(2*st),p-over(st)], Y=[1-p-un(st),un(st)-un(2*st),un(2*st)], ga=p>=.5, top=Math.max.apply(null,X.concat(Y)), lb=[2*st+'+',st+' to '+2*st,'1 to '+st];
    var col=function(v,l,g){ return '<div class="mb '+(g?'f':'u')+'"><b>'+(v<.005?'<1%':Math.round(v*100)+'%').replace('<','&lt;')+'</b><i style="height:calc((100% - 50px)*'+Math.max(.015,v/top).toFixed(3)+')"></i><small>'+l+'</small></div>'; };
    var bars=X.map(function(v,k){ return col(v,lb[k],ga); }).join('')+'<u aria-hidden="true"></u>'+Y.map(function(v,k){ return col(v,lb[2-k],!ga); }).join(''), need='', lf=function(Q){ return Q.slots.filter(function(i){ return i!=='0'&&(!(i in Q.played)||i in Q.inp); }); }, La=lf(A), Lb=lf(B);
    if(lv&&La.length+Lb.length>0&&La.length+Lb.length<=4){ var ld=A.locked>=B.locked?A:B, tr=ld===A?B:A, xl=ld===A?La:Lb, xt=ld===A?Lb:La, gap=ld.locked-tr.locked, nm=function(I){ var q=I.map(function(i){ return pl(i)[0]; }); return q.length>1?q.slice(0,-1).join(', ')+' and '+q[q.length-1]:q[0]; };
      if(xt.length&&gap>0) need='<p class="mneed"><b>'+esc(D.T[tr.r])+'</b> '+esc((xl.length?'needs '+nm(xt)+' to outscore '+nm(xl)+' by more than '+fp(gap):'needs more than '+fp(gap)+' from '+nm(xt))+(xl.concat(xt).some(function(i){ return i in A.inp||i in B.inp; })?' from here':''))+'</p>'; }
    var cl=function(Q){ return (Q===A)===ga?'f':'u'; }, q=function(Q,pr){ var g=Math.max(Q.skew,1e-3), zz=pp(pr), k=2/g*(Math.pow(Math.max(1+g*zz/6-g*g/36,0),3)-1); return Math.max(lv?Q.locked:0,Q.mu+Math.max(Q.sd,.01)*k); }, TP={floor:'One time in ten he finishes below this.',ceiling:'One time in ten he finishes above this.'};
    var row=function(Q){ var h='<div class="dr '+cl(Q)+'"><b class="dn">'+esc(D.T[Q.r])+'</b>'; if(Q.sd<.5) return h+'<span></span><span></span><span><b>'+fp(lv?Q.locked:Q.mu)+'</b><small>final</small></span></div>';
      return h+[['floor',q(Q,.1)],['expected',Q.mu],['ceiling',q(Q,.9)]].map(function(x){ return '<span><b>'+Math.round(x[1])+'</b><small'+(TP[x[0]]?' class=tip tabindex=0 data-tip="'+TP[x[0]]+'"':'')+'>'+x[0]+'</small></span>'; }).join('')+'</div>'; };
    return '<section class="dist"><details'+(lv?'':' open')+'><summary><h2>Range of outcomes<i class="cv"></i></h2></summary><div class="dbox">'+need+'<div class="mh"><span class="'+cl(A)+'">'+esc(D.T[A.r])+' wins by</span><span class="'+cl(B)+'">'+esc(D.T[B.r])+' wins by</span></div><div class="mbs">'+bars+'</div>'+row(A)+row(B)+'</div></details></section>'; }
  function game(g,a,b){ var hx=g.querySelector('.vx[data-x="hero"]'), lx=g.querySelector('.vx[data-x="lu"]'), dx=g.querySelector('.vx[data-x="dist"]'); if(!hx||!lx) return;
    if(!g._cd){ g._cd={}; [].forEach.call(lx.querySelectorAll('[data-card]'),function(e){ var l=e.querySelector('a.pn'), m=l&&/\/player\/([^\/]+)|^\/([\w.-]+)$/.exec(l.getAttribute('href')||''); var id=m&&(m[1]||(window.PSR_||{})[m[2]]); if(id) g._cd[id]=e.getAttribute('data-card'); }); }
    var A0=side(a), B0=side(b); if(!A0||!B0) return; var A1=side(a,1), B1=side(b,1), k=g._lb||(g._lb=[0,0]), same=function(x,y){ return x.slots.slice().sort().join()===y.slots.slice().sort().join(); }, gain=[Math.max(0,A1.mu-A0.mu),Math.max(0,B1.mu-B0.mu)], can=[!same(A0,A1)&&rnd(gain[0],1)>0,!same(B0,B1)&&rnd(gain[1],1)>0];
    if(!can[0]) k[0]=0; if(!can[1]) k[1]=0; if(k[0]&&k[1]&&A1.adds.some(function(i){ return B1.adds.indexOf(i)>=0; })){ var bn={}; A1.adds.forEach(function(i){ bn[i]=1; }); B1=side(b,1,bn); }
    var A=k[0]?A1:A0, B=k[1]?B1:B0, now={}, p=win(A,B), lv=isLive(), over=lv&&!toPlay(A).length&&!toPlay(B).length; if(k[0]) now[a]=A0.slots; if(k[1]) now[b]=B0.slots;
    var foot=function(n,r){ return can[n]?'<button type="button" class="blb" data-lk="'+n+'" aria-pressed="'+(k[n]?'true':'false')+'" aria-label="'+esc(D.M[r])+': best lineup, '+f1(gain[n])+' more projected points">'+(k[n]?UNDO:SWAP)+'<span>Best lineup</span><b>+'+f1(gain[n])+'</b></button>':'<span class="blb no">'+OKI+'<span>Best lineup set</span></span>'; };
    if(!g._tm) g._tm=[].map.call(hx.querySelectorAll('.board .tm'),function(x){ return x.outerHTML; });
    var sideH=function(X,n,r){ return '<div class="tmw">'+g._tm[n]+'<div class="sc ">'+(lv?fp(X.locked):f1(X.mu))+'</div>'+(lv?'<div class=bx><span><b>'+f1(X.mu)+'</b>projected</span></div>':'')+foot(n,r)+'</div>'; };
    set(hx,'<div class="board">'+sideH(A,0,a)+'<div class="mid">'+(over?'<span class="tag soft">Final</span>':lv?'<span class="livedot">LIVE</span>':'<span class="tag soft">Up next</span><div style="margin-top:8px">Projected</div>')+'</div>'+sideH(B,1,b)+'</div>'+rope(a,b,p,'chance to win'));
    set(lx,lineups(A,B,g,now)); set(dx,dist(A,B));
    var wc=g.querySelector('.wpcard'); if(wc&&!wc._nw){ wc._nw=1; var nw=function(h){ return h.replace(/(>|^)Now, /,'$1'); }; wc.setAttribute('data-def',nw(wc.getAttribute('data-def')||'')); wc.innerHTML=nw(wc.innerHTML); }          // the chart is as of the last rebuild: "now" is the scoreboard above
    var wl=g.querySelector('.wlede'), wh=(D.where||{})[a+'-'+b]; if(wl){ if(lv) wl.remove(); else if(wh){ var p0=win(A0,B0), fv=p0>=.5?a:b, q=Math.max(p0,1-p0); set(wl,esc(D.T[a])+' and '+esc(D.T[b])+' meet in '+wh+'. '+(q<.55?'It is close to a coin flip: '+esc(D.T[fv])+' is favored with a '+pct(q)+' chance to win.':esc(D.T[fv])+' is favored, with a '+pct(q)+' chance to win.')); } } }
  document.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('button.blb[data-lk]'); if(!b) return; var g=b.closest('.gpb'), n=+b.getAttribute('data-lk'); g._lb[n]=g._lb[n]?0:1; g._lv=0; paint(); var x=g.querySelector('button.blb[data-lk="'+n+'"]'); if(x) x.focus({preventScroll:true}); });

  // ---- drawing whatever page is open
  function paint(){ if(!D||!S||!E) return; var pg=document.querySelector('.pg:not([hidden])'); if(!pg) return; var id=pg.getAttribute('data-p')||'', m=/^game\/w(\d+)-(\d+)-(\d+)$/.exec(id), box=m?pg.querySelector('.gpb'):pg; if(!box||(m&&!box.querySelector('.vx'))) return; if(box._lv===V) return; box._lv=V;
    try{ if(m){ if(+m[1]===D.w) game(box,m[2],m[3]); return; }
      [].forEach.call(pg.querySelectorAll('[data-lg]'),function(c){ var q=c.getAttribute('data-lg').split(':'); if(+q[0]!==D.w) return; (c.classList.contains('gb')?face:card)(c,q[1],q[2]); });
      [].forEach.call(pg.querySelectorAll('[data-lr]'),function(c){ var q=c.getAttribute('data-lr').split(':'); if(+q[0]!==D.w) return; var A=side(q[1]), B=side(q[2]); if(!A||!B) return; var lv=isLive(); c.className=lv?'pbbxv':'pbbxp'; c.innerHTML=lv?fp(A.locked):pct(win(A,B)); });
      if(id==='home'){ var ld=pg.querySelector('.ledr'), on=Object.keys(E.g).some(function(t){ return E.g[t].s==='in'; }), dt=ld&&ld.querySelector('.livedot'); if(ld){ if(on&&!dt) ld.insertAdjacentHTML('afterbegin','<span class=livedot>LIVE</span>'); if(!on&&dt) dt.remove(); ld.classList.toggle('lvon',on); } }
    }catch(err){ box._lerr=String(err&&err.stack||err); window._lerr=box._lerr; } }

  // ---- reading Sleeper and ESPN
  var get=function(u,o){ return fetch(u,o||{}).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }); };
  function model(){ return get('/gp/live.json?'+(NB||''),{cache:'no-cache'}).then(function(d){ D=d; if(!E||E.srv) E={srv:1,g:d.g0}; V++; }); }
  function readS(){ tS=Date.now(); return get('https://api.sleeper.app/v1/league/'+D.lg+'/matchups/'+D.w,{cache:'no-cache'}).then(function(L){ if(!Array.isArray(L)||!L.length) return; var o={}; L.forEach(function(m){ var q={}; (D.ir[m.roster_id]||[]).forEach(function(i){ q[i]=1; }); if(!m.starters||!m.players) return;
      o[m.roster_id]={st:m.starters.map(function(i){ return i||'0'; }),pl:m.players,pp:m.players_points||{},ir:q}; }); var k=JSON.stringify(o); if(k!==readS.k&&Object.keys(o).length){ readS.k=k; S=o; V++; } }); }
  function readE(){ tE=Date.now(); return get('https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates='+D.y+'&seasontype=2&week='+D.w).then(function(j){ var g={}; (j.events||[]).forEach(function(e){ var s=e.status, n=s.type.name, st=n==='STATUS_FINAL'||s.type.completed?'post':s.type.state==='in'?'in':'pre', c=e.competitions[0].competitors, f=0;
        if(st==='in'){ var per=+s.period||1, q=String(s.displayClock||'0:00').split(':'), l=(+q[0]||0)+(+q[1]||0)/60; f=n==='STATUS_HALFTIME'?.5:Math.max(0,Math.min(.99,((Math.min(per,4)-1)*15+(per<=4?15-l:15))/60)); f=Math.round(f*1000)/1000; }
        c.forEach(function(x,k){ var t=x.team.abbreviation==='WSH'?'WAS':x.team.abbreviation, me=+x.score||0, th=+c[1-k].score||0; g[t]={s:st,f:f,mg:me-th,pa:th}; }); });
      var k=JSON.stringify(g); if(k!==readE.k&&Object.keys(g).length){ readE.k=k; E={g:g}; V++; } }); }
  // a newer build of the site is up: take its projections, and swap in the open matchup's chart and plays
  function newer(){ tB=Date.now(); return fetch('/og/build.txt?'+tB,{cache:'no-store'}).then(function(r){ return r.text(); }).then(function(t){ t=t.trim(); if(!/^\d+$/.test(t)) return; if(!NB){ NB=+t; if(NB<=D.b) return; } else if(+t<=NB) return; NB=+t;
      [].forEach.call(document.querySelectorAll('.nxtu'),function(x){ x.setAttribute('data-n',NB); });
      return model().then(function(){ var g=document.querySelector('.pg:not([hidden]) .gpb'), pg=g&&g.closest('.pg'), m=pg&&/^game\/(w(\d+)-\d+-\d+)$/.exec(pg.getAttribute('data-p')); if(!m||+m[2]!==D.w||!g.querySelector('.vx')) return;
        return fetch('/gp/'+m[1]+'.html?v='+NB).then(function(r){ if(!r.ok) throw 0; return r.text(); }).then(function(h){ if(/^\s*<!DOCTYPE/i.test(h)||!window.gpFill) return; var y=window.scrollY, o=[].map.call(g.querySelectorAll('details'),function(d){ return d.open; }), b=g._lb, ht=g.offsetHeight; g.style.minHeight=ht+'px'; gpFill(g,h); g._cd=null; g._tm=null; g._lb=b; g._lv=0; paint();
          var d=g.querySelectorAll('details'); if(d.length===o.length) [].forEach.call(d,function(x,k){ x.open=o[k]; }); g.style.minHeight=''; window.scrollTo({top:y,behavior:'instant'}); }); }); }); }
  function wants(){ var pg=document.querySelector('.pg:not([hidden])'), p=pg&&pg.getAttribute('data-p')||''; return p==='home'||p==='schedule'||p==='playoffs'||p.indexOf('game/w'+(D?D.w:'')+'-')===0; }
  function tick(){ if(document.hidden||busy) return; if(!D){ if(!wants()&&!/^game\//.test((document.querySelector('.pg:not([hidden])')||document.body).getAttribute('data-p')||'')) return; busy=true; tB=Date.now(); model().catch(function(){ D=null; }).then(function(){ busy=false; if(!D) setTimeout(function(){ tick(); },30000); else tick(); }); return; }
    if(!D.pairs||!D.pairs.length||!wants()) return; var n=Date.now(), on=Object.keys(E.g).some(function(t){ return E.g[t].s==='in'; }), soon=Object.keys(D.K).some(function(t){ var k=Date.parse(D.K[t][0]), g=E.g[t]; return n>k-6e5&&g&&g.s==='pre'; }), J=[];
    if(n-tS>=(on?2e4:3e4)) J.push(readS()); if(n-tE>=(on||soon?2e4:6e5)) J.push(readE()); if(n-tB>=6e4) J.push(newer()); if(!J.length) return; busy=true;
    Promise.all(J.map(function(p){ return p.catch(function(){}); })).then(function(){ busy=false; if(S){ document.documentElement.classList.add('lvok'); paint(); } }); }
  window.LVX={side:side,win:win,cov:cov,script:script,defLeft:defLeft,put:function(d,s,e){ D=d; S=s; E=e; V++; },tick:tick};
  if(typeof document!=='undefined'&&document.querySelector){ setInterval(tick,1000); setInterval(paint,250); document.addEventListener('visibilitychange',tick); window.addEventListener('hashchange',function(){ setTimeout(paint,0); }); tick(); }
})();
