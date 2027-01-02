#!/usr/bin/env python3
"""Ģenerē funkciju reģistru, 1.0 apjomu un aprobācijas plānu no progress/data.json un CHANGELOG.md.
Palaiž no repozitorija saknes: python3 -I docs/nodosana/registri.py [ceļš uz data.json].
data.json pieder CONTROL (zars v2vjrk); šis skripts to tikai lasa. Jaunāko ņem ar
`git show origin/claude/project-thread-v2vjrk:progress/data.json > /tmp/data.json`. Ar roku ģenerētos failus nelabo."""
import collections, json, re, sys

d = json.load(open(sys.argv[1] if len(sys.argv) > 1 else 'progress/data.json', encoding='utf-8'))
log = open('CHANGELOG.md', encoding='utf-8').read()
# Žurnāla saites ir no saknes; ģenerētais fails ir divas mapes dziļāk.
log = re.sub(r'\]\((?!http|#)', '](../../', log)
ST = {'idea': 'ideja', 'planned': 'plānots', 'doing': 'izstrādē', 'built': 'uzbūvēts', 'approval': 'gaida aprobāciju',
      'test': 'testa vidē', 'ok': 'Jānis apstiprināja', 'merged': 'apvienots', 'pub': 'publicēts', 'later': 'atlikts',
      'cancelled': 'atcelts', 'failed': 'aprobācijā kļūdas'}
phases = d['phases']
work = [dict(i, phase=p['k'], pt=p['title']) for p in phases if p['k'] != 'NA' for i in p['items']]
ideas = [i for p in phases if p['k'] == 'NA' for i in p['items']]
checks = {}
for a in d['approvals']:
    for c in a.get('checks', []):
        x = checks.setdefault(c['id'], dict(c, vers=[], items=a.get('items', [])))
        x['vers'].append(a['ver'])
        if c.get('result') != 'na' and set(x.get('all', [])) == {'na'}:
            x.update(t=c['t'], note=c.get('note', ''))
        # „Nav attiecināms” vienā versijā neaizstāj atvērtu pārbaudi ar to pašu ID citā versijā.
        if c.get('result') not in (None, 'none', 'na'):
            x.update(result=c['result'], note=c.get('note', ''), at=a['ver'])
        x.setdefault('all', []).append(c.get('result'))
for x in checks.values():
    x['result'] = 'na' if set(x['all']) == {'na'} else 'none' if x.get('result') == 'na' else x.get('result')

def cell(s):
    return re.sub(r'\s+', ' ', str(s or '')).replace('|', '/').strip() or '–'

def fact(i, k):
    if k in i.get('na', []):
        return 'n/a'
    return 'jā' if i.get('facts', {}).get(k) else '–'

def branch(i):
    f = i.get('facts', {})
    if f.get('pub'):
        return 'main'
    if i['st'] == 'merged':
        return 'main'
    if i['id'].startswith('K-1') and i['id'] >= 'K-14' or i['id'] in ('K-03', 'K-11', 'K-12'):
        return 'v2vjrk'
    if f.get('test') or f.get('built'):
        return 'r9jpnf'
    return 'mwjxn4-03f' if i['id'] == '03-14' else '–'

def bugs_for(i):
    return ', '.join(b['id'] for b in d['bugs'] if i['id'] in b.get('items', []))

# Funkciju reģistrs
out = ['# Funkcionalitātes un prasību reģistrs', '',
       'Ģenerēts ar [registri.py](registri.py) no CONTROL datiem (`progress/data.json`, %s) un [CHANGELOG](../../CHANGELOG.md). '
       'Identifikatori ir tie paši, kas CONTROL panelī. Jāņa sākotnējie formulējumi un papildinājumu vēsture: [prasību reģistrs](../DRYRAY_PLANS.md#jāņa-prasību-reģistrs) un [uzdevumi](../uzdevumi/).' % d['updated'],
       '', 'Kolonnas: U uzbūvēts, A automātiski pārbaudīts (imitācija), T testa vidē, Ap Jāņa praktiski apstiprināts, P publicēts.', '']
