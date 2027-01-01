
/* ═══ SELL OUT · VISÃO ONE PAGE (modelo "One Page SC Johnson & Cliente") ═══
   Fica abaixo do filtro CLIENTE (e compradora/comprador). Blocos:
   1 Faixa de título · 2 Sell-out Total 2026 vs 2025 (mensal + projeção + barras do ano) · 3 Ações (editável) ·
   4 Sell-out por Marca (YTD por SKU · Δ YTD · Δ mês de referência) · 5 DOH e Ruptura · fonte.
   Dados: arrays mensais do dashboard (mesmos dos KPIs) + SO_OP (SKU, estoque). Botão "Visão detalhada" volta ao layout anterior. */
var OP1 = {mode:'op', charts:{}};
var OP1_C = {navy:'#1D4ED8', navyD:'#1E3A8A', y25:'#14B8A6', y26:'#1D4ED8', proj:'#93C5FD', pos:'#059669', posB:'#34D399', neg:'#DC2626', negB:'#EF4444', bar:'#3B82F6', doh:'#93C5FD', txt:'#0D1B2E', mut:'#64748B', grid:'rgba(59,130,246,0.10)', band:'rgba(59,130,246,0.06)', or:'#F59E0B', gr:'#10B981'};
var OP1_MES = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
var OP1_MESX = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
var OP1_NOME = {saojoao:'São João', nissei:'Nissei', clamed:'Clamed', panvel:'Panvel', ddgam:'DD-GAM', ddgaucha:'DD-Gaúcha', ddriomed:'DD-Riomed', araujo:'Araujo', indiana:'Indiana', gama:'Gama', distrimed:'Distrimed'};

function op1G(n){ try{ return eval(n); }catch(e){ return undefined; } }
function op1Sub(a,b){ return (a||[]).map(function(v,i){ return v==null ? null : v - ((b||[])[i]||0); }); }
var OP1_JBP_CRESC = {clamed:0.06, panvel:0.04};
function op1Ctx(){
  var sel = document.getElementById('sellout-client-selector'), cli = sel ? sel.value : 'saojoao';
  var sub = '', subNome = '', rec = null, vol = null, brands = null, est = null, opk = cli;
  var yd = function(a,b,c){ return (a&&b&&c)?{'2024':a,'2025':b,'2026':c}:null; };
  var SO = (typeof SO_OP!=='undefined') ? SO_OP.clientes : {};
  if(cli==='saojoao'){
    sub = (typeof sjModo!=='undefined') ? sjModo : 'total';
    var R = op1G('SJ_REC'), V = op1G('SJ_UNID');
    var CR = yd(op1G('SJC_REC_24'),op1G('SJC_REC'),op1G('SJC_REC_26')), CV = yd(op1G('SJC_VOL_24'),op1G('SJC_VOL'),op1G('SJC_VOL_26'));
    if(sub==='caroline'){ rec=CR; vol=CV; opk='caroline'; subNome='Caroline'; }
    else if(sub==='isadora'){ rec={}; vol={}; ['2024','2025','2026'].forEach(function(y){ rec[y]=op1Sub(R[y],CR&&CR[y]); vol[y]=op1Sub(V[y],CV&&CV[y]); }); opk='saojoao'; subNome='Isadora'; }
    else { rec=R; vol=V; subNome='Total'; }
    if(sub==='total'){ brands=[].concat((SO.saojoao||{}).brands||[], (SO.caroline||{}).brands||[]); est=[].concat((SO.saojoao||{}).est||[], (SO.caroline||{}).est||[]); }
  } else if(cli==='nissei'){
    sub = (typeof nsComprador!=='undefined') ? nsComprador : 'total';
    var NSx = op1G('NS'), N = NSx && (NSx[sub]||NSx.total);
    rec = N ? N.rec : null; vol = N ? N.vol : null;
    subNome = sub==='andre' ? 'Jhonatam' : sub==='edmar' ? 'Edmar' : 'Total';
    var keep = sub==='andre' ? ['OFF!','EXPOSIS'] : sub==='edmar' ? ['RAID','LYSOFORM'] : null;
    if(keep && SO.nissei){ brands = SO.nissei.brands.filter(function(b){ return keep.indexOf(b.marca)>=0; }); est = SO.nissei.est.filter(function(e){ return keep.indexOf(e.marca)>=0; }); }
  } else {
    var S = (typeof opKpiSrc==='function') ? opKpiSrc() : {};
    var kmap = {clamed:'cl-kpis', panvel:'pv-kpis', ddgam:'gam-kpis', ddgaucha:'gch-kpis', ddriomed:'rio-kpis', araujo:'ara-kpis', indiana:'ind-kpis', gama:'gma-kpis', distrimed:'dtm-kpis'};
    var s = S[kmap[cli]] || {}; rec = s.rec; vol = s.vol;
    if(cli==='araujo' && typeof ARAUJO_SETOR!=='undefined'){
      sub = (typeof araSetor!=='undefined') ? araSetor : 'total';
      if(sub!=='total' && ARAUJO_SETOR[sub]){ rec = ARAUJO_SETOR[sub].rec; vol = ARAUJO_SETOR[sub].vol; opk = sub==='perfumaria' ? 'araujo_perf' : 'araujo_conv'; subNome = sub==='perfumaria' ? 'Perfumaria' : 'Conveniência'; }
      else subNome = 'Total';
    }
  }
  var so = SO[opk] || {};
  if(!brands) brands = so.brands || [];
  if(!est) est = so.est || [];
  var sum26r = rec && rec['2026'] ? rec['2026'].reduce(function(a,v){ return a+(v||0); },0) : 0;
  var metric = (cli==='clamed') ? 'un' : (sum26r>0 ? 'val' : 'un');   /* Clamed: análise em unidades (pedido 10/12/26) */
  var jbp = (cli==='araujo' && (sub==='perfumaria'||sub==='conveniencia') && metric==='val' && typeof ARAUJO_JBP!=='undefined') ? ARAUJO_JBP[sub] : null, jbpFonte = jbp ? ARAUJO_JBP.fonte[sub] : '';
  var _M = metric==='val' ? rec : vol;
  if(!jbp && (metric==='val' || cli==='clamed') && OP1_JBP_CRESC[cli] && _M && _M['2025'] && _M['2026']){ var _g = OP1_JBP_CRESC[cli], _p = _M['2025'], _r = _M['2026'];
    var _ano = _p.reduce(function(s,v){ return s+(v||0); },0)*(1+_g), _ytd = 0; jbp = [];
    for(var _i=0;_i<10;_i++){ jbp.push(_r[_i]||0); _ytd += _r[_i]||0; }
    var _w = (_p[10]||0)+(_p[11]||0), _rest = _ano-_ytd; jbp.push(_w>0?_rest*(_p[10]||0)/_w:_rest/2); jbp.push(_w>0?_rest*(_p[11]||0)/_w:_rest/2);
    jbpFonte = 'projeção JBP: ano +'+Math.round(_g*100)+'% vs 2025; Jan–Out = realizado, a diferença para a meta fica em Nov/Dez';
    if(_r[11] && !soParcialDe(_r)){ jbp = _p.map(function(v){ return (v||0)*(1+_g); }); jbpFonte = 'projeção JBP: ano +'+Math.round(_g*100)+'% vs 2025, mês a mês sobre 2025'; } }   /* ano fechado: meta mensal = 2025 × (1+meta) */
  if(!jbp && cli==='araujo' && sub==='total' && metric==='val' && typeof ARAUJO_JBP!=='undefined' && ARAUJO_JBP.perfumaria && ARAUJO_JBP.conveniencia){ /* jbp araujo total */
    jbp = ARAUJO_JBP.perfumaria.map(function(v,i){ return (v||0) + (ARAUJO_JBP.conveniencia[i]||0); });
    jbpFonte = 'JBP oficial Perfumaria + JBP oficial Conveniência (planilhas Template One Page JBP, aba Resultados JBP)'; }
  if(!jbp && metric==='val' && typeof MG_JBP!=='undefined' && MG_JBP[cli]){ jbp = MG_JBP[cli]; jbpFonte = MG_JBP_FONTE[cli]; }
  if(!jbp && cli==='saojoao' && metric==='val' && typeof SJ_JBP!=='undefined'){ var _sk = sub||'total'; jbp = SJ_JBP[_sk] || null; jbpFonte = SJ_JBP_FONTE[_sk] || ''; }
  return {cli:cli, sub:sub, nome:OP1_NOME[cli]||cli, subNome:subNome, M:metric==='val'?rec:vol, metric:metric, jbp:jbp, jbpFonte:jbpFonte,
          skuMetric:so.metric||'val', brands:brands, est:est, key:cli+(sub&&sub!=='total'?'-'+sub:''),
          /* período real da quebra por marca/SKU e do estoque (14/12/2026): a planilha de sell out por SKU pode estar atrás do total do cliente */
          bRef:(so.ref||(typeof SO_OP!=='undefined'?SO_OP.ref:null)), estRef:so.estRef||null, est25:so.est25||null, ytdLbl:(so.ytd&&/\d+\/Dez/.test(so.ytd))?so.ytd:null, mesLbl:so.mesLbl||null};
}

/* formatos */
function op1Num(v,d){ return (v==null||isNaN(v)) ? '—' : v.toLocaleString('pt-BR',{minimumFractionDigits:d||0,maximumFractionDigits:d||0}); }
function op1Val(metric,v){ if(v==null) return '—'; if(metric!=='val') return (v<0?'−':'')+op1Num(Math.round(Math.abs(v)))+' un'; var a=Math.abs(v); return (v<0?'−':'')+(a>=1e6?'R$ '+op1Num(a/1e6,2)+'MM':a>=1e3?'R$ '+op1Num(a/1e3,0)+'k':'R$ '+op1Num(a,0)); }
function op1Pct(p,d){ if(p==null||!isFinite(p)) return 'n/d'; return (p>=0?'+':'−')+op1Num(Math.abs(p)*100, d==null?1:d)+'%'; }
function op1K(metric,v){ /* valores do SO_OP: R$ mil ou un */ if(metric!=='val') return (v>=0?'+':'−')+op1Num(Math.abs(v))+' un'; return (v>=0?'+':'−')+'R$ '+op1Num(Math.abs(v),0)+'k'; }
function op1Cor(v){ return v==null ? OP1_C.mut : v<0 ? OP1_C.neg : OP1_C.pos; }

function op1Chart(id,cfg){ if(OP1.charts[id]){ try{OP1.charts[id].destroy();}catch(e){ console.warn('[dashboard]', e); } } var c=document.getElementById(id); if(!c) return null; var _par=c.parentElement, _ov=_par&&_par.querySelector('.op1-semdados'); if(_ov) _ov.remove();
  OP1.charts[id]=new Chart(c,cfg);
  var _vz=((cfg&&cfg.data&&cfg.data.datasets)||[]).every(function(d){ return !(d.data||[]).some(function(v){ var y=(v&&typeof v==='object')?v.y:v; return y!=null&&+y!==0; }); });
  if(_vz&&_par){ if(getComputedStyle(_par).position==='static') _par.style.position='relative'; var _m=document.createElement('div'); _m.className='op1-semdados'; _m.textContent='Sem venda no período';
    _m.style.cssText='position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:12px;font-style:italic;color:#64748b;pointer-events:none;'; _par.appendChild(_m); }
  return OP1.charts[id]; }

/* plugin: rótulos de variação % sobre os pontos de 2026 + faixa dos meses projetados */
var op1LinePlugin = {id:'op1line', afterDatasetsDraw:function(ch){
  var o = ch.options.plugins.op1line; if(!o) return;
  var ctx = ch.ctx, meta = ch.getDatasetMeta(o.ds); ctx.save(); ctx.font = '700 10px Inter, Arial'; ctx.textAlign = 'center';
  /* 2025 e 2026 em lados opostos da linha; perto do eixo os dois vão para cima, empilhados (01/01/2027) */
  var m0 = ch.getDatasetMeta(0), d0 = ch.data.datasets[0].data||[], d6 = ch.data.datasets[o.ds].data||[], see0 = o.v25 && OP1.fmtK && ch.isDatasetVisible(0), see6 = ch.isDatasetVisible(o.ds), fim = ch.chartArea.bottom-3;
  var esc = function(s,x,y,c,f){ ctx.font=f; ctx.lineWidth=3; ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.lineJoin='round'; ctx.strokeText(s,x,y); ctx.fillStyle=c; ctx.fillText(s,x,y); };
  d0.forEach(function(v0,i){ var p0 = m0.data[i], p6 = meta.data[i], t = (o.labels||[])[i];
    var A = (see6 && t && t.t && d6[i]!=null && p6 && !isNaN(p6.y)) ? [{s:t.t, c:t.c, f:'700 10px Inter, Arial'}] : []; if(A.length && o.v26) A.push({s:OP1.fmtK(d6[i]), c:OP1_C.y26, f:'700 9.5px Inter, Arial'});
    var B = (see0 && v0!=null && p0 && !isNaN(p0.y)) ? [{s:OP1.fmtK(v0), c:OP1_C.y25, f:'600 9px Inter, Arial'}] : []; if(!A.length && !B.length) return;
    var y6 = A.length ? p6.y : 1e9, y0 = B.length ? p0.y : 1e9, cima = y6<=y0 ? A : B, baixo = y6<=y0 ? B : A, yc = Math.min(y6,y0), yb = Math.max(y6,y0), x = (p6||p0).x;
    if(baixo.length && yb+3+11*baixo.length>fim){ if(yb-yc>15+11*baixo.length) baixo.forEach(function(L,k){ esc(L.s, x, yb-9-11*k, L.c, L.f); }); else cima = baixo.concat(cima); baixo = []; }
    cima.forEach(function(L,k){ esc(L.s, x, yc-9-11*k, L.c, L.f); }); baixo.slice().reverse().forEach(function(L,k){ esc(L.s, x, yb+14+11*k, L.c, L.f); });
  });
  if(o.parc){ var _q = o.parc.i, _a = meta.data[_q], _b = ch.getDatasetMeta(2).data[_q]; ctx.font = '700 10px Inter, Arial'; ctx.fillStyle = OP1_C.y26; ctx.textAlign = 'center'; var _dx = 0;
    if(_a && !isNaN(_a.y) && ch.isDatasetVisible(o.ds)) ctx.fillText(o.parc.t, _a.x+_dx, _a.y+15); if(_b && !isNaN(_b.y) && ch.isDatasetVisible(2)) { var _c = o.v25 && ch.isDatasetVisible(0) && ch.getDatasetMeta(0).data[_q], _yp = _b.y-9; if(_c && !isNaN(_c.y) && Math.abs(_yp-(_c.y+14))<11) _yp = _b.y+15;   /* desvia do valor de 2025 */ ctx.fillText(o.parc.p, _b.x+_dx, _yp); } }
  ctx.restore();
}, beforeDatasetsDraw:function(ch){
  var o = ch.options.plugins.op1line; if(!o || o.from==null) return;
  var x = ch.scales.x, a = ch.chartArea, x0 = x.getPixelForValue(o.from) - (x.getPixelForValue(1)-x.getPixelForValue(0))/2;
  ch.ctx.save(); ch.ctx.fillStyle = OP1_C.band; ch.ctx.fillRect(Math.max(a.left,x0), a.top, a.right-Math.max(a.left,x0), a.bottom-a.top);
  ch.ctx.fillStyle = OP1_C.mut; ch.ctx.font = '600 9.5px Inter, Arial'; ch.ctx.textAlign = 'right'; ch.ctx.fillText((ch.options.plugins.op1line&&ch.options.plugins.op1line.rotulo)||'projeção (ritmo do YTD)', a.right-6, a.top+12); ch.ctx.restore();
}};

/* ── HTML base ── */
function op1Sec(t){ return '<div class="op1-sec">'+t+'</div>'; }
function op1Box(html){ return '<div class="op1-txt">'+html+'</div>'; }

