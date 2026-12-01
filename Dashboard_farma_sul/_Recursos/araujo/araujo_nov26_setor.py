"""Araujo › Nov/26 fechado também por SETOR e por MARCA/SKU (01/12/2026).
O araujo_nov26.py gravou só o total (ARAUJO_REC/VOL_2026[10]); ARAUJO_SETOR (Perfumaria/Conveniência, base do JBP e do One Page por setor)
ficou com Nov = 0 e o SO_OP da Araujo (gráficos de marca do One Page e do JBP) seguia em referência Out/26 (YTD Jan–Out).
Fonte: 'araujo novo/Mapa de vendas e estoque - detalhado JXJ novembro fechado.xlsx' (VENDA GERAL, 202611), SKU → setor/marca/sub categoria
pela aba BASE PROCV da 'BASE SELL OUT ARAUJO-23-24-25-26.xlsx' (mesma classificação do araujo_setor_jbp.py); Nov/25 por SKU da aba VALOR 23 A 25.
  · ARAUJO_SETOR.{perfumaria,conveniencia}.rec/vol['2026'][10]
  · SO_OP.clientes.{araujo, araujo_perf, araujo_conv}: a26 += Nov/26, a25 += Nov/25, m26/m25 = Nov, ref Nov/26 · ytd Jan–Nov · mesExt Novembro
Uso: python araujo_nov26_setor.py [--simular]   (grava pela dashboard_dados: versão antes/depois + cópia do Giovano/index.html)"""
import collections, json, os, re, sys, warnings
import pandas as pd, openpyxl
warnings.filterwarnings("ignore"); sys.stdout.reconfigure(encoding="utf-8")
A = os.path.dirname(os.path.abspath(__file__)); PASTA = os.path.abspath(os.path.join(A, "..", ".."))
sys.path.insert(0, PASTA)
import dashboard_dados as dd
SIM = "--simular" in sys.argv
B = os.path.join(A, "TransferXL-06BCNjgwr5kgG", "BASE SELL OUT ARAUJO-23-24-25-26.xlsx")
X = os.path.join(A, "araujo novo", "Mapa de vendas e estoque - detalhado JXJ novembro fechado.xlsx")
num = lambda v: float(v) if isinstance(v, (int, float)) else 0.0
nome = lambda p: " ".join(w.capitalize() for w in str(p).split())
MAR = lambda m: {"OFF": "OFF!"}.get(str(m).strip().upper(), str(m).strip().upper())
sub = lambda x: "KIT EXPOSIS" if str(x).startswith("KIT EXPOSIS") else str(x)
SET = {"PERFUMARIA": "perfumaria", "CONVENIÊNCIA": "conveniencia"}

# classificação por código (BASE PROCV) e Nov/25 por código (VALOR/UND 23 a 25)
pv = pd.read_excel(B, sheet_name="BASE PROCV")
CL = {str(r["Cód Produto DV"]).strip(): r for _, r in pv.iterrows() if str(r["Cód Produto DV"]) != "nan"}
v = pd.read_excel(B, sheet_name="VALOR 23 A 25"); v = v[v["ANO"] == 2025]
N25 = collections.defaultdict(float)
for _, r in v.iterrows(): N25[str(r["Cód Produto DV"]).strip()] += float(r["NOVEMBRO"]) if pd.notna(r["NOVEMBRO"]) else 0.0

# venda Nov/26 por código
R = list(openpyxl.load_workbook(X, read_only=True, data_only=True)["VENDA GERAL"].iter_rows(values_only=True))
hi = next(i for i, r in enumerate(R) if r and "Cód Produto DV" in r)
VEN = {}
for r in R[hi + 1:]:
    if not r[1] or str(r[1]).lower().startswith("total"): continue
    VEN[str(r[1]).strip()] = (str(r[2]).strip(), num(r[5]), num(r[6]))

rec = collections.Counter(); vol = collections.Counter(); sem = []
for c, (p, q, val) in VEN.items():
    s = SET.get(str(CL[c]["SETOR"]).strip().upper()) if c in CL else None
    if not s: sem.append((c, p, round(val, 2))); continue
    rec[s] += val; vol[s] += q