for p in phases:
    if p['k'] == 'NA':
        continue
    out += ['## %s. %s' % (p['k'], p['title']), '',
            '| ID | Prasība | Statuss | Versija | Zars | U | A | T | Ap | P | Defekti | Turpmāk / piezīme |',
            '|---|---|---|---|---|---|---|---|---|---|---|---|']
    for i in p['items']:
        t = cell(i['t']) + (' (sākotnēji: %s)' % cell(i['orig']) if i.get('orig') and i['orig'] != i['t'] else '')
        out.append('| %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s | %s |' % (
            i['id'], t, ST.get(i['st'], i['st']), cell(i.get('ver')), branch(i),
            fact(i, 'built'), fact(i, 'auto'), fact(i, 'test'), fact(i, 'ok'), fact(i, 'pub'), cell(bugs_for(i)), cell(i.get('n'))))
    out.append('')
out += ['## NA. Neapstiprinātas nākotnes idejas', '', 'Izstrādi nesākt. Pilnā tabula: [DRYRAY_PLANS](../DRYRAY_PLANS.md#nākotnes-attīstības-priekšlikumi-na01na27).', '',
        '| ID | Ideja |', '|---|---|'] + ['| %s | %s |' % (i['id'], cell(i['t'])) for i in ideas] + ['']
out += ['## Iespējas un izmaiņas pa versijām', '', 'Katrs CHANGELOG ieraksts ar identifikatoru, no pirmās versijas. Ietver arī labojumus, tāpēc tas nav unikālu funkciju skaits.', '',
        '| ID | Versija | Ieraksts |', '|---|---|---|']
n = 0
for block in re.split(r'^## ', log, flags=re.M)[1:]:
    head, _, body = block.partition('\n')
    ver = re.search(r'\d+\.\d+(\.\d+)?', head)
    ver = ver.group(0) if ver else head.strip()
    bullets = [m.strip() for m in re.findall(r'^- (.+(?:\n  .+)*)', body, flags=re.M)]
    if not bullets:
        bullets = [x.strip() for x in body.split('\n\n') if x.strip() and not x.startswith('#')]
    for k, b in enumerate(bullets, 1):
        out.append('| V%s-%02d | %s | %s |' % (ver, k, ver, cell(b)))
        n += 1
open('docs/nodosana/FUNKCIJU_REGISTRS.md', 'w', encoding='utf-8').write('\n'.join(out) + '\n')

# 1.0 apjoms
AFTER = {'13-01': 'Arduino un citi ārējie mērķi (L33)', '04-07': 'cita veida reģistrācija (L28)', '10-06': 'viena licence vairākiem vadītājiem (L35)', '10-07': 'automatizēta licenču pārdošana (L31)', '05-08': 'citas projektora spēles', '06-05': 'IP kameras („ieplānot, vēlāk”)'}
NOTE = {'10-02': 'atlikts (CONTROL L1), bet vajadzīgs līdz 1.0', '12-02': 'atlikts (CONTROL L1), bet vajadzīgs līdz 1.0',
        '03-14': 'plānots: pēc tiešsaistes funkcijām; vieta plānā augstāk'}
done, need, after, dropped = [], [], [], []
for i in work:
    if i['id'] == '00-08' or i['st'] == 'cancelled':
        dropped.append(i)
    elif i['id'] in AFTER:
        after.append(i)
    elif i['st'] in ('pub', 'merged', 'ok'):
        done.append(i)
    else:
        need.append(i)