/* ═══ OP1 cobertura por loja ═══ */
/* Araujo por setor (Perfumaria = repelentes OFF!/Exposis · Conveniência = Raid, Baygon, Lysoform, Glade, Pato, Bravo) e meta JBP Perfumaria */
var ARAUJO_SETOR = {"perfumaria":{"rec":{"2024":[1683777.08,6350458.22,3505112.19,3122897.36,1496207.25,320255.84,271623.02,265148.9,499797.88,561318.93,679442.59,736491.58],"2025":[1009287.74,784405.22,558816.1,396531.48,236394.87,118957.43,130530.43,154297.33,283461.48,399543.2,492235.5,902325.76],"2026":[587462.9,610571.96,586363.42,499339.8,455433.83,136135.93,203147.57,322667.35,413056.25,566743.39,755042.73,null],"2023":[458703.96,456058.56,733550.08,755168.45,335485.74,169783.43,188876.18,234073.25,431287.42,451378.1,447749.63,651467.35]},"vol":{"2024":[38660,149024,100942,49234,28336,6712,6420,6204,11511,15129,19491,20592],"2025":[29034,21902,16408,11246,6730,3341,3370,3966,7151,10390,13656,23397],"2026":[15026,16766,17991,14590,16141,3858,5397,8541,10817,15643,22980,null],"2023":[10528,10700,16674,16887,7475,4061,4792,6134,10190,10675,10736,16376]}},"conveniencia":{"rec":{"2024":[445465.7,674893.62,503246.58,321537.46,260036.12,149404.01,155940.54,212631.94,340797.92,375338.49,343472.79,304321.07],"2025":[360825.43,248068.47,233035.34,213979.2,215114.38,124872.99,122943.8,145668.75,240475.92,348483.33,325924.62,443401.18],"2026":[302165.9,323252.13,325522.42,254611.38,247792.01,152314.74,178277.5,332997.89,308017.3,341395.38,413634.46,null],"2023":[216067.8,175010.16,175605.96,159893.23,117588.81,84651.94,118906.16,215492.62,364474.03,262044.32,237309.67,256176.99]},"vol":{"2024":[20417,29278,21255,13500,10996,6136,6904,10244,14878,15728,14488,12495],"2025":[14822,10281,9553,9022,9448,5180,5115,5735,10100,15443,14996,20755],"2026":[12342,12645,12581,9521,10138,5919,6681,12580,11248,12113,16114,null],"2023":[10601,8850,8582,7347,5262,3802,5615,10718,19411,12813,11533,12736]}}};
/* São João › meta JBP (revisões de negócio Isadora 05/11/26 e Caroline): mês a mês */
var SJ_JBP = {"isadora":[1362335.0,1058443.0,797093.0,453553.0,225382.0,34052.0,36329.0,63094.0,185618.0,395049.0,1149191.0,1600169.0],"caroline":[226485.76,198859.5,217032.36,190344.63,205334.94,173159.42,159866.8,136138.37,105253.47,153064.64,193873.73,167088.4],"total":[1588820.76,1257302.5,1014125.36,643897.63,430716.94,207211.42,196195.8,199232.37,290871.47,548113.64,1343064.73,1767257.4]};
var SJ_JBP_FONTE = {isadora:'target 2026 (+10% vs 2025) da revisão de negócios Isadora 05/11/26', caroline:'meta JBP 2026 R$ 2.126.502 da revisão Caroline, distribuída pelo perfil de 2025', total:'Isadora (target +10%) + Caroline (JBP R$ 2,13MM)'};
/* metas dos clientes MG novos (27/11/26) */
var MG_JBP = {"indiana":[796739.28,553738.01,462060.06,466510.72,383456.88,305273.03,277363.9,248035.26,327318.88,339352.16,470749.51,738476.51],"gama":[386000.0,310000.0,303500.0,247700.0,241800.0,185000.0,213000.0,239800.0,452000.0,413500.0,301000.0,405600.0]};
var MG_JBP_FONTE = {indiana:'JBP 2026 da Indiana (base one page Indiana, aba Resultados JBP INDIANA GERAL)', gama:'Meta 2026 da Gama (Ellevti · Metas)'};
var ARAUJO_JBP = {"perfumaria":[1160680.9,902066.0,642638.52,456011.2,271854.1,136801.04,150109.99,177441.93,325980.7,459474.68,566070.83,1037674.62],"conveniencia":[432990.52,297682.16,279642.41,256775.04,258137.26,149847.59,147532.56,174802.5,288571.1,418180.0,391109.54,532081.42],"fonte":{"perfumaria":"JBP oficial – planilha Template One Page JBP Perfumaria (aba Resultados JBP)","conveniencia":"JBP oficial – planilha Template One Page JBP Conveniência (aba Resultados JBP)"}};
/* Araujo › Conveniência por loja (base de lojas 25-26, lojas físicas): Top 20, diagnóstico RAID e Pato Block */
var ARA_CONV = {"top":[["STOP CENTER",26597,26050,19986,6086,2231],["GUTIERREZ",21025,20563,18611,2483,1539],["DIAMOND MALL",20664,14520,18451,1494,1551],["PRAÇA DA BANDEIRA",18784,19851,16439,3085,1475],["SAVASSI",17719,16559,15127,2082,1837],["OURO",17092,19684,14667,3516,1414],["SABARA",16594,12887,13983,1516,2323],["ADOLPHO COTTA",16478,10697,13224,1561,3305],["GUSTAVO AYALA",16360,15075,14158,1227,1366],["ESTORIL",16159,14672,13617,1589,2257],["MATRIZ",16143,13639,14241,1256,1957],["LAGOA SANTA",15879,15945,12658,2382,1484],["CASTELO",15661,11714,13995,1746,1693],["ALPHAVILLE",14932,15801,12264,2310,1531],["RUBENS CAPORALI",14859,10343,13283,1357,2662],["CRISTIANO MACHADO",14267,15045,11822,1623,1687],["ALFREDO NORONHA",14037,12644,11692,1474,1254],["SAO BENTO",13853,12586,12023,1446,1391],["IGARAPÉ",13841,11533,11458,1586,1973],["LIFE CENTER",13754,13113,11811,1682,1449]],"res":{"f25":334696,"pctFis":13.1,"y26":302920,"y25":283507,"o26":41501,"o25":36380,"allY":24.5,"allO":-4.5},"raid":{"u25":10348,"u26":6917,"v25":241660,"v26":200780,"lj25":349,"lj26":371},"sku":[["Repel Raid 45noites C/3 32,9ml",33.89,43.83,1168,550,-15479],["Protector Raid 45n Apar+ref O Esp",18.01,23.94,2002,976,-12697],["Protector Raid 45n Liq Ref 2desc50",23.81,29.9,1393,762,-10381],["Repel Raid 45n Family Apar+ref Liq",28.51,26.74,883,564,-10091],["Refil Raid 45n Family2x32,9ml 50%d",26.94,41.23,827,272,-11063],["Repel Raid Family 45n C/3 32,9ml",40.55,39.52,549,1132,22467],["Protector Raid 12hs Ref Past L12p1",14.3,14.27,1175,1006,-2441],["Multi Inset Raid Aero 420ml L+p-",18.78,27.57,649,278,-4520],["Multi Inset Raid Essenc Aero 420ml",19.47,26.41,480,338,-417],["Protector Raid Apar+4 Ref Past 12h",31.49,47.91,227,108,-1974],["Protector Raid 45n Refil Liq 32,9m",17.41,21.91,403,302,-398],["Protector Raid Mata Bar/for420 L+p",18.57,27.6,298,240,1091]],"rl":[["STOP CENTER",19063,17929,13916,1583,5070,73,185],["SABARA",13465,8817,11265,2075,1105,88,41],["ADOLPHO COTTA",11242,6307,9155,2754,1114,115,38],["OURO",11026,12128,9260,880,1834,35,64],["IGARAPÉ",10739,8456,8723,1663,1255,74,44],["CASTELO",10650,6303,9508,1358,937,58,30],["PRAÇA DA BANDEIRA",10528,10313,9288,673,1886,28,65],["LAGOA SANTA",10474,10606,8379,996,1640,40,56],["GIL DINIZ",10381,7455,8535,2915,1004,124,32],["TIROL",10359,7608,9093,2447,880,106,30],["GUTIERREZ",10277,9077,9260,627,1161,30,43],["ALVORADA",10040,6683,8385,3614,622,149,22],["IZABEL BUENO",9872,14249,8054,1756,2576,76,96],["VALE DO JATOBA",9837,7794,9170,2448,673,104,19],["RIO MADEIRA",9703,5928,8029,2524,835,110,27],["FONTE GRANDE",9382,4933,7419,3199,467,142,17],["VIÇOSA",9375,4094,8401,2711,293,117,9],["MEM DE SÁ",9201,10463,7719,1068,1439,42,48],["BARREIRO",8935,7103,7854,2197,551,96,20],["XANGRI-LA",8925,7050,7454,1632,771,68,27]],"pato":{"ytdV":25339,"ytdU":1234,"ytdLj":318,"set":{"v":3722,"u":213,"lj":116,"giro":1.84},"out":{"v":4343,"u":237,"lj":133,"giro":1.78},"var":{"ALGOD":{"ytd":13734,"set":{"v":2041,"u":115,"lj":87,"giro":1.32},"out":{"v":2107,"u":116,"lj":94,"giro":1.23}},"LAVAND":{"ytd":11606,"set":{"v":1681,"u":98,"lj":78,"giro":1.26},"out":{"v":2236,"u":121,"lj":95,"giro":1.27}}}}};
function araConvHtml(){
  var D=ARA_CONV, f=function(v){ return op1Val('val',v); }, p=function(a,b){ return b>0 ? a/b-1 : null; }, P=function(x,d){ return x==null?'—':op1Pct(x,d==null?0:d); }, C=function(x){ return op1Cor(x); };
  var th='padding:5px 8px;font-size:9.5px;font-weight:700;color:#64748B;text-transform:uppercase;border-bottom:1.5px solid rgba(94,153,208,0.35);text-align:right;', td='padding:4px 8px;font-size:11px;text-align:right;border-bottom:0.5px solid #E2E8F0;';
  var tb=function(cab, linhas){ return '<div style="overflow:auto;"><table style="width:100%;border-collapse:collapse;"><thead><tr>'+cab.map(function(c,i){ return '<th style="'+th+(i<2?'text-align:left;':'')+'">'+c+'</th>'; }).join('')+'</tr></thead><tbody>'+linhas.join('')+'</tbody></table></div>'; };
  var tile=function(l,v,c,s){ return '<div class="op1-mb"><div class="op1-ml">'+l+'</div><div class="op1-mv" style="color:'+c+'">'+v+'</div><div class="op1-ms">'+s+'</div></div>'; };
  var R=D.res, h='';
  h += op1Sec('Conveniência · Top 20 lojas – maiores faturamentos de 2025 e performance em 2026');
  h += '<div class="op1-row" style="grid-template-columns:repeat(4,1fr);">'+tile('Top 20 · Fat. 2025', f(R.f25), OP1_C.navy, op1Num(R.pctFis,0)+'% do sell-out das lojas físicas')+tile('Top 20 · YTD Out/26', P(p(R.y26,R.y25),1), C(p(R.y26,R.y25)), f(R.y26)+' vs '+f(R.y25))+tile('Top 20 · Out vs Out', P(p(R.o26,R.o25),1), C(p(R.o26,R.o25)), f(R.o26)+' vs '+f(R.o25))+tile('Todas as lojas físicas', P(R.allY/100,1), C(R.allY), 'YTD · out vs out '+P(R.allO/100,1))+'</div>';
  h += '<div class="card op1-card">'+tb(['#','Loja','Fat. 2025','YTD 2026','Var. YTD','Out vs Out'], D.top.map(function(r,i){ var a=p(r[2],r[3]), b=p(r[4],r[5]); return '<tr><td style="'+td+'text-align:left;">'+(i+1)+'</td><td style="'+td+'text-align:left;font-weight:600;">'+r[0]+'</td><td style="'+td+'">'+f(r[1])+'</td><td style="'+td+'">'+f(r[2])+'</td><td style="'+td+'color:'+C(a)+';font-weight:700;">'+P(a)+'</td><td style="'+td+'color:'+C(b)+';font-weight:700;">'+P(b)+'</td></tr>'; }))+'</div>';
  var Q=D.raid, pu25=Q.u25?Q.v25/Q.u25:0, pu26=Q.u26?Q.v26/Q.u26:0;
  h += op1Sec('Diagnóstico RAID – o que mudou em outubro (Out/26 vs Out/25)');
  h += '<div class="op1-row" style="grid-template-columns:repeat(4,1fr);">'+tile('Unidades', P(p(Q.u26,Q.u25),1), C(p(Q.u26,Q.u25)), op1Num(Q.u25)+' → '+op1Num(Q.u26))+tile('Preço médio', P(p(pu26,pu25),1), OP1_C.navy, 'R$ '+op1Num(pu25,1)+' → R$ '+op1Num(pu26,1))+tile('Lojas com RAID', Q.lj25+' → '+Q.lj26, OP1_C.navy, 'lojas físicas com venda')+tile('Unidades por loja', P(p(Q.u26/Q.lj26,Q.u25/Q.lj25),1), C(p(Q.u26/Q.lj26,Q.u25/Q.lj25)), op1Num(Q.u25/Q.lj25,1)+' → '+op1Num(Q.u26/Q.lj26,1))+'</div>';
  h += '<div class="card op1-card">'+tb(['SKU','','Preço out/25','Preço out/26','Var. preço','Unid. out/25','Unid. out/26','Var. unid.','Δ R$'], D.sku.map(function(r){ var vp=(r[1]&&r[2])?r[2]/r[1]-1:null, vu=p(r[4],r[3]); return '<tr><td style="'+td+'text-align:left;font-weight:600;" colspan="2">'+r[0]+'</td><td style="'+td+'">'+(r[1]==null?'—':'R$ '+op1Num(r[1],1))+'</td><td style="'+td+'">'+(r[2]==null?'—':'R$ '+op1Num(r[2],1))+'</td><td style="'+td+'">'+P(vp)+'</td><td style="'+td+'">'+op1Num(r[3])+'</td><td style="'+td+'">'+op1Num(r[4])+'</td><td style="'+td+'color:'+C(vu)+';font-weight:700;">'+P(vu)+'</td><td style="'+td+'color:'+C(r[5])+';font-weight:700;">'+f(r[5])+'</td></tr>'; }))+'</div>';
  h += op1Sec('Diagnóstico RAID – 20 maiores lojas de RAID em 2025 e 2026');
  h += '<div class="card op1-card">'+tb(['#','Loja','RAID 2025','Var. YTD','Out/25','Out/26','Out vs Out','Var. unid.'], D.rl.map(function(r,i){ var a=p(r[2],r[3]), b=p(r[5],r[4]), u=p(r[7],r[6]); return '<tr><td style="'+td+'text-align:left;">'+(i+1)+'</td><td style="'+td+'text-align:left;font-weight:600;">'+r[0]+'</td><td style="'+td+'">'+f(r[1])+'</td><td style="'+td+'color:'+C(a)+';font-weight:700;">'+P(a)+'</td><td style="'+td+'">'+f(r[4])+'</td><td style="'+td+'">'+f(r[5])+'</td><td style="'+td+'color:'+C(b)+';font-weight:700;">'+P(b)+'</td><td style="'+td+'color:'+C(u)+';">'+P(u)+'</td></tr>'; }))+'</div>';
  var B=D.pato, vo=function(k){ return B.var[k]; };
  h += op1Sec('Pato Block – sell-out, giro por loja e lojas com venda');
  h += '<div class="op1-row" style="grid-template-columns:repeat(4,1fr);">'+tile('Pato Block · YTD Out/26', f(B.ytdV), OP1_C.navy, op1Num(B.ytdU)+' un · '+B.ytdLj+' lojas no YTD')
     + tile('Algodão · YTD', f(vo('ALGOD').ytd), OP1_C.navy, 'Out vs Set '+P(p(vo('ALGOD').out.v,vo('ALGOD').set.v),1)+' · lojas '+vo('ALGOD').set.lj+' → '+vo('ALGOD').out.lj)
     + tile('Lavanda · YTD', f(vo('LAVAND').ytd), OP1_C.navy, 'Out vs Set '+P(p(vo('LAVAND').out.v,vo('LAVAND').set.v),1)+' · lojas '+vo('LAVAND').set.lj+' → '+vo('LAVAND').out.lj)
     + tile('Curto prazo · Out vs Set', P(p(B.out.v,B.set.v),1), C(p(B.out.v,B.set.v)), f(B.out.v)+' vs '+f(B.set.v)+' · lojas '+B.set.lj+' → '+B.out.lj+' · giro '+op1Num(B.set.giro,2)+' → '+op1Num(B.out.giro,2))+'</div>';
  h += '<div class="op1-fonte">Fonte: base de lojas 25-26 (sell-out Araujo), setor Conveniência, lojas físicas (sem e-commerce). Preço médio = valor ÷ unidades. Giro = unidades por loja com venda no mês.</div>';
  return h;
}
/* Araujo › Higiene Pessoal: só cadastro (BASE PROCV), sem venda na base */
var ARA_HIGIENE = [["112274-6", "Sab Liq Corp Method B Balance 350ml", "7894650016794", "Method", "Sabonete Corporal", "Ativo"], ["112276-2", "Sab Liq Corp Method Oc Escape 350ml", "7894650016565", "Method", "Sabonete Corporal", "Ativo"], ["112277-0", "Sab Liq Corp Method Mind Match350ml", "7894650016541", "Method", "Sabonete Corporal", "Ativo"], ["112279-7", "Sab Liq Corp Method Pure Peace350ml", "7894650016534", "Method", "Sabonete Corporal", "Ativo"], ["112280-0", "Sab Maos Esp Method Jasm Glow250ml", "7894650016640", "Method", "Sabonete Espuma Maos", "Ativo"], ["112282-7", "Sab Maos Esp Method Mind Match250ml", "7894650016633", "Method", "Sabonete Espuma Maos", "Ativo"], ["112284-3", "Sab Maos Esp Method Pure Peace250ml", "7894650016626", "Method", "Sabonete Espuma Maos", "Ativo"], ["112285-1", "Sab Liq Corp Method Jasm Glow 350ml", "7894650016558", "Method", "Sabonete Corporal", "Ativo"]];
var araSetor = 'total';   /* abre com todas as marcas; Perfumaria (com JBP) e Conveniência no seletor */
function setAraSetor(s, btn){ araSetor = s; if(s==='digital' && typeof OP1!=='undefined' && OP1.mode!=='op' && typeof op1SetMode==='function'){ var _r=document.getElementById('ara-setor-row'); if(_r) _r.querySelectorAll('.stab').forEach(function(b){ b.classList.toggle('active', b===btn); }); op1SetMode('op'); return; } var r=document.getElementById('ara-setor-row'); if(r) r.querySelectorAll('.stab').forEach(function(b){ b.classList.toggle('active', b===btn); }); if(typeof op1Render==='function') op1Render(); araDetRender(); }
/* Visão detalhada do Araujo segue o setor: cards, barras anuais/mensais, linha mensal, comparativo e acumulado FY */
function araDetRender(){ var t=[function(){ opKpis('ara-kpis'); }, function(){ renderAnoBarsCli('Ara'); }, function(){ renderLinhaCli('Ara'); }, function(){ renderARAMesBars(); }, function(){ renderMetaCli('Ara'); },
  function(){ if(typeof _cmpActive!=='undefined' && _cmpActive.ara) _cmpRender('ara'); }, function(){ if(window.renderAcumuladoFYClient) window.renderAcumuladoFYClient('araujo'); },
  function(){ var n=araSetorNome(); document.querySelectorAll('#sellout-content-araujo .ara-setor-tag').forEach(function(e){ e.remove(); }); if(!n) return; var k=document.getElementById('ara-kpis'); if(k){ var b=document.createElement('div'); b.className='ara-setor-tag'; b.style.cssText='font-size:11px;font-weight:700;color:#1D4ED8;margin:0 0 6px 2px;'; b.textContent='Filtro: Araujo · '+n+' (cards e gráficos só deste setor)'; k.parentNode.insertBefore(b,k); } }];
  t.forEach(function(f){ try{ f(); }catch(e){ console.warn('[araDet]', e); } }); }
