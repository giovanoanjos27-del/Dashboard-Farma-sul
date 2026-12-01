"""One Page (01/12/2026): o mês parcial do Sell Out fecha sozinho e o Mercado Nielsen segue o último mês da base.
  1) SO_PARCIAL.mes vira getter: quando a data do parcial do cliente selecionado (SO_PARCIAL.ate / SO_PARCIAL_CLI) chega ao
     último dia do mês (ou passa dele), não há mês parcial (mes = -1) e o mês entra como fechado em todas as telas que usam
     SO_PARCIAL / soParcialDe (One Page, tabelas mensais, tooltips). Ex.: ate '30/11' → Nov fechado; Clamed '15/11' → Nov parcial.
  2) Mercado Nielsen do One Page: períodos (ano-calendário, FY, mês, 12 meses, FY anterior) montados a partir do último mês
     de NQ_PR.meses, em vez de fixos em Out/26.
  3) Texto do setor Higiene Pessoal da Araujo: base de sell out Jan/23–Nov/26.
Uso: python op1_mes_fechado.py   (grava pela dashboard_dados: versão antes/depois + cópia do Giovano/index.html)"""
import os, sys
PASTA = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
sys.path.insert(0, PASTA)
import dashboard_dados as dd

D = dd.Dashboard()
assert "SO_PARCIAL,'mesG'" not in D.h, "já aplicado"


def rep(a, b):
    if D.h.count(a) != 1 and D.h.count(a.replace("\n", "\r\n")) == 1: a, b = a.replace("\n", "\r\n"), b.replace("\n", "\r\n")
    assert D.h.count(a) == 1, (D.h.count(a), a[:90]); D.h = D.h.replace(a, b); D.log.append(a[:60])


# ── 1) mês parcial fecha sozinho ──
rep("/* mês parcial do Sell Out: fica fora das comparações e aparece à parte (null quando o mês fechar) */",
    "/* mês parcial do Sell Out: fica fora das comparações e aparece à parte. Fecha sozinho: quando a data do parcial do cliente\n"
    "   (ate / SO_PARCIAL_CLI) chega ao último dia do mês, SO_PARCIAL.mes = -1 e o mês entra como fechado. Mês novo: trocar mes e ate. */")
rep("function soParcialDe(a){",
    "(function(){ if(typeof SO_PARCIAL==='undefined'||!SO_PARCIAL) return; var m0=SO_PARCIAL.mes; Object.defineProperty(SO_PARCIAL,'mesG',{value:m0});\n"
    "  Object.defineProperty(SO_PARCIAL,'mes',{get:function(){ var p=String(SO_PARCIAL.ate||'').split('/'), d=+p[0], mm=(+p[1]||(m0+1))-1, an=SO_PARCIAL.ano||2026;\n"
    "    return (mm>m0 || (mm===m0 && d>=new Date(an,m0+1,0).getDate())) ? -1 : m0; }}); })();\n"
    "function soParcialDe(a){")

# ── 2) períodos do Mercado Nielsen a partir do último mês da base ──
rep("var OP1_MERC_PER = {cal:", "var OP1_MERC_PER_FIXO = {cal:")
rep("function op1MercSet(v){",
    "/* períodos montados do último mês de NQ_PR.meses (base Nielsen do dashboard); OP1_MERC_PER_FIXO só se a base faltar */\n"
    "function op1MercPers(){ var MM=(typeof NQ_PR!=='undefined'&&NQ_PR&&NQ_PR.meses)||[], u=MM[MM.length-1]; if(!u) return OP1_MERC_PER_FIXO;\n"
    "  var MS=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'], q=u.split('/'), mi=MS.indexOf(q[0]), a=+q[1]; if(mi<0||!a) return OP1_MERC_PER_FIXO;\n"
    "  var L=function(m,y){ while(m<0){ m+=12; y--; } return MS[m]+'/'+y; }, U=MS[mi], uA=L(mi,a-1), f=mi>=6?a:a-1, m12=L(mi-11,a), m12A=L(mi-11,a-1);\n"
    "  return {cal:{t:'Jan–'+U+'/'+a+' (ano-calendário)', c:'Jan–'+U+'/'+a+' vs Jan–'+U+'/'+(a-1), a:['Jan/'+a,u], p:['Jan/'+(a-1),uA]},\n"
    "    fy:{t:'FY'+(f+1)+' · Jul–'+U+'/'+a, c:'Jul/'+f+'–'+u+' vs Jul/'+(f-1)+'–'+uA, a:['Jul/'+f,u], p:['Jul/'+(f-1),uA]},\n"
    "    mes:{t:u+' (mês)', c:u+' vs '+uA, a:[u,u], p:[uA,uA]},\n"
    "    mat:{t:'Últimos 12 meses ('+m12+'–'+u+')', c:m12+'–'+u+' vs '+m12A+'–'+uA, a:[m12,u], p:[m12A,uA]},\n"
    "    fyAnt:{t:'FY'+f+' · Jul/'+(f-1)+'–Jun/'+f, c:'Jul/'+(f-1)+'–Jun/'+f+' vs Jul/'+(f-2)+'–Jun/'+(f-1), a:['Jul/'+(f-1),'Jun/'+f], p:['Jul/'+(f-2),'Jun/'+(f-1)]}}; }\n"
    "function op1MercSet(v){")
rep("var M = NQ_PR.meses, P = OP1_MERC_PER[per] || OP1_MERC_PER.cal;", "var M = NQ_PR.meses, PS = op1MercPers(), P = PS[per] || PS.cal;")
rep("var opts = Object.keys(OP1_MERC_PER).map(function(k){ return '<option value=\"'+k+'\"'+(k===op1MercPer?' selected':'')+'>'+OP1_MERC_PER[k].t+'</option>'; }).join('');",
    "var PS = op1MercPers(), opts = Object.keys(PS).map(function(k){ return '<option value=\"'+k+'\"'+(k===op1MercPer?' selected':'')+'>'+PS[k].t+'</option>'; }).join('');")
assert "OP1_MERC_PER[" not in D.h and "OP1_MERC_PER)" not in D.h

# ── 3) Araujo Higiene Pessoal ──
rep("não aparecem na base de sell out (Jan/23–Out/26)", "não aparecem na base de sell out (Jan/23–Nov/26)")

print("\n".join(D.log))
print(D.salvar("OP1NovFechado"))