out = ['# Sākotnējais 13 posmu plāns un DRYRAY 1.0', '',
       'Jāņa virziens: **līdz 1.0 jāizpilda sākotnējais 13 posmu plāns** (30.12.2026.), **izņemot 13. posmu** (01.01.2027.). Agrākais mērķis ap 2027. gada janvāra vidu vairs nav spēkā: pārskata termiņu, ne apjomu (L55). Plāns: [DRYRAY_PLANS](../DRYRAY_PLANS.md) un [uzdevumi 01–13](../uzdevumi/); sākotnējā redakcija [arhīvā](../arhivs/DRYRAY_PLANS_sakotnejais.md). '
       'Papildinājumi, kas pieskaitīti posmiem: [F01–F10](../uzdevumi/14_rezimi_un_8_pozicijas.md) un 8 pozīcijas (06, 09), [ST01–ST16](../uzdevumi/07_studio_ST_uzdevums.md) (07), ceļvedis (07-10), sadaļas T (uztveršana), CF (vides), K (caurviju prasības). '
       'Apjomu Jānis noteica 30.12.2026. (CONTROL L16–L18) un 01.01.2027. (L28–L33, L35–L37); prasību sadalījumu pa rindām pēc šiem lēmumiem veica aģents.', '',
       '## Īpašnieka lēmumi par apjomu (01.01.2027.)', '',
       'Jaunākie; kur atšķiras no 30.12., spēkā ir šie.', '',
       '- **L28.** Reģistrācija un pieslēgšanās tikai ar Google kontu. Cita veida reģistrācija pēc 1.0.',
       '- **L29.** Lietotāja dati glabājas viņa Google Drive.',
       '- **L30.** Divi bezmaksas izmēģinājumi (agrāk trīs). To datu saglabāšanu groza jaunākais L50 (02.01.): bez licences vēsturi neglabā.',
       '- **L31.** Licences izsniedz manuāli; īpašnieka panelī kodi, atlaides un bezmaksas licences. Automatizēta pārdošana pēc 1.0.',
       '- **L32.** Bezsaistes licences apliecība uz 30 dienām ir 1.0.',
       '- **L33.** Arduino un citu ārējo mērķu integrācija pēc 1.0; 13. posms vairs nav 1.0 daļa.',
       '- **L35.** Katram vadītājam sava licence; viena licence vairākiem vadītājiem pēc 1.0.',
       '- **L36.** Bez interneta strādā viss treniņš, arī mērķa atrašana un lāzera uztveršana.',
       '- **L37.** Nodarbību dati ar dalībnieku vārdiem sinhronizējas vadītāja Google Drive starp viņa ierīcēm; pēc 1.0 veidu pārskatīs.', '',
       'Kurš Claude konts ko dara: [paralēlais darbs](PARALELA_IZSTRADE.md). Vēl neatbildēts, kas ietekmē apjomu: [L1](../DRYRAY_NEATRISINATIE.md#jautājumi-īpašniekam-01012027).', '',
       '## Īpašnieka lēmumi par apjomu (30.12.2026.)', '',
       '- **L16.** (grozīts ar L33) 1.0 ir viss 13 posmu plāns, ieskaitot vajadzīgās praktiskās pārbaudes. Automātiska pārbaude to neaizstāj.',
       '- **L17.** (grozīts ar L33: arī 13-01 ir pēc 1.0) NA17–NA23 paliek pēc 1.0, ja tās nav sākotnējā plāna obligātās prasības. Pārbaudīts pret sākotnējo plānu un [13. posma uzdevumu](../uzdevumi/13_sensori.md): neviena nav. 30.12. obligāts bija uzdevumā rakstītais: savs Arduino mērķis caur USB (13-01).',
       '- **L18.** Citas projektora spēles (05-08) un IP kameras (06-05) paliek pēc 1.0. Tās nav atceltas.', '',
       '### Darba bez interneta vieta 1.0 plānā', '',
       'L36 (01.01.2027.): bez interneta jāstrādā visam treniņam. Savienojumu bez interneta joprojām realizē pēc tiešsaistes funkcijām ([03. posma L5](../uzdevumi/03_savienojums.md)). Tas ir 13 posmu plāna daļa, tāpēc jāizdara līdz 1.0.', '',
       '| Kas jāstrādā bez interneta | Posms | Kad |', '|---|---|---|',
       '| Datora un telefona savienojums ar QR abos virzienos, lapas atvēršana, rezultāta QR (03-14) | [03.f](../uzdevumi/03_savienojums.md) | pēc 03. posma tiešsaistes daļas aprobācijas; darbs sākts zarā `mwjxn4-03f`, jāpārnes uz jauno kodu |',
       '| Lapas atvēršana bez interneta un automātiskā mērķa atrašana (03-15, L36) | [izvērtējums](../DRYRAY_BEZSAISTE.md) | var sākt uzreiz; sākums zarā `mwjxn4-03f` (`34b9fab`) |',
       '| Treniņš bez interneta, vēlāk progress sinhronizējas | [04](../uzdevumi/04_google_progress.md) | kopā ar Google sinhronizāciju |',
       '| Trase ar trim stacijām bez interneta un ar pārrāvumu | [06](../uzdevumi/06_trases.md) | pēc 03.f |',
       '| Licences apliecība uz 30 dienām | [10](../uzdevumi/10_licences.md) | kopā ar licencēm |', '',
       'Lapas atvēršana bez interneta (03-15) testa vidē ir kopš 0.84.0.', '']