/* Araujo: estoque por loja 29/05/26 (DADO ARAUJO 29-05) × venda Mai/26 */
var ARA_COBERTURA = [{"sku":"Lysoform Desinf Aer Original 55ml","marca":"LYSOFORM","lojas":352,"total":353,"estoque":1375,"estoqueCD":204,"giro30":240},{"sku":"Repel Exposis Gel Bebe 117ml","marca":"EXPOSIS","lojas":342,"total":360,"estoque":596,"estoqueCD":45,"giro30":338},{"sku":"Repel Exposis Ext100ml+desc Beb117g","marca":"EXPOSIS","lojas":357,"total":361,"estoque":603,"estoqueCD":197,"giro30":54},{"sku":"Repel Gel Exp Inf100ml+desc Gel52ml","marca":"EXPOSIS","lojas":357,"total":360,"estoque":538,"estoqueCD":63,"giro30":75},{"sku":"Repel Exp Sp Extr 100ml+extr Sp52ml","marca":"EXPOSIS","lojas":240,"total":361,"estoque":363,"estoqueCD":0,"giro30":47},{"sku":"Multi Inset Raid Aero 420ml L+p-","marca":"RAID","lojas":348,"total":353,"estoque":535,"estoqueCD":37,"giro30":126},{"sku":"Multi Inset Raid Essenc Aero 420ml","marca":"RAID","lojas":342,"total":353,"estoque":533,"estoqueCD":1,"giro30":161},{"sku":"Difusor Ambiente Glade Lavanda100ml","marca":"GLADE","lojas":332,"total":336,"estoque":471,"estoqueCD":37,"giro30":99},{"sku":"Pato Block Odorizador Lavanda 60ml","marca":"PATO","lojas":351,"total":352,"estoque":562,"estoqueCD":167,"giro30":34},{"sku":"Pato Block Odorizador Algodao 60ml","marca":"PATO","lojas":350,"total":352,"estoque":566,"estoqueCD":528,"giro30":43},{"sku":"Refil Raid 45n Family2x32,9ml 50%d2","marca":"RAID","lojas":357,"total":358,"estoque":763,"estoqueCD":695,"giro30":669},{"sku":"Repel Exposis Ult Suave Spray 100ml","marca":"EXPOSIS","lojas":357,"total":361,"estoque":637,"estoqueCD":241,"giro30":150},{"sku":"Repel Off Toque Leve Spray 100ml","marca":"OFF!","lojas":359,"total":360,"estoque":604,"estoqueCD":115,"giro30":71},{"sku":"Baygon 1 Mata Bar E Form Aer 360ml","marca":"BAYGON","lojas":351,"total":355,"estoque":537,"estoqueCD":191,"giro30":231},{"sku":"Lenco Desinfet Lysoform Orig C/36","marca":"LYSOFORM","lojas":346,"total":357,"estoque":695,"estoqueCD":49,"giro30":630},{"sku":"Lustra Moveis Bravo Emb Lavand200ml","marca":"BRAVO","lojas":0,"total":353,"estoque":0,"estoqueCD":0,"giro30":21},{"sku":"Protector Raid Apar+4 Ref Past 12hs","marca":"RAID","lojas":346,"total":360,"estoque":712,"estoqueCD":0,"giro30":30},{"sku":"Lustra Moveis Mr Mus Bravo Lav200ml","marca":"BRAVO","lojas":349,"total":352,"estoque":377,"estoqueCD":23,"giro30":59},{"sku":"Repel Off Loc Longa Duracao 100ml","marca":"OFF!","lojas":353,"total":356,"estoque":481,"estoqueCD":18,"giro30":81},{"sku":"Repel Off Baby 117ml","marca":"OFF!","lojas":360,"total":361,"estoque":2146,"estoqueCD":2570,"giro30":1798},{"sku":"Repel Exposis Elet Refil32,9ml","marca":"EXPOSIS","lojas":342,"total":346,"estoque":647,"estoqueCD":1,"giro30":72},{"sku":"Glade Aer Frescor Aguas Florais 360","marca":"GLADE","lojas":338,"total":339,"estoque":498,"estoqueCD":409,"giro30":236},{"sku":"Protector Raid Mata Bar/for420 L+p-","marca":"RAID","lojas":347,"total":352,"estoque":479,"estoqueCD":539,"giro30":98},{"sku":"Repel Raid 45n Family Apar+ref Liq","marca":"RAID","lojas":360,"total":361,"estoque":1232,"estoqueCD":444,"giro30":273},{"sku":"Repel Raid 45n Family Ref Liq32,9ml","marca":"RAID","lojas":138,"total":316,"estoque":232,"estoqueCD":0,"giro30":103},{"sku":"Repel Exposis Elet Apar+refil32,9ml","marca":"EXPOSIS","lojas":337,"total":346,"estoque":753,"estoqueCD":323,"giro30":342},{"sku":"Repel Off Family Insetos Aer 165ml","marca":"OFF!","lojas":350,"total":360,"estoque":669,"estoqueCD":399,"giro30":364},{"sku":"Repel Exposis Extreme Icar Aer100ml","marca":"EXPOSIS","lojas":359,"total":360,"estoque":813,"estoqueCD":229,"giro30":637},{"sku":"Protector Raid 45n Refil Liq 32,9ml","marca":"RAID","lojas":344,"total":353,"estoque":728,"estoqueCD":1,"giro30":153},{"sku":"Lysoform Bruto 1000ml","marca":"LYSOFORM","lojas":288,"total":350,"estoque":523,"estoqueCD":0,"giro30":563},{"sku":"Protector Raid 12hs Ref Past L12p10","marca":"RAID","lojas":354,"total":360,"estoque":1199,"estoqueCD":3776,"giro30":787},{"sku":"Repel Off Family Loc 100ml","marca":"OFF!","lojas":353,"total":357,"estoque":566,"estoqueCD":17,"giro30":197},{"sku":"Repel Exposis Extreme Spray 100","marca":"EXPOSIS","lojas":320,"total":360,"estoque":648,"estoqueCD":95,"giro30":507},{"sku":"Repel Inf Exposis Spray 100ml","marca":"EXPOSIS","lojas":353,"total":361,"estoque":616,"estoqueCD":46,"giro30":310},{"sku":"Repel Exposis Gel S/perf 100ml","marca":"EXPOSIS","lojas":353,"total":360,"estoque":693,"estoqueCD":24,"giro30":244},{"sku":"Protector Raid Mult Inset420ml L+p-","marca":"RAID","lojas":347,"total":353,"estoque":682,"estoqueCD":488,"giro30":138},{"sku":"Protector Raid 45n Liq Ref 2desc50%","marca":"RAID","lojas":358,"total":359,"estoque":2339,"estoqueCD":1452,"giro30":2083},{"sku":"Repel Inf Off Kids 200ml","marca":"OFF!","lojas":357,"total":361,"estoque":1685,"estoqueCD":5529,"giro30":2664},{"sku":"Repel Exposis Gel Inf S/perf 100ml","marca":"EXPOSIS","lojas":354,"total":360,"estoque":1299,"estoqueCD":329,"giro30":571},{"sku":"Repel Off Family Spray 100ml","marca":"OFF!","lojas":353,"total":358,"estoque":632,"estoqueCD":1,"giro30":177},{"sku":"Protector Raid 45n Apar+ref O Esp","marca":"RAID","lojas":360,"total":361,"estoque":2538,"estoqueCD":5021,"giro30":466},{"sku":"Baygon Acao Total Aer 360ml","marca":"BAYGON","lojas":350,"total":355,"estoque":561,"estoqueCD":326,"giro30":214},{"sku":"Pas Ades Pato Lavanda C/3 20% Desc","marca":"PATO","lojas":336,"total":337,"estoque":433,"estoqueCD":34,"giro30":150},{"sku":"Past Ades Pato Citrus C/3 20% Desc","marca":"PATO","lojas":332,"total":337,"estoque":367,"estoqueCD":101,"giro30":74},{"sku":"Desinfet Pato Gel Ades Marine+gr Ap","marca":"PATO","lojas":334,"total":336,"estoque":363,"estoqueCD":49,"giro30":63},{"sku":"Desinfet Pato Gel Ades Lavand+gr Ap","marca":"PATO","lojas":333,"total":337,"estoque":355,"estoqueCD":21,"giro30":49},{"sku":"Deterg Sanit Pato Cx Acopl Marine40","marca":"PATO","lojas":333,"total":336,"estoque":364,"estoqueCD":20,"giro30":64},{"sku":"Desinfet Pato Limp Prof Marine750ml","marca":"PATO","lojas":333,"total":337,"estoque":410,"estoqueCD":68,"giro30":112},{"sku":"Lysoform Spray Lavanda 360ml","marca":"LYSOFORM","lojas":330,"total":339,"estoque":538,"estoqueCD":280,"giro30":348},{"sku":"Lysoform Spray Original 360ml","marca":"LYSOFORM","lojas":305,"total":352,"estoque":500,"estoqueCD":0,"giro30":458},{"sku":"Repel Exposis Spray Pele/tecid150ml","marca":"EXPOSIS","lojas":356,"total":360,"estoque":551,"estoqueCD":92,"giro30":90},{"sku":"Repel Raid Family 45n C/3 32,9ml","marca":"RAID","lojas":303,"total":360,"estoque":594,"estoqueCD":0,"giro30":345},{"sku":"Repel Raid 45noites C/3 32,9ml","marca":"RAID","lojas":357,"total":359,"estoque":942,"estoqueCD":179,"giro30":358},{"sku":"Repel Off Family Spray Aloe170ml Of","marca":"OFF!","lojas":353,"total":358,"estoque":1113,"estoqueCD":1437,"giro30":927},{"sku":"Repel Off Family Loc 200ml Of Esp","marca":"OFF!","lojas":346,"total":357,"estoque":1837,"estoqueCD":12165,"giro30":6109},{"sku":"Repel Off Active Spr Long Dur 170ml","marca":"OFF!","lojas":350,"total":356,"estoque":587,"estoqueCD":35,"giro30":224},{"sku":"Repel Off Gel Glic/icar Toq Lev100g","marca":"OFF!","lojas":358,"total":358,"estoque":1419,"estoqueCD":639,"giro30":506},{"sku":"Baygon Espiral C/10+suporte","marca":"BAYGON","lojas":350,"total":360,"estoque":573,"estoqueCD":207,"giro30":246}];
/* ═══ Share do cliente na IQVIA (Total SCJ · OFF! · Exposis) — evolução mensal Jan/25–Out/26 + YTD ═══ */
var SHARE_IQ = {"saojoao": {"nome": "São João", "tot": [36.1, 33.7, 30.8, 26.9, 22.9, 23.2, 19.5, 18.2, 24.0, 27.5, 25.6, 23.0, 19.8, 16.3, 21.2, 21.4, 23.5, 27.4, 24.6, 27.8, 54.7, 42.6, 48.0], "off": [30.6, 26.8, 22.5, 15.5, 9.9, 9.3, 8.1, 6.6, 11.6, 19.6, 20.1, 17.2, 14.4, 12.0, 14.7, 13.2, 11.3, 11.3, 9.4, 15.1, 39.3, 28.0, 40.4], "exp": [5.5, 6.9, 8.3, 11.4, 13.0, 13.9, 11.4, 11.6, 12.4, 7.9, 5.5, 5.8, 5.4, 4.3, 6.5, 8.2, 12.2, 16.1, 15.2, 12.7, 15.4, 14.6, 7.6], "ytd": {"tot": [29.6, 29.9], "off": [21.7, 22.3], "exp": [7.9, 7.6]}, "gScj": 15.5, "gCat": 16.6, "fonteSerie": "IQVIA Analítico Bandeira mês a mês até Out/26 e edição 202611 em Nov/26 (Repelentes, R$ CPP); Exposis = Total SCJ − OFF!", "ytdFonte": "YTD Jan–Nov: Jan–Out (edição 202610) + Nov (edição 202611), exports IQVIA Análise Bandeira × Ano Anterior, R$ CPP, Repelentes"}, "nissei": {"nome": "Nissei", "tot": [40.1, 41.3, 35.6, 42.9, 51.4, 60.1, 66.1, 59.7, 51.0, 67.4, 46.0, 53.9, 51.7, 44.2, 59.1, 60.6, 58.3, 61.3, 56.3, 48.1, 45.1, 60.8, 40.6], "off": [19.1, 21.5, 18.9, 27.3, 33.9, 44.5, 51.6, 48.9, 36.5, 48.2, 33.4, 38.5, 30.0, 30.5, 45.0, 37.6, 32.7, 31.6, 28.5, 19.9, 14.3, 16.2, 12.0], "exp": [21.0, 19.8, 16.7, 15.6, 17.5, 15.6, 14.5, 10.8, 14.5, 19.2, 12.6, 15.4, 21.7, 13.7, 14.1, 23.0, 25.6, 29.7, 27.8, 28.2, 30.8, 44.6, 28.6], "ytd": {"tot": [49.4, 45.2], "off": [24.7, 28.2], "exp": [24.7, 17.0]}, "gScj": 14.1, "gCat": 4.2, "fonteSerie": "IQVIA Analítico Bandeira mês a mês até Out/26 e edição 202611 em Nov/26 (Repelentes, R$ CPP); Exposis = Total SCJ − OFF!", "ytdFonte": "YTD Jan–Nov: Jan–Out (edição 202610) + Nov (edição 202611), exports IQVIA Análise Bandeira × Ano Anterior, R$ CPP, Repelentes"}, "panvel": {"nome": "Panvel", "tot": [55.8, 55.6, 51.3, 57.1, 59.8, 68.3, 60.0, 52.1, 64.9, 54.8, 60.7, 50.7, 53.3, 50.9, 47.5, 54.9, 64.4, 65.6, 72.6, 78.0, 61.2, 64.8, 63.3], "off": [30.9, 30.8, 25.2, 23.4, 22.9, 27.1, 25.0, 25.7, 29.3, 28.3, 39.6, 27.0, 30.2, 29.3, 25.9, 30.5, 30.5, 23.9, 26.8, 29.8, 29.0, 29.0, 32.1], "exp": [24.9, 24.8, 26.1, 33.7, 36.9, 41.2, 35.0, 26.4, 35.6, 26.5, 21.1, 23.7, 23.1, 21.6, 21.6, 24.4, 33.9, 41.7, 45.8, 48.2, 32.2, 35.8, 31.2], "ytd": {"tot": [58.1, 56.6], "off": [29.7, 29.2], "exp": [28.4, 27.4]}, "gScj": -10.7, "gCat": -13.0, "fonteSerie": "IQVIA Analítico Bandeira mês a mês até Out/26 e edição 202611 em Nov/26 (Repelentes, R$ CPP); Exposis = Total SCJ − OFF!", "ytdFonte": "YTD Jan–Nov: Jan–Out (edição 202610) + Nov (edição 202611), exports IQVIA Análise Bandeira × Ano Anterior, R$ CPP, Repelentes"}, "clamed": {"nome": "Clamed", "tot": [40.3, 40.4, 40.2, 42.3, 39.8, 39.4, 40.5, 36.5, 41.0, 40.5, 15.5, 35.7, 35.7, 34.1, 43.8, 43.5, 43.1, 49.7, 51.3, 40.2, 44.3, 49.0, 20.4], "off": [26.5, 25.1, 28.5, 29.8, 26.4, 24.2, 27.8, 26.3, 28.4, 28.0, 10.6, 27.2, 28.0, 28.0, 34.0, 34.4, 33.2, 36.3, 38.4, 30.0, 31.2, 36.3, 14.8], "exp": [13.8, 15.3, 11.7, 12.5, 13.4, 15.2, 12.7, 10.2, 12.6, 12.5, 4.9, 8.5, 7.7, 6.1, 9.8, 9.1, 9.9, 13.4, 12.9, 10.2, 13.1, 12.7, 5.6], "ytd": {"tot": [36.1, 35.6], "off": [27.8, 23.8], "exp": [8.3, 11.8]}, "gScj": -8.1, "gCat": -9.5, "fonteSerie": "IQVIA Analítico Bandeira mês a mês até Out/26 e edição 202611 em Nov/26 (Repelentes, R$ CPP); Exposis = Total SCJ − OFF!", "ytdFonte": "YTD Jan–Nov: Jan–Out (edição 202610) + Nov (edição 202611), exports IQVIA Análise Bandeira × Ano Anterior, R$ CPP, Repelentes"}, "araujo": {"nome": "Araujo", "tot": [62.6, 53.5, 56.7, 55.2, 58.7, 60.7, 60.8, 61.8, 55.5, 55.9, 58.3, 62.7, 66.0, 62.1, 65.8, 62.2, 69.9, 66.3, 69.1, 63.7, 66.7, 69.2, 59.2], "off": [31.0, 24.5, 27.4, 27.2, 27.5, 26.7, 24.1, 26.7, 25.5, 23.6, 26.7, 30.0, 30.0, 31.7, 35.8, 32.8, 42.7, 31.5, 32.7, 31.6, 35.1, 38.0, 35.2], "exp": [31.6, 29.0, 29.3, 28.0, 31.2, 34.0, 36.7, 35.1, 30.0, 32.3, 31.6, 32.7, 36.0, 30.4, 30.0, 29.4, 27.2, 34.8, 36.4, 32.1, 31.6, 31.2, 24.0], "ytd": {"tot": [64.7, 57.6], "off": [34.6, 26.9], "exp": [30.1, 30.7]}, "fonteSerie": "IQVIA Analítico Bandeira mês a mês até Out/26 e edição 202611 em Nov/26 (Repelentes, R$ CPP); Exposis = Total SCJ − OFF!", "gScj": 19.9, "gCat": 6.8, "ytdFonte": "YTD Jan–Nov: Jan–Out (edição 202610) + Nov (edição 202611), exports IQVIA Análise Bandeira × Ano Anterior, R$ CPP, Repelentes"}};
var SHARE_IQ_MES = ["Jan/25", "Fev/25", "Mar/25", "Abr/25", "Mai/25", "Jun/25", "Jul/25", "Ago/25", "Set/25", "Out/25", "Nov/25", "Dez/25", "Jan/26", "Fev/26", "Mar/26", "Abr/26", "Mai/26", "Jun/26", "Jul/26", "Ago/26", "Set/26", "Out/26", "Nov/26"];
/* Mercado Nielsen por marca no One Page (Jan–Out/26 vs Jan–Out/25, % valor, mercado da região do cliente) */
var NQ_MERC = {"saojoao":{"mk":"Farma Sul","cat":[79.6,89.2],"scj":[29.9,32.9],"part":[37.6,36.9],"marcas":[["XÔ INSETO",20.48,5.5,21.8,25.7],["OFF",19.86,-5.2,23.5,25.0],["EXPOSIS",10.06,-15.9,13.4,12.6],["REPELEX",5.88,-10.4,7.4,7.4],["SBP",2.03,-29.6,3.2,2.6],["OUTRAS (inclui Moskitoff, Above, OAZ…)",21.26,-22.5,30.7,26.7]]},"nissei":{"mk":"INFC PR","cat":[32.0,34.7],"scj":[12.7,13.3],"part":[39.6,38.3],"marcas":[["XÔ INSETO",9.96,14.9,25.0,31.1],["OFF",8.14,5.8,22.2,25.4],["EXPOSIS",4.55,-18.2,16.0,14.2],["REPELEX",2.13,-8.6,6.7,6.6],["SBP",0.82,-31.2,3.5,2.6],["OUTRAS (inclui Moskitoff, Above, OAZ…)",6.42,-30.3,26.6,20.0]]},"panvel":{"mk":"Farma Sul","cat":[79.6,89.2],"scj":[29.9,32.9],"part":[37.6,36.9],"marcas":[["XÔ INSETO",20.48,5.5,21.8,25.7],["OFF",19.86,-5.2,23.5,25.0],["EXPOSIS",10.06,-15.9,13.4,12.6],["REPELEX",5.88,-10.4,7.4,7.4],["SBP",2.03,-29.6,3.2,2.6],["OUTRAS (inclui Moskitoff, Above, OAZ…)",21.26,-22.5,30.7,26.7]]},"clamed":{"mk":"INFC SC","cat":[25.4,29.2],"scj":[9.5,10.4],"part":[37.6,35.5],"marcas":[["OFF",6.22,-10.1,23.7,24.5],["XÔ INSETO",5.0,-20.8,21.6,19.7],["EXPOSIS",3.31,-3.5,11.8,13.1],["REPELEX",1.46,-14.5,5.9,5.8],["SBP",0.48,-29.5,2.4,1.9],["OUTRAS (inclui Moskitoff, Above, OAZ…)",8.88,-12.0,34.6,35.0]]},"araujo":{"mk":"INFC MG","cat":[45.9,45.1],"scj":[21.8,20.4],"part":[47.5,45.2],"marcas":[["XÔ INSETO",12.97,4.3,27.6,28.3],["OFF",11.8,8.5,24.1,25.7],["EXPOSIS",9.98,4.9,21.1,21.7],["REPELEX",1.91,-6.7,4.5,4.2],["SBP",1.7,-25.8,5.1,3.7],["OUTRAS (inclui Moskitoff, Above, OAZ…)",7.53,-5.7,17.7,16.4]]},"_br":{"mk":"T.BR Farma","cat":[447.7,493.5],"scj":[215.3,229.9],"part":[48.1,46.6],"marcas":[["OFF",138.77,1.5,27.7,31.0],["XÔ INSETO",119.27,1.4,23.8,26.6],["EXPOSIS",76.56,-17.8,18.9,17.1],["REPELEX",22.64,-20.5,5.8,5.1],["SBP",15.58,-32.8,4.7,3.5],["OUTRAS (inclui Moskitoff, Above, OAZ…)",74.86,-20.6,19.1,16.7]]}};
var op1MercPer = 'cal';
var OP1_MERC_PER_FIXO = {cal:{t:'Jan–Out/26 (ano-calendário)', c:'Jan–Out/26 vs Jan–Out/25', a:['Jan/26','Out/26'], p:['Jan/25','Out/25']},
  fy27:{t:'FY27 · Jul–Out/26', c:'Jul–Out/26 vs Jul–Out/25', a:['Jul/26','Out/26'], p:['Jul/25','Out/25']},
  mes:{t:'Out/26 (mês)', c:'Out/26 vs Out/25', a:['Out/26','Out/26'], p:['Out/25','Out/25']},
  mat:{t:'Últimos 12 meses (Nov/25–Out/26)', c:'Nov/25–Out/26 vs Nov/24–Out/25', a:['Nov/25','Out/26'], p:['Nov/24','Out/25']},
  fy26:{t:'FY26 · Jul/25–Jun/26', c:'Jul/25–Jun/26 vs Jul/24–Jun/25', a:['Jul/25','Jun/26'], p:['Jul/24','Jun/25']}};
/* períodos montados do último mês de NQ_PR.meses (base Nielsen do dashboard); OP1_MERC_PER_FIXO só se a base faltar */
function op1MercPers(){ var MM=(typeof NQ_PR!=='undefined'&&NQ_PR&&NQ_PR.meses)||[], u=MM[MM.length-1]; if(!u) return OP1_MERC_PER_FIXO;
  var MS=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'], q=u.split('/'), mi=MS.indexOf(q[0]), a=+q[1]; if(mi<0||!a) return OP1_MERC_PER_FIXO;
  var L=function(m,y){ while(m<0){ m+=12; y--; } return MS[m]+'/'+y; }, U=MS[mi], uA=L(mi,a-1), f=mi>=6?a:a-1, m12=L(mi-11,a), m12A=L(mi-11,a-1);
  return {cal:{t:'Jan–'+U+'/'+a+' (ano-calendário)', c:'Jan–'+U+'/'+a+' vs Jan–'+U+'/'+(a-1), a:['Jan/'+a,u], p:['Jan/'+(a-1),uA]},
    fy:{t:'FY'+(f+1)+' · Jul–'+U+'/'+a, c:'Jul/'+f+'–'+u+' vs Jul/'+(f-1)+'–'+uA, a:['Jul/'+f,u], p:['Jul/'+(f-1),uA]},
    mes:{t:u+' (mês)', c:u+' vs '+uA, a:[u,u], p:[uA,uA]},
    mat:{t:'Últimos 12 meses ('+m12+'–'+u+')', c:m12+'–'+u+' vs '+m12A+'–'+uA, a:[m12,u], p:[m12A,uA]},
    fyAnt:{t:'FY'+f+' · Jul/'+(f-1)+'–Jun/'+f, c:'Jul/'+(f-1)+'–Jun/'+f+' vs Jul/'+(f-2)+'–Jun/'+(f-1), a:['Jul/'+(f-1),'Jun/'+f], p:['Jul/'+(f-2),'Jun/'+(f-1)]}}; }
