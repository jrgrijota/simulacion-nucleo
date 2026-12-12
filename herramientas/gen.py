# Genera js/datos.js con las masas atómicas (AME2020) y las semividas y modos de
# desintegración (NUBASE2020) de todos los núclidos conocidos.
# Fuente única: el paquete «mendeleev» (pip install mendeleev), que empaqueta esas dos tablas.
# Uso: python3 herramientas/gen.py
import json, math, os
from mendeleev.fetch import fetch_table

iso = fetch_table('isotopes')
dec = fetch_table('isotopedecaymodes')
U = {'ysec':1e-24,'zsec':1e-21,'asec':1e-18,'psec':1e-12,'nsec':1e-9,'usec':1e-6,'msec':1e-3,'sec':1,
     'minute':60,'hour':3600,'day':86400,'year':31556926,'kyear':31556926e3,'Myear':31556926e6,
     'Gyear':31556926e9,'Tyear':31556926e12,'Pyear':31556926e15,'Eyear':31556926e18,
     'Zyear':31556926e21,'Yyear':31556926e24}
primero = dec.sort_values('id').groupby('isotope_id').first()['mode'].to_dict()
def modo(m):
    if not isinstance(m, str): return 'x'
    if m in ('A',): return 'a'
    if m.startswith('B-') or m == '2B-': return 'b'
    if m.startswith('B+') or m in ('EC', 'e+', '2B+', 'EC+B+'): return 'p'
    if m == 'SF': return 'f'
    return 'x'
out = {}
for r in iso.sort_values(['atomic_number', 'mass_number']).itertuples():
    t = 0
    if r.is_radioactive:
        t = -1  # radiactivo de semivida no medida
        if isinstance(r.half_life_unit, str) and not math.isnan(r.half_life):
            t = r.half_life * U[r.half_life_unit]
    m = 's' if not t or t > 31556926e12 else modo(primero.get(r.id))
    ts = 0 if not t else -1 if t < 0 else float('%.4g' % t)
    out.setdefault(int(r.atomic_number), []).append([int(r.mass_number), round(float(r.mass), 6), ts, m])
dst = os.path.join(os.path.dirname(__file__), '..', 'js', 'datos.js')
with open(dst, 'w') as f:
    f.write('// GENERADO por herramientas/gen.py. No editar a mano.\n')
    f.write('// Masas atómicas en u (AME2020) y semividas en s y modo principal (NUBASE2020).\n')
    f.write('// Por elemento Z: [A, masa atómica, semivida (0 = estable, -1 = no medida), modo] con modo s estable, a alfa, b beta−, p beta+ o captura, f fisión espontánea, x otros.\n')
    f.write('window.NUCLIDOS=' + json.dumps(out, separators=(',', ':')) + ';\n')
print(sum(len(v) for v in out.values()), os.path.getsize(dst))