# Noslēguma plāns: lauks plan {p, who, size, dep} prasībām, defektiem un rindai uz testa vidi CONTROL datos.
PR = {'P0': 'P0: kritiski šķēršļi publicēšanai', 'P1': 'P1: obligāti pirms 1.0', 'P2': 'P2: neobligāti uzlabojumi', 'P3': 'P3: pēc 1.0'}
BP = {'approval': 'salabots, gaida pārbaudi', 'doing': 'daļēji', 'planned': 'atvērts', 'ok': 'apstiprināts', 'later': 'atlikts'}
rows = [(q['plan'], '%s (%s)' % (q['id'], q['ver']), q['name'], 'gatavs izvietošanai' if q['state'] == 'ready' else q['state']) for q in d['deploy'] if q.get('plan') and not q.get('done')]
rows += [(i['plan'], i['id'], i['t'], 'daļēji' if i['st'] == 'doing' else ST.get(i['st'], i['st'])) for i in work if i.get('plan')]
rows += [(b['plan'], b['id'], b['title'], BP.get(b['st'], b['st'])) for b in d['bugs'] if b.get('plan')]
rows += [(n['plan'], n['id'], n['t'], 'daļēji') for n in d['notes'] if n.get('plan')]
out += ['## Noslēguma plāns P0–P3', '', 'Avots: CONTROL lauks `plan`. Apjoms: S viena vieta, M vairāki moduļi ar testiem, L serveris un programma ar savu izvietošanu; „–” nozīmē lēmumu vai pārbaudi, ne izstrādi. Apjoms paliek pilns (L55, 02.01.).', '']
if d.get('closing'):
    out += ['### Darbu secība', '', 'Soli pabeidz, kad izpildīts tā nosacījums; neatkarīgus darbus drīkst sākt agrāk. Publicēšanas datumu nosaka pēc 3. soļa, kad zināms aprobācijas temps; datuma dēļ apjomu nesamazina (L55).', '',
            '| Solis | Darbi | Pabeigts, kad | Īpašnieks tajā laikā |', '|---|---|---|---|']
    out += ['| %d. %s | %s | %s | %s |' % (c['n'], c['name'], ', '.join(i for a, i, _, _ in rows if a.get('seq') == c['n']), cell(c['gate']), cell(c['owner'])) for c in d['closing']]
    out += ['', 'Uztveršanu nemaina bez īpašnieka atsevišķa „jā” (L56).', '']
for k, title in PR.items():
    l = [x for x in rows if x[0]['p'] == k]
    out += ['### %s (%d)' % (title, len(l)), '', '| ID | Darbs | Atbildīgais | Statuss | Apjoms | Atkarības un piezīmes |', '|---|---|---|---|---|---|']
    out += ['| %s | %s | %s | %s | %s | %s |' % (i, cell(t), cell(a['who']), st, a['size'], cell(a['dep'])) for a, i, t, st in l] + ['']