function op1MercSet(v){ op1MercPer = v; if(typeof op1Render==='function') op1Render(); }
function op1MercTab(mk, per){
  var d = NQ_PR.mk[mk]; if(!d) return null; var M = NQ_PR.meses, PS = op1MercPers(), P = PS[per] || PS.cal;
  var rg = function(x){ var i0=M.indexOf(x[0]), i1=M.indexOf(x[1]), r=[]; for(var i=i0;i<=i1 && i0>=0;i++) r.push(i); return r; }, A = rg(P.a), B = rg(P.p);
  var sv = function(b, I){ return I.reduce(function(s,i){ return s+((d[b]&&d[b].v[i])||0); },0); };
  var T6 = sv('TOTAL MERCADO',A), T5 = sv('TOTAL MERCADO',B);
  var LB = {'OFF!':'OFF','EXPOSIS':'EXPOSIS','XO INSETO':'XÔ INSETO','SUPER REPELEX':'REPELEX','SBP':'SBP','ALL OTHERS CAMP':'OUTRAS (inclui Moskitoff, Above, OAZ…)'};
  var rows = Object.keys(d).filter(function(b){ return b!=='TOTAL MERCADO'; }).map(function(b){ var x=sv(b,A), y=sv(b,B); return [LB[b]||b, x, y>0?(x/y-1)*100:null, T5>0?y/T5*100:0, T6>0?x/T6*100:0]; });
  rows.sort(function(r,s){ return (/^OUTRAS/.test(r[0])?1:0)-(/^OUTRAS/.test(s[0])?1:0) || s[1]-r[1]; });
  var s6 = sv('OFF!',A)+sv('EXPOSIS',A), s5 = sv('OFF!',B)+sv('EXPOSIS',B);
  return {mk:mk, cat:[T6,T5], scj:[s6,s5], part:[T6>0?s6/T6*100:0, T5>0?s5/T5*100:0], marcas:rows, per:P};
}
function op1MercHtml(cli){
  if(!NQ_MERC[cli] || typeof NQ_PR==='undefined') return '';
  var M = op1MercTab(NQ_MERC[cli].mk, op1MercPer), BR = op1MercTab('T.BR Farma', op1MercPer); if(!M) return '';
  var v = function(a){ return a[1]>0 ? (a[0]/a[1]-1)*100 : null; }, sg = function(x,dd){ return x==null?'—':(x>=0?'+':'−')+op1Num(Math.abs(x),dd==null?1:dd); };
  var cor = function(x){ return x==null?OP1_C.mut:(x>=0?OP1_C.pos:OP1_C.neg); };
  var card = function(tag, var_, val, sub, extra){ return '<div class="card op1-card" style="padding:12px 14px;"><div style="font-size:10px;font-weight:800;color:#2E2A6B;letter-spacing:.04em;">'+tag+'</div>'
    +'<div style="display:flex;justify-content:space-between;align-items:baseline;margin-top:6px;"><span style="font-size:24px;font-weight:800;color:'+cor(var_)+';">'+sg(var_)+'%</span><span style="font-size:13px;font-weight:700;color:#0D1B2E;">R$ '+op1Num(val,1)+' mi</span></div>'
    +'<div style="font-size:10.5px;color:#64748B;margin-top:4px;">'+sub+'</div>'+(extra?'<div style="font-size:10.5px;font-weight:700;color:#059669;margin-top:2px;">'+extra+'</div>':'')+'</div>'; };
  var dP = M.part[0]-M.part[1], P = M.per;
  var PS = op1MercPers(), opts = Object.keys(PS).map(function(k){ return '<option value="'+k+'"'+(k===op1MercPer?' selected':'')+'>'+PS[k].t+'</option>'; }).join('');
  var h = op1Sec('Mercado Nielsen – '+M.mk+' ('+P.c+')');
  h += '<div style="display:flex;align-items:center;gap:8px;margin:-2px 0 10px;"><span style="font-size:10px;font-weight:800;color:#64748B;letter-spacing:.06em;">📅 PERÍODO</span>'
     + '<select onchange="op1MercSet(this.value)" style="font-size:12px;font-weight:600;padding:5px 10px;border-radius:6px;border:1px solid rgba(29,111,168,0.45);background:#fff;color:#0D1B2E;cursor:pointer;">'+opts+'</select>'
     + '<span style="font-size:10.5px;color:#64748B;">'+P.c+' · vale para os cards e a tabela de marcas desta seção</span></div>';
  h += '<div class="op1-row" style="grid-template-columns:repeat(3,1fr);">'
     + card('CATEGORIA REPELENTE · '+M.mk.toUpperCase(), v(M.cat), M.cat[0], 'vs R$ '+op1Num(M.cat[1],1)+' mi no ano anterior ('+sg(M.cat[0]-M.cat[1])+' mi)')
     + card('OFF + EXPOSIS · '+M.mk.toUpperCase(), v(M.scj), M.scj[0], 'vs R$ '+op1Num(M.scj[1],1)+' mi no ano anterior ('+sg(M.scj[0]-M.scj[1])+' mi)', 'Participação '+op1Num(M.part[0],1)+'% ('+sg(dP)+' p.p.)')
     + card('CATEGORIA REPELENTE · BR FARMA', v(BR.cat), BR.cat[0], 'vs R$ '+op1Num(BR.cat[1],1)+' mi no ano anterior ('+sg(BR.cat[0]-BR.cat[1])+' mi)') + '</div>';
  var mx = Math.max.apply(null, M.marcas.map(function(r){ return r[1]; }))||1, mp = Math.max.apply(null, M.marcas.map(function(r){ return Math.abs(r[4]-r[3]); }))||1;
  var th='padding:6px 8px;font-size:10px;font-weight:700;color:#64748B;border-bottom:1.5px solid rgba(94,153,208,0.35);text-align:left;', td='padding:6px 8px;font-size:11.5px;border-bottom:0.5px solid #E2E8F0;';
  h += '<div class="card op1-card"><div style="font-size:12px;font-weight:800;color:#2E2A6B;margin-bottom:6px;">Marcas em '+M.mk+' – faturamento, variação e share de mercado ('+P.c+')</div><div style="overflow:auto;"><table style="width:100%;border-collapse:collapse;"><thead><tr>'
     + '<th style="'+th+'">Marca</th><th style="'+th+'">Faturamento '+P.a[0]+(P.a[0]!==P.a[1]?'–'+P.a[1]:'')+' (R$ mi)</th><th style="'+th+'text-align:right;">Var. faturamento</th><th style="'+th+'text-align:center;">Share de mercado (ano ant. → atual)</th><th style="'+th+'">Var. share (p.p.)</th></tr></thead><tbody>'
     + M.marcas.map(function(r){ var scj = r[0]==='OFF'||r[0]==='EXPOSIS', dp = r[4]-r[3];
         return '<tr style="'+(scj?'background:rgba(46,42,107,0.06);':'')+'"><td style="'+td+'font-weight:'+(scj?'800':'600')+';color:#0D1B2E;">'+r[0]+'</td>'
           + '<td style="'+td+'"><div style="display:flex;align-items:center;gap:8px;"><span style="display:inline-block;height:12px;width:'+Math.max(2,Math.round(r[1]/mx*220))+'px;background:'+(r[0]==='OFF'?'#2E2A6B':r[0]==='EXPOSIS'?'#7C3AED':'#CBD5E1')+';border-radius:2px;"></span><b>R$ '+op1Num(r[1],1)+' mi</b></div></td>'
           + '<td style="'+td+'text-align:right;font-weight:700;color:'+cor(r[2])+';">'+sg(r[2])+'</td><td style="'+td+'text-align:center;">'+op1Num(r[3],1)+'% → '+op1Num(r[4],1)+'%</td>'
           + '<td style="'+td+'"><div style="display:flex;align-items:center;gap:6px;"><div style="width:120px;position:relative;height:12px;"><span style="position:absolute;left:60px;top:0;bottom:0;border-left:1px solid #94A3B8;"></span><span style="position:absolute;top:1px;height:10px;'+(dp>=0?'left:60px;':'right:60px;')+'width:'+Math.round(Math.abs(dp)/mp*58)+'px;background:'+(dp>=0?'#16A34A':'#DC2626')+';"></span></div><b style="color:'+cor(dp)+';">'+sg(dp)+'</b></div></td></tr>'; }).join('')
     + '</tbody></table></div></div>';
  var S = M.marcas.filter(function(r){ return !/^OUTRAS/.test(r[0]); }).map(function(r){ return [r[0], r[4]-r[3]]; }).sort(function(a,b){ return b[1]-a[1]; });
  var neg = S.filter(function(x){ return x[1]<0; }).slice(-2).reverse();
  h += op1Box('<b>'+S[0][0]+'</b> é quem mais ganha share em '+M.mk+' ('+sg(S[0][1])+' p.p., '+P.c+')'+(neg.length?'; '+neg.map(function(x){ return '<b>'+x[0]+'</b>'; }).join(' e ')+' '+(neg.length>1?'são quem mais perdem':'é quem mais perde')+'.':'.')
     + '<div style="font-size:10px;color:#94A3B8;margin-top:4px;">Fonte: Nielsen (base do dashboard), % valor. O Nielsen não mede rede: é o mercado da região do cliente. Moskitoff, Above e OAZ não vêm separadas nesta base (estão em Outras).</div>');
  return h;
}
var SHARE_NQ = {"saojoao": {"nome": "São João", "mkt": "Farma Sul", "onde": "no mercado Nielsen Farma Sul", "tot": [33.6, 36.5, 36.4, 40.9, 39.7, 39.6, 40.2, 39.8, 37.5, 37.0, 34.7, 34.7, 33.7, 37.1, 37.9, 39.7, 39.8, 41.9, 44.9, 40.4, 41.0, 39.5, 39.2], "off": [23.1, 24.1, 23.4, 23.2, 21.9, 22.0, 22.7, 24.6, 24.1, 24.8, 24.4, 24.0, 23.3, 24.9, 25.4, 25.7, 25.4, 24.8, 26.3, 24.5, 27.1, 26.5, 27.4], "exp": [10.5, 12.3, 13.0, 17.7, 17.9, 17.6, 17.5, 15.2, 13.3, 12.1, 10.3, 10.7, 10.3, 12.3, 12.5, 14.0, 14.4, 17.0, 18.6, 15.9, 13.9, 13.0, 11.8], "ytd": {"tot": [37.8, 36.6], "off": [25.3, 23.6], "exp": [12.5, 13.0]}, "gScj": -4.5, "gCat": -7.5, "fonteSerie": "Nielsen Farma Sul (% valor) mês a mês; Total SCJ = OFF! + Exposis. Nielsen não mede rede: é o mercado da região do cliente"}, "nissei": {"nome": "Nissei", "mkt": "INFC PR", "onde": "no mercado Nielsen INFC PR", "tot": [32.7, 37.9, 36.5, 39.9, 40.5, 45.1, 44.5, 43.0, 41.2, 44.2, 39.9, 40.1, 35.2, 41.1, 41.9, 41.2, 39.2, 37.1, 41.6, 41.0, 41.3, 39.7, 40.0], "off": [19.7, 22.4, 21.4, 21.8, 21.5, 20.0, 22.7, 24.1, 25.4, 27.6, 27.0, 26.4, 23.7, 26.5, 27.4, 25.8, 24.8, 21.6, 25.5, 23.8, 26.4, 25.5, 25.5], "exp": [13.0, 15.4, 15.0, 18.1, 19.0, 25.1, 21.8, 18.8, 15.8, 16.6, 12.9, 13.7, 11.5, 14.7, 14.5, 15.4, 14.4, 15.5, 16.1, 17.2, 14.9, 14.2, 14.5], "ytd": {"tot": [39.7, 38.4], "off": [25.4, 22.6], "exp": [14.3, 15.8]}, "gScj": -0.4, "gCat": -3.6, "fonteSerie": "Nielsen INFC PR (% valor) mês a mês; Total SCJ = OFF! + Exposis. Nielsen não mede rede: é o mercado da região do cliente"}, "panvel": {"nome": "Panvel", "mkt": "Farma Sul", "onde": "no mercado Nielsen Farma Sul", "tot": [33.6, 36.5, 36.4, 40.9, 39.7, 39.6, 40.2, 39.8, 37.5, 37.0, 34.7, 34.7, 33.7, 37.1, 37.9, 39.7, 39.8, 41.9, 44.9, 40.4, 41.0, 39.5, 39.2], "off": [23.1, 24.1, 23.4, 23.2, 21.9, 22.0, 22.7, 24.6, 24.1, 24.8, 24.4, 24.0, 23.3, 24.9, 25.4, 25.7, 25.4, 24.8, 26.3, 24.5, 27.1, 26.5, 27.4], "exp": [10.5, 12.3, 13.0, 17.7, 17.9, 17.6, 17.5, 15.2, 13.3, 12.1, 10.3, 10.7, 10.3, 12.3, 12.5, 14.0, 14.4, 17.0, 18.6, 15.9, 13.9, 13.0, 11.8], "ytd": {"tot": [37.8, 36.6], "off": [25.3, 23.6], "exp": [12.5, 13.0]}, "gScj": -4.5, "gCat": -7.5, "fonteSerie": "Nielsen Farma Sul (% valor) mês a mês; Total SCJ = OFF! + Exposis. Nielsen não mede rede: é o mercado da região do cliente"}, "clamed": {"nome": "Clamed", "mkt": "INFC SC", "onde": "no mercado Nielsen INFC SC", "tot": [33.4, 36.0, 37.0, 39.8, 37.3, 35.2, 33.9, 34.5, 33.7, 32.8, 31.3, 30.9, 34.9, 38.0, 37.3, 39.9, 39.1, 45.6, 45.0, 38.0, 37.4, 36.9, 34.5], "off": [23.1, 24.3, 24.2, 24.1, 22.8, 24.3, 23.1, 24.7, 23.1, 23.1, 22.4, 21.5, 23.5, 23.8, 24.1, 25.6, 24.9, 26.2, 25.5, 25.2, 25.9, 26.4, 24.1], "exp": [10.3, 11.6, 12.8, 15.6, 14.4, 10.9, 10.7, 9.8, 10.6, 9.7, 8.9, 9.4, 11.4, 14.2, 13.2, 14.2, 14.2, 19.4, 19.5, 12.9, 11.5, 10.5, 10.4], "ytd": {"tot": [37.1, 34.9], "off": [24.5, 23.5], "exp": [12.7, 11.4]}, "gScj": -7.1, "gCat": -12.6, "fonteSerie": "Nielsen INFC SC (% valor) mês a mês; Total SCJ = OFF! + Exposis. Nielsen não mede rede: é o mercado da região do cliente"}, "araujo": {"nome": "Araujo", "mkt": "INFC MG", "onde": "no mercado Nielsen INFC MG", "tot": [39.9, 43.7, 46.3, 47.6, 46.9, 49.3, 51.9, 47.3, 48.4, 47.9, 47.1, 46.1, 44.6, 44.9, 44.5, 48.0, 49.9, 55.9, 54.1, 51.9, 49.1, 48.6, 44.3], "off": [22.8, 23.4, 24.0, 25.8, 24.3, 25.8, 25.6, 22.6, 24.6, 25.8, 25.6, 23.3, 21.9, 25.1, 25.1, 26.0, 27.4, 30.6, 28.2, 26.8, 27.2, 27.9, 24.9], "exp": [17.2, 20.2, 22.3, 21.8, 22.5, 23.5, 26.2, 24.8, 23.8, 22.1, 21.5, 22.8, 22.6, 19.8, 19.4, 22.1, 22.5, 25.3, 25.9, 25.1, 21.9, 20.8, 19.4], "ytd": {"tot": [47.1, 45.3], "off": [25.6, 24.2], "exp": [21.5, 21.1]}, "gScj": 8.6, "gCat": 4.4, "fonteSerie": "Nielsen INFC MG (% valor) mês a mês; Total SCJ = OFF! + Exposis. Nielsen não mede rede: é o mercado da região do cliente"}};
var iqShareFonte = {};
function iqShareSet(cli, f){ iqShareFonte[cli] = f; iqShareRender(cli); }
function iqShareHtml(cli){
  var bt = function(f, t){ return '<button class="tgl" id="iqshare-b-'+f+'-'+cli+'" onclick="iqShareSet(\''+cli+'\',\''+f+'\')" style="font-size:11px;font-weight:700;padding:5px 14px;">'+t+'</button>'; };
  return '<div class="card full" id="iqshare-card-'+cli+'" style="margin-bottom:14px;">'
    +'<div class="card-header" style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;"><div><div id="iqshare-tag-'+cli+'" style="font-size:10px;font-weight:700;letter-spacing:0.1em;color:#7C3AED;margin-bottom:4px;">IQVIA · MARKET SHARE NO CLIENTE</div>'
    +'<div class="card-title" id="iqshare-t-'+cli+'" style="font-size:17px;color:#2E2A6B;"></div>'
    +'<div class="card-sub" id="iqshare-s-'+cli+'"></div></div>'
    +'<div class="toggle-group" style="display:flex;gap:4px;">'+bt('iq','IQVIA')+bt('nq','Nielsen')+'</div></div>'
    +'<div style="position:relative;height:330px;"><canvas id="iqshare-c-'+cli+'"></canvas></div>'
    +'<div id="iqshare-k-'+cli+'" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px;"></div>'
    +'<div id="iqshare-r-'+cli+'" style="margin-top:12px;background:rgba(124,58,237,0.05);border:1px solid rgba(124,58,237,0.18);border-radius:10px;padding:10px 14px;font-size:12px;color:#334155;"></div></div>';
}
function iqShareRender(cli){
  var UM = SHARE_IQ_MES[SHARE_IQ_MES.length-1], U1 = UM.split('/')[0], UA = +UM.split('/')[1], PY = 'YTD Jan–'+U1+'/'+UA+' vs Jan–'+U1+'/'+(UA-1);   /* último mês da série */
  var FN = iqShareFonte[cli] || 'iq', D = (FN==='nq' ? SHARE_NQ : SHARE_IQ)[cli], cv = document.getElementById('iqshare-c-'+cli); if(!D || !cv || typeof Chart==='undefined') return;
  ['iq','nq'].forEach(function(f){ var b=document.getElementById('iqshare-b-'+f+'-'+cli); if(b){ b.classList.toggle('active', f===FN); b.classList.toggle('blue', f===FN); } });
  var _t=document.getElementById('iqshare-t-'+cli), _s=document.getElementById('iqshare-s-'+cli), _g=document.getElementById('iqshare-tag-'+cli);
  if(_g) _g.textContent = FN==='nq' ? 'NIELSEN · MARKET SHARE NO MERCADO DA REGIÃO' : 'IQVIA · MARKET SHARE NO CLIENTE';
  if(_t) _t.textContent = FN==='nq' ? 'Share no mercado '+D.mkt+' – evolução mensal, Jan/25 a '+UM+' (Nielsen) · referência para a '+D.nome : 'Share na '+D.nome+' – evolução mensal, Jan/25 a '+UM+' (IQVIA)';
  if(_s) _s.textContent = FN==='nq' ? 'Share em valor na categoria Repelentes, mercado Nielsen '+D.mkt+' (o Nielsen não mede rede) · '+PY
                                    : 'Share em R$ (CPP) na categoria Repelentes · '+PY+(D.fonteSerie?'':' · OFF! e Exposis só Jul–Out (a edição IQVIA 202610 não traz os outros meses por marca)');
  var old = Chart.getChart ? Chart.getChart(cv) : null; if(old) old.destroy();
  var nf = function(v){ return v.toLocaleString('pt-BR',{minimumFractionDigits:1,maximumFractionDigits:1}); };
  var BLs = D.blocos || [], BL = function(i){ return BLs.indexOf(i)>=0; }, IN = function(i){ return i===0||i===4||i===12||i===16; };   /* blocos Jan–Abr e Mai–Jun: rótulo só no 1º mês */
  var vals = [].concat(D.tot, D.off, D.exp).filter(function(v){ return v!=null; });
  var yMin = Math.max(0, Math.floor((Math.min.apply(null, vals)-6)/10)*10), yMax = Math.min(100, Math.ceil((Math.max.apply(null, vals)+6)/10)*10);
  var faixas = {id:'iqfaixa', beforeDatasetsDraw:function(ch){ var c=ch.ctx, x=ch.scales.x, a=ch.chartArea, w=(x.getPixelForValue(1)-x.getPixelForValue(0))/2; c.save();
    [[0,11,'2025','rgba(148,163,184,0.10)'],[12,SHARE_IQ_MES.length-1,'2026','rgba(99,102,241,0.10)']].forEach(function(f){ var x0=x.getPixelForValue(f[0])-w, x1=x.getPixelForValue(f[1])+w;
      c.fillStyle=f[3]; c.fillRect(x0, a.top, x1-x0, a.bottom-a.top); c.fillStyle='#94A3B8'; c.font='700 13px system-ui,sans-serif'; c.textAlign='center'; c.fillText(f[2], (x0+x1)/2, a.top+16); });
    c.strokeStyle='rgba(148,163,184,0.45)'; c.beginPath(); var xs=x.getPixelForValue(11)+w; c.moveTo(xs,a.top); c.lineTo(xs,a.bottom); c.stroke(); c.restore(); }};
  var rotulos = {id:'iqlbl', afterDatasetsDraw:function(ch){ var c=ch.ctx; c.save(); c.font='700 9.5px system-ui,sans-serif'; c.textAlign='center';
    ch.data.datasets.forEach(function(ds,di){ var m=ch.getDatasetMeta(di); if(m.hidden) return; var last=null;
      m.data.forEach(function(p,i){ var v=ds.data[i]; if(v==null) return; last=p; if(di>0 && BL(i) && !IN(i)) return; c.fillStyle=ds.borderColor; c.fillText(nf(v), p.x, p.y+(di===0?-9:(di===1?15:-9))); });
      if(last){ c.textAlign='left'; c.font='700 11px system-ui,sans-serif'; c.fillText(ds.label, last.x+12, last.y+4); c.textAlign='center'; c.font='700 9.5px system-ui,sans-serif'; } }); c.restore(); }};
  new Chart(cv, {type:'line', data:{labels:SHARE_IQ_MES, datasets:[
      {label:'Total SCJ', data:D.tot, borderColor:'#2E2A6B', backgroundColor:'#fff', borderWidth:3.5, pointRadius:3.5, pointBorderWidth:2, tension:0.4, spanGaps:true},
      {label:'OFF!', data:D.off, borderColor:'#F59E0B', backgroundColor:'#fff', borderWidth:3, pointRadius:function(c){ return BL(c.dataIndex)&&!IN(c.dataIndex)?0:3.5; }, pointBorderWidth:2, tension:0.4, spanGaps:false, segment:{borderDash:function(c){ return (BL(c.p0DataIndex)&&BL(c.p1DataIndex))?[6,5]:undefined; }}},
      {label:'Exposis', data:D.exp, borderColor:'#7C3AED', backgroundColor:'#fff', borderWidth:3, pointRadius:function(c){ return BL(c.dataIndex)&&!IN(c.dataIndex)?0:3.5; }, pointBorderWidth:2, tension:0.4, spanGaps:false, segment:{borderDash:function(c){ return (BL(c.p0DataIndex)&&BL(c.p1DataIndex))?[6,5]:undefined; }}}]},
    options:{responsive:true, maintainAspectRatio:false, animation:false, layout:{padding:{right:70, top:8}},
      plugins:{legend:{display:false}, tooltip:{callbacks:{label:function(c){ return c.dataset.label+': '+(c.raw==null?'sem dado':nf(c.raw)+'%'+((c.datasetIndex>0&&BL(c.dataIndex))?' (média '+((c.dataIndex%12)<4?'Jan–Abr':'Mai–Jun')+')':'')); }}}},
      scales:{x:{grid:{display:false}, ticks:{font:{size:10}, color:'#64748B', callback:function(v,i){ return SHARE_IQ_MES[i].split('/')[0]; }}},
              y:{min:yMin, max:yMax, ticks:{stepSize:10, font:{size:10}, color:'#64748B', callback:function(v){ return v+'%'; }}, grid:{color:'rgba(148,163,184,0.18)'}}}},
    plugins:[faixas, rotulos]});
  var f = function(v){ return v==null ? 'n/d' : nf(v)+'%'; };
  var pp = function(a){ if(a[0]==null||a[1]==null) return ''; var d=a[0]-a[1]; return '<b style="color:'+(d>=0?'#059669':'#DC2626')+'">'+(d>=0?'+':'−')+nf(Math.abs(d))+' p.p.</b>'; };
  var tile = function(t, cor, a){ return '<div style="border:1px solid #E2E8F0;border-radius:12px;padding:10px 14px;box-shadow:0 1px 4px rgba(15,23,42,0.06);"><div style="display:inline-block;background:'+cor+';color:#fff;font-size:10.5px;font-weight:800;border-radius:7px;padding:4px 16px;letter-spacing:.03em;">'+t+' · YTD '+UM.toUpperCase()+'</div>'
    +'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px;"><span style="font-size:26px;font-weight:800;color:'+cor+';">'+f(a[0])+'</span><span style="font-size:11px;color:#475569;text-align:left;">vs '+f(a[1])+' em '+U1+'/'+(UA-1)+'<br>'+pp(a)+'</span></div></div>'; };
  var k = document.getElementById('iqshare-k-'+cli); if(k) k.innerHTML = tile('TOTAL SCJ','#2E2A6B',D.ytd.tot) + tile('OFF!','#F59E0B',D.ytd.off) + tile('EXPOSIS','#7C3AED',D.ytd.exp);
  var d = function(a){ return (a[0]!=null&&a[1]!=null) ? a[0]-a[1] : null; }, dO=d(D.ytd.off), dE=d(D.ytd.exp);
  var frase1 = (dO==null||dE==null) ? '' : (Math.abs(dO-dE)<0.5 ? 'OFF! ('+pp(D.ytd.off)+') e Exposis ('+pp(D.ytd.exp)+') andam juntos.' :
     (dO>dE ? 'OFF! '+(dO>=0?(dO+dE>=0?'puxa o ganho':'segura o share'):'perde menos')+' ('+pp(D.ytd.off)+'); Exposis '+(Math.abs(dE)<1.5?'fica lateral':(dE>=0?'também ganha':'perde'))+' ('+pp(D.ytd.exp)+').'
            : 'Exposis '+(dE>=0?(dO+dE>=0?'puxa o ganho':'segura o share'):'perde menos')+' ('+pp(D.ytd.exp)+'); OFF! '+(Math.abs(dO)<1.5?'fica lateral':(dO>=0?'também ganha':'perde'))+' ('+pp(D.ytd.off)+').'));
  var g = function(v){ return '<b style="color:'+(v>=0?'#059669':'#DC2626')+'">'+(v>=0?'+':'−')+nf(Math.abs(v))+'%</b>'; }, dT = d(D.ytd.tot);
  var frase2 = (D.gScj==null) ? '' : ((dT!=null&&dT>=0) ? 'O ganho vem dos concorrentes' : (D.gScj>=0 ? 'SCJ cresce menos que a categoria' : 'A perda vai para os concorrentes'))+': SCJ '+g(D.gScj)+' em R$ '+(D.onde||('na '+D.nome))+', categoria '+g(D.gCat)+' (YTD Jan–'+U1+').';
  var r = document.getElementById('iqshare-r-'+cli);
  if(r) r.innerHTML = frase1 + '<br>' + frase2 + (D.fonteSerie ? '<div style="font-size:10px;color:#94A3B8;margin-top:4px;">'+D.fonteSerie+'.</div>' : '');
}
function iqShareMontar(){
  var A = {saojoao:'ed-atrib-slot-sj', nissei:'ed-atrib-slot-nissei', clamed:'ed-atrib-slot-clamed', panvel:'ed-atrib-slot-panvel', araujo:'acum-slot-araujo'};
  Object.keys(A).forEach(function(cli){ var s=document.getElementById(A[cli]); if(!s || document.getElementById('iqshare-card-'+cli)) return;
    var w=document.createElement('div'); w.innerHTML=iqShareHtml(cli); s.parentNode.insertBefore(w.firstChild, s); });
}
/* share só no One Page: iqShareMontar não é mais chamado na visão detalhada */
var OP1_COB_CLIS = ['saojoao','nissei','panvel','clamed','araujo'];
var OP1_COB_FONTE = {saojoao:{arr:['SJ_COBERTURA'], car:['SJC_COBERTURA'], ref:'01/01/27'}, nissei:{arr:['NS_COBERTURA'], ref:'01/01/27'}, panvel:{arr:['PV_COBERTURA'], ref:'30/12/26'}, clamed:{arr:['CL_COBERTURA'], ref:'Dez/26 até 16/12'}, araujo:{arr:['ARA_COBERTURA'], ref:'29/05/26 (venda Mai/26)'}};
var OP1_COB_COR = {'OFF!':'#1D4ED8', 'EXPOSIS':'#14B8A6', 'RAID':'#F59E0B', 'GLADE':'#A855F7', 'LYSOFORM':'#EC4899', 'PATO':'#84CC16'};
function op1CobSrc(X){
  if(OP1_COB_CLIS.indexOf(X.cli)<0) return null;
  var F = OP1_COB_FONTE[X.cli]; if(!F) return null;
  var nomes = F.arr.slice();
  if(X.cli==='saojoao'){ nomes = X.sub==='caroline' ? F.car : X.sub==='isadora' ? F.arr : F.arr.concat(F.car); }
  var L = []; nomes.forEach(function(n){ var a=op1G(n); if(a && a.length) L=L.concat(a); });
  if(!L.length) return null;
  var it = L.map(function(c){
    var lojas=+c.lojas||0, tot=+c.total||0, est=+c.estoque||0, cd=+(c.estoqueCD!=null?c.estoqueCD:((c.cdEDS||0)+(c.cdPRN||0)))||0;
    var g = c.giro30!=null ? +c.giro30 : (c.vendaRef!=null ? +c.vendaRef : null);
    var pct = tot>0 ? lojas/tot*100 : 0, dd = g>0 ? g/30 : 0;
    var marca = (c.marca||'').toUpperCase()==='OFF' ? 'OFF!' : (c.marca||'');
    return {n:c.sku, m:marca, lojas:lojas, tot:tot, sem:Math.max(0,tot-lojas), pct:pct, est:est, cd:cd, g:g, unL:lojas>0?est/lojas:0,
            doh:dd>0?est/dd:null, dohCD:dd>0?(est+cd)/dd:null, dsv:c.diasSemVendaMed!=null?+c.diasSemVendaMed:null, ativo:(g>0)||lojas>=20};
  });
  if(X.cli==='araujo' && X.sub && X.sub!=='total'){ it = it.filter(function(x){ var p = x.m==='OFF!' || x.m==='EXPOSIS'; return X.sub==='perfumaria' ? p : !p; }); }
  if(X.cli==='nissei' && X.sub && X.sub!=='total'){ var kp = X.sub==='andre' ? ['OFF!','EXPOSIS'] : X.sub==='edmar' ? ['RAID','LYSOFORM'] : null; if(kp) it = it.filter(function(x){ return kp.indexOf(x.m)>=0; }); }
  var temGiro = it.some(function(x){ return x.g!=null; }), temDsv = it.some(function(x){ return x.dsv!=null; });
  return {it:it, ref:F.ref, temGiro:temGiro, modo: temGiro ? 'doh' : temDsv ? 'dsv' : 'unl', vendaLbl:'venda 30d'};
}
function op1CobAcao(x, modo){
  if(!x.ativo) return ['Sem giro: avaliar descontinuar', OP1_C.mut];
  if(x.pct<50) return x.cd>=x.sem ? ['Positivar: '+op1Num(x.sem)+' lojas sem · CD tem '+op1Num(x.cd)+' un para abastecer', OP1_C.neg]
                : x.cd>0 ? ['Positivar: '+op1Num(x.sem)+' lojas sem · CD só tem '+op1Num(x.cd)+' un, pedir reposição', OP1_C.neg]
                : ['Positivar: '+op1Num(x.sem)+' lojas sem · CD zerado, pedir reposição', OP1_C.neg];
  if(x.pct<90) return ['Ampliar distribuição: '+op1Num(x.sem)+' lojas sem', OP1_C.or];
  if(x.doh!=null && x.doh<30) return ['Risco de ruptura: repor', OP1_C.neg];
  if(x.doh!=null && x.doh>180) return ['Excesso em loja: segurar reposição, ação de sell-out', '#B45309'];
  if(modo==='dsv' && x.dsv!=null && x.dsv>120) return ['Parado em loja ('+op1Num(x.dsv)+' dias sem venda): ação de sell-out', '#B45309'];
  return ['OK', OP1_C.pos];
}
/* mapa de ação: 4 quadros com os SKUs agrupados pelo que fazer */
function op1CobGrupo(x, modo){
  if(x.pct<50) return 'pos';
  if(x.pct<90) return 'amp';
  if((x.doh!=null && x.doh>180) || (modo==='dsv' && x.dsv!=null && x.dsv>120)) return 'exc';
  return 'ok';
}
function op1CobMapa(A, S){
  var G = {
    pos:{t:'Positivar', d:'em menos de 50% das lojas', c:OP1_C.neg, bg:'rgba(220,38,38,0.06)', it:[]},
    amp:{t:'Ampliar distribuição', d:'entre 50% e 90% das lojas', c:OP1_C.or, bg:'rgba(245,158,11,0.07)', it:[]},
    exc:{t:S.modo==='dsv'?'Parado em loja':'Excesso em loja', d:S.modo==='dsv'?'≥ 90% das lojas e mais de 120 dias sem venda':'≥ 90% das lojas e mais de 180 dias de estoque', c:'#B45309', bg:'rgba(180,83,9,0.06)', it:[]},
    ok:{t:'Saudável', d:'em 90% ou mais das lojas', c:OP1_C.pos, bg:'rgba(5,150,105,0.06)', it:[]}
  };
  A.forEach(function(x){ G[op1CobGrupo(x, S.modo)].it.push(x); });
  var box = function(k){
    var g=G[k], sem=g.it.reduce(function(s,x){ return s+x.sem; },0), est=g.it.reduce(function(s,x){ return s+x.est; },0), cd=g.it.reduce(function(s,x){ return s+x.cd; },0);
    var lista = g.it.slice(0,6).map(function(x){
      var extra = k==='exc' ? (S.modo==='dsv' ? op1Num(x.dsv)+' d s/ venda' : op1Num(x.doh)+' dias') : op1Num(x.sem)+' sem';
      return '<div style="display:grid;grid-template-columns:minmax(0,1fr) 54px 46px;gap:6px;align-items:center;font-size:10px;padding:2px 0;">'
        + '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:#0D1B2E;" title="'+x.n.replace(/"/g,'&quot;')+'"><b style="color:'+(OP1_COB_COR[x.m]||'#64748B')+'">●</b> '+x.n+'</span>'
        + '<span style="display:flex;align-items:center;gap:3px;"><span style="flex:1;height:6px;border-radius:3px;background:#E2E8F0;overflow:hidden;"><span style="display:block;width:'+Math.min(100,x.pct).toFixed(0)+'%;height:100%;background:'+g.c+';"></span></span></span>'
        + '<span style="text-align:right;font-weight:700;color:'+g.c+';">'+op1Num(x.pct,0)+'%</span>'
        + '</div><div style="font-size:8.5px;color:#64748B;margin:-2px 0 3px 12px;">'+extra+(k==='pos'?(x.cd>0?' · CD '+op1Num(x.cd)+' un':' · CD zerado'):'')+'</div>';
    }).join('');
    var mais = g.it.length>6 ? '<div style="font-size:9px;color:#64748B;margin-top:2px;">+ '+(g.it.length-6)+' SKUs na tabela abaixo</div>' : '';
    var resumo = k==='pos'||k==='amp' ? op1Num(sem)+' vagas SKU × loja' : k==='exc' ? op1Num(est)+' un em loja · '+op1Num(cd)+' no CD' : op1Num(est)+' un em loja';
    return '<div style="border:1px solid '+g.c+'55;border-top:4px solid '+g.c+';border-radius:10px;background:'+g.bg+';padding:10px 12px;min-width:0;">'
      + '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;"><div><div style="font-size:12px;font-weight:800;color:'+g.c+';">'+g.t+'</div><div style="font-size:9px;color:#64748B;">'+g.d+'</div></div>'
      + '<div style="text-align:right;"><div style="font-size:22px;font-weight:800;color:'+g.c+';line-height:1;">'+g.it.length+'</div><div style="font-size:8.5px;color:#64748B;">SKUs</div></div></div>'
      + '<div style="font-size:9.5px;font-weight:700;color:#334155;margin:4px 0 6px;">'+resumo+'</div>'
      + (lista || '<div style="font-size:10px;color:#64748B;">Nenhum SKU.</div>') + mais + '</div>';
  };
  return '<div class="card op1-card"><div class="op1-ct">Mapa de ação <span>(SKUs agrupados pelo que fazer · maiores primeiro)</span></div>'
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">'+box('pos')+box('amp')+box('exc')+box('ok')+'</div></div>';
}
function op1CobHtml(X, S){
  var EM = window.estMarcaOp1 ? window.estMarcaOp1(X, S.it) : {html:'', nome:'', ok:function(){ return true; }};   /* filtro de marca que soma, igual ao CPFR (bloco EST_MARCA) */
  var A = S.it.filter(function(x){ return x.ativo && EM.ok(x); });
  var fora = S.it.filter(function(x){ return !x.ativo && EM.ok(x); });
  A.sort(function(a,b){ return (b.g||0)-(a.g||0) || b.est-a.est; });
  var tLoj = A.reduce(function(s,x){ return s+x.lojas; },0), dsvM = tLoj ? A.reduce(function(s,x){ return s+(x.dsv||0)*x.lojas; },0)/tLoj : null;
  S.A = A;
  var sg = A.reduce(function(s,x){ return s+(x.g||0); },0);
  var cobPond = sg>0 ? A.reduce(function(s,x){ return s+x.pct*(x.g||0); },0)/sg : (A.length ? A.reduce(function(s,x){ return s+x.pct; },0)/A.length : null);
  var n90 = A.filter(function(x){ return x.pct>=90; }).length, n50 = A.filter(function(x){ return x.pct<50; });
  var vagas = A.reduce(function(s,x){ return s+x.sem; },0), poss = A.reduce(function(s,x){ return s+x.tot; },0);
  var tE = A.reduce(function(s,x){ return s+x.est; },0), tCD = A.reduce(function(s,x){ return s+x.cd; },0);
  var dohL = sg>0 ? tE/(sg/30) : null, dohC = sg>0 ? (tE+tCD)/(sg/30) : null;
  var corPct = function(p){ return p>=90 ? OP1_C.pos : p>=50 ? OP1_C.or : OP1_C.neg; };
  var h = op1Sec('Estoque e Cobertura por loja – posição '+S.ref);
  h += EM.html;
  var tile = function(l, v, c, s){ return '<div class="op1-mb"><div class="op1-ml">'+l+'</div><div class="op1-mv" style="color:'+c+'">'+v+'</div><div class="op1-ms">'+s+'</div></div>'; };
  h += '<div class="op1-row" style="grid-template-columns:repeat(5,1fr);">'
     + tile('Cobertura média', cobPond==null?'n/d':op1Num(cobPond,1)+'%', cobPond==null?OP1_C.mut:corPct(cobPond), 'das lojas com estoque · '+(sg>0?'ponderada pela '+S.vendaLbl:'média dos SKUs ativos'))
     + tile('SKUs em ≥ 90% das lojas', n90+' de '+A.length, n90>=A.length*0.7?OP1_C.pos:n90>=A.length*0.3?OP1_C.or:OP1_C.neg, n90?'SKUs ativos bem distribuídos':'nenhum SKU ativo bem distribuído')
     + tile('SKUs abaixo de 50%', String(n50.length), n50.length?OP1_C.neg:OP1_C.pos, n50.length?'precisam de positivação':'nenhum SKU mal distribuído')
     + tile('Lojas sem o SKU', op1Num(vagas), vagas?OP1_C.or:OP1_C.pos, 'vagas SKU × loja · '+(poss?op1Num(vagas/poss*100,1):'0')+'% do possível')
     + (S.modo==='doh' ? tile('Dias de estoque em loja', dohL==null?'n/d':op1Num(dohL)+' dias', OP1_C.navy, dohC==null?'':'com CD: '+op1Num(dohC)+' dias · '+S.vendaLbl+' '+op1Num(sg)+' un')
        : S.modo==='dsv' ? tile('Dias sem venda (média)', dsvM==null?'n/d':op1Num(dsvM)+' dias', OP1_C.navy, 'média por loja com estoque · estoque loja '+op1Num(tE)+' un · CD '+op1Num(tCD)+' un')
        : tile('Estoque em loja', op1Num(tE)+' un', OP1_C.navy, 'CD '+op1Num(tCD)+' un · '+op1Num(tLoj?tE/tLoj:0,1)+' un por loja com estoque'))
     + '</div>';
  var NB = Math.min(25, A.length), hb = Math.max(260, NB*21+50);
  h += '<div class="op1-row" style="grid-template-columns:1.1fr 1fr;align-items:start;">'
     + '<div class="card op1-card"><div class="op1-ct">Cobertura por SKU <span>(% das '+op1Num(A.length?A[0].tot:0)+' lojas com estoque · '+(A.length>NB?NB+' SKUs de maior '+(S.modo==='doh'?S.vendaLbl:'estoque')+'; todos na tabela':'ordem = '+(S.modo==='doh'?S.vendaLbl:'estoque em loja'))+')</span></div><div style="position:relative;height:'+hb+'px;"><canvas id="op1-cob-bar"></canvas></div>'
       + '<div style="display:flex;gap:12px;justify-content:center;font-size:9.5px;color:#475569;margin-top:4px;"><span><b style="color:'+OP1_C.pos+'">■</b> ≥ 90%</span><span><b style="color:'+OP1_C.or+'">■</b> 50–90%</span><span><b style="color:'+OP1_C.neg+'">■</b> &lt; 50%</span></div></div>'
     + op1CobMapa(A, S)
     + '</div>';
  var th = 'padding:6px 8px;font-size:9.5px;font-weight:700;color:#475569;text-align:right;border-bottom:1px solid rgba(94,153,208,0.35);white-space:nowrap;background:#F1F5F9;position:sticky;top:0;';
  var td = 'padding:5px 8px;font-size:10.5px;color:#0D1B2E;text-align:right;border-bottom:1px solid rgba(148,163,184,0.18);white-space:nowrap;';
  var t = '<table style="width:100%;border-collapse:collapse;"><thead><tr><th style="'+th+'text-align:left;">SKU</th><th style="'+th+'">Lojas c/ estoque</th><th style="'+th+'">% lojas</th><th style="'+th+'">Lojas sem</th><th style="'+th+'">Estoque loja</th><th style="'+th+'">Un/loja</th><th style="'+th+'">Estoque CD</th>'
    + (S.modo==='doh' ? '<th style="'+th+'">'+(S.vendaLbl==='venda 30d'?'Venda 30d':'Venda mês ref.')+'</th><th style="'+th+'">Dias loja</th><th style="'+th+'">Dias c/ CD</th>' : S.modo==='dsv' ? '<th style="'+th+'">Dias s/ venda (méd.)</th>' : '')
    + '<th style="'+th+'text-align:left;">Ação sugerida</th></tr></thead><tbody>';
  A.forEach(function(x){
    var ac = op1CobAcao(x, S.modo), dd = function(v){ return v==null ? '—' : (v>999 ? '999+' : op1Num(v)); };
    t += '<tr style="'+(x.ativo?'':'opacity:0.55;')+'"><td style="'+td+'text-align:left;white-space:normal;min-width:220px;"><b style="color:'+(OP1_COB_COR[x.m]||'#64748B')+'">●</b> '+x.n+'</td>'
       + '<td style="'+td+'">'+op1Num(x.lojas)+' / '+op1Num(x.tot)+'</td>'
       + '<td style="'+td+'"><div style="display:flex;align-items:center;gap:6px;justify-content:flex-end;"><div style="width:60px;height:7px;border-radius:4px;background:#E2E8F0;overflow:hidden;"><div style="width:'+Math.min(100,x.pct).toFixed(1)+'%;height:100%;background:'+corPct(x.pct)+';"></div></div><b style="color:'+corPct(x.pct)+';">'+op1Num(x.pct,1)+'%</b></div></td>'
       + '<td style="'+td+'">'+op1Num(x.sem)+'</td><td style="'+td+'">'+op1Num(x.est)+'</td><td style="'+td+'">'+op1Num(x.unL,1)+'</td><td style="'+td+'">'+op1Num(x.cd)+'</td>'
       + (S.modo==='doh' ? '<td style="'+td+'">'+(x.g==null?'—':op1Num(x.g))+'</td><td style="'+td+'">'+dd(x.doh)+'</td><td style="'+td+'">'+dd(x.dohCD)+'</td>' : S.modo==='dsv' ? '<td style="'+td+'">'+dd(x.dsv)+'</td>' : '')
       + '<td style="'+td+'text-align:left;white-space:normal;min-width:200px;font-weight:700;color:'+ac[1]+';">'+ac[0]+'</td></tr>';
  });
  h += '<div class="card op1-card" style="margin-bottom:10px !important;"><div class="op1-ct">Detalhe por SKU <span>(ordem = '+(S.modo==='doh'?S.vendaLbl:'estoque em loja')+')</span></div><div style="max-height:420px;overflow:auto;">'+t+'</tbody></table></div></div>';
  var pos = n50.slice().sort(function(a,b){ return (b.g||0)-(a.g||0); }).slice(0,3);
  if(S.modo!=='doh') pos = n50.slice().sort(function(a,b){ return b.est-a.est; }).slice(0,3);
  var exc = S.modo==='dsv' ? A.filter(function(x){ return x.pct>=90 && x.dsv!=null && x.dsv>120; }).sort(function(a,b){ return b.dsv-a.dsv; }).slice(0,3)
          : A.filter(function(x){ return x.pct>=90 && x.doh!=null && x.doh>180; }).sort(function(a,b){ return b.doh-a.doh; }).slice(0,3);
  h += op1Box('Cobertura média de <b style="color:'+(cobPond==null?OP1_C.mut:corPct(cobPond))+'">'+(cobPond==null?'n/d':op1Num(cobPond,1)+'%')+'</b> das lojas ('+(sg>0?'ponderada pela venda':'média dos SKUs')+') em '+A.length+' SKUs ativos'+(EM.nome?' de '+EM.nome:'')+'; <b>'+n90+'</b> estão em 90% ou mais das lojas. '
    + (pos.length ? '<b style="color:'+OP1_C.neg+'">Positivar primeiro</b> (abaixo de 50% das lojas, maior '+(S.modo==='doh'?'venda':'estoque')+'): '+pos.map(function(x){ return '<b>'+x.n+'</b> ('+op1Num(x.pct,0)+'% · '+op1Num(x.sem)+' lojas sem'+(x.cd>0?' · '+op1Num(x.cd)+' un no CD':' · CD zerado')+')'; }).join(', ')+'. ' : 'Nenhum SKU ativo abaixo de 50% das lojas. ')
    + 'São <b>'+op1Num(vagas)+'</b> vagas SKU × loja sem produto. '
    + (dohL!=null ? 'O estoque em loja cobre <b>'+op1Num(dohL)+' dias</b> de venda (<b>'+op1Num(dohC)+'</b> com o CD). ' : '')
    + (S.modo==='dsv' && dsvM!=null ? 'Em média, as lojas com estoque estão há <b>'+op1Num(dsvM)+' dias</b> sem vender cada SKU. ' : '')
    + (S.modo==='unl' ? 'Estoque em loja de <b>'+op1Num(tE)+' un</b> ('+op1Num(tLoj?tE/tLoj:0,1)+' por loja com estoque) e <b>'+op1Num(tCD)+' un</b> no CD. ' : '')
    + (exc.length ? (S.modo==='dsv'?'Mais parados: ':'Excesso em loja: ')+exc.map(function(x){ return '<b>'+x.n+'</b> ('+op1Num(S.modo==='dsv'?x.dsv:x.doh)+' dias'+(S.modo==='dsv'?' sem venda':'')+')'; }).join(', ')+'.' : ''));
  h += '<div class="op1-fonte">Fonte: relatório de cobertura do cliente ('+S.ref+') no dashboard · lojas com estoque ÷ total de lojas da rede · '
     + (S.modo==='doh' ? 'dias = estoque ÷ venda média diária ('+S.vendaLbl+')' : S.modo==='dsv' ? 'dias sem venda = média por loja no relatório Panvel (o relatório não traz venda)' : 'o relatório não traz venda por SKU, por isso não há dias de estoque')
     + (fora.length ? ' · '+fora.length+' SKUs sem venda e em menos de 20 lojas ficaram fora' : '')+'.</div>';
  return h;
}
function op1CobCharts(S){
  var A = (S.A || []).slice(0,25), AQ = S.A || [], corPct = function(p){ return p>=90 ? OP1_C.pos : p>=50 ? OP1_C.or : OP1_C.neg; };
  op1Chart('op1-cob-bar', {type:'bar', data:{labels:A.map(function(x){ return x.n; }), datasets:[{data:A.map(function(x){ return +x.pct.toFixed(1); }), backgroundColor:A.map(function(x){ return corPct(x.pct); }), borderRadius:3, barPercentage:0.78, categoryPercentage:0.9}]},
    options:{indexAxis:'y', responsive:true, maintainAspectRatio:false, animation:false, layout:{padding:{right:105}},
      plugins:{legend:{display:false}, tooltip:{callbacks:{label:function(c){ var x=A[c.dataIndex]; return op1Num(x.pct,1)+'% · '+op1Num(x.lojas)+' de '+op1Num(x.tot)+' lojas · estoque '+op1Num(x.est)+' un · CD '+op1Num(x.cd)+' un'; }}}},
      scales:{x:{min:0, max:100, grid:{color:OP1_C.grid}, ticks:{font:{size:9}, callback:function(v){ return v+'%'; }}}, y:{grid:{display:false}, ticks:{font:{size:9}, color:'#334155', autoSkip:false, callback:function(v,i){ var s=A[i]?A[i].n:''; return s.length>38?s.slice(0,37)+'…':s; }}}}},
    plugins:[{id:'cobLbl', afterDatasetsDraw:function(ch){ var ctx=ch.ctx, meta=ch.getDatasetMeta(0); ctx.save(); ctx.font='600 9px sans-serif'; ctx.fillStyle='#334155'; ctx.textBaseline='middle';
      meta.data.forEach(function(b,i){ var x=A[i]; ctx.fillText(op1Num(x.pct,0)+'% · '+op1Num(x.lojas)+'/'+op1Num(x.tot), b.x+5, b.y); }); ctx.restore(); }}]});
  if(!document.getElementById('op1-cob-quad')) return;
  /* eixo Y conforme o dado do cliente: dias de estoque (com venda) · dias sem venda (Panvel) · unidades por loja (sem venda) */
  var M = S.modo, yv = function(x){ return M==='doh' ? x.doh : M==='dsv' ? x.dsv : x.unL; }, tam = function(x){ return M==='doh' ? (x.g||0) : x.est; };
  var Q = AQ.filter(function(x){ return yv(x)!=null; });
  var CAP = M==='doh' ? 365 : M==='dsv' ? 365 : Math.max(5, Math.ceil(Q.reduce(function(m,x){ return Math.max(m, x.unL); }, 0)*1.05));
  var yNome = M==='doh' ? 'dias de estoque em loja (teto 365)' : M==='dsv' ? 'dias sem venda, média por loja (teto 365)' : 'unidades por loja com estoque';
  var yUn = M==='unl' ? ' un/loja' : ' dias';
  var ds = Q.map(function(x){ return Math.min(yv(x), CAP); }).sort(function(a,b){ return a-b; }), med = ds.length ? ds[Math.floor(ds.length/2)] : 90;
  var gMax = Q.reduce(function(m,x){ return Math.max(m, tam(x)); }, 1);
  op1Chart('op1-cob-quad', {type:'bubble', data:{datasets:[{data:Q.map(function(x){ return {x:+x.pct.toFixed(1), y:Math.min(yv(x),CAP), r:4+18*Math.sqrt(tam(x)/gMax), s:x}; }),
      backgroundColor:Q.map(function(x){ return (OP1_COB_COR[x.m]||'#64748B')+'99'; }), borderColor:Q.map(function(x){ return OP1_COB_COR[x.m]||'#64748B'; }), borderWidth:1}]},
    options:{responsive:true, maintainAspectRatio:false, animation:false, layout:{padding:{top:8,right:8}},
      plugins:{legend:{display:false}, tooltip:{callbacks:{label:function(c){ var x=c.raw.s, v=yv(x); return x.n+' · '+op1Num(x.pct,1)+'% das lojas · '+(v>CAP?'+'+op1Num(CAP):op1Num(v, M==='unl'?1:0))+yUn+(M==='doh'?' · '+S.vendaLbl+' '+op1Num(x.g)+' un':' · estoque '+op1Num(x.est)+' un'); }}}},
      scales:{x:{min:0, max:108, title:{display:true, text:'% das lojas com estoque', font:{size:9}, color:'#64748B'}, grid:{color:OP1_C.grid}, ticks:{font:{size:9}, stepSize:10, callback:function(v){ return v<=100 ? v+'%' : ''; }}},
              y:{min:0, max:CAP*1.07, title:{display:true, text:yNome, font:{size:9}, color:'#64748B'}, grid:{color:OP1_C.grid}, ticks:{font:{size:9}, callback:function(v){ return v<=CAP ? op1Num(v) : ''; }}}}},
    plugins:[{id:'cobQuad', beforeDatasetsDraw:function(ch){ var ctx=ch.ctx, xs=ch.scales.x, ys=ch.scales.y, a=ch.chartArea, x80=xs.getPixelForValue(80), ym=ys.getPixelForValue(med);
      ctx.save(); ctx.fillStyle='rgba(220,38,38,0.05)'; ctx.fillRect(a.left, ym, x80-a.left, a.bottom-ym); ctx.fillStyle='rgba(245,158,11,0.06)'; ctx.fillRect(x80, a.top, a.right-x80, ym-a.top);
      ctx.strokeStyle='rgba(71,85,105,0.55)'; ctx.setLineDash([5,4]); ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x80,a.top); ctx.lineTo(x80,a.bottom); ctx.moveTo(a.left,ym); ctx.lineTo(a.right,ym); ctx.stroke(); ctx.setLineDash([]);
      ctx.font='700 9px sans-serif'; ctx.fillStyle='#64748B';
      ctx.textAlign='left'; ctx.textBaseline='top'; ctx.fillText('Mal distribuído: estoque parado em poucas lojas', a.left+4, a.top+3);
      ctx.textAlign='right'; ctx.fillText(M==='dsv'?'Parado em loja':'Excesso em loja', a.right-4, a.top+3);
      ctx.textBaseline='bottom'; ctx.fillText('Saudável', a.right-4, a.bottom-3);
      ctx.textAlign='left'; ctx.fillStyle=OP1_C.neg; ctx.fillText('Falta em loja: positivar', a.left+4, a.bottom-3);
      ctx.fillStyle='#64748B'; ctx.textAlign='right'; ctx.textBaseline='bottom'; ctx.font='600 8.5px sans-serif'; ctx.fillText('mediana '+op1Num(med, M==='unl'?1:0)+yUn, a.right-4, ym-2); ctx.restore(); }}]});
}
/* ═══ fim OP1 cobertura por loja ═══ */
/* mês parcial do Sell Out: fica fora das comparações e aparece à parte. Fecha sozinho: quando a data do parcial do cliente
   (ate / SO_PARCIAL_CLI) chega ao último dia do mês, SO_PARCIAL.mes = -1 e o mês entra como fechado. Mês novo: trocar mes e ate. */
