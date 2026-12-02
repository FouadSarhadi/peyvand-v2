"""One-time Peyvand monolith -> modular source extractor.

Run with the bundled Python (lxml required). Normal builds do NOT use this script;
they consume only src/. Do not rerun after editing src unless you intend to replace it.
"""
from pathlib import Path
from lxml import html, etree
import ast
import json
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'peyvand_clean_v3.1.html'
SRC = ROOT / 'src'
text = SOURCE.read_text(encoding='utf-8-sig').replace('\r\n', '\n')
lines = text.splitlines()
scripts = re.findall(r'<script\b[^>]*>([\s\S]*?)</script>', text, re.I)

if SRC.exists():
    shutil.rmtree(SRC)


def put(path, content):
    path = SRC / path
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content.strip() + '\n', encoding='utf-8')


def section(start, end):
    return '\n'.join(lines[start - 1:end])


def dedent_block(value):
    return '\n'.join(line[2:] if line.startswith('  ') else line for line in value.splitlines())


MODULES = [
    ('dashboard', 'dashboard-view'),
    ('create-doc', 'create-doc-view'),
    ('inbox', 'inbox-view'),
    ('project', 'project-view'),
    ('form', 'form-view'),
    ('workflow', 'workflow-view'),
    ('messenger', 'messenger-view'),
    ('performance', 'performance-view'),
    ('more-features', 'more-features-view'),
    ('modules', 'modules-view'),
]
TOPBARS = {
    'dashboard-view': ['dashboard-topbar-actions'],
    'create-doc-view': ['create-doc-topbar-actions'],
    'project-view': ['project-topbar-kanban-actions', 'project-topbar-scrum-actions', 'project-topbar-gantt-actions', 'project-topbar-waterfall-actions'],
    'form-view': ['form-topbar-actions'],
    'messenger-view': ['messenger-topbar-actions'],
    'performance-view': ['performance-topbar-actions'],
    'more-features-view': ['more-features-topbar-actions'],
    'modules-view': ['modules-topbar-actions'],
    'inbox-view': ['inbox-topbar-actions'],
    'workflow-view': ['workflow-topbar-actions'],
}

# Extract guide metadata directly from the trusted current source.
guide_source = section(1801, 1852)
guide_pattern = re.compile(
    r"'(?P<id>[^']+)':\s*\{\s*title:\s*'(?P<title>[^']*)',\s*"
    r"text:\s*(?P<quote>['\"])(?P<text>.*?)(?P=quote),\s*mascot:\s*'(?P<mascot>[^']+)'",
    re.S,
)
GUIDES = {}
for match in guide_pattern.finditer(guide_source):
    GUIDES[match.group('id')] = {
        'title': match.group('title'),
        'text': ast.literal_eval(match.group('quote') + match.group('text') + match.group('quote')),
        'mascot': match.group('mascot'),
    }
assert len(GUIDES) == 10, f'Expected 10 guides, got {len(GUIDES)}'

# Parse HTML and extract each module's independently editable fragments.
doc = html.fromstring(text)
by_id = {el.get('id'): el for el in doc.xpath('//*[@id]')}
for name, view_id in MODULES:
    nav = doc.xpath(f'//*[@data-view="{view_id}"]')[0]
    put(f'modules/{name}/nav.html', etree.tostring(nav, encoding='unicode', method='html'))
    topbars = [by_id[item] for item in TOPBARS[view_id]]
    put(f'modules/{name}/topbar.html', '\n'.join(etree.tostring(el, encoding='unicode', method='html') for el in topbars))
    fragments = [by_id[view_id]]
    template = by_id.get('view-tpl-' + view_id)
    if template is not None:
        fragments.append(template)
    put(f'modules/{name}/view.html', '\n'.join(etree.tostring(el, encoding='unicode', method='html') for el in fragments))
    put(f'modules/{name}/module.json', json.dumps({
        'name': name,
        'id': view_id,
        'title': GUIDES[view_id]['title'],
        'guide': GUIDES[view_id],
        'topbarIds': TOPBARS[view_id],
        'noTopbar': view_id == 'modules-view',
        'hasTemplate': template is not None,
    }, ensure_ascii=False, indent=2))

# Replace module-owned markup with placeholders in a reusable page template.
nav_list = by_id['nav-list']
for child in list(nav_list):
    nav_list.remove(child)
nav_list.append(etree.Comment('__PV_NAV_ITEMS__'))
topbar = doc.xpath("//*[contains(concat(' ',normalize-space(@class),' '),' pv-topbar ')]")[0]
for child in list(topbar):
    topbar.remove(child)
topbar.append(etree.Comment('__PV_TOPBAR_SLOTS__'))
app_main = doc.xpath("//*[contains(concat(' ',normalize-space(@class),' '),' app-main ')]")[0]
for _, view_id in MODULES:
    for element in [by_id[view_id], by_id.get('view-tpl-' + view_id)]:
        if element is not None and element.getparent() is app_main:
            app_main.remove(element)
guide_overlay = by_id['page-guide-overlay']
guide_overlay.addnext(etree.Comment('__PV_VIEWS__'))
doc.xpath('//style')[0].text = '/*__PV_CSS__*/'
script_elements = doc.xpath('//script')
script_elements[0].text = '/*__PV_JDP_SCRIPT__*/'
script_elements[1].text = '/*__PV_APP_SCRIPT__*/'
script_elements[2].text = '/*__PV_FULLSCREEN_SCRIPT__*/'
script_elements[3].text = '/*__PV_NOTE_SCRIPT__*/'
doc.xpath('//body')[0].set('class', '__PV_BODY_CLASS__')
by_id['page-guide-mascot'].set('src', '__PV_INITIAL_MASCOT__')
doctype = doc.getroottree().docinfo.doctype or '<!DOCTYPE html>'
page = doctype + '\n' + etree.tostring(doc, encoding='unicode', method='html')
put('core/page.html', page)