out += ['**Pēdējais solis:** jauna abu repozitoriju kopija un atjaunošanas punkts ([kārtība](../SAKT_SEIT.md#rezerves-kopijas)), pilns pārbaužu komplekts, īpašnieka „jā”, tad `main`.', '']
out += ['Idejas NA01–NA27 un PZ-278 arī ir pēc 1.0; to izstrāde nav apstiprināta.', '']
for title, lst, note in [('Līdz 1.0: vēl jāizdara vai jāaprobē', need, ''), ('Līdz 1.0: jau apvienots, publicēts vai apstiprināts', done, 'Publicēts nenozīmē praktiski aprobēts; skat. aprobācijas plānu.'),
                         ('Apstiprināts, bet pēc 1.0', after, 'Jāņa lēmumi L18, L28, L31, L33 un L35.'), ('Atcelts vai arhīvā', dropped, '')]:
    out += ['## %s (%d)' % (title, len(lst)), ''] + ([note, ''] if note else []) + ['| ID | Posms | Prasība | Statuss |', '|---|---|---|---|']
    out += ['| %s | %s | %s | %s |' % (i['id'], i['phase'], cell(i['t']), NOTE.get(i['id']) or ST.get(i['st'], i['st'])) for i in lst] + ['']
out += ['## Neapstiprinātas idejas (%d)' % len(ideas), '', 'NA01–NA27, 1.0 apjomā neietilpst. Skat. [reģistru](FUNKCIJU_REGISTRS.md).', '']
open('docs/nodosana/PLANS_1_0.md', 'w', encoding='utf-8').write('\n'.join(out) + '\n')

# Aprobācijas plāns
STAT = {'ok': 'Aprobēts', 'fail': 'Neizturēja pārbaudi', 'unclear': 'Neskaidri definēts uzdevums', 'again': 'Gaida atkārtotu aprobāciju', 'na': 'Nav attiecināms'}
items = [i for i in work if i['st'] not in ('later', 'cancelled') and 'ok' not in i.get('na', [])
         ]
def istat(i):
    if i.get('facts', {}).get('ok'):
        return 'Aprobēts'
    return 'Neizturēja pārbaudi' if i['st'] == 'failed' else 'Nav pārbaudīts'
def device(i):
    g = i['phase']
    t = i['t'].lower()
    if 'projektor' in t: return 'projektors, sarkans lāzers'
    if 'ir ' in t or 'global shutter' in t or i['id'] in ('11-04',): return 'global shutter + IR lāzers'
    if 'telefon' in t: return 'iPhone un Android + dators'
    if 'druk' in t: return 'dators + papīra druka'
    if g in ('T', '05', '06', '11'): return 'dators, web kamera (Logi C270), sarkans lāzers'
    if g == 'K' and i['id'] >= 'K-12': return 'CONTROL datorā un telefonā'
    return 'dators un telefons, Chrome un Safari'
out = ['# Aprobācijas plāns', '',
       'Ģenerēts ar [registri.py](registri.py). Testa versija: **%s**. Aprobāciju atzīmē tikai [DRYRAY CONTROL](https://dryray-control.cadet-latvia.workers.dev); šis ir pilnais saraksts, no kā veidot punktus, un pamats P16–P25 režīmam.' % d['versions']['test'], '',
       'Statusi: Nav pārbaudīts, Aprobācija uzsākta, Aprobēts, Aprobēts ar piezīmēm, Neizturēja pārbaudi, Gaida labojumu, Gaida atkārtotu aprobāciju, Bloķēts, Nav attiecināms (ar pamatojumu). '
       'Automātiska pārbaude nav aprobācija. Agrāks apstiprinājums neattiecas automātiski uz jaunu versiju: ja iespēja mainīta, statusu maina uz „Gaida atkārtotu aprobāciju” un veco ierakstu patur; nesaistīts labojums aprobāciju neanulē.', '',
       '**Kopējais pieņemšanas kritērijs** katram punktam: ar īstu ierīci darbība notiek, kā aprakstīts prasībā, latviski un angliski, bez dizaina defektiem datorā (1366×768) un telefonā (390×844). Šaurāks kritērijs, ja tāds ir, rakstīts posma uzdevumā.', '',
       '## A. Pa prasībām un moduļiem', '',
       'Punkta ID ir `APR-` + prasības ID. Komentārs, pierādījumi un datums tukši, kamēr Jānis nav pārbaudījis.', '',
       '| ID | Prasība un pārbaudes mērķis | Sadaļa | Versija | Ierīces | Automātiski | Aprobācija | Atkārtot? | Defekti | Komentārs / pierādījums |',
       '|---|---|---|---|---|---|---|---|---|---|']