var SO_PARCIAL = {mes:11, ate:'31/12'};
var SO_PARCIAL_CLI = {'clamed': '16/12', 'ddgaucha': '29/12'}; /* data do parcial por cliente (valor do seletor do Sell Out) quando difere da geral */
(function(){ if(typeof SO_PARCIAL==='undefined'||!SO_PARCIAL) return; var g=SO_PARCIAL.ate; /* SO_PARCIAL.ate = data do cliente selecionado; ateG = data geral */
  Object.defineProperty(SO_PARCIAL,'ateG',{value:g}); Object.defineProperty(SO_PARCIAL,'ate',{get:function(){ var s=document.getElementById('sellout-client-selector'), v=s&&s.value; return (v&&SO_PARCIAL_CLI[v])||g; }}); })();
(function(){ if(typeof SO_PARCIAL==='undefined'||!SO_PARCIAL) return; var m0=SO_PARCIAL.mes; Object.defineProperty(SO_PARCIAL,'mesG',{value:m0});
  /* ano: SO_PARCIAL.ano (sem ele = 2026). Cliente que ainda está em Out–Dez quando o geral já virou o ano pertence ao ano anterior. */
  function corte(){ var A=SO_PARCIAL.ano||2026, p=String(SO_PARCIAL.ate||'').split('/'), d=+p[0], mm=(+p[1]||(m0+1))-1; return {d:d, mm:mm, an:(mm-m0>6)?A-1:A, A:A}; }
  function doAno(y){ var c=corte(), alvo=(c.an===c.A)?m0:c.mm; if(c.an!==y) return -1;
    return (c.mm>alvo || (c.mm===alvo && c.d>=new Date(c.an,alvo+1,0).getDate())) ? -1 : alvo; }
  Object.defineProperty(SO_PARCIAL,'mes',{get:function(){ return doAno(2026); }});     /* mês em andamento nas séries de 2026 (−1 = todos fechados) */
  Object.defineProperty(SO_PARCIAL,'mes27',{get:function(){ return doAno(2027); }}); })();