# Shared raw JavaScript fragments. New runtime/event/init files are maintained separately.
put('core/js/jdp.js', scripts[0])
put('core/js/fullscreen.js', scripts[2])
put('core/js/note.js', scripts[3])
put('core/js/utils.js', section(1746, 1779) + '\n\n' + dedent_block(section(3925, 3934)))
guide_js = (
    section(1799, 1800) + '\nconst GUIDE_TEXT = {};\n' +
    section(1853, 1859) + '\nconst GUIDE_ORDER = [];\n' +
    section(1861, 1927)
)
put('core/js/guide.js', guide_js)
put('core/js/popover.js', section(1928, 2004))
put('core/js/sidebar.js', section(2227, 2247) + '\n\n' + section(2306, 2327))
put('core/js/staff.js', section(3563, 3563))
put('core/js/dnd.js', section(4117, 4262))

# Optional performance code shared by dashboard and the full performance view.
put('modules/performance/shared.js', section(2944, 3028))

LOGIC = {
    'dashboard': "S.activeTask = null;\n" + section(2182, 2226) + '\n\n' + section(2328, 2460) + '\n\n' + section(3093, 3125),
    'create-doc': '',
    'inbox': "S.inboxFolder = 'inbox';\n" + section(1780, 1798) + '\n\n' + section(2461, 2643),
    'project': "S.projectMode = 'kanban';\n" + section(2644, 2940),
    'performance': "S.perfPeriod = 'month';\n" + section(2941, 2942) + '\n\n' + section(3029, 3092),
    'form': section(3126, 3330),
    'workflow': section(3331, 3551),
    'messenger': "S.activeChat = 'tech';\n" + section(3552, 3562) + '\n\n' + section(3564, 3631),
    'more-features': '',
    'modules': '',
}
for name, _ in MODULES:
    put(f'modules/{name}/logic.js', LOGIC[name])

EVENTS = {
    'dashboard': section(3640, 3703) + '\n\n' + section(3757, 3790),
    'create-doc': section(3800, 3814),
    'inbox': section(3816, 3860),
    'project': section(3862, 3864) + '\n\n' + section(3867, 3891),
    'performance': section(3865, 3866),
    'form': section(3893, 3903),
    'workflow': section(3905, 3922),
    'messenger': section(3935, 3967),
    'more-features': section(3792, 3798),
    'modules': '',
}
for name, _ in MODULES:
    body = EVENTS[name]
    if body:
        body = body.replace('return;', 'return true;')
        body = f'function handle{name.title().replace("-", "")}Click(e) {{\n{body}\nreturn false;\n}}'
    put(f'modules/{name}/events.js', body)

# Split CSS into ordered, module-owned fragments. @pv-order preserves the exact
# original cascade when all modules are built; mixed responsive blocks stay in core.
css = re.search(r'<style\b[^>]*>([\s\S]*?)</style>', text, re.I).group(1)

def css_blocks(value):
    blocks = []
    start = 0
    depth = 0
    quote = None
    comment = False
    i = 0
    while i < len(value):
        pair = value[i:i+2]
        if comment:
            if pair == '*/':
                comment = False
                i += 2
                continue
        elif quote:
            if value[i] == '\\':
                i += 2
                continue
            if value[i] == quote:
                quote = None
        elif pair == '/*':
            comment = True
            i += 2
            continue
        elif value[i] in "'\"":
            quote = value[i]
        elif value[i] == '{':
            depth += 1
        elif value[i] == '}':
            depth -= 1
            if depth == 0:
                blocks.append(value[start:i+1])
                start = i + 1
        i += 1
    if value[start:].strip():
        blocks.append(value[start:])
    return [block for block in blocks if block.strip()]

PATTERNS = {
    'jdp': ['jdp-container', 'jdp-', '.jdp'],
    'perf': ['.perf-', '.kpi-'],
    'feature-cards': ['.feature-', '.modules-', '.fh-', '.chip-blue'],
    'create-doc': ['.cd-'],
    'inbox': ['.inbox-'],
    'project': ['.project-', '.kanban-', '.kb-', '.gantt-', '.waterfall-', '.card-label', '.label-design', '.label-dev', '.label-qa', '.meta-chip', '.tag-row'],
    'form': ['.form-', '.tool-', '.field-', '.step-ind', '.step-circle', '.slot-'],
    'workflow': ['.wf-'],
    'messenger': ['.chat-', '.avatar'],
    'dashboard': ['.dash-', '.pv-task', '.task-', '.weekly-', '.barchart', '.prog-', '.sales-', '.donut-'],
}
owned = {key: [] for key in ['core', 'jdp', 'perf', 'feature-cards'] + [name for name, _ in MODULES]}
for order, block in enumerate(css_blocks(css)):
    matches = [key for key, needles in PATTERNS.items() if any(needle in block for needle in needles)]
    owner = matches[0] if len(matches) == 1 else 'core'
    owned[owner].append(f'/* @pv-order: {order} */\n{block.strip()}')
for owner, blocks in owned.items():
    if not blocks:
        continue
    path = f'core/css/{owner}.css' if owner in ['core', 'jdp', 'perf', 'feature-cards'] else f'modules/{owner}/styles.css'
    put(path, '\n\n'.join(blocks))

print(f'Extracted modular source into {SRC}')