for i in items:
    ok = istat(i) == 'Aprobēts'
    ev = i.get('n') if ok else ''
    built = i.get('facts', {}).get('built')
    out.append('| APR-%s | %s | %s | %s | %s | %s | %s | %s | %s | %s |' % (
        i['id'], cell(i['t']), cell(i['pt']), cell(i.get('ver') or ('vēl nav uzbūvēts' if not built else '')), device(i),
        'jā' if i.get('facts', {}).get('auto') else '–', istat(i), 'jā, pašreizējā versijā' if ok else '–', cell(bugs_for(i)),
        cell(((i.get('d') or '') + ' ' + (ev or '')) if ok else '')))
# Atlikusī 1.0 aprobācija: unikāli soļi bez īpašnieka „strādā”, sadalīti pēc tā, kas pārbaudei vajadzīgs (data.steps[].need).
NEED = {'L': 'lāzers', 'P': 'izdrukāti mērķi', 'T': 'telefons', 'K': 'vairākas kameras', 'I': 'IR aprīkojums', 'J': 'projektors'}
byid = {i['id']: i for i in work}
open_bugs = {r for b in d['bugs'] if b['st'] == 'planned' for r in b.get('items', []) if r.startswith('11-') and r != '11-01'}
left = [x for x in d['steps'] if checks.get(x['id'], {}).get('result') != 'ok']
blocked = [x for x in left if open_bugs & set(x['req'])]
def grp(x):
    n = x.get('need') or []
    if all(r.startswith(('04-', '10-')) and r not in ('04-01', '04-02', '04-05') for r in x['req']): return 1
    if 'I' in n or 'J' in n: return 5
    if 'K' in n: return 4
    if 'T' in n: return 3
    return 2 if n else 0
GR = ['Pietiek ar datoru, pārlūku un vienu kameru', 'Google konti, Drive, licences, ADMIN (īsts Google konts, dažiem soļiem divi)', 'Lāzers un izdrukāti mērķi',
      'Telefoni un dalībnieki', 'Vairākas kameras', 'IR aprīkojums vai projektors']
def rng(ids):
    return ', '.join(sorted(ids, key=lambda s: int(s.split('-')[1])))
def autoc(l):
    return sum(all(byid.get(r, {}).get('facts', {}).get('auto') for r in x['req']) for x in l)
short = ['', '## Īsais saraksts: atlikusī 1.0 aprobācija', '',
         'Soļi, kuriem CONTROL reģistrā vēl nav tava „strādā”: **%d no %d**. Panelī saglabātās atzīmes ir noteicošās; vienkāršāk iet pa grupām, katrai sagatavojot vajadzīgo vienu reizi.' % (len(left), len(d['steps'])), '',
         '**Automātiski pārbaudīts** nozīmē: programma ar imitētu kameru, lāzeru, telefonu vai Google dara gaidīto. **Praktiskā pārbaude** katram solim vajadzīga tik un tā; automātiskā to neaizstāj.', '',
         '| Kas vajadzīgs pārbaudei | Soļi | No tiem automātiski pārbaudīti | AP numuri |', '|---|---|---|---|']
for g, title in enumerate(GR):
    l = [x for x in left if grp(x) == g]
    short.append('| %s | %d | %d | %s |' % (title, len(l), autoc(l), rng([x['id'] for x in l])))
