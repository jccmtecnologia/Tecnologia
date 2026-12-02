"""Utilidades comunes de los generadores de bancos de problemas de los laboratorios de los bloques A, E y G
(proyectos, sistemas informáticos emergentes y tecnología sostenible): formato de cada problema y escritura de banco.js."""
import json, os

P = {0.25: '0,25', 0.5: '0,5', 0.75: '0,75', 1: '1', 1.25: '1,25', 1.5: '1,5', 1.75: '1,75', 2: '2'}

def fmt(x, d=2):
    """número con coma decimal y espacios de miles (como toLocaleString('es-ES') en los textos del banco)"""
    if isinstance(x, int) or float(x).is_integer() and abs(x) < 1e15:
        s = f'{int(round(x)):,}'.replace(',', ' ')
        return s if abs(x) >= 10000 else s.replace(' ', '')
    s = f'{x:,.{d}f}'.rstrip('0').rstrip('.')
    ent, _, dec = s.partition('.')
    ent = ent.replace(',', ' ')
    if abs(x) < 10000: ent = ent.replace(' ', '')
    return ent + (',' + dec if dec else '')

def prob(id_, t, enun, aps, sol, ojo=None, res='', fig=None):
    assert abs(sum(p for _, p in aps) - 2.5) < 1e-9, (id_, sum(p for _, p in aps))
    li = ''.join(f'<li>({P[p]} p) {a}</li>' for a, p in aps)
    h = (f'<details data-bp="{id_}"><summary>Problema {id_} · {t} <span class="pts">2,5 p</span></summary>'
         f'<p><b>Enunciado.</b> {enun}</p>' + ('@@FIG@@' if fig else '') + f'<ol type="a">{li}</ol><h4>Solución</h4><div class="eqb">{sol}</div>')
    if ojo: h += f'<div class="warn">⚠ {ojo}</div>'
    return {'id': id_, 't': t, 'html': h + '</details>', 'res': res, 'fig': fig}

def tabla(head, rows):
    return ('<table><thead><tr>' + ''.join(f'<th>{x}</th>' for x in head) + '</tr></thead><tbody>'
            + ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows) + '</tbody></table>')

def write(B, intro, lab, gen):
    def js_html(x):
        s_ = json.dumps(x['html'], ensure_ascii=False)
        if not x['fig']: return s_
        expr, cap = x['fig']
        f = 'FIG.cfig(' + expr + ',' + json.dumps(cap, ensure_ascii=False) + ')'
        return '()=>' + s_.replace('@@FIG@@', '"+' + f + '+"')
    parts = []
    for k, n_, d_, gg in B:
        ps = ','.join('{id:%s,t:%s,html:%s,res:%s}' % (json.dumps(x['id']), json.dumps(x['t'], ensure_ascii=False), js_html(x), json.dumps(x['res'], ensure_ascii=False)) for x in gg)
        parts.append('{k:%s,n:%s,d:%s,p:[%s]}' % (json.dumps(k), json.dumps(n_, ensure_ascii=False), json.dumps(d_, ensure_ascii=False), ps))
    out = (f'/* ===== Banco de problemas tipo PAU · datos (generados y verificados: tools/{gen}) ===== */\n'
           'LAB.banco={\n intro:' + json.dumps(intro, ensure_ascii=False) + ',\n groups:[' + ',\n'.join(parts) + ']\n};\n')
    dst = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'tei2', lab, 'banco.js')
    open(dst, 'w', encoding='utf-8').write(out)
    print(len(out), sum(len(g) for *_, g in B), 'problemas ->', os.path.normpath(dst))