print("Nov/26 total R$", round(sum(x[2] for x in VEN.values()), 2), "· un", round(sum(x[1] for x in VEN.values())))
for s in ("perfumaria", "conveniencia"): print(f"  {s}: R$ {rec[s]:,.2f} · {vol[s]:,.0f} un")
print("  sem setor:", len(sem), "· R$", round(sum(x[2] for x in sem), 2), sem[:8])

D = dd.Dashboard()
a = D.h.index("var ARAUJO_SETOR = ") + len("var ARAUJO_SETOR = "); AS, n = json.JSONDecoder().raw_decode(D.h[a:])
for s in ("perfumaria", "conveniencia"):
    print(f"  {s} Out/26 R$ {AS[s]['rec']['2026'][9]:,.0f} · Nov/26 antes {AS[s]['rec']['2026'][10]} → {rec[s]:,.0f} · Nov/25 {AS[s]['rec']['2025'][10]:,.0f}")
    AS[s]["rec"]["2026"][10] = round(rec[s], 2); AS[s]["vol"]["2026"][10] = round(vol[s])
D.h = D.h[:a] + json.dumps(AS, separators=(",", ":")) + D.h[a + n:]; D.log.append("ARAUJO_SETOR Nov/26")

# SO_OP: soma Nov ao YTD e troca o mês de referência para Nov
a = D.h.index("var SO_OP = ") + len("var SO_OP = "); so, n = json.JSONDecoder().raw_decode(D.h[a:])
CH = {"araujo": (None, lambda r: nome(r["Produto"])), "araujo_perf": ("PERFUMARIA", lambda r: nome(sub(r["SUB CATEGORIA"]))),
      "araujo_conv": ("CONVENIÊNCIA", lambda r: nome(r["Produto"]))}
for ck, (setor, chave) in CH.items():
    c_ = so["clientes"][ck]; assert c_.get("ref") == "Out/26", (ck, c_.get("ref"))
    agg = collections.defaultdict(lambda: [0.0, 0.0])                        # (marca, chave) → [Nov/26, Nov/25]
    for c, (p, q, val) in VEN.items():
        if c not in CL or (setor and str(CL[c]["SETOR"]).strip().upper() != setor): continue
        agg[(MAR(CL[c]["MARCA"]), chave(CL[c]))][0] += val
    for c, x in N25.items():
        if c not in CL or (setor and str(CL[c]["SETOR"]).strip().upper() != setor): continue
        agg[(MAR(CL[c]["MARCA"]), chave(CL[c]))][1] += x
    idx = {(b["marca"], s["n"]): s for b in c_["brands"] for s in b["skus"]}
    novos = 0
    for (mc, k_), (n26, n25) in agg.items():
        if ck == "araujo_perf" and mc == "METHOD": continue                  # gráficos de marca da Perfumaria = OFF!/Exposis
        s = idx.get((mc, k_))
        if s is None:
            if not n26 and not n25: continue
            b = next((b for b in c_["brands"] if b["marca"] == mc), None)
            if b is None: b = {"marca": mc, "skus": []}; c_["brands"].append(b)
            s = {"n": k_, "a26": 0.0, "a25": 0.0, "m26": 0.0, "m25": 0.0}; b["skus"].append(s); idx[(mc, k_)] = s; novos += 1
        s["a26"] = round(s["a26"] + n26 / 1e3, 1); s["a25"] = round(s["a25"] + n25 / 1e3, 1); s["m26"] = round(n26 / 1e3, 1); s["m25"] = round(n25 / 1e3, 1)
    for (mc, k_), s in idx.items():                                           # SKU sem venda em Nov: mês = 0
        if (mc, k_) not in agg: s["m26"] = 0.0; s["m25"] = 0.0
    for b in c_["brands"]: b["skus"].sort(key=lambda s: -s["a26"])
    c_.update(ref="Nov/26", ytd="Jan–Nov", mesExt="Novembro")
    t26 = sum(s["a26"] for b in c_["brands"] for s in b["skus"]); m26 = sum(s["m26"] for b in c_["brands"] for s in b["skus"])
    print(f"  SO_OP {ck}: YTD Jan–Nov R$ {t26:,.1f} mil · Nov R$ {m26:,.1f} mil · chaves novas {novos}")
D.h = D.h[:a] + json.dumps(so, ensure_ascii=False, separators=(",", ":")) + D.h[a + n:]; D.log.append("SO_OP Araujo ref Nov/26")
if SIM: sys.exit()
print(D.salvar("AraujoNovSetor"))