function SO_TEM27(a){ return (a||[]).some(function(v){ return v!=null && v!==0; }); }   /* só abre a janela 2025·2026·2027 quando existe venda de 2027 */
function soParcial27(a){ var l=-1; (a||[]).forEach(function(v,i){ if(v!=null && v!==0) l=i; }); return (typeof SO_PARCIAL!=='undefined' && SO_PARCIAL && l>=0 && l===SO_PARCIAL.mes27) ? {i:l, v:a[l]} : null; }
function soParcialDe(a){ var l=-1; (a||[]).forEach(function(v,i){ if(v!=null && v!==0) l=i; }); return (typeof SO_PARCIAL!=='undefined' && SO_PARCIAL && l===SO_PARCIAL.mes) ? {i:l, v:a[l]} : null; }
function op1Render(){
  var host = document.getElementById('so-op1'); if(!host) return;
  if(OP1.mode!=='op'){ host.innerHTML=''; return; }
  if(typeof Chart==='undefined'){ return; }
  var X = op1Ctx(), M = X.M;
  if(X.cli==='araujo' && typeof araSetor!=='undefined' && araSetor==='digital' && typeof ARA_DIGITAL!=='undefined'){ araDigitalRender(host); return; }
  if(X.cli==='araujo' && typeof araSetor!=='undefined' && araSetor==='higiene' && typeof ARA_HIGIENE!=='undefined'){
    var _th='padding:6px 8px;font-size:9.5px;font-weight:700;color:#64748B;text-transform:uppercase;border-bottom:1.5px solid rgba(94,153,208,0.35);text-align:left;', _td='padding:5px 8px;font-size:11.5px;border-bottom:0.5px solid #E2E8F0;';
    host.innerHTML = '<div class="op1-hdr"><div class="op1-hdr-t">One Page SC Johnson &amp; Araujo – Higiene Pessoal</div><div class="op1-hdr-s">Setor do cadastro SCJ × Araujo (BASE PROCV) · '+ARA_HIGIENE.length+' SKUs</div></div><div class="op1-stripe"></div>'
      + op1Sec('Higiene Pessoal – SKUs cadastrados')
      + op1Box('<b>Ainda sem venda registrada.</b> Os '+ARA_HIGIENE.length+' SKUs de Higiene Pessoal (Method) estão no cadastro da Araujo, mas não aparecem na base de sell out (Jan/23–Nov/26) nem na base de lojas. Assim que a venda vier na planilha, o setor ganha os mesmos cards dos outros (sell-out total, marca, estoque e cobertura).')
      + '<div class="card op1-card"><div style="overflow:auto;"><table style="width:100%;border-collapse:collapse;"><thead><tr><th style="'+_th+'">Cód. Araujo</th><th style="'+_th+'">SKU</th><th style="'+_th+'">EAN</th><th style="'+_th+'">Marca</th><th style="'+_th+'">Sub categoria</th><th style="'+_th+'">Situação</th></tr></thead><tbody>'
      + ARA_HIGIENE.map(function(r){ return '<tr>'+r.map(function(c,i){ return '<td style="'+_td+(i===1?'font-weight:600;':'')+'">'+c+'</td>'; }).join('')+'</tr>'; }).join('')
      + '</tbody></table></div></div><div class="op1-fonte">Fonte: BASE SELL OUT ARAUJO-23-24-25-26.xlsx › BASE PROCV (setor HIGIENE PESSOAL).</div>';
    return;
  }
  if(!M || !M['2026'] || !M['2025']){ host.innerHTML = '<div class="card" style="padding:30px;text-align:center;color:#64748B;">Sem dados mensais para '+X.nome+'.</div>'; return; }
  var a25 = M['2025'].map(function(v){return v||0;}), a26raw = M['2026'];
  var last = -1; a26raw.forEach(function(v,i){ if(v!=null && v!==0) last=i; });
  var parc = soParcialDe(a26raw); if(parc) last = parc.i-1;   /* mês parcial fora das comparações */
  var a26 = a26raw.map(function(v,i){ return i<=last ? (v||0) : null; });
  var ytd26 = 0, ytd25 = 0; for(var i=0;i<=last;i++){ ytd26+=a26[i]; ytd25+=a25[i]; }
  var g = ytd25>0 ? ytd26/ytd25-1 : null;
  var gP = (X.cli==='araujo' && last>=1 && (a25[last]+a25[last-1])>0) ? (a26[last]+a26[last-1])/(a25[last]+a25[last-1])-1 : g;   /* Araujo: ritmo dos 2 últimos meses, como nos slides SCJ */
  var proj = a25.map(function(v,i){ return i<last ? null : i===last ? a26[i] : v*(1+(gP||0)); });
  /* mês em andamento (28/12/2026): com 10 dias ou mais, a projeção do mês = venda até a data ÷ dias × dias do mês; antes disso, ritmo do ano, nunca abaixo do já vendido */
  var ritmoMes = false; if(parc){ var _pd = +String(SO_PARCIAL.ate).split('/')[0], _pt = new Date(2026,parc.i+1,0).getDate(); if(_pd>=10){ ritmoMes = true; proj[parc.i] = parc.v/Math.min(_pd,_pt)*_pt; } else proj[parc.i] = Math.max(proj[parc.i]||0, parc.v); }
  var pjLbl = (gP!==g?'ritmo de '+OP1_MES[Math.max(0,last-1)].toLowerCase()+'/'+OP1_MES[last].toLowerCase():'ritmo do YTD'); if(ritmoMes) pjLbl = parc.i===11 ? 'Dez no ritmo do mês' : OP1_MES[parc.i]+' no ritmo do mês + '+pjLbl;
  var tot25 = a25.reduce(function(s,v){return s+v;},0), projRest = 0; for(var j=last+1;j<12;j++) projRest += proj[j];
  var ano26 = ytd26 + projRest, gAno = tot25>0 ? ano26/tot25-1 : null;
  var mRef = last, gMes = a25[mRef]>0 ? a26[mRef]/a25[mRef]-1 : null;
  var q3_26=0,q3_25=0; for(var q=Math.max(0,last-2);q<=last;q++){ q3_26+=a26[q]; q3_25+=a25[q]; } var g3 = q3_25>0 ? q3_26/q3_25-1 : null;
  var mesRef = OP1_MES[mRef]+'/26', ytdLbl = 'Jan–'+OP1_MES[mRef], nxt = OP1_MES[(mRef+1)%12]+'/'+(mRef===11?'27':'26');
  var jY = 0, jAno = 0; if(X.jbp){ for(var _j=0;_j<=last;_j++) jY += X.jbp[_j]||0; X.jbp.forEach(function(v){ jAno += v||0; }); } var gJ = (X.jbp && jY>0) ? ytd26/jY-1 : null, gJm = (X.jbp && X.jbp[last]>0) ? a26[last]/X.jbp[last]-1 : null;
  var jAnoP = (X.jbp && jAno>0) ? ano26/jAno-1 : null;
  var fech = last===11, g4 = g3;   /* ano fechado: sem projeção */
  var titulo = 'One Page SC Johnson & '+X.nome+(X.subNome && X.subNome!=='Total' ? ' – '+X.subNome : '')+' – '+mesRef;
  var un = X.metric==='val' ? 'R$' : 'unidades';

  var h = '';
  h += '<div class="op1-hdr"><div class="op1-hdr-t">'+titulo+'</div><div class="op1-hdr-s">Sell out '+un+' · '+ytdLbl+'/26 vs '+ytdLbl+'/25 · referência '+mesRef+(parc?' · <b style="color:#F59E0B;">'+OP1_MES[parc.i]+'/26 parcial até '+SO_PARCIAL.ate+'</b> à parte':'')+'</div></div><div class="op1-stripe"></div>';

  var s2_26=0, s2_25=0; for(var _s=6;_s<12;_s++){ s2_26+=a26[_s]||0; s2_25+=a25[_s]; } var gS2 = s2_25>0 ? s2_26/s2_25-1 : null;
  var _mb = function(t,v,s){ return '<div class="op1-mb"><div class="op1-ml">'+t+'</div><div class="op1-mv" style="color:'+op1Cor(v)+'">'+op1Pct(v)+'</div><div class="op1-ms">'+s+'</div></div>'; };
  /* 2 · Sell-out Total */
  h += op1Sec('Sell-out Total – 2026 vs 2025'+(fech?' · ano fechado':''));
  h += '<div class="op1-row" style="grid-template-columns:3fr 1.15fr;">'
     + '<div class="card op1-card" style="display:flex;flex-direction:column;"><div style="position:relative;flex:1 1 330px;min-height:330px;"><canvas id="op1-tot" style="position:absolute;inset:0;"></canvas></div></div>'
     + '<div class="card op1-card"><div style="position:relative;height:200px;"><canvas id="op1-ano"></canvas></div>'
       + '<div class="op1-mini">'
       + (fech ? _mb('Ano vs 2025', g, op1Val(X.metric,ytd26))+_mb('Dezembro vs Dez/25', gMes, op1Val(X.metric,a26[11]))+_mb('4º tri vs 4º tri/25', g3, op1Val(X.metric,q3_26))
           + (X.jbp ? _mb('Ano vs meta JBP', gJ, 'meta '+op1Val(X.metric,jY)) : _mb('2º sem. vs 2º sem./25', gS2, op1Val(X.metric,s2_26)))
         : '<div class="op1-mb"><div class="op1-ml">YTD vs 2025</div><div class="op1-mv" style="color:'+op1Cor(g)+'">'+op1Pct(g)+'</div><div class="op1-ms">'+ytdLbl+'</div></div>'
       + '<div class="op1-mb"><div class="op1-ml">Ano proj. vs 2025</div><div class="op1-mv" style="color:'+op1Cor(gAno)+'">'+op1Pct(gAno)+'</div><div class="op1-ms">'+pjLbl+'</div></div>'
       + (X.jbp ? '<div class="op1-mb"><div class="op1-ml">Ano proj. vs JBP</div><div class="op1-mv" style="color:'+op1Cor(jAnoP)+'">'+op1Pct(jAnoP)+'</div><div class="op1-ms">meta ano '+op1Val(X.metric,jAno)+'</div></div>' : '')
       + (X.jbp ? '<div class="op1-mb"><div class="op1-ml">vs Meta JBP YTD</div><div class="op1-mv" style="color:'+op1Cor(gJ)+'">'+op1Pct(gJ)+'</div><div class="op1-ms">meta '+op1Val(X.metric,jY)+'</div></div>' : ''))
       + '</div></div>'
     + '</div>';
  var tTxt = (fech ? 'No ano de 2026, ' : 'No YTD '+OP1_MESX[mRef]+', ')+(X.cli==='saojoao'?'a ':'a ')+'<b>'+X.nome+(X.subNome&&X.subNome!=='Total'?' ('+(X.cli==='saojoao'?'compradora ':X.cli==='araujo'?'setor ':'comprador ')+X.subNome+')':'')+'</b> registra '
    + (g==null?'variação n/d':(g<0?'queda de <b style="color:'+OP1_C.neg+'">'+op1Pct(g)+'</b>':'crescimento de <b style="color:'+OP1_C.pos+'">'+op1Pct(g)+'</b>'))+(fech?' vs. 2025 (':' vs. LYTD (')+(ytd26-ytd25<0?'gap de ':'ganho de ')+'<b>'+op1Val(X.metric,ytd26-ytd25)+'</b>). '
    + 'Em '+OP1_MESX[mRef]+', '+(gMes==null?'sem base de comparação':(gMes<0?'queda de <b style="color:'+OP1_C.neg+'">'+op1Pct(gMes,0)+'</b>':'crescimento de <b style="color:'+OP1_C.pos+'">'+op1Pct(gMes,0)+'</b>'))+' vs. '+OP1_MES[mRef]+'/25'
    + (g3!=null?'; nos últimos 3 meses, <b style="color:'+op1Cor(g3)+'">'+op1Pct(g3,0)+'</b>':'')+'. '
    + (fech ? 'O ano fechou em <b>'+op1Val(X.metric,ano26)+'</b>, contra '+op1Val(X.metric,tot25)+' em 2025; 2º semestre <b style="color:'+op1Cor(gS2)+'">'+op1Pct(gS2,0)+'</b>.' : (ritmoMes&&parc.i===11 ? 'Com Dezembro fechando no ritmo do mês (<b>'+op1Val(X.metric,proj[11])+'</b>)' : gP!==g ? 'Mantido o ritmo de '+OP1_MES[last-1].toLowerCase()+'/'+OP1_MES[last].toLowerCase()+' (<b>'+op1Pct(gP)+'</b>)' : 'Mantido o ritmo do YTD')+', o ano fecha em <b>'+op1Val(X.metric,ano26)+'</b> (<b style="color:'+op1Cor(gAno)+'">'+op1Pct(gAno)+'</b> vs. 2025, que fechou em '+op1Val(X.metric,tot25)+').');
  if(X.jbp) tTxt += ' Frente ao <b>target JBP</b>, a variação '+(fech?'no ano':'no YTD')+' é de <b style="color:'+op1Cor(gJ)+'">'+op1Pct(gJ)+'</b> ('+(ytd26-jY<0?'gap de ':'acima em ')+'<b>'+op1Val(X.metric,ytd26-jY)+'</b>)'+(gJm!=null?'; em '+OP1_MESX[mRef]+', <b style="color:'+op1Cor(gJm)+'">'+op1Pct(gJm,0)+'</b> vs JBP':'')+(fech?'. O ano ficou em <b>':'. Projeção do ano = <b>')+op1Num(ano26/X.jbp.reduce(function(s,v){return s+(v||0);},0)*100,1)+'% do JBP</b> (meta '+op1Val(X.metric,X.jbp.reduce(function(s,v){return s+(v||0);},0))+'). <span style="color:#94A3B8;font-size:10px;">Meta: '+(X.jbpFonte||'')+'.</span>';
  if(parc){ var _p25 = a25[parc.i]; tTxt += ' <b style="color:#B45309;">'+OP1_MESX[parc.i]+' parcial (até '+SO_PARCIAL.ate+'):</b> '+op1Val(X.metric,parc.v)+(_p25>0?' = '+op1Num(parc.v/_p25*100,0)+'% de '+OP1_MES[parc.i]+'/25 inteiro':'')+' (fica fora das comparações até o mês fechar).'; }
  h += op1Box(tTxt);
  var _semShare = (X.cli==='araujo' && X.sub==='conveniencia');   /* share IQVIA é de Repelentes: fora da visão Conveniência */
  if(typeof NQ_MERC!=='undefined' && NQ_MERC[X.cli] && !_semShare) h += op1MercHtml(X.cli);
  if(typeof SHARE_IQ!=='undefined' && SHARE_IQ[X.cli] && !_semShare) h += op1Sec('Share no cliente – IQVIA · Nielsen') + iqShareHtml(X.cli);
  if(typeof INTOC_OP!=='undefined' && INTOC_OP[X.cli]) h += op1IntocHtml(X.cli);   /* DDs/atacados: positivação e distribuição dos Intocáveis (14/12) */

  /* 3 · Ações — retirado a pedido do Giovano (22/10/2026); para voltar, trocar if(false) por if(true) */
  if(false){
  var AK = 'op1-acoes-'+X.key, A = {};
  try{ A = JSON.parse(localStorage.getItem(AK)||'{}'); }catch(e){ A = {}; }
  h += op1Sec('Ações em andamento / Futuras – '+nxt);
  h += '<div class="op1-row" style="grid-template-columns:repeat(4,1fr);">';
  for(var k=1;k<=4;k++){
    h += '<div class="card op1-card op1-acao"><div class="op1-at" contenteditable="true" data-op1k="t'+k+'">'+(A['t'+k]||('AÇÃO '+k+' (editar)'))+'</div>'
       + '<div class="op1-ab" contenteditable="true" data-op1k="b'+k+'">'+(A['b'+k]||'<span style="color:#94A3B8;">Descreva a ação: produto, mecânica, período…</span>')+'</div></div>';
  }
  h += '</div>' + '<div class="op1-txt" contenteditable="true" data-op1k="desc" style="min-height:44px;">'+(A.desc||'<span style="color:#94A3B8;">[Descrever as ações em andamento/futuras: calendário promocional, encartes, App Day, competitividade.] — clique para editar; fica salvo neste navegador.</span>')+'</div>';
  }

  /* 4 · Marcas */
  var brands = (X.brands||[]).filter(function(b){ return b.skus && b.skus.length; });
  /* marcas: usa o mês real dos dados por SKU (ex.: planilha até Set/26) em vez do mês do total do cliente */
  var bM = mRef; if(X.bRef){ var _bi = OP1_MES.indexOf(String(X.bRef).split('/')[0]); if(_bi>=0 && (_bi<mRef || X.mesLbl)) bM = _bi; }
  var bMesRef = X.mesLbl || OP1_MES[bM]+'/26', bMes25 = OP1_MES[bM]+'/25'+(X.mesLbl?' no mesmo período':''), bYtd = X.ytdLbl || ('Jan–'+OP1_MES[bM]);
  if(brands.length && bM>mRef) h += op1Box('<b>Atenção:</b> a quebra por marca e SKU abaixo já inclui <b>'+bMesRef+'</b>, comparado com o mesmo período de 2025.');
  if(brands.length && bM<mRef) h += op1Box('<b>Atenção:</b> a quebra por marca e SKU abaixo vai só até <b>'+bMesRef+'</b> (última planilha de sell out por SKU deste cliente). O total do cliente acima já está em '+mesRef+'.');
  brands.forEach(function(b,bi){
    var sk = b.skus, t26=0,t25=0,tm26=0,tm25=0; sk.forEach(function(s){ t26+=s.a26; t25+=s.a25; tm26+=s.m26; tm25+=s.m25; });
    var mk = X.skuMetric, gb = t25>0 ? t26/t25-1 : null, gbm = tm25>0 ? tm26/tm25-1 : null;
    var dif = sk.map(function(s){ return {n:s.n, d:s.a26-s.a25, dm:s.m26-s.m25}; });
    var pos = dif.filter(function(x){return x.d>0 && !/^Outros/.test(x.n);}).sort(function(a,b){return b.d-a.d;}).slice(0,3);
    var negs = dif.filter(function(x){return x.d<0 && !/^Outros/.test(x.n);}).sort(function(a,b){return a.d-b.d;}).slice(0,3);
    var mneg = dif.filter(function(x){return x.dm<0 && !/^Outros/.test(x.n);}).sort(function(a,b){return a.dm-b.dm;}).slice(0,3);
    var nm = b.marca==='OFF!' ? 'OFF' : b.marca.charAt(0)+b.marca.slice(1).toLowerCase();
    var rows = Math.min(sk.length+1, 13), hh = 46 + rows*22;
    h += op1Sec('Sell-out Marca '+nm+' – 2026 vs 2025');
    h += '<div class="op1-row" style="grid-template-columns:1.15fr 1fr 1fr;">'
       + '<div class="card op1-card"><div class="op1-ct">'+(bM===11&&!X.ytdLbl?'Sell out 2026':'Sell out YTD26')+' <span>('+(mk==='val'?'R$ mil':'un')+' · '+bYtd+')</span></div><div style="position:relative;height:'+hh+'px;"><canvas id="op1-b'+bi+'-1"></canvas></div></div>'
       + '<div class="card op1-card"><div class="op1-ct">Variação % – 2026 vs 2025 <span>('+(bM===11&&!X.ytdLbl?'ano':'YTD')+(X.est25?' · Out/Nov/25 estimado':'')+')</span></div><div style="position:relative;height:'+hh+'px;"><canvas id="op1-b'+bi+'-2"></canvas></div></div>'
       + '<div class="card op1-card"><div class="op1-ct">Variação % – '+bMesRef+' vs '+bMes25+(X.est25?' <span>(Nov/25 estimado)</span>':'')+'</div><div style="position:relative;height:'+hh+'px;"><canvas id="op1-b'+bi+'-3"></canvas></div></div>'
       + '</div>';
    h += op1Box((X.ytdLbl?'No YTD até '+X.ytdLbl.replace('Jan–','')+' (Dez parcial)':bM===11?'No ano de 2026':'No YTD de '+OP1_MESX[bM])+', na '+X.nome+' a marca <b>'+nm+'</b> '+(gb==null?'não tem base em 2025':(gb<0?'apresenta queda de <b style="color:'+OP1_C.neg+'">'+op1Pct(gb)+'</b>':'cresce <b style="color:'+OP1_C.pos+'">'+op1Pct(gb)+'</b>'))+' vs. 2025 ('+op1K(mk,t26-t25)+')'
      + (pos.length?', com contribuição positiva de '+pos.map(function(x){return '<b>'+x.n+'</b> ('+op1K(mk,x.d)+')';}).join(', '):'')+'. '
      + (negs.length?'Oportunidade de recuperação em '+negs.map(function(x){return '<b>'+x.n+'</b>';}).join(', ')+'. ':'')
      + 'No curto prazo, '+bMesRef+' vs. '+bMes25+': '+(gbm==null?'sem base':'<b style="color:'+op1Cor(gbm)+'">'+op1Pct(gbm,0)+'</b>')
      + (mneg.length?'; atenção a '+mneg.map(function(x){return x.n;}).join(', '):'')+'.');
  });

  /* 5 · Estoque e Cobertura por loja (clientes com relatório de cobertura) ou DOH e Ruptura */
  var COB = op1CobSrc(X);
  if(COB){ h += op1CobHtml(X, COB); } else {
  var EM = window.estMarcaOp1 ? window.estMarcaOp1(X, X.est||[]) : {html:'', nome:'', ok:function(){ return true; }};
  var E = (X.est||[]).filter(EM.ok), tEst=0, tQ=0, rupt=[], comDoh=[];
  E.forEach(function(e){ tEst+=e.est||0; tQ+=e.q||0; if((e.est||0)<=0 && (e.q3||0)>0) rupt.push(e); if(e.doh!=null) comDoh.push(e); });
  var nSku = E.filter(function(e){ return (e.q3||0)>0 || (e.est||0)>0; }).length;
  var dohT = tQ>0 ? Math.round(tEst/(tQ/30)) : null, rP = nSku ? rupt.length/nSku : null;
  comDoh.sort(function(a,b){ return b.doh-a.doh; }); var top = comDoh.slice(0,10);
  var mesRefE = X.estRef || (bM!==mRef ? bMesRef : mesRef);
  h += op1Sec('DOH e Ruptura – posição '+mesRefE) + EM.html;
  h += '<div class="op1-row" style="grid-template-columns:1fr 2.6fr;">'
     + '<div class="card op1-card"><div class="op1-tiles">'
       + '<div class="op1-mb"><div class="op1-ml">Ruptura (SKUs)</div><div class="op1-mv" style="color:'+(rP>0.1?OP1_C.neg:rP>0?OP1_C.or:OP1_C.pos)+'">'+(rP==null?'n/d':op1Num(rP*100,0)+'%')+'</div><div class="op1-ms">'+rupt.length+' de '+nSku+' SKUs sem estoque e com venda</div></div>'
       + '<div class="op1-mb"><div class="op1-ml">DOH total</div><div class="op1-mv" style="color:'+OP1_C.navy+'">'+(dohT==null?'n/d':op1Num(dohT)+' dias')+'</div><div class="op1-ms">estoque ÷ venda média diária de '+mesRefE+'</div></div>'
       + '<div class="op1-mb"><div class="op1-ml">Estoque total</div><div class="op1-mv" style="color:'+OP1_C.txt+'">'+op1Num(tEst)+' un</div><div class="op1-ms">venda '+mesRefE+': '+op1Num(tQ)+' un</div></div>'
     + '</div></div>'
     + '<div class="card op1-card"><div class="op1-ct">DOH por SKU <span>(10 maiores · dias)</span></div><div style="position:relative;height:250px;"><canvas id="op1-doh"></canvas></div></div>'
     + '</div>';
  var t3 = top.slice(0,3).map(function(e){ return '<b>'+e.n+'</b> ('+op1Num(e.doh)+' dias)'; });
  h += op1Box('Posição de estoque da planilha de sell out ('+mesRefE+(EM.nome?' · '+EM.nome:'')+'): <b>'+op1Num(tEst)+' un</b> e DOH total de <b>'+(dohT==null?'n/d':op1Num(dohT)+' dias')+'</b>. '
    + (rupt.length?'<b style="color:'+OP1_C.neg+'">'+rupt.length+' SKUs em ruptura</b> (sem estoque e com venda nos últimos 3 meses): '+rupt.slice(0,5).map(function(e){return e.n;}).join(', ')+(rupt.length>5?'…':'')+'. ':'Nenhum SKU em ruptura. ')
    + (t3.length?'Maiores dias de estoque: '+t3.join(', ')+'. ':'')+'DOH = estoque ÷ venda média diária do mês de referência.');
  h += '<div class="op1-fonte">Fonte: Planilha de Sell Out Clientes Farma (dados do dashboard) · referência '+mesRef+(fech?'':' · projeção = meses restantes de 2025 × crescimento do YTD')+'.</div>';

  }

  if(X.cli==='araujo' && X.sub==='conveniencia' && typeof araConvHtml==='function'){ try{ h += araConvHtml(); }catch(e){ console.warn('[araConv]', e); } }
  host.innerHTML = h;
  if(typeof INTOC_OP!=='undefined' && INTOC_OP[X.cli]) try{ op1IntocDraw(X.cli); }catch(e){ console.warn('[intoc-op]', e); }
  if(typeof SHARE_IQ!=='undefined' && SHARE_IQ[X.cli] && !(X.cli==='araujo' && X.sub==='conveniencia')) setTimeout(function(){ try{ iqShareRender(X.cli); }catch(e){ console.warn('[iqshare]', e); } }, 50);

  /* salvar edição das ações */
  host.querySelectorAll('[data-op1k]').forEach(function(el){
    el.addEventListener('focus', function(){ if(el.querySelector('span[style*="94A3B8"]') && el.textContent.length<200 && el.children.length===1) el.innerHTML=''; });
    el.addEventListener('blur', function(){ var o={}; try{ o=JSON.parse(localStorage.getItem(AK)||'{}'); }catch(e){ console.warn('[dashboard]', e); } var v=el.innerHTML.trim(); if(v) o[el.getAttribute('data-op1k')]=v; else delete o[el.getAttribute('data-op1k')]; try{ localStorage.setItem(AK, JSON.stringify(o)); }catch(e){ console.warn('[dashboard]', e); } });
  });

  /* gráficos */
  var fmtAx = function(v){ return X.metric==='val' ? (Math.abs(v)>=1e6?'R$'+op1Num(v/1e6,1)+'MM':'R$'+op1Num(v/1e3,0)+'k') : op1Num(v); };
  var fmtK = function(v){ return X.metric==='val' ? (Math.abs(v)>=1e6?'R$'+op1Num(v/1e6,2)+'MM':'R$'+op1Num(v/1e3,0)+'k') : op1Num(Math.round(v)); };
  OP1.fmtK = fmtK;
  var a26g = a26.map(function(v,i){ return parc && i===parc.i ? parc.v : v; });   /* linha do gráfico: inclui a venda parcial do mês */
  var lbls = a26.map(function(v,i){ if(v==null || !a25[i]) return null; var p=v/a25[i]-1; return {t:op1Pct(p,0), c:p<0?OP1_C.neg:OP1_C.pos}; });
  op1Chart('op1-tot', {type:'line', data:{labels:OP1_MES, datasets:[
      {label:'2025', data:a25, borderColor:OP1_C.y25, backgroundColor:OP1_C.y25, borderWidth:2.5, pointRadius:3, pointBackgroundColor:OP1_C.y25, tension:0.35},
      {label:'2026'+(parc?' ('+OP1_MES[parc.i]+' até '+SO_PARCIAL.ate+')':''), data:a26g, borderColor:OP1_C.y26, backgroundColor:OP1_C.y26, borderWidth:3, pointRadius:4, pointBackgroundColor:OP1_C.y26, tension:0.35}
    ].concat(fech ? [] : [{label:'Projeção 2026', data:proj, borderColor:OP1_C.y26, borderDash:[6,5], borderWidth:2.5, pointRadius:function(c){return c.dataIndex>last?4:0;}, pointBackgroundColor:'#fff', pointBorderColor:OP1_C.y26, tension:0.35}]).concat(X.jbp ? [{label:'JBP', data:X.jbp, borderColor:'#F59E0B', backgroundColor:'#F59E0B', borderDash:[2,3], borderWidth:2.5, pointRadius:0, tension:0.35}] : [])}, options:{responsive:true, maintainAspectRatio:false, animation:false, layout:{padding:{top:10}},
      plugins:{legend:{position:'bottom', labels:{boxWidth:22, font:{size:10}, color:'#475569'}}, op1line:{ds:1, labels:lbls, v25:true, v26:true, from:last<11?last+1:null, rotulo:'projeção ('+pjLbl+')', parc:parc?{i:parc.i, t:fmtK(parc.v), p:'proj. '+fmtK(proj[parc.i])}:null},
        tooltip:{callbacks:{label:function(c){ return c.dataset.label+': '+op1Val(X.metric,c.raw); }}}},
      scales:{x:{offset:true, grid:{display:false}, ticks:{color:'#475569', font:{size:10}}}, y:{beginAtZero:true, suggestedMax:Math.max.apply(null,a26g.concat(proj,a25,X.jbp||[]).map(function(v){return v||0;}))*1.14, grid:{color:OP1_C.grid}, ticks:{color:'#64748B', font:{size:9}, callback:fmtAx}}}},
    plugins:[op1LinePlugin]});
  if(X.jbp){ var _vl={id:'op1anoV', afterDatasetsDraw:function(ch){ var c=ch.ctx, m=ch.getDatasetMeta(0); c.save(); c.font='800 10px system-ui,sans-serif'; c.fillStyle='#fff'; c.textAlign='center';
      m.data.forEach(function(b,i){ var v=ch.data.datasets[0].data[i]; c.save(); c.translate(b.x, b.base-8); c.rotate(-Math.PI/2); c.textAlign='left'; c.textBaseline='middle'; c.fillText(Math.round(v).toLocaleString('pt-BR'), 0, 0); c.restore(); }); c.restore(); }};
    op1Chart('op1-ano', {type:'bar', data:{labels:fech?['2025','2026','Meta JBP']:['YTD 2025','YTD 2026','Meta YTD'], datasets:[{data:[ytd25, ytd26, jY], backgroundColor:['#2A9D7C','#2E2A6B','#F5A524'], borderRadius:3, barPercentage:0.75}]},
      plugins:[_vl], options:{responsive:true, maintainAspectRatio:false, animation:false, plugins:{legend:{display:false}, title:{display:true, text:(fech?'Ano':ytdLbl)+': 2025 · 2026 · meta JBP', color:'#0D1B2E', font:{size:11, weight:'700'}},
        tooltip:{callbacks:{label:function(c){ return op1Val(X.metric,c.raw); }}}}, scales:{x:{grid:{display:false}, ticks:{font:{size:10}}}, y:{beginAtZero:true, grid:{color:OP1_C.grid}, ticks:{font:{size:9}, callback:fmtAx}}}}});
  } else {
  var _vb={id:'op1anoB', afterDatasetsDraw:function(ch){ var c=ch.ctx; c.save(); c.font='800 10px Inter, Arial'; c.textAlign='center'; c.textBaseline='middle';
      ch.data.datasets.forEach(function(ds,di){ ch.getDatasetMeta(di).data.forEach(function(b,i){ var v=ds.data[i]; if(!v) return; var h=b.base-b.y; if(h<14) return;
        c.fillStyle = di===0 ? '#fff' : '#1E3A8A'; c.fillText((di===1?'proj. ':'')+fmtK(v), b.x, b.y+h/2); }); }); c.restore(); }};
  op1Chart('op1-ano', {type:'bar', plugins:[_vb], data:{labels:['2025',fech?'2026':'2026 proj.'], datasets:[
      {label:'real', data:[tot25, ytd26], backgroundColor:[OP1_C.y25, OP1_C.y26], stack:'s'},
      {label:'proj.', data:[0, projRest], backgroundColor:OP1_C.proj, stack:'s'}
    ]}, options:{responsive:true, maintainAspectRatio:false, animation:false,
      plugins:{legend:{display:false}, title:{display:true, text:'Ano: '+op1Val(X.metric,tot25)+' → '+op1Val(X.metric,ano26), color:'#0D1B2E', font:{size:11, weight:'700'}},
        tooltip:{callbacks:{label:function(c){ return (c.datasetIndex===0?(c.dataIndex===0?'2025':'real '+ytdLbl):'proj. '+OP1_MES[Math.min(11,last+1)]+'–Dez')+': '+op1Val(X.metric,c.raw); }}}},
      scales:{x:{stacked:true, grid:{display:false}, ticks:{font:{size:10}}}, y:{stacked:true, beginAtZero:true, grid:{color:OP1_C.grid}, ticks:{font:{size:9}, callback:fmtAx}}}}});
  }

  brands.forEach(function(b,bi){
    var sk = b.skus, mk = X.skuMetric, t26=0,t25=0,tm26=0,tm25=0; sk.forEach(function(s){ t26+=s.a26; t25+=s.a25; tm26+=s.m26; tm25+=s.m25; });
    var nm = 'TT '+(b.marca==='OFF!'?'OFF!':b.marca);
    var L = [nm].concat(sk.map(function(s){return s.n;}));
    var hb = function(id,data,colors,signed,pct,txt){
      var fmtV = function(v){ return pct ? (v==null?'novo':(v>=0?'+':'−')+op1Num(Math.abs(v),1)+'%') : signed ? op1K(mk,v) : (mk==='val'?'R$ '+op1Num(v,1)+'k':op1Num(v)+' un'); };
      var valPl = {id:'op1val', afterDatasetsDraw:function(ch){ var c=ch.ctx, m=ch.getDatasetMeta(0); c.save(); c.font='700 9.5px system-ui,sans-serif'; c.textBaseline='middle';
        if(txt) txt.forEach(function(t,i){ if(!t) return; c.fillStyle='#7C3AED'; c.textAlign='left'; c.fillText(t, ch.scales.x.getPixelForValue(0)+4, ch.scales.y.getPixelForValue(i)); });
        m.data.forEach(function(bar,i){ var v=data[i]; if(v==null || (txt&&txt[i])) return; var neg=v<0; c.fillStyle=neg?'#DC2626':(signed?'#059669':'#1E293B'); c.textAlign=neg?'right':'left'; c.fillText(fmtV(v), bar.x+(neg?-4:4), bar.y); }); c.restore(); }};
      op1Chart(id,{type:'bar', data:{labels:L, datasets:[{data:data, backgroundColor:colors, borderRadius:3, barPercentage:0.8, categoryPercentage:0.85}]},
        plugins:[valPl],
        options:{indexAxis:'y', responsive:true, maintainAspectRatio:false, animation:false, layout:{padding:{right:6, left:4}},
          plugins:{legend:{display:false}, tooltip:{callbacks:{label:function(c){ return pct ? fmtV(c.raw) : signed ? op1K(mk,c.raw) : (mk==='val'?'R$ '+op1Num(c.raw,1)+'k':op1Num(c.raw)+' un'); }}}},
          scales:{x:{grace:'18%', grid:{color:OP1_C.grid}, ticks:{font:{size:9}, color:'#64748B'}}, y:{grid:{display:false}, ticks:{autoSkip:false, font:function(c){ return {size:9.5, weight:c.index===0?'800':'500'}; }, color:'#1E293B'}}}}});
    };
    hb('op1-b'+bi+'-1', [t26].concat(sk.map(function(s){return s.a26;})), [OP1_C.navyD].concat(sk.map(function(){return OP1_C.bar;})), false);
    var vp = function(a,b){ return b>0 ? Math.round((a/b-1)*1000)/10 : null; };
    var d1 = [vp(t26,t25)].concat(sk.map(function(s){return vp(s.a26,s.a25);})), d2 = [vp(tm26,tm25)].concat(sk.map(function(s){return vp(s.m26,s.m25);}));
    /* lançamento / histórico pequeno: YTD 2025 < 10% do YTD 2026 → sem %, mostra a venda 25 → 26 */
    var op1Lanc = [false].concat(sk.map(function(s){ return s.a26>0 && s.a25>=0 && s.a25 < s.a26*0.1; }));
    var fq = function(v){ return mk==='val' ? 'R$ '+op1Num(v||0,1)+'k' : op1Num(v||0)+' un'; };
    var tx1 = op1Lanc.map(function(f,i){ return f ? 'lançamento · 25: '+fq(sk[i-1].a25)+' → 26: '+fq(sk[i-1].a26) : ''; });
    var tx2 = op1Lanc.map(function(f,i){ return f ? 'lançamento · 25: '+fq(sk[i-1].m25)+' → 26: '+fq(sk[i-1].m26) : ''; });
    d1 = d1.map(function(v,i){ return op1Lanc[i] ? null : v; }); d2 = d2.map(function(v,i){ return op1Lanc[i] ? null : v; });
    hb('op1-b'+bi+'-2', d1, d1.map(function(v,i){ return v<0?(i?OP1_C.negB:OP1_C.neg):(i?OP1_C.posB:OP1_C.pos); }), true, true, tx1);
    hb('op1-b'+bi+'-3', d2, d2.map(function(v,i){ return v<0?(i?OP1_C.negB:OP1_C.neg):(i?OP1_C.posB:OP1_C.pos); }), true, true, tx2);
  });
  if(COB) op1CobCharts(COB); else op1Chart('op1-doh', {type:'bar', data:{labels:top.map(function(e){return e.n;}), datasets:[{label:'DOH', data:top.map(function(e){return e.doh;}), backgroundColor:OP1_C.doh, borderColor:OP1_C.bar, borderWidth:1, borderRadius:3}]},
    options:{responsive:true, maintainAspectRatio:false, animation:false, plugins:{legend:{display:false}, tooltip:{callbacks:{label:function(c){ var e=top[c.dataIndex]; return op1Num(c.raw)+' dias · estoque '+op1Num(e.est)+' un · venda '+op1Num(e.q)+' un'; }}}},
      scales:{x:{grid:{display:false}, ticks:{font:{size:9}, color:'#334155', maxRotation:40, minRotation:0}}, y:{beginAtZero:true, grid:{color:OP1_C.grid}, ticks:{font:{size:9}}}}}});
}