short += ['']
# Secība: lauks plan {w, with, wait, gear, old} un waits CONTROL datos.
pl = lambda x: x.get('plan') or {'w': 2}
wait = [x for x in left if pl(x).get('old')]
todo = [x for x in left if x not in wait]
GEAR = {'L': 'lāzers', 'P': 'izdrukāti mērķi', 'T': 'telefons', 'K': 'otra kamera', 'I': 'IR kamera un IR lāzers', 'J': 'projektors'}
def gear(x):
    n = x.get('need') or []
    sheet = ['mērķa lapa'] if 'L' in n and 'P' not in n and 'K-21' not in x['req'] and 'K-10' not in x['req'] else []
    return ', '.join(['dators ar kameru'] + [GEAR[k] for k in n] + sheet + ([pl(x)['gear']] if pl(x).get('gear') else []))
def table(l):
    # Vispirms 1. prioritāte; blakus paliek soļi, kurus pārbauda vienā reizē.
    byw = sorted(l, key=lambda x: (pl(x)['w'], int(x['id'].split('-')[1])))
    have = {x['id'] for x in l}
    res = []
    for x in byw:
        if pl(x).get('with') not in have:
            res += [x] + [y for y in byw if pl(y).get('with') == x['id']]
    return ['| AP | Pr. | Darbība | Sagaidāmais rezultāts | Vajag |', '|---|---|---|---|---|'] + [
        '| %s%s | %d | **%s.** %s | %s | %s |' % (x['id'], ' (kopā ar %s)' % pl(x)['with'] if pl(x).get('with') in have else '', pl(x)['w'], cell(x['t']).rstrip('.'), cell(x['todo']), cell(x['expect']), gear(x)) for x in res]
KITS = [('Dators un viena kamera, bez mērķa', lambda n: not n), ('Izdrukāti mērķi, bez lāzera', lambda n: n == {'P'}), ('Lāzers', lambda n: 'L' in n and not n & {'T', 'K', 'I'}),
        ('Telefoni', lambda n: 'T' in n and 'K' not in n), ('Vairākas kameras', lambda n: 'K' in n), ('IR', lambda n: 'I' in n and 'K' not in n)]
ready = [x for x in todo if not pl(x).get('wait')]
short += ['### Aprobācijas secība', '', 'Pr. ir prioritāte: 1 bez šī nepublicē, 2 vajag pilnai 1.0 aprobācijai, 3 ērtības un iekšējie rīki. Atzīmi katram solim liek CONTROL vai testa vides panelī „Aprobācija”, kā līdz šim.', '',
          '#### A. Var pārbaudīt tagad (%d)' % len(ready), '', 'Testa vidē ir 0.92.0; gaidāmā 0.93.0 maina tikai ADMIN (salīdzināti faili), tāpēc atkārtot nevajadzēs, ja vien pārbaudē neatrod kļūdu. Treniņam un iestatījumiem vispirms jāpieslēdzas ar Google.', '']
for k, (name, f) in enumerate(KITS, 1):
    l = [x for x in ready if f(set(x.get('need') or []))]
    if l:
        short += ['**A%d. %s (%d)**' % (k, name, len(l)), ''] + table(l) + ['']
for k, (w, why) in enumerate((d.get('waits') or {}).items()):
    l = [x for x in todo if pl(x).get('wait') == w]
    if l:
        short += ['#### %s. %s (%d)' % ('BCDEFGHIJ'[k], why, len(l)), ''] + table(l) + ['']
short += ['**Novecojuši:** ' + ('; '.join('%s %s (%s)' % (x['id'], cell(x['t']), pl(x)['old']) for x in wait) or 'nav') + '. Rezultāts nav mainīts; par „nav attiecināms” izlemj īpašnieks.', '',
          '**Vēl nav uzbūvēts, tāpēc soļu nav** (arī tas vajadzīgs līdz 1.0):', '']
short += ['- %s %s%s' % (i['id'], cell(i['t']), ' (uzbūvēts pa daļām)' if i['st'] == 'doing' else '') for i in need if not i.get('facts', {}).get('built') and 'built' not in i.get('na', [])
          and not any(i['id'] in x['req'] for x in d['steps']) and i['id'] not in ('11-01', 'K-08')]
k = out.index('## A. Pa prasībām un moduļiem')
out[k:k] = short[1:] + ['']
out += ['', '## B. Konkrētie testa versiju soļi (CONTROL `approvals[]`)', '',
        '| ID | Pārbaude un kritērijs | Versijas | Rezultāts | Piezīme |', '|---|---|---|---|---|']
