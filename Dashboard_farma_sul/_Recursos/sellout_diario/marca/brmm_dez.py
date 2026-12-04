"""Acrescenta Dez (2026 parcial × 2025 inteiro) ao BRMM da aba 3D — Sell Out por marca no ano-calendário.
  - São João: real por marca (Qlik, último sj_qlik/sj_marca_AAAAMMDD.json).
  - Nissei: real por marca (portal PIN, último nissei_marca_AAAAMMDD.json, linhas "Dezembro de 2026/2025"); OFF, Exposis, Raid, Lysoform.
  - Demais clientes: total do cliente em Dez no dashboard × mix de marcas de Nov do próprio cliente (Nov/26 para 2026, Nov/25 para 2025).
  - Cliente sem Dez/26 no dashboard: null (fica fora da comparação, como Clamed Nov antes de fechar).
Uso: python brmm_dez.py <dashboard_base.html> <apresentacao_3d.html>
Chamado no fim do atualizar_snapshot_3d.py, que regrava o BRMM com Jan–Nov."""
import sys, os, re, json, glob
H, P = sys.argv[1:3]
B = os.path.dirname(os.path.abspath(__file__)); DAD = os.path.join(B, "..", "dados")
sys.path.insert(0, os.path.abspath(os.path.join(B, "..", "..", "..")))
import dashboard_dados as dd
d = dd.Dashboard(H); arr = d.ler
t = d.pos("total:", d.pos("const NS ="))
TOT = {"SJ": (arr("const SJ_REC", "2026"), arr("const SJ_REC", "2025")), "GAM": (arr("const GAM_REC", "2026"), arr("const GAM_REC", "2025")),
       "NS": (arr("rec:", "2026", t), arr("rec:", "2025", t)), "PV": (arr("const PV_REC", "2026"), arr("const PV_REC", "2025")),
       "GA": (arr("const GAUCHA_REC", "2026"), arr("const GAUCHA_REC", "2025")),
       "CL": (arr("const CL_VOL_2026 ="), arr("const CL_VOL_2025 =")), "RM": (arr("const RIOMED_REC_2026 ="), arr("const RIOMED_REC_2025 ="))}

h = open(P, encoding="utf-8", newline="").read()
m = re.search(r"var BRMM=(\{.*?\});\n", h, flags=re.S)
BR = json.loads(m.group(1)); ms = BR["meses"]
if len(ms) == 11: ms.append("Dez")
assert ms[-1] == "Dez" and len(ms) == 12
for b in BR["B"]:
    for c in BR["B"][b]:
        for k in ("r26", "r25"):
            a = BR["B"][b][c][k]; BR["B"][b][c][k] = (a + [0.0] * 12)[:12]

# São João real (Qlik)
sjf = sorted(f for f in glob.glob(os.path.join(DAD, "sj_qlik", "sj_marca_2026????.json")))
real = {}
if sjf:
    S = json.load(open(sjf[-1], encoding="utf-8")); sm = S["meses"]
    if "2026-12" in sm:
        real["SJ"] = {b: (x["rec"][sm.index("2026-12")], x["rec"][sm.index("2025-12")] if "2025-12" in sm else 0.0) for b, x in S["marca"].items()}
# Nissei real (PIN por marca)
nsf = sorted(glob.glob(os.path.join(DAD, "nissei_marca_2026????.json")))
if nsf:
    X = json.load(open(nsf[-1], encoding="utf-8")); o = {}
    def brl(s): return float(s.split("R$")[1].strip().replace(".", "").replace(",", "."))
    for k, b in (("OFF", "OFF!"), ("EXPOSIS", "EXPOSIS"), ("RAID", "RAID"), ("LYSOFORM", "LYSOFORM")):
        L = {ln.split("\t")[0].strip(): brl(ln) for ln in X.get(k, []) if "\t" in ln and "R$" in ln}
        if "Dezembro de 2026" in L: o[b] = (L["Dezembro de 2026"], L.get("Dezembro de 2025", 0.0))
    if o: real["NS"] = o

clis = {c for b in BR["B"] for c in BR["B"][b]}
for c in clis:
    t26, t25 = TOT[c][0][11] if c in TOT else None, TOT[c][1][11] if c in TOT else None
    if c in real:
        for b in BR["B"]:
            if c in BR["B"][b]:
                v = real[c].get(b)
                BR["B"][b][c]["r26"][11] = round(v[0], 2) if v else 0.0
                BR["B"][b][c]["r25"][11] = round(v[1], 2) if v else 0.0
        for b, v in real[c].items():
            if b not in BR["B"] or c not in BR["B"][b]:
                BR["B"].setdefault(b, {})[c] = {"r26": [0.0] * 11 + [round(v[0], 2)], "r25": [0.0] * 11 + [round(v[1], 2)]}
        continue
    n26 = sum((BR["B"][b][c]["r26"][10] or 0) for b in BR["B"] if c in BR["B"][b])
    n25 = sum((BR["B"][b][c]["r25"][10] or 0) for b in BR["B"] if c in BR["B"][b])
    for b in BR["B"]:
        if c not in BR["B"][b]: continue
        x = BR["B"][b][c]
        x["r26"][11] = None if t26 is None else (round(t26 * (x["r26"][10] or 0) / n26, 2) if n26 else 0.0)
        x["r25"][11] = round((t25 or 0) * (x["r25"][10] or 0) / n25, 2) if n25 else 0.0
BR.setdefault("fonte", {})["Dez"] = "SJ real (Qlik), Nissei real (PIN), demais = total do cliente em Dez × mix de marcas de Nov"
h = h[:m.start()] + "var BRMM=" + json.dumps(BR, ensure_ascii=False, separators=(",", ":")) + ";\n" + h[m.end():]
open(P, "w", encoding="utf-8", newline="").write(h)
for b in ("OFF!", "EXPOSIS", "RAID", "GLADE", "LYSOFORM", "PATO", "PATO BLOCK"):
    x = BR["B"].get(b, {})
    print(f"{b:10s} Dez/26 " + " · ".join(f"{c} {('—' if v['r26'][11] is None else round(v['r26'][11]))}" for c, v in sorted(x.items())))
print("Dez/26 real:", {c: sorted(v) for c, v in real.items()})