/* ── modo One Page × detalhado ── */
function op1SetMode(m){
  OP1.mode = m; try{ localStorage.setItem('op1-mode', m); }catch(e){ console.warn('[dashboard]', e); }
  var p = document.getElementById('panel-sellout'); if(p) p.classList.toggle('op1-on', m==='op');
  document.querySelectorAll('#op1-tg button').forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-m')===m); });
  op1Render();
  if(m!=='op'){ try{ window.dispatchEvent(new Event('resize')); }catch(e){ console.warn('[dashboard]', e); } if(typeof opRefreshVisible==='function') setTimeout(opRefreshVisible,200); }
}
function op1Later(){ [80,400].forEach(function(t){ setTimeout(function(){ if(OP1.mode==='op') op1Render(); }, t); }); }
function op1Init(){
  var p = document.getElementById('panel-sellout'); if(!p || document.getElementById('so-op1')) return;
  var f = p.querySelector('.filters');
  var tg = document.createElement('div'); tg.id = 'op1-tg';
  tg.innerHTML = '<button class="stab" data-m="op" onclick="op1SetMode(\'op\')">📄 One Page</button><button class="stab" data-m="det" onclick="op1SetMode(\'det\')">📊 Visão detalhada</button><button class="stab" title="Imprimir / salvar PDF do One Page" onclick="op1Print()">🖨</button>';
  if(f) f.appendChild(tg);
  var host = document.createElement('div'); host.id = 'so-op1';
  if(f && f.nextSibling) f.parentNode.insertBefore(host, f.nextSibling); else p.appendChild(host);
  ['switchSellOutClient','switchSJCompradora','switchNisseiComp','switchClient'].forEach(function(n){
    var fn = window[n]; if(typeof fn!=='function' || fn._op1) return;
    var w = function(){ var r = fn.apply(this, arguments); op1Later(); return r; }; w._op1 = true; window[n] = w;
  });
  var m = 'op'; try{ m = localStorage.getItem('op1-mode') || 'op'; }catch(e){ console.warn('[dashboard]', e); }
  op1SetMode(m);
  if('ResizeObserver' in window){ var lw=0; new ResizeObserver(function(){ var w=host.offsetWidth; if(w>0 && Math.abs(w-lw)>30 && OP1.mode==='op'){ lw=w; op1Render(); } }).observe(host); }
}
function op1Print(){ if(OP1.mode!=='op') op1SetMode('op'); document.body.classList.add('op1-print'); setTimeout(function(){ window.print(); setTimeout(function(){ document.body.classList.remove('op1-print'); },500); },300); }
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(op1Init, 1600); }); else setTimeout(op1Init, 1600);

/* Visão detalhada: cards "Gestão de Estoque" antigos — as áreas Cobertura/Importância ficam fora do card no HTML;
   move-as para dentro do card correspondente (prefixo do id de *-estoque-barras) */
function op1EstoqueOld(){
  document.querySelectorAll('.op-est-old').forEach(function(card){
    var b = card.querySelector('[id$="-estoque-barras"]'); if(!b) return;
    var pre = b.id.replace(/-estoque-barras$/,'');
    ['cobertura','importancia','tend','linha'].forEach(function(s){ var el = document.getElementById(pre+'-estoque-'+s); if(el && !card.contains(el)) card.appendChild(el); });
  });
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', function(){ setTimeout(op1EstoqueOld, 900); }); else setTimeout(op1EstoqueOld, 900);