for k in sorted(checks, key=lambda s: int(s.split('-')[1])):
    c = checks[k]
    out.append('| %s | %s | %s | %s | %s |' % (k, cell(c['t']), ', '.join(sorted(set(c['vers']))), STAT.get(c.get('result'), 'Nav pārbaudīts'), cell(c.get('note'))))
out += ['', '## C. Agrākās aprobāciju kārtas (vēsture, neko nedzēst)', '',
        '| Kārta | Kur |', '|---|---|',
        '| 25.12., 34 punkti (A01–A22, B01–B12), 0.43.0 | [reģistrs](../uzdevumi/03_aprobacija_2026-12-25.md) |',
        '| 26.12., 29 punkti, 0.44.0 (nav izturēta) | [reģistrs](../uzdevumi/03_aprobacija_2026-12-26.md) |',
        '| 26.12., D un F punkti, 0.46.x | [neatrisinātie](../DRYRAY_NEATRISINATIE.md), [testu plāns](../DRYRAY_TEST_PLAN.md) |',
        '| 27.–28.12., 0.47.0–0.49.2 | [prasību reģistrs](../DRYRAY_PLANS.md#jāņa-prasību-reģistrs) |',
        '| 28.12.–, pa testa versijām | CONTROL; atzīmes un attēli privātajā `cadet-tools/dryray-aprobacija`, `aprobacija/` |', '',
        '## D. Defekti', '', 'Defekts nav slēgts tikai tāpēc, ka labots: vajag atkārtotu pārbaudi un Jāņa apstiprinājumu. Slēgtos nedzēš.', '',
        'Ķēde: prasība → aprobācijas punkts → versija → defekts → labojuma commit → atkārtota aprobācija. Saites ir `data.json` laukos `items`, `checks`, `fix`, `missing`; „trūkst” nozīmē, ka saite nav atrodama, un to neaizpilda ar minējumu. F ID šeit ir V0.46.0 defekti, nevis 29.12. uzdevums F01–F10.', '',
        '| ID | Defekts | Konstatēts | Labots versijā | Statuss | Prasība | Aprobācijas punkts | Labojuma commit | Trūkst |', '|---|---|---|---|---|---|---|---|---|']
BST = {'approval': 'tehniski novērsts, gaida atkārtotu pārbaudi', 'doing': 'labojums izstrādē', 'planned': 'atvērts', 'ok': 'Jānis apstiprināja', 'later': 'atlikts'}
for b in d['bugs']:
    out.append('| %s | %s | %s | %s | %s | %s | %s | %s | %s |' % (b['id'], cell(b['title']), cell(b.get('foundIn') or b.get('found')), cell(b.get('fixedIn')),
               BST.get(b['st'], b['st']), *(cell(', '.join(b.get(k, []))) for k in ('items', 'checks', 'fix', 'missing'))))
open('docs/nodosana/APROBACIJAS_PLANS.md', 'w', encoding='utf-8').write('\n'.join(out) + '\n')

# Skaitļi
def count(k):
    l = [i for i in work if i['st'] not in ('later', 'cancelled') and k not in i.get('na', [])]
    return '%d/%d' % (sum(1 for i in l if i.get('facts', {}).get(k)), len(l))
print('prasības', len(work), 'idejas', len(ideas), 'ieraksti', n)
print('built', count('built'), 'auto', count('auto'), 'test', count('test'), 'ok', count('ok'), 'pub', count('pub'))
print('aprob prasības', len(items), 'aprobēti', sum(istat(i) == 'Aprobēts' for i in items), 'soļi', len(d['steps']), 'ok', sum(checks.get(x['id'], {}).get('result') == 'ok' for x in d['steps']), 'vēsturiski', len(checks) - len(d['steps']))
print('defekti', len(d['bugs']), dict(collections.Counter(b['st'] for b in d['bugs'])))
print('1.0 need', len(need), 'done', len(done), 'after', len(after), 'drop', len(dropped))
