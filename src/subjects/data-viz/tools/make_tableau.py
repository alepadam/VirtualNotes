"""Writes tableau/main.html. Edit the recipes here, run this file, then src/build.py.

  python3 src/subjects/data-viz/tools/make_tableau.py

Text markup: **strong**, `code`, [[Mac word|Windows word]] (swapped by the Mac/Windows buttons), " > " between menu names.
R(id, title, cue, steps, ans=, watch=, new=True) is one recipe. A step is a string, or (string, picture)."""
import html, os, re
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tableau', 'main.html')
E = html.escape

def t(s):
    """prose: escape, curly quotes, menu arrows, strong, code, Mac/Windows words"""
    out = []
    for i, part in enumerate(re.split(r'`([^`]+)`', s)):
        if i % 2: out.append('<code>' + E(part, quote=False) + '</code>'); continue
        p = E(part, quote=False).replace(' &gt; ', ' ▸ ')
        p = re.sub(r'"([^"]*)"', r'“\1”', p).replace("'", '’')
        p = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', p)
        out.append(p)
    s = ''.join(out)
    return re.sub(r'\[\[(.+?)\|(.+?)\]\]', lambda m: f'<span class="t-key" data-mac="{m[1]}" data-win="{m[2]}">{m[1]}</span>', s)

# ---------- pictures of Tableau windows ----------
def win(title, body, cls=''): return f'<div class="t-win {cls}" role="group" aria-label="Picture of Tableau: {E(title)}"><p class="bar">{E(title)}</p>{body}</div>'
def pill(p):
    k, v = p.split(':', 1); return f'<span class="t-pill {k}">{E(v)}</span>'
def shelf(name, pills): return f'<div class="t-shelf"><span>{name}</span><div>{"".join(map(pill, pills))}</div></div>'
def ws(cols, rows, view, marks='Automatic', enc=(), filters=()):
    """Worksheet. Pills: b: blue (discrete), g: green (continuous), x: grey (context filter)."""
    f = ''.join(map(pill, filters)) or '<i>Empty</i>'
    return win('Worksheet', f'<div class="t-ws"><div class="side"><div><span>Filters</span>{f}</div><div><span>Marks: {marks}</span><small>Colour · Size · Label · Detail · Tooltip</small>{"".join(map(pill, enc))}</div></div><div class="main">{shelf("Columns", cols)}{shelf("Rows", rows)}<div class="view">{view}</div></div></div>')
def bars(data, hot=(0,)):
    mx = max(abs(v) for _, v, _ in data)
    return '<div class="t-bars">' + ''.join(f'<span>{E(l)}</span><div><i class="{"hot" if i in hot else ""}" style="--w:{abs(v)/mx:.3f}"></i><em>{E(x)}</em></div>' for i, (l, v, x) in enumerate(data)) + '</div>'
def columns(data, hot=(0,), touch=False):
    mx = max(v for _, v, _ in data)
    return f'<div class="t-cols{" touch" if touch else ""}">' + ''.join(f'<div><em>{E(x)}</em><i class="{"hot" if i in hot else ""}" style="height:{v/mx*92:.0f}px"></i><span>{E(l)}</span></div>' for i, (l, v, x) in enumerate(data)) + '</div>'
def grid(head, rows, hot=()):
    return '<div class="scroll"><div class="t-grid" style="--n:%d">' % len(head) + ''.join(f'<span class="h">{E(h)}</span>' for h in head) + ''.join(f'<span class="{"hot" if (r, c) in hot else ""}">{E(x)}</span>' for r, row in enumerate(rows) for c, x in enumerate(row)) + '</div></div>'
SH = ['Orders', 'Products', 'Returns', 'States', 'Targets']
def ds(canvas, active=(), sheets=SH, note='', head='', foot='', tables=''):
    """Data Source page. canvas is HTML made with box() and link()."""
    return win('Data Source page', f'<div class="t-ds"><div class="side"><span>Connections</span><b class="cn">Tableau Practice Data</b><span>Sheets</span><ul>{"".join(("<li class='on'>" if s in active else "<li>") + E(s) + "</li>" for s in sheets)}</ul>{f"<small>{E(foot)}</small>" if foot else ""}</div><div class="main">{f"<p class={chr(34)}hd{chr(34)}>{E(head)}<span>✕</span></p>" if head else ""}<div class="canvas">{canvas}</div>{f"<p class={chr(34)}nt{chr(34)}>{E(note)}</p>" if note else ""}{tables}</div></div>')
def box(n, k=''): return f'<span class="t-box {k}">{E(n)}</span>'
DROP = '<span class="t-box drop">drop here</span>'
def venn(kind, w=44):
    """Two circles with the kept part filled. kind: inner, left, right, full"""
    L, R = 'M19 5a11 11 0 1 0 0 22a11 11 0 1 0 0-22z', 'M33 5a11 11 0 1 0 0 22a11 11 0 1 0 0-22z'
    lens = 'M26 7.500a11 11 0 0 1 0 17a11 11 0 0 1 0-17z'
    f = {'inner': [lens], 'left': [L], 'right': [R], 'full': [L, R]}[kind]
    return f'<svg class="t-venn" viewBox="4 2 44 28" width="{w}" aria-hidden="true">' + ''.join(f'<path d="{d}" class="f"/>' for d in f) + f'<path d="{L}"/><path d="{R}"/></svg>'
def link(kind='left'): return venn(kind) if kind != 'line' else '<span class="t-line"></span>'
def join(kind, clauses, right):
    c = ''.join(f'<code>{E(a)}</code><span>=</span><code>{E(b)}</code>' for a, b in clauses)
    k = ''.join(f'<div class="{"on" if x == kind else ""}">{venn(x)}<span>{n}</span></div>' for x, n in [('inner', 'Inner'), ('left', 'Left'), ('right', 'Right'), ('full', 'Full Outer')])
    return win('Join: click the two circles to open this', f'<div class="t-join"><div class="kinds">{k}</div><div class="cl"><strong>Data Source</strong><span></span><strong>{E(right)}</strong>{c}</div><small>Add new join clause</small></div>')
def calc(name, f): return win('Calculated field editor', f'<div class="t-calc"><b class="nm">{E(name)}</b><pre>{E(f)}</pre><p><span>The calculation is valid.</span><span class="ok">OK</span></p></div>')
def menu(title, items, hot=()):
    return win(title, '<ul class="t-menu">' + ''.join(f'<li class="{"on" if i in hot else ""}">{E(i)}</li>' for i in items) + '</ul>', 'small')
def two(*x): return '<div class="t-pics">' + ''.join(x) + '</div>'

V = [111310.73, 119510.48, 174887.39]; T3 = sum(V); f2 = lambda n: f'{n:,.2f}'; pc = lambda n: f'{n*100:.2f}%'
TC = [['Sales'] + [f2(v) for v in V] + ['`SUM([Sales])`'],
 ['Running total', f2(V[0]), f2(V[0]+V[1]), f2(T3), '`RUNNING_SUM(SUM([Sales]))`'],
 ['Difference', 'Null', f2(V[1]-V[0]), f2(V[2]-V[1]), '`SUM([Sales]) - LOOKUP(SUM([Sales]), -1)`'],
 ['Percent difference', 'Null', pc(V[1]/V[0]-1), pc(V[2]/V[1]-1), 'The difference, divided by `LOOKUP(SUM([Sales]), -1)`'],
 ['Percent of total'] + [pc(v/T3) for v in V] + ['`SUM([Sales]) / TOTAL(SUM([Sales]))`'],
 ['Rank'] + [str(1+sum(x > v for x in V)) for v in V] + ['`RANK(SUM([Sales]))`'],
 ['Moving average', f2(V[0]), f2((V[0]+V[1])/2), f2(T3/3), '`WINDOW_AVG(SUM([Sales]), -2, 0)`'],
 ['Compound growth rate', pc(0), pc(V[1]/V[0]-1), pc((V[2]/V[0])**.5-1), 'The steady yearly rate from the first year to this one']]
LODT = [['`SUM([Sales])`', 'North 350, South 260', 'Ali 150, Mei 200, Raj 200, Siti 60', 'North 150, South 200'],
 ['`{FIXED [Region] : SUM([Sales])}`', 'North 350, South 260', '350 for Ali and Mei, 260 for Raj and Siti', 'Still North 350, South 260'],
 ['`AVG({INCLUDE [Customer] : SUM([Sales])})`', 'North 175, South 130', 'The same as SUM', 'North 150, South 200'],
 ['`{EXCLUDE [Customer] : SUM([Sales])}`', 'North 350, South 260', '350 for Ali and Mei, 260 for Raj and Siti', 'North 150, South 200']]
OPS = [('Extract filters', 'Rows that never get into the extract. Set with Edit, beside Extract.'), ('Data source filters', 'Rows left out of every sheet. Set at the top right of the Data Source page.'), ('Context filters', 'Grey pills. Make a filter run early with right-click > Add to Context.'), ('FIXED calculations', 'Normal filters below cannot change them. Context filters above can.'), ('Dimension filters, Top N, conditions and sets', 'They run together, so "Top 5" does not know about "North" unless North is in context.'), ('INCLUDE, EXCLUDE and blending', 'They follow your dimension filters.'), ('Measure filters', 'Such as "Sum of Sales at least 1,000". They test the total of each mark.'), ('Table calculations, forecasts, clusters and totals', 'They only see what is still in the view.'), ('Table calculation filters', 'They hide marks after everything is worked out, so a growth number survives.'), ('Trend lines and reference lines', 'Drawn last, on the marks that are left.')]

PAR = [86, 54, 47, 42, 36, 31, 28, 20, 15, 11, 8, 5]
recipes = []; group = ''
def R(id, title, cue, steps, ans='', watch='', new=False):
    recipes.append((group, id, title, new)); li = ''
    for s in steps:
        txt, pic = s if isinstance(s, tuple) else (s, '')
        li += f'<li{" class=" + chr(34) + "pic" + chr(34) if pic else ""}><div>{t(txt)}</div>{pic}</li>\n'
    return (f'<details class="t-rec" id="t-{id}"{" data-new" if new else ""}><summary><b>{t(title)}</b>{"<i>Added</i>" if new else ""}<span>{t(cue)}</span></summary>\n<ol class="t-steps">\n{li}</ol>\n'
            + (f'<p class="t-ans"><strong>Check answer</strong>{t(ans)}</p>\n' if ans else '') + (f'<p class="t-watch"><strong>Watch out</strong>{t(watch)}</p>\n' if watch else '') + '</details>\n')
def section(id, name, title, lead, body):
    return f'<section class="n-sheet t-sec" id="{id}" data-name="{E(name)}"><h2>{t(title)}</h2>\n<p class="n-lead">{t(lead)}</p>\n{body}</section>\n\n'
def table(head, rows, cls='n-stack'):
    return f'<table class="{cls}"><thead><tr>' + ''.join(f'<th>{t(h)}</th>' for h in head) + '</tr></thead><tbody>\n' + ''.join('<tr>' + ''.join(f'<td{" class=" + chr(34) + "name" + chr(34) if i == 0 else ""}>{t(c)}</td>' for i, c in enumerate(r)) + '</tr>\n' for r in rows) + '</tbody></table>\n'
def summary(points, q, a):
    return '<div class="n-sum"><h3>Summary</h3><ul>' + ''.join(f'<li>{t(p)}</li>' for p in points) + f'</ul><details><summary>Recall: {t(q)}</summary><p>{t(a)}</p></details></div>'
S = []

# ================= Plan =================
METHOD = [
 ['The field is in another table with a matching key', '**Left join**', 'More columns'],
 ['"Only the ones that match"', '**Inner join**', 'Fewer rows'],
 ['"Which ones have no…"', '**Left join + ISNULL**', 'The unmatched rows'],
 ['Same columns, different sheets or months', '**Union**', 'More rows'],
 ['Years or times across the columns', '**Pivot**', 'Tall data'],
 ['Tables at different levels, such as orders and yearly targets', '**Relationship**, or a join on two keys', 'No duplication'],
 ['The question says "blend", or there are two separate sources', '**Blend**', 'Linked on the sheet']]
S.append(section('plan', 'Exam plan', 'Your plan for a Tableau exam', 'Six moves, in this order, for every question. Most lost marks come from skipping the check in the middle.',
 '<ol class="t-plan">' + ''.join(f'<li><strong>{t(a)}</strong>{t(b)}</li>' for a, b in [
  ('Read the question twice', 'Underline what it wants: a number, a name or a chart. Which year? Which region?'),
  ('Find the fields', 'If they are in two tables, you need to join.'),
  ('Write the check numbers', 'Before you join, note Orders (Count) and total Sales. Both are on Sheet 1.'),
  ('Join, then check again', 'Bigger total: rows were duplicated. Smaller total: rows were lost.'),
  ('Build the view', 'Dimension to Rows, measure to Columns. Then fix SUM, AVG or COUNTD.'),
  ('Answer in a sentence', 'Give the number and its unit. Save as .twbx.')]) + '</ol>\n'
 + '<h3>Which method do I use?</h3>\n' + table(['What you see', 'Use', 'Result'], METHOD)
 + '<div class="n-play"><h3>Name the method</h3><p>Seven exam-style lines. Decide what to do before you touch Tableau.</p><div id="q1"></div></div>\n'
 + summary(['Read, find, check, join, check, build, answer.', 'Two check numbers catch almost every joining mistake: the row count and total sales.', 'The words of the question tell you the method. "Only" points to inner, "no" points to left with ISNULL.'], 'your total sales went up after a join. What happened?', 'The key repeats in the second table, so some rows were copied. Add another join clause, or use a relationship.')))

# ================= Start =================
group = 'Start'
b = R('connect', 'Connect your file and save your work', 'Always the first two minutes.', [
 'Open Tableau Public. On the left, under **Connect > To a File**, click **Microsoft Excel** and choose your file. For a .csv, click **Text file**.',
 ('You are now on the **Data Source page**. Every sheet of the Excel file is listed on the left.', ds(DROP, ['Orders'])),
 ('Drag the **main table** to the canvas. The main table is the one with the numbers and the most rows. Here it is Orders.', ds(box('Orders', 'a'), ['Orders'], note='Preview only: the “100 rows” box is not the real total.', tables=grid(['Order ID', 'Order Date', 'State', 'Product ID', 'Sales'], [['MY-1001', '…', '…', '…', '…']]))),
 'Click **Sheet 1** at the bottom. Drag **Orders (Count)** to Text on the Marks card: 654. Drag it off, then do the same with **Sales**: RM 405,708.60. Write both down. These are your **check numbers**.',
 'The Data pane has a thin line. Above it are **dimensions**, what you split by. Below it are **measures**, what you calculate. The same table can appear in both parts.',
 'Save early: **File > Save As**, choose .twbx, and save to your laptop. If your version only shows "Save to Tableau Public", it is older than 2024.1.2, and saving puts your work online.'],
 watch='On a Mac, right-click means a two-finger click or Control-click. To select several things, hold [[Command|Ctrl]] and click. To choose COUNTD while you drag, [[hold Option|drag with the right mouse button]].')
b += R('pills', 'Read the colours: blue and green pills', '"Why did I get headers when I wanted an axis?"', [
 ('**Blue means discrete.** It makes separate headers, one for each value. **Green means continuous.** It makes one axis with a scale.', two(ws(['b:YEAR(Order Date)'], ['g:SUM(Sales)'], columns([('2023', 111310.73, '111,311'), ('2024', 119510.48, '119,510'), ('2025', 174887.39, '174,887')], ()), 'Bar'))),
 'To switch, click the arrow on the pill and choose **Discrete** or **Continuous**.',
 'Colour is not the same as dimension or measure. A date can be blue or green, and a measure can be made discrete.',
 'To change a field for good, right-click it in the Data pane and choose **Convert to Dimension**, **Convert to Measure**, **Convert to Discrete** or **Convert to Continuous**.'],
 watch='An ID or a year stored as a number may land below the line, and Tableau then adds it up. Drag it above the line to make it a dimension.', new=True)
b += R('agg', 'Change SUM to average, count or COUNTD', '"Average discount." "How many orders?"', [
 'Drag the field to the view. A measure arrives as SUM.',
 ('Click the arrow on the pill > **Measure**, then choose.', menu('Pill menu: Measure', ['Sum', 'Average', 'Median', 'Count', 'Count (Distinct)', 'Minimum', 'Maximum', 'Percentile', 'Std. Dev', 'Variance'], ['Count (Distinct)'])),
 '**Count** counts rows. **Count (Distinct)** counts different values. One order with three lines gives COUNT 3 and COUNTD 1.',
 'To choose while you drop the field, [[hold Option|use the right mouse button]] while you drag. A list opens when you let go.',
 'To change the default for every new sheet: right-click the field in the Data pane > **Default Properties > Aggregation**.'],
 ans='654 order lines (COUNT) belong to 340 orders (COUNTD).', new=True)
b += R('types', 'Fix a data type or give a field a role', '"The date is text." "The ID adds up."', [
 'Click the small icon above the column on the Data Source page, or beside the field in the Data pane.',
 ('Pick the right type.', menu('Data type', ['Number (decimal)', 'Number (whole)', 'Date & Time', 'Date', 'String', 'Boolean', 'Default', 'Geographic Role'], ['Date'])),
 'For places, choose **Geographic Role**. For web links to pictures, choose **Image Role**.',
 'If a date turns into Null, Tableau could not read its format. Use DATEPARSE, shown in the Calculate part.'], new=True)
b += R('look', 'Look at the rows behind a number', '"Is this total right?"', [
 'Click a mark in the view, then click the **View Data** icon in its tooltip.',
 'You see the summary and the full rows behind it. This is the fastest way to spot duplicates after a join.',
 'To keep the numbers under a chart, right-click the sheet tab > **Duplicate as Crosstab**.',
 'To see everything about a field, right-click it > **Describe**.'], new=True)
b += R('live', 'Live connection or extract?', '"Work offline", "make it faster".', [
 '**Live** reads the file each time. **Extract** keeps a fast copy inside Tableau.',
 'On the Data Source page, choose **Live** or **Extract** at the top right. Tableau asks where to keep the extract when you open a sheet.',
 'To use only part of the data, click **Edit** beside Extract and add a filter.',
 'After the Excel file changes, use **Data > (your source) > Refresh** for a live file. For an extract, use **Extract > Refresh** in the same menu.',
 'Publishing to Tableau Public always makes an extract.'],
 watch='File type matters. A .twb keeps only the steps and needs your data file beside it. A .twbx packs the data in, so it opens anywhere. Hand in the .twbx.', new=True)
b += R('replace', 'Rename, hide, move and replace', 'Small jobs that keep a workbook tidy.', [
 'Rename a field: double-click its name on the Data Source page, or right-click > **Rename**.',
 'Hide a field: right-click > **Hide**. To bring it back, open the arrow at the top of the Data pane > **Show Hidden Fields**.',
 'Make a folder: select several fields, right-click > **Folders > Create Folder**. If you see no such option, first choose **Group by Folder** in the Data pane menu.',
 'The file moved or has a new version? **Data > (your source) > Edit Connection**, then choose the new file.',
 'Two sources with the same fields? **Data > Replace Data Source** moves every sheet from one to the other.'],
 watch='Fields with a red "!" lost their match after a change. Right-click one > **Replace References** and point it to the new name.', new=True)
S.append(section('start', 'Start', 'Start: connect, check and save', 'Open a recipe and follow it beside Tableau. The numbers come from the practice workbook, so you can check yourself at every step.', b
 + summary(['Drag the main table first, then write down 654 rows and RM 405,708.60.', 'Blue makes headers. Green makes an axis.', 'COUNT counts lines, COUNTD counts different orders.', 'Save as .twbx early.'], 'why is a .twbx safer to submit than a .twb?', 'The .twbx carries the data with it. A .twb needs the original file, so it may open with errors on another computer.')))

# ================= Join =================
group = 'Join tables'
b = '<h3>The four joins in one picture</h3>\n<div class="t-four">' + ''.join(f'<div>{venn(k, 120)}<strong>{n}: {c}</strong><span>{x}</span></div>' for k, n, c, x in [('inner', 'Inner', 54, 'Orders that were returned. In both tables.'), ('left', 'Left', 654, 'All orders. Keeps the main table.'), ('right', 'Right', 57, 'All returns.'), ('full', 'Full', 657, 'All records from both.')]) + '</div>\n<p class="l-sub">Orders has 654 rows. Returns has 37 rows, and 3 of them are not in Orders.</p>\n'
b += R('join', 'Join two tables (the basic one)', '"Which category has the highest sales?" But Category is in another table.', [
 'Find the **key**: the column that exists in both tables. Orders and Products both have **Product ID**.',
 'Drag **Orders** to the canvas.',
 ('**Double-click the Orders box.** This is the step everybody forgets. A new canvas opens and says "Orders is made of 1 table".', ds(box('Orders', 'a') + DROP, ['Products'], head='Orders is made of 1 table.')),
 ('Drag **Products** to the right of Orders. Two circles appear between them.', ds(box('Orders', 'a') + link('inner') + box('Products', 'b'), ['Products'], head='Orders is made of 2 tables.')),
 ('Click the **two circles**. Choose **Left**. Check that the clause says Product ID = Product ID. If it is empty, choose the fields yourself.', join('left', [('Product ID', 'Product ID (Products)')], 'Products')),
 'Close the small box, then close the join canvas with the **✕** at the top right.',
 ('**Check** in Sheet 1: Orders (Count) is still 654 and Sales is still 405,708.60. Good, nothing was duplicated. The name may change to Orders+ (Count).', ds(box('Orders+', 'a'), note='One box on the main page: the join is inside it.', tables=grid(['Order ID', 'Product ID', 'Sales', 'Product Name', 'Category'], [['MY-1001', '…', '…', '…', '…']]))),
 ('On Sheet 1: **Category** to Rows, **Sales** to Columns, click the sort icon, and turn on labels.', ws(['g:SUM(Sales)'], ['b:Category'], bars([('Technology', 218735.88, '218,735.88'), ('Furniture', 140883.97, '140,883.97'), ('Office Supplies', 46088.75, '46,088.75')]), enc=['g:SUM(Sales)']))],
 ans='Technology, RM 218,735.88.', watch='If you drag the second table without double-clicking first, you get a plain line and no circles. That is a **relationship**, not a join. It can still give the right answer, but if the question says "join", you need the circles.')
b += R('which-join', 'Choose inner, left, right or full', 'The words in the question tell you which one.', [
 ('**Inner** keeps only rows that match in both. Words: "orders that **were** returned", "only matching", "both". Orders with Returns gives **54 rows**.', join('inner', [('Order ID', 'Order ID (Returns)')], 'Returns')),
 ('**Left** keeps everything on the left and adds details where they exist. Words: "**all** orders, with…", "including those without". It gives **654 rows**. No match becomes Null.', join('left', [('Order ID', 'Order ID (Returns)')], 'Returns')),
 '**Right** keeps everything on the right. It is the same idea as left with the tables swapped. It gives **57 rows**: 54 matches and 3 returned IDs that are not in Orders.',
 '**Full Outer** keeps everything from both. Words: "all records from both tables". It gives **657 rows**.',
 'Quick check on the numbers: inner 54, left 654, right 54 + 3 = 57, full 654 + 3 = 657.'],
 watch='Not sure? Use **left** with the main table on the left. You do not lose any orders, so percentages stay correct.')
b += R('join-many', 'Join three or four tables', '"Sales by region and category", where Region is in States and Category is in Products.', [
 'Drag Orders, then **double-click** it.', 'Drag **Products** to the right. Left join on Product ID.',
 ('Drag **States** below Products. Make sure the line goes back to **Orders**. Left join on State.', ds(box('Orders', 'a') + '<span class="t-fan">' + link() + box('Products', 'b') + link() + box('States', 'b') + '</span>', ['States'], head='Orders is made of 3 tables.')),
 'Need returns too? Add **Returns** in the same way, with a left join on Order ID.', 'Check after **every** table: 654 rows and 405,708.60.',
 ('On the sheet: **Region** to Columns, **Category** to Rows, **Sales** to Text.', ws(['b:Region'], ['b:Category'], grid(['', 'Central', 'East Coast', 'East M’sia', 'North', 'South'], [['Furniture', '26,780', '9,900', '11,833', '54,074', '38,297'], ['Office S.', '10,928', '2,831', '3,737', '17,767', '10,826'], ['Technology', '40,717', '21,876', '20,313', '74,266', '61,564']], {(2, 4)}), 'Text', ['g:SUM(Sales)']))],
 ans='The biggest combination is Technology in North, RM 74,266.19.', watch='Same column name in two tables? Tableau renames the second one, for example "Order ID (Returns)". Use the one from the main table.')
b += R('rate', 'Join, then calculate a rate', '"What percentage of orders was returned?"', [
 '**Left** join Returns to Orders on Order ID. Do not use inner: the orders that were not returned would disappear, and the rate becomes 100%.',
 ('Go to the sheet. **Analysis > Create Calculated Field**. Name it Return Rate.', calc('Return Rate', 'COUNTD(IF NOT ISNULL([Return Reason])\nTHEN [Order ID] END)\n/ COUNTD([Order ID])')),
 'Drag Return Rate to Text. Click the pill > **Format > Numbers > Percentage**.',
 ('By region? Join States as well, then drag Region to Rows and sort.', ws(['g:AGG(Return Rate)'], ['b:Region'], bars([('North', 12.4, '12.4%'), ('South', 9.7, '9.7%'), ('East Coast', 9.1, '9.1%'), ('Central', 8.4, '8.4%'), ('East Malaysia', 3.8, '3.8%')]), enc=['g:AGG(Return Rate)']))],
 ans='10.0% overall (34 of 340 orders). Highest: North, 12.4%.')
b += R('no-match', 'Find what has no match', '"Which states have no orders?" "Which products were never sold?" "How many orders were not returned?"', [
 ('Put the list you want to keep complete on the **left**. For states with no orders: drag **States** first, double-click it, then add Orders.', ds(box('States', 'a') + link() + box('Orders', 'b'), ['States'], head='States is made of 2 tables.')),
 '**Left** join on State. You get 658 rows: 654 orders and 4 states with nothing.',
 ('On the sheet: **State** (from States) to Rows. Create this field, drag it to Filters and tick **True**.', calc('No Orders?', 'ISNULL([Order ID])')),
 ('Read the names that are left.', ws([], ['b:State'], grid(['State'], [['Labuan'], ['Negeri Sembilan'], ['Perlis'], ['Sarawak']]), filters=['b:No Orders?: True'])),
 'Products never sold: Products on the left, Orders on the right, same filter. Orders not returned: Orders on the left, Returns on the right, filter `ISNULL([Return Reason])`.'],
 ans='States: 4. Products never sold: 2 (Standing Desk Mat, Smart Projector). Orders not returned: 306.', watch='If Orders is on the left, states with no orders cannot appear at all. The order of the tables matters.')
b += R('two-keys', 'Join on two keys, with a join calculation', '"Compare sales with the target for each category and year."', [
 'Join Orders and Products first (left, Product ID). Category comes from Products.',
 'Drag **Targets** in. If you join on Category only, the total becomes 1,217,125.80. That is 3 times too big, because each category has 3 yearly targets.',
 ('Fix: add a second clause. On the left side choose **Create Join Calculation**, type `YEAR([Order Date])` and click OK. On the right choose **Year**.', join('left', [('Category', 'Category (Targets)'), ('YEAR([Order Date])', 'Year')], 'Targets')),
 'Check again: 654 rows and 405,708.60. Correct now.',
 ('The target now repeats on every order row, so **never SUM it**. Use MIN or AVG.', calc('Achievement', 'SUM([Sales]) / MIN([Target Sales])')),
 ('Category to Rows, YEAR(Order Date) to Columns, Achievement to Text, format as %.', ws(['b:YEAR(Order Date)'], ['b:Category'], grid(['', '2023', '2024', '2025'], [['Furniture', '110.4%', '93.1%', '94.5%'], ['Office Supplies', '92.3%', '107.4%', '111.5%'], ['Technology', '105.0%', '89.7%', '104.6%']], {(1, 3)}), 'Text', ['g:AGG(Achievement)']))],
 ans='2025: Office Supplies 111.5%, Technology 104.6%, Furniture 94.5%.')
b += R('join-wrong', 'When the join goes wrong', 'Match what you see, then fix it.', [
 '**A red "!" or an empty clause:** the two columns have different names. Click the circles and choose the correct field on each side.',
 '**"Type mismatch":** one key is text (Abc) and the other is a number (#). Click the type icon above one column to change it, or join on a calculation such as `STR([ID])`.',
 ('**0 rows, or everything is Null:** the values look the same but are not, such as "johor " and "Johor". Use a join calculation on **both** sides.', join('left', [('UPPER(TRIM([State]))', 'UPPER(TRIM([State (States)]))')], 'States')),
 '**Total is bigger than before:** the key repeats in the second table. Add another clause, or use a relationship.',
 '**Total is smaller than before:** you used inner, so rows without a match were dropped. Change it to left.',
 '**Cannot find the circles:** close everything, and **double-click** the first table again.',
 '**Want to start again:** drag the wrong table off the canvas, or press [[Command + Z|Ctrl + Z]].'])
b += R('self-join', 'Join a table to itself, or join every row to every row', '"Compare each employee with their manager." "Every product with every month."', [
 'Self join: open the join canvas and drag the **same table in twice**. Tableau names the second one with a 1, such as Staff1.',
 'Set the clause to two different columns, for example Manager ID = Staff ID (Staff1).',
 'Every row with every row: choose **Create Join Calculation** on both sides and type `1`. Now 1 = 1 matches everything.',
 'Check the size first. 12 products and 36 months make 432 rows. 654 orders and 654 orders make 427,716.'], new=True)
S.append(section('join', 'Join tables', 'Join tables: add columns with a key', 'A join puts two tables side by side wherever their keys match. The kind of join decides what happens to rows without a match.', b
 + summary(['Drag the first table, then double-click it. The circles appear only inside.', 'Inner 54, left 654, right 57, full 657. If you can explain these four, you understand joins.', 'Check 654 rows and RM 405,708.60 after every table.', 'For "no match", put the full list on the left and filter with ISNULL.'], 'why must a return rate use a left join?', 'The rate divides returned orders by all orders. An inner join keeps only the returned ones, so the answer would always be 100%.')))

# ================= Combine =================
group = 'Other ways to combine'
b = R('relate', 'Relationship (the line without circles)', 'Tables with different levels of detail, or when you are not told to use a join.', [
 'Drag Orders to the canvas. **Do not double-click.**',
 ('Drag Products next to it and drop it when you see the line.', ds(box('Orders', 'a') + link('line') + box('Products', 'b'), ['Products'])),
 ('The settings appear below. Check Product ID = Product ID.', win('Relationship settings, below the canvas', '<div class="t-join"><div class="cl"><strong>Orders</strong><span></span><strong>Products</strong><code>Product ID</code><span>=</span><code>Product ID (Products)</code></div></div>')),
 'Add **Targets** next to Products, matching Category. The total Sales stays 405,708.60, because each table keeps its own level.',
 ('On the sheet: Category to Rows, Sales and Target Sales to Text.', ws(['b:Measure Names'], ['b:Category'], grid(['', 'Sales', 'Target Sales'], [['Furniture', '140,883.97', '145,000'], ['Office Supplies', '46,088.75', '44,000'], ['Technology', '218,735.88', '217,000']], {(1, 1), (2, 1)}), 'Text', ['g:Measure Values']))],
 ans='Over 3 years, Technology and Office Supplies passed their targets. Furniture did not.', watch='The same tables **joined** on Category only gave 3 times the sales. That is the main advantage of relationships, and a good open-ended answer.')
b += R('union', 'Union (stack rows)', '"Combine October, November and December." Same columns, different sheets.', [
 'On the Data Source page, double-click **New Union** at the bottom of the sheet list. For a clean start, use **Data > New Data Source** and choose the file again.',
 ('Drag the three Kiosk sheets into the box, one below the other, and click OK. Shift-click or [[Command|Ctrl]]-click selects several at once.', win('Union', '<ul class="t-menu"><li class="on">Kiosk_Oct</li><li class="on">Kiosk_Nov</li><li class="on">Kiosk_Dec</li></ul>', 'small')),
 ('Check in a sheet: the (Count) field shows 24 + 24 + 24 = **72**.', ds(box('Union', 'a'), sheets=['Kiosk_Oct', 'Kiosk_Nov', 'Kiosk_Dec', 'New Union'], note='Union of 3 sheets', tables=grid(['Date', 'State', 'Item', 'Cups', 'Table Name'], [['2025-10-03', 'Selangor', 'Kopi O', '…', 'Kiosk_Oct']]))),
 ('Tableau adds a **Table Name** field. Drag it to Rows and Cups to Columns to compare months.', ws(['g:SUM(Cups)'], ['b:Table Name'], bars([('Kiosk_Oct', 1296, '1,296'), ('Kiosk_Nov', 1304, '1,304'), ('Kiosk_Dec', 1518, '1,518')], (2,)), enc=['g:SUM(Cups)']))],
 ans='Total 4,118 cups. Best drink: Latte, 1,439.', watch='Column names must be the same. If one sheet says "Cup" and another says "Cups", you get two half-empty columns. Select both > **Merge Mismatched Fields**.')
b += R('wildcard', 'Union many files at once (wildcard)', '"There is one file for each month."', [
 'Double-click **New Union**, then click the **Wildcard (automatic)** tab.',
 ('Type a pattern. The star stands for any text, so `Kiosk_*` takes every sheet whose name starts with Kiosk_.', win('Union: Wildcard (automatic)', grid(['Sheets', ''], [['Include', 'Kiosk_*']]) + '<ul class="t-menu"><li>Expand search to subfolders</li><li>Expand search to parent folder</li></ul>', 'small')),
 'Tick a search option to look in other folders too, then click OK.',
 'New sheets or files that fit the pattern join in when you refresh.'],
 watch='All tables in one union must come from the same connection. The wildcard works in Tableau Desktop, not in the browser version.', new=True)
b += R('pivot', 'Pivot (columns to rows)', 'Years or times are spread across many columns.', [
 'New data source, drag **Halloween** to the canvas.', 'In the data grid, click the header 6:00pm, hold Shift, click 8:15pm. All six columns turn blue.',
 ('Click the small arrow on any selected header > **Pivot**.', menu('Column menu', ['Rename', 'Hide', 'Create Calculated Field…', 'Pivot', 'Merge Mismatched Fields'], ['Pivot'])),
 'Double-click the new names to rename them: Pivot Field Names becomes **Time**, Pivot Field Values becomes **Visitors**. Now 9 × 6 = 54 rows.',
 'Time to Columns, Visitors to Rows, Year to Filters (2011).',
 ('The data is cumulative. Pill > **Quick Table Calculation > Difference** gives the visitors in each slot.', ws(['b:Time'], ['g:SUM(Visitors) Δ'], columns([('6:00pm', 0, ''), ('6:30pm', 172, '172'), ('7:00pm', 195, '195'), ('7:30pm', 252, '252'), ('8:00pm', 197, '197'), ('8:15pm', 53, '53')], (3,)), enc=['g:SUM(Visitors) Δ'], filters=['b:Year: 2011']))],
 ans='The 2011 peak was 7:00 to 7:30pm, with 252 visitors.')
b += R('merge', 'Merge tables: which way?', '"Merge" can mean three things in Tableau. Decide first.', [
 '**Add columns from another table** (Orders and Products): use a join or a relationship. You need a matching key.',
 '**Add rows from sheets with the same columns** (Oct, Nov and Dec): use a union.',
 ('**Same column, different names after a union** ("Cups" in one sheet, "Cup" in another): each column is half Null. On the Data Source page, [[Command|Ctrl]]-click both headers > arrow > **Merge Mismatched Fields**.', menu('Column menu, two columns selected', ['Hide', 'Create Calculated Field…', 'Pivot', 'Merge Mismatched Fields'], ['Merge Mismatched Fields'])),
 'Check the total before and after, whichever way you use.'],
 watch='If the question only says "merge the tables" and they share an ID, a left join is the safest reading. Say which join you used in your answer.')
b += R('sources', 'Combine multiple data sources (different files)', '"Use the Excel file and the CSV file together." Practise with Membership List.csv.', [
 'Connect to Tableau Practice Data.xlsx and drag **Orders** to the canvas.',
 'Click the round **+** icon beside **Connections** (top left) > **Text file** > choose Membership List.csv. For another Excel file, choose Microsoft Excel.',
 ('Both files are now in the Connections list. Click a file name to see its sheets.', ds(box('Orders', 'a') + link() + box('Membership List.csv', 'b'), ['Membership List.csv'], ['Membership List.csv'], head='Orders is made of 2 tables.', foot='2 connections in the list')),
 '**To join:** double-click Orders, drag the CSV in, click the circles > Left, Customer ID = Customer ID. **To relate:** do not double-click, just drag it beside Orders.',
 'Check: Orders (Count) 654 and Sales 405,708.60.',
 ('Tier to Rows, Sales to Columns.', ws(['g:SUM(Sales)'], ['b:Tier'], bars([('Bronze', 134092.03, '134,092.03'), ('Silver', 121957.74, '121,957.74'), ('Gold', 107694.90, '107,694.90'), ('Null', 41963.93, '41,963.93')]), enc=['g:SUM(Sales)'])),
 'Null here means 4 customers who are not in the CSV. Keep them and name them: `IFNULL([Tier],"Not a member")`.',
 'If you want two separate sources in one sheet, use **Data > New Data Source** and blend them. The next recipe shows how.'],
 ans='Bronze 134,092.03, Silver 121,957.74, Gold 107,694.90, not a member 41,963.93.', watch='An inner join would lose those 4 customers: only 599 rows and 363,744.67. That is how a wrong answer happens quietly.')
b += R('blend', 'Blend (two data sources in one sheet)', 'The question says "data blending", or the files are separate.', [
 'Make data source 1: Orders joined with Products. Then **Data > New Data Source**, same file, drag only **Targets**.',
 'In the sheet, drag Category and Sales from source 1 first. It becomes the **primary** (blue tick).',
 'Click source 2 at the top of the Data pane. Look for the **link icon** beside Category. If the link is broken, click it.',
 'Drag Target Sales in. Source 2 becomes the **secondary** (orange tick).',
 'No link icon at all? **Data > Edit Blend Relationships > Custom > Add**, then choose the matching fields.'],
 ans='Same numbers as the relationship: targets 145,000, 44,000 and 217,000.', watch='If you see an asterisk (*), one mark has more than one matching value in the second source. Link on another field or swap the two sources.')
b += '<h3>Join, relationship, union or blend?</h3>\n' + table(['', 'What it adds', 'When it combines', 'Best for'], [
 ['Join', 'Columns', 'Before you build the chart, row by row', 'Tables at the same level with a clean key'],
 ['Relationship', 'Columns', 'While you build, only the tables you use', 'Tables at different levels'],
 ['Union', 'Rows', 'Before you build the chart', 'The same table split over sheets or files'],
 ['Blend', 'Columns', 'After each source has been summed up', 'Two separate data sources on one sheet']])
S.append(section('combine', 'Other ways to combine', 'Other ways to combine data', 'A join is not the only way. Pick the method that fits the shape of your tables.', b
 + summary(['Relationships keep each table at its own level, so totals stay right.', 'Union adds rows. Join adds columns.', 'Pivot turns many year or time columns into one tall column.', 'Blue tick is the primary source, orange tick is the secondary one.'], 'why did joining Targets on Category give 3 times the sales?', 'Each category has 3 yearly targets, so each order row matched 3 times. A relationship, or a second key for the year, keeps each order once.')))

# ================= Prepare =================
group = 'Prepare fields'
b = R('nulls', 'Remove null values', '"Remove the missing values first." Null means empty, not zero.', [
 '**Find them.** Raw_Dirty, with Data Interpreter on. Drag Amount to Rows and look for Null. Here there are 3.',
 '**Way 1, one member:** right-click the word **Null** in the view > **Exclude**.',
 ('**Way 2, filter a text field:** drag the field to Filters, untick **Null**, click OK.', win('Filter: untick Null, keep the rest', '<ul class="t-menu"><li class="on">☐ Null</li><li>☑ RM 1,…</li><li>☑ RM 2,…</li><li>☑ RM …</li></ul>', 'small')),
 '**Way 3, filter a number:** drag the measure to Filters > **All values > Special > Non-null values**.',
 '**Way 4, the small grey "nulls" message** at the bottom right of a chart: click it > **Filter data**. "Show data at default position" draws them at 0 instead.',
 '**Way 5, for every sheet:** on the Data Source page click **Add** under Filters (top right), choose the field and remove Null there.',
 ('**Replace a number instead of removing it:** ZN turns Null into 0.', calc('Amount No Null', 'ZN([Amount Clean])')),
 '**Replace a text Null:** make another field, such as `IFNULL([Return Reason],"Not returned")`.'],
 ans='43 rows become 40 after removing nulls. With duplicates removed too, 37 orders remain.', watch='Removing and replacing give different averages. AVG is 1,156.56 when nulls are ignored, but 1,075.87 when they count as 0. After a left join, Null can be useful information (for example, "not returned"), so do not remove it without thinking.')
b += R('split', 'Split one column into two', '"Name - Segment" or "First Last" in one column.', [
 ('On the Data Source page: click the small arrow beside the column name > **Split**. Tableau guesses the separator.', menu('Column menu', ['Rename', 'Hide', 'Aliases…', 'Create Calculated Field…', 'Split', 'Custom Split…'], ['Split'])),
 'Wrong result? Undo and choose **Custom Split**. Type the separator (here: space, dash, space), then choose First, Last or All, and how many columns.',
 'In a sheet you can do the same: right-click the field > **Transform > Split**.', 'Rename the new fields: double-click the name, or right-click > Rename.',
 ('Or write it yourself. The number is the part you want, and −1 means the last part.', calc('Segment', 'TRIM(SPLIT([Customer - Segment], "-", 2))')),
 'Check: Segment to Rows, COUNTD([Order No]) to Text.'],
 ans='Consumer 17, Home Office 12, Corporate 11 orders.', watch='Split only appears for text (Abc) fields. A split field cannot be used as a join key, so if you need it for a join, put the SPLIT formula in a join calculation.')
b += R('group', 'Create groups', '"Combine KL and Kuala Lumpur", or "compare fast and normal shipping".', [
 ('Right-click Ship Mode in the Data pane > **Create > Group**.', menu('Right-click a field: Create', ['Calculated Field…', 'Group…', 'Set…', 'Parameter…'], ['Group…'])),
 '[[Command|Ctrl]]-click First Class and Same Day > click **Group** > type the name Fast.', 'Do the same with Second Class and Standard, named Normal. Or tick **Include Other** to put the rest in one group. Click OK.',
 ('A new field with a paperclip icon appears: Ship Mode (group). Drag it to Rows and Sales to Columns.', ws(['g:SUM(Sales)'], ['b:Ship Mode (group)'], bars([('Normal', 346169.75, '346,169.75'), ('Fast', 59538.85, '59,538.85')]), enc=['g:SUM(Sales)'])),
 'Quick way in a chart: [[Command|Ctrl]]-click the labels > **paperclip icon**.', 'Change it later: right-click the group field > **Edit Group**.'],
 ans='Fast: RM 59,538.85 from 66 orders. Normal: RM 346,169.75 from 274 orders.', watch='**Group** combines members into bigger ones. **Set** means in or out. **Bin** makes ranges of a number. **Hierarchy** makes levels to drill into.')
b += R('hierarchy', 'Create a hierarchy', '"Allow the user to drill down from category to product."', [
 'Decide the order, from big to small: Category, Sub-Category, Product Name. (Join Products first.)',
 'In the Data pane, drag **Sub-Category and drop it on top of Category**. Type a name, such as Product Hierarchy, and click OK.', 'Or: right-click Category > **Hierarchy > Create Hierarchy**.',
 ('Drag **Product Name** into it, below Sub-Category. If the order is wrong, drag the fields up or down.', menu('Data pane: Product Hierarchy', ['Product Hierarchy', 'Category', 'Sub-Category', 'Product Name'], ['Product Hierarchy'])),
 ('Drag the hierarchy to Rows and Sales to Columns. Click the **+** on the Category pill to drill down, and **−** to go back up.', ws(['g:SUM(Sales)'], ['b:− Category', 'b:+ Sub-Category'], bars([('Technology: Phones', 109569.18, '109,569.18'), ('Copiers', 46305.30, '46,305.30'), ('Accessories', 34226.85, '34,226.85'), ('Machines', 28634.55, '28,634.55')]), enc=['g:SUM(Sales)'])),
 'Remove it: right-click the hierarchy > **Remove Hierarchy**. The fields stay.'],
 ans='Drill down: Technology, then Phones 109,569.18, then Nova Phone 70,889.95.', watch='Other good hierarchies: Region and State, and dates. Tableau already gives dates one: Year, Quarter, Month, Day.')
b += R('bins', 'Create bins', '"Show the distribution of sales in ranges of 500."', [
 'Right-click Sales in the Data pane > **Create > Bins**.', 'Set **Size of bins** to 500. Click OK. A new field, Sales (bin), appears above the line.',
 ('Drag **Sales (bin)** to Columns. Drag **Sales** to Rows, then click the pill > **Measure > Count**.', ws(['b:Sales (bin)'], ['g:CNT(Sales)'], columns([('0', 426, '426'), ('500', 94, '94'), ('1,000', 51, '51'), ('1,500', 36, '36'), ('…', 0, '')], (0,), True), 'Bar', ['g:CNT(Sales)'])),
 'Want the bars to touch like a real histogram? Right-click Sales (bin) > **Convert to Continuous** and drag it in again.', 'Change the size: right-click Sales (bin) > **Edit**.'],
 ans='0 to under 500: 426 rows. 500 to under 1,000: 94 rows. With a size of 1,000, the first bin has 520.', watch='The label is the **start** of the range, and that number is included. So the bin "500" means 500 up to just under 1,000. Bins are made from measures. For text, use a group.')
b += R('sets', 'Create a set (in or out)', '"Compare the top 5 customers with everyone else."', [
 'Right-click Customer Name > **Create > Set**. Name it Top 5 Customers.',
 ('Use one tab. **General:** tick names by hand. **Condition:** a rule such as Sales at least 10,000. **Top:** by field, Top 5 by Sales, Sum.', menu('Create Set', ['General', 'Condition', 'Top'], ['Top'])),
 'Drag the set to Rows or Colour. You get two groups: **In** and **Out**.', 'To list the names instead, right-click the set in the view > **Show Members in Set**.',
 'From a chart: select the marks, then right-click > **Create Set**.', 'Compare two sets: select both, right-click > **Create Combined Set**. Choose all members, shared members, or one set except the shared ones.',
 'Let the reader change it: right-click the set > **Show Set**.'],
 watch='A set with a condition or a Top rule updates when the data changes. A set made from selected marks stays fixed.', new=True)
b += R('alias', 'Rename the values (aliases)', '"Show M as Male." "Show Null as No reason given."', [
 'Right-click the field in the Data pane > **Aliases**.', 'Click a value and type the new name. Click OK.', 'Undo them all with **Clear Aliases**.'],
 watch='Aliases only change the label, and only for discrete dimensions. Two values with different spelling stay two values. To combine them, use a group.', new=True)
b += R('combined', 'Join two fields into one label', '"Show State and City together."', [
 '[[Command|Ctrl]]-click both fields in the Data pane, then right-click > **Create > Combined Field**.', ('Or write it yourself and choose the separator.', calc('Place', '[State] + ", " + [City]')),
 'Numbers need STR first: `STR([Year]) + " Q" + STR([Quarter])`.'], new=True)
S.append(section('prepare', 'Prepare fields', 'Prepare fields before you build', 'Remove, split, group, layer and slice. Each one makes a new field, and your original data stays untouched.', b
 + summary(['Null is empty, not zero. Removing it and replacing it give different averages.', 'Group joins names, set says in or out, bin cuts numbers, hierarchy adds levels.', 'A bin label is the start of its range.'], 'the average is 1,156.56 one way and 1,075.87 another. Why?', 'The first ignores the 3 nulls. The second counts them as zero, so it divides the same total by 43 instead of 40.')))

# ================= Clean =================
group = 'Clean data'
b = R('clean', 'Fix a messy sheet from start to finish', '"Preprocess the data before you answer."', [
 'New data source, drag **Raw_Dirty**. The headers look wrong (F2, F3, F4).',
 ('Tick **Use Data Interpreter** on the left. The title rows disappear. COUNT([Order No]) is now 43.', ds(box('Raw_Dirty', 'a'), ['Raw_Dirty'], ['Raw_Dirty', 'Orders', 'Products'], foot='☑ Use Data Interpreter', note='After Data Interpreter', tables=grid(['Order No', 'Customer - Segment', 'State', 'Amount'], [['X001', '… - Consumer', 'selangor', 'RM 1,…']]))),
 '**Split:** arrow on Customer - Segment > Split. Rename the new columns to Customer and Segment.',
 ('**Text to number:** create Amount Clean.', calc('Amount Clean', 'FLOAT(TRIM(REPLACE(REPLACE([Amount],"RM",""),",","")))')),
 '**Fix State:** create State 1 = `UPPER(TRIM([State]))`. In a sheet, right-click State 1 > **Create > Group**. [[Command|Ctrl]]-click SLGR and SELANGOR > Group. Do the same for KL and PENANG.',
 '**Nulls:** `ISNULL([Amount])` shows 3. Decide: leave them (AVG ignores them) or ZN() to count them as 0.',
 ('**Duplicates:** COUNT([Order No]) = 43 but COUNTD = 40, so 3 duplicates. Sum each order once.', calc('Amount per Order', '{FIXED [Order No] : MAX([Amount Clean])}')),
 'Drag Amount per Order to Text.'], ans='Correct total RM 42,609.51. With duplicates it was 46,262.59.')
b += R('dupes', 'Mark the duplicates so you can see them', '"Which orders were entered twice?"', [
 ('Count how often each number appears.', calc('Duplicate?', '{FIXED [Order No] : COUNT([Order No])} > 1')), 'Drag Order No to Rows and Duplicate? to Filters. Tick True.', 'You now see the repeated numbers only. Use them as proof in your answer.'], ans='43 rows minus 40 different order numbers leaves 3 extra rows.', new=True)
b += R('dateparse', 'Turn text into a date', '"The date column is Abc." "31.12.2025 shows Null."', [
 'First try the easy way: click the Abc icon > **Date**.',
 ('Still Null? Describe the pattern to Tableau. `dd` is the day, `MM` the month and `yyyy` the year. Small `mm` means minutes.', calc('Real Date', 'DATEPARSE("dd.MM.yyyy", [Date Text])')),
 ('Day, month and year in three columns? Build the date.', calc('Real Date', 'MAKEDATE([Year], [Month], [Day])')),
 'Check: drag the new field to Rows. It should show YEAR with a small +.'], new=True)
b += R('source-filter', 'Leave rows out for the whole workbook', '"Use only 2025 in every sheet."', [
 'Data Source page > **Filters > Add** (top right) > **Add…**', 'Choose Order Date > **Years** > tick 2025 > OK.', 'Every sheet that uses this source now starts from those rows. You do not need to repeat the filter.'], watch='FIXED calculations also follow a data source filter, because it runs before them.', new=True)
S.append(section('clean', 'Clean data', 'Clean a messy sheet', 'Work in the same order each time: headers, columns, types, spelling, nulls, duplicates.', b
 + table(['Problem', 'How you notice', 'Fix'], [
  ['Title rows above the headers', 'Columns are called F2, F3, F4', 'Use Data Interpreter'], ['Two facts in one column', '"Aina - Consumer"', 'Split or Custom Split'], ['Number stored as text', 'Abc icon, "RM 1,200"', 'REPLACE, TRIM, then FLOAT'],
  ['Same place, many spellings', 'SLGR, selangor, Selangor', 'UPPER and TRIM, then a group'], ['Missing values', 'Null in the list, or a grey message', 'Exclude, filter, ZN or IFNULL'], ['Rows entered twice', 'COUNT is bigger than COUNTD', '{FIXED [Order No] : MAX(…)}']])
 + summary(['Headers, columns, types, spelling, nulls, duplicates: always in this order.', 'COUNT against COUNTD shows duplicates in ten seconds.', 'FIXED with MAX takes each order once.'], 'why MAX inside the FIXED expression, and not SUM?', 'A duplicated order has the same amount twice. SUM would add both. MAX takes the amount once.')))

# ================= Calculate =================
group = 'Calculate'
b = R('calc', 'Create a calculated field', 'Profit ratio, loss or profit, days to ship, discount bands.', [
 '**Analysis > Create Calculated Field**, or right-click an empty space in the Data pane.',
 ('Type the name, then the formula. Pick field names from the list that pops up, so there are no spelling mistakes.', calc('Profit Ratio', 'SUM([Profit]) / SUM([Sales])')),
 'Wait for "The calculation is valid", then click OK.', 'Drag it to the view. Click the pill > **Format > Percentage**.',
 ('For labels, use IF. It must finish with END.', calc('Discount Band', 'IF [Discount] = 0 THEN "None"\nELSEIF [Discount] <= 0.2 THEN "Low"\nELSE "High" END'))],
 ans='Overall profit ratio 9.87%. Office Supplies 16.70%, Technology 12.18%, Furniture 4.06%.', watch='"Cannot mix aggregate and non-aggregate" means one part has SUM and the other does not. Put SUM on both.')
b += R('quick', 'Running total, % of total, growth and rank', 'Words: cumulative, share, contribution, compared with last year, position.', [
 'Build the normal chart first. For growth: YEAR(Order Date) to Columns, Sales to Text.',
 ('Click the arrow on SUM(Sales) > **Quick Table Calculation** > choose one.', menu('Quick Table Calculation', ['Running Total', 'Difference', 'Percent Difference', 'Percent of Total', 'Rank', 'Percentile', 'Moving Average', 'YTD Total', 'Compound Growth Rate', 'Year Over Year Growth', 'YTD Growth'], ['Percent Difference'])),
 'If the numbers look strange, click the pill > **Compute Using** and change the direction.',
 ('Want to see the original numbers too? Drag Sales in again.', ws(['b:YEAR(Order Date)'], ['b:Measure Names'], grid(['', '2023', '2024', '2025'], [['Sales', '111,310.73', '119,510.48', '174,887.39'], ['% Difference', '', '7.37%', '46.34%']], {(1, 3)}), 'Text', ['g:Measure Values']))],
 ans='Growth: 7.37% in 2024, 46.34% in 2025.')
b += '<h3>What each table calculation does to the same three years</h3>\n<div class="scroll">' + table(['Calculation', '2023', '2024', '2025', 'Formula'], TC, 't-mini t-wide') + '</div>\n'
b += R('compute', 'Compute Using: table, pane or cell', '"Share of each category inside its region."', [
 'A table calculation needs a direction and a place to start again. That is what **Compute Using** sets.',
 ('Click the pill > **Compute Using**.', menu('Compute Using', ['Table (across)', 'Table (down)', 'Table', 'Pane (down)', 'Pane', 'Cell', 'Specific fields, such as Category'], ['Pane (down)'])),
 '**Table** uses everything. **Pane** starts again in each block, for example in each region. Choosing a **field** is the safest, because it does not change when you move pills.',
 'For full control: pill > **Edit Table Calculation > Specific Dimensions**. Ticked fields are the direction. Unticked fields start the count again.',
 'Check: the shares inside one region must add up to 100%.'], new=True)
b += R('lod', 'LOD: per customer or per order', '"Average sales per order", "customers with at least 5 orders", "first purchase".', [
 'Find the word after "per". Per customer means FIXED [Customer ID].', ('Create the field.', calc('Orders per Customer', '{FIXED [Customer ID] : COUNTD([Order ID])}')),
 'Drag it to Filters > **All values > At least > 5**.',
 ('Drag Customer ID to Text and change it to Count (Distinct).', ws([], [], '<p class="big">30</p>', 'Text', ['g:CNTD(Customer ID)'], ['g:Orders per Cust…']))],
 ans='30 customers. Average sales per order is RM 1,193.26.', watch='A normal filter does not change a FIXED result. If it should, right-click the filter > **Add to Context**.')
b += '<h3>FIXED, INCLUDE and EXCLUDE side by side</h3>\n<p>Six small sales: in North, Ali bought for 100 and 50, and Mei for 200. In South, Raj bought for 80 and 120, and Siti for 60.</p>\n<div class="scroll">' + table(['Formula', 'Region on Rows', 'Region and Customer on Rows', 'After a normal filter to Ali and Raj'], LODT, 't-mini t-wide') + '</div>\n'
b += R('lod3', 'INCLUDE, EXCLUDE and the first purchase', '"Average customer spend in each region." "Compare each state with its region."', [
 ('**INCLUDE** goes finer than the view. This finds each customer’s total first. Then set the pill to Average.', calc('Customer Total', '{INCLUDE [Customer ID] : SUM([Sales])}')),
 ('**EXCLUDE** goes coarser. With Region and State in the view, this gives the region total on every state row.', calc('Region Total', '{EXCLUDE [State] : SUM([Sales])}')),
 ('**First purchase:** one date for each customer, whatever is in the view.', calc('First Purchase', '{FIXED [Customer ID] : MIN([Order Date])}')),
 '**One number for everything:** `{SUM([Sales])}` needs no keyword. It is useful for a share: `SUM([Sales]) / SUM({SUM([Sales])})`.'],
 watch='FIXED ignores what is in the view. INCLUDE and EXCLUDE start from it. Normal dimension filters change INCLUDE and EXCLUDE, but not FIXED.', new=True)
b += R('parameter', 'Parameter (let the user choose)', '"Allow the user to change…", what-if, dynamic Top N.', [
 'Small arrow at the top of the Data pane > **Create Parameter**. Name: Growth. Type: Float. Current value: 0.1.',
 ('Use it in a calculation. A parameter does nothing alone.', calc('New Sales', 'SUM([Sales]) * (1 + [Growth])')), 'Right-click Growth > **Show Parameter**. Change the number and watch the result.'], ans='With 10%: RM 446,279.46.')
b += R('swap', 'Let the user switch the measure', '"One chart that can show sales, profit or quantity."', [
 ('Create a parameter. Name: Show. Type: **String**. Allowable values: **List**. Add Sales, Profit and Quantity.', win('Create Parameter', grid(['Setting', 'Value'], [['Name', 'Show'], ['Data type', 'String'], ['Allowable values', 'List'], ['List', 'Sales, Profit, Quantity']]))),
 ('Create a calculated field that reads it.', calc('Chosen Measure', 'CASE [Show]\nWHEN "Sales" THEN SUM([Sales])\nWHEN "Profit" THEN SUM([Profit])\nWHEN "Quantity" THEN SUM([Quantity])\nEND')),
 'Put Chosen Measure on Columns. Right-click the parameter > **Show Parameter**.', 'Double-click the sheet title and insert the parameter, so the title changes with the choice.'], new=True)
b += R('dates', 'Work with dates', '"Average days to ship." "Orders in the last quarter."', [
 ('Days between two dates. Change the pill to Average.', calc('Days to Ship', 'DATEDIFF("day", [Order Date], [Ship Date])')),
 'Cut a date back to the start of its month: `DATETRUNC("month", [Order Date])`. This gives a real date.', 'Take one part as a number: `DATEPART("month", [Order Date])` or `MONTH([Order Date])`. As a name: `DATENAME("month", [Order Date])`.',
 'Move a date: `DATEADD("month", 3, [Order Date])`.', 'Compare with today: `[Order Date] >= DATEADD("day", -30, TODAY())`.',
 'Change when the year or week starts: right-click the date field > **Default Properties > Fiscal Year Start**, or right-click the data source > **Date Properties**.'], ans='Average days to ship: 4.14 days.', new=True)
b += R('totals', 'Totals and subtotals', '"Add a total row."', [
 'Build a text table or a bar chart.', '**Analytics** tab > drag **Totals** into the view. Drop it on **Row Grand Totals**, **Column Grand Totals** or **Subtotals**.',
 'Move the total to the front: **Analysis > Totals > Row Totals to Left** or **Column Totals to Top**.', 'The total of an average column shows an average, not a sum. To change that: **Analysis > Totals > Total All Using**.'], new=True)
FUN = [
 ('Logic', [['IF … THEN … ELSEIF … ELSE … END', 'Several conditions, in order. The first true one wins.'], ['CASE [Region] WHEN "North" THEN 1 … END', 'One field compared with a list of exact values.'], ['IIF([Profit] < 0, "Loss", "Profit")', 'A short IF with two results.'], ['AND, OR, NOT, IN', '`[State] IN ("Johor","Perak")` is shorter than two ORs.']]),
 ('Nulls', [['ISNULL([Tier])', 'True when it is empty.'], ['IFNULL([Tier], "None")', 'Uses the second value when the first is empty.'], ['ZN([Profit])', 'Null becomes 0. Numbers only.']]),
 ('Text', [['UPPER, LOWER, PROPER', 'Change the case. PROPER works with some file types and with extracts.'], ['TRIM(" Johor ")', 'Removes spaces at both ends.'], ['LEFT, RIGHT, MID([ID], 4, 2)', 'Cut out letters. MID starts counting at 1.'], ['LEN([Name])', 'How many characters.'], ['CONTAINS([Item], "Latte")', 'True or false. Also STARTSWITH and ENDSWITH.'], ['FIND([Text], "-")', 'The position, or 0 if it is not there.'], ['REPLACE([Amount], "RM", "")', 'Swaps one piece of text for another.'], ['SPLIT([Name], " ", -1)', 'The last word.']]),
 ('Convert', [['INT, FLOAT, STR, DATE', 'Change the type of a value. INT cuts off the decimals and does not round.'], ['ROUND([Sales], 2)', 'Rounds to 2 decimals. CEILING goes up, FLOOR goes down.'], ['ABS([Profit])', 'Removes the minus sign.']]),
 ('Dates', [['DATEDIFF("day", start, end)', 'How far apart.'], ['DATETRUNC("month", d)', 'The first day of that month.'], ['DATEPART / DATENAME', 'One part, as a number or as text.'], ['DATEADD("year", 1, d)', 'Moves a date.'], ['DATEPARSE("dd/MM/yyyy", text)', 'Reads text as a date.'], ['TODAY(), NOW()', 'The current date, or date and time.']]),
 ('Aggregate', [['SUM, AVG, MIN, MAX, MEDIAN', 'One result for each mark.'], ['COUNT, COUNTD', 'Rows, or different values.'], ['ATTR([State])', 'The value if there is only one, otherwise *.'], ['PERCENTILE([Sales], 0.9)', 'The value that 90% stay below.'], ['CORR([Sales], [Profit])', 'From −1 to 1: how strongly two numbers move together.']]),
 ('Table calculations', [['RUNNING_SUM(SUM([Sales]))', 'Cumulative total.'], ['LOOKUP(SUM([Sales]), -1)', 'The value one step back.'], ['RANK(SUM([Sales]))', 'Biggest is 1. Ties share a rank and the next one is skipped. RANK_DENSE does not skip.'], ['INDEX(), FIRST(), LAST(), SIZE()', 'Row number, distance to the first or last row, number of rows.'], ['WINDOW_AVG(SUM([Sales]), -2, 0)', 'Average of this value and the two before it.'], ['TOTAL(SUM([Sales]))', 'The total of the whole table or pane.']])]
b += '<h3>Functions worth knowing</h3>\n<p class="l-sub">Open a kind to see its functions with an example you can copy.</p>\n<div class="t-fun">' + ''.join(f'<details><summary>{n}</summary><dl>' + ''.join(f'<dt><code>{E(a, quote=False)}</code></dt><dd>{t(d)}</dd>' for a, d in rows) + '</dl></details>\n' for n, rows in FUN) + '</div>\n'
S.append(section('calculate', 'Calculate', 'Calculate new numbers', 'Three kinds do almost everything. A calculated field works on rows or totals, a table calculation works on what you see, and an LOD works at the level you name.', b
 + summary(['Divide totals, not rows: `SUM([Profit]) / SUM([Sales])`.', 'If a table calculation looks wrong, change Compute Using first.', 'Look for the word after "per". It goes inside FIXED.', 'A parameter does nothing until a calculation, filter or line uses it.'], 'why does a normal filter not change a FIXED result?', 'FIXED is worked out before dimension filters run. Add the filter to context, and it runs first.')))

# ================= Filter =================
group = 'Filter'
b = '<h3>Which filter runs first?</h3>\n<p>Tableau always works from top to bottom.</p>\n<ol class="t-ops">' + ''.join(f'<li><strong>{t(a)}</strong><span>{t(x)}</span></li>' for a, x in OPS) + '</ol>\n'
b += R('topn', 'Top N inside a region', '"Top 5 customers in North."', [
 'Customer Name to Rows, Sales to Columns, sort descending.', 'Drag Customer Name to Filters > **Top** tab > By field > Top 5 by Sales, Sum.',
 'Drag Region to Filters > tick North. Only 2 names are left. Tableau chose the top 5 of **all** regions first.',
 ('Right-click Region in Filters > **Add to Context**. The pill turns grey and 5 names appear.', ws(['g:SUM(Sales)'], ['b:Customer Name'], bars([('Arjun Kumar', 20268.69, '20,268.69'), ('Ravi Lim', 18014.61, '18,014.61'), ('Anis Lim', 14083.87, '14,083.87'), ('Syafiq Nair', 10268.30, '10,268.30'), ('Balqis Wong', 9835.54, '9,835.54')], range(5)), enc=['g:SUM(Sales)'], filters=['x:Region: North', 'b:Customer Name: Top 5']))],
 ans='Arjun Kumar, Ravi Lim, Anis Lim, Syafiq Nair, Balqis Wong.')
b += R('filter-dim', 'Filter a category, a pattern or a condition', '"Only North and South." "Names with Lim." "Customers above RM 10,000."', [
 'Drag the field to **Filters**. The window has four tabs, and you can combine them.',
 ('**General:** tick names. **Wildcard:** contains, starts with, ends with or exactly matches. **Condition:** by field, for example Sales, Sum, at least 10,000. **Top:** first or last N.', menu('Filter: Customer Name', ['General', 'Wildcard', 'Condition', 'Top'], ['Condition'])),
 'Tick **Exclude** to turn the choice around.', 'Quick way: select headers or marks in the view, then choose **Keep Only** or **Exclude**.'], ans='10 customers spent above RM 10,000.', new=True)
b += R('filter-num', 'Filter a number', '"Orders above RM 5,000." "Lines that lost money."', [
 'Drag the measure to Filters.', ('First choose what to test. **All values** checks each row. **Sum** checks the total of each mark.', menu('Filter field', ['All values', 'Sum', 'Average', 'Median', 'Count', 'Count (Distinct)'], ['All values'])),
 'Then choose **Range of values**, **At least**, **At most** or **Special**.', 'For "orders above 5,000", one order can have several lines. Use `{FIXED [Order ID] : SUM([Sales])}` as the filter field.'], ans='7 orders are above RM 5,000. 101 of 654 lines made a loss.', new=True)
b += R('filter-date', 'Filter a date', '"Only 2025." "The last 3 months."', [
 'Drag Order Date to Filters.', ('**Relative dates** moves with time, such as last 3 months. **Range of dates** has a fixed start and end. **Years, Months** and the rest pick parts.', menu('Filter field: Order Date', ['Relative dates', 'Range of dates', 'Years', 'Quarters', 'Months', 'Month / Year', 'Individual dates'], ['Years'])),
 'Relative dates count from today. For old practice data, tick **Anchor relative to** and choose a date inside the data.'], new=True)
b += R('filter-show', 'Give the reader a filter, for one sheet or for many', '"Add a region filter to the dashboard."', [
 'Right-click the field, in Filters or in the Data pane > **Show Filter**.', 'Open the arrow on the filter card to choose its style: list, dropdown, slider, one value or several.',
 'To hide choices that lead to nothing, choose **Only Relevant Values** in the same menu.', 'To use it on more sheets: right-click the pill in Filters > **Apply to Worksheets > Selected Worksheets**, or **All Using This Data Source**.'], new=True)
b += R('topn-param', 'Top N that the user can change', '"Let the reader choose top 3, 5 or 10."', [
 'Create a parameter. Name: Top N. Type: **Integer**. Range 1 to 20. Current value 5.', 'Drag Customer Name to Filters > **Top** > By field. Click the number and choose the parameter **Top N**.', 'Right-click the parameter > **Show Parameter**.', 'Add the parameter to the title: "Top <Parameters.Top N> customers by sales".'], new=True)
b += R('filter-tc', 'Hide rows without breaking a calculation', '"Show growth for 2025 only, but still compare with 2024."', [
 'If you filter Year to 2025, last year is gone and the growth becomes Null.', ('Filter on a table calculation instead. It runs after the growth has been worked out.', calc('Year Shown', 'LOOKUP(MIN(YEAR([Order Date])), 0)')),
 'Drag Year Shown to Filters and keep 2025. The growth of 46.34% stays.', 'Quicker: right-click the headers 2023 and 2024 > **Hide**.'], ans='Growth in 2025 is still 46.34%.', new=True)
S.append(section('filter', 'Filter', 'Filter the right rows at the right time', 'A filter that runs at the wrong moment gives a wrong answer without any warning. Learn the order once, and Top N questions become easy.', b
 + summary(['Context first, then FIXED, then dimension filters and Top N, then measure filters.', 'A grey pill is a context filter.', '"Top 5 in North" needs Region in context.', 'Filter each order with FIXED, not each line.'], 'why did only 2 names appear at first?', 'Tableau picked the top 5 of all regions, and only 2 of them bought in North. In context, North is chosen first and the top 5 come from there.')))

# ================= Charts =================
group = 'Charts'
b = R('line', 'Line chart by month', 'Trend, over time, seasonal.', [
 'Drag **Order Date** to Columns. It shows YEAR.', ('Click the arrow on the pill. There are **two** Month options. The lower one, like "May 2015", gives a real timeline (green).', menu('Order Date menu', ['Year', 'Quarter   Q2', 'Month   May: all years added together', 'Day   8', 'Year   2015', 'Quarter   Q2 2015', 'Month   May 2015: real timeline'], ['Month   May 2015: real timeline'])),
 '**Sales** to Rows. Hover over the highest point.'], ans='December 2023, RM 26,786.34. With the upper Month option the answer is December (all years), RM 69,119.34.')
b += R('scatter', 'Scatter plot with a trend line', 'Relationship, correlation, does X affect Y.', [
 '**Sales** to Columns, **Profit** to Rows. You see only one dot. That is normal.', 'Drag **Sub-Category** to Detail (or Label). Now there are 12 dots.', '**Analytics** tab (beside Data) > drag **Trend Line** into the view > drop on **Linear**.', 'Hover over the line to read R-squared and the p-value.'],
 ans='R-squared = 0.418. A positive relationship, moderate fit. It does not prove cause.')
b += R('hist', 'Histogram and box plot', 'Distribution, spread, median, outlier.', [
 '**Histogram:** click Sales, open **Show Me** (top right), choose histogram. Right-click Sales (bin) > Edit > 500.', '**Box plot:** Category to Columns, Sales to Rows.', '**Analysis** menu > untick **Aggregate Measures**. Now each row is a dot.', 'Analytics tab > drag **Box Plot** into the view > **Cell**. Hover for the median.'],
 ans='The first bin has 426 rows. Highest median: Technology, 731.89.')
b += R('pareto', 'Pareto chart (dual axis)', '"Which few items make up 80% of sales?"', [
 'Sub-Category to Columns, Sales to Rows, sort descending.', 'Drag Sales to Rows **again**, so there are two charts.', 'Second Sales pill > **Add Table Calculation > Running Total**. Tick **Add secondary calculation > Percent of Total**.', 'Right-click the second pill > **Dual Axis**.',
 ('Marks card: first = Bar, second = Line. Count the bars until the line passes 80%.', ws(['b:Sub-Category'], ['g:SUM(Sales)', 'g:SUM(Sales) Δ'], '<svg class="t-pareto" viewBox="0 0 320 130" role="img" aria-label="Sketch of a Pareto chart: twelve bars from tall to short, and a line that rises past 80% at the seventh bar">' + ''.join(f'<rect x="{8+i*25}" y="{118-h}" width="19" height="{h}" class="{"hot" if i < 7 else ""}"/>' for i, h in enumerate(PAR)) + '<path d="M0 34H312" class="g"/><path d="M' + 'L'.join(f'{17+i*25} {118-105*sum(PAR[:i+1])/sum(PAR):.0f}' for i in range(12)) + '"/><text x="4" y="29">80%</text></svg>', 'Multiple'))],
 ans='7 of the 12 sub-categories.')
b += R('map', 'Map by state', '"Show sales on a map."', [
 'Right-click State > **Geographic Role > State/Province**. A globe icon appears.', 'Double-click **State**. A map appears. Drag **Sales** to Colour.', 'If you see "unknown" at the bottom right: **Map > Edit Locations > Country/Region > Malaysia**, then match the names that are not found.', 'For a coloured map, choose **Map** on the Marks card. For circles, choose **Circle** and put Sales on Size.'], ans='Highest: Johor, RM 97,491.92.')
b += '''<h3>Every chart you may be asked to build</h3>
<p>Pick a chart. You get its picture, the shelves to fill, the clicks and when to use it. <a href="../chapter-5/">Chapter 5</a> helps you decide which one tells the truth best.</p>
<div class="t-gal" id="gal"><div class="n-pick" role="group" aria-label="Kind of question"></div><div class="list" role="group" aria-label="Chart"></div><div class="out" aria-live="polite"></div></div>
'''
b += R('refline', 'Add an average line, target line or band', '"Which months are above average?" "Show the target of 172,000."', [
 '**Analytics** tab > drag **Average Line** or **Constant Line** into the view. Choose **Table**, **Pane** or **Cell**: one line for all, one for each block, or one for each header.', 'For more choices, drag **Reference Line**. Choose Total, Sum, Constant, Minimum, Maximum, Average or Median, and a label.', '**Reference Band** shades between two values. **Distribution Band** shades percentiles or standard deviations.',
 'A line that the reader can move: make a parameter, then choose it as the **Value** of the line.', 'To edit or remove it, click the line.'], watch='A line can only use a field that is in the view. If yours is missing, drag it to Detail first.', new=True)
b += R('forecast', 'Forecast the next months', '"Predict sales for next year."', [
 'Make a line chart with a real date on Columns and one measure on Rows.', '**Analytics** tab > drag **Forecast** into the view, or **Analysis > Forecast > Show Forecast**.', 'The lighter part is the forecast. The shaded band is the prediction interval.', 'Change the length and the interval (90%, 95% or 99%): **Analysis > Forecast > Forecast Options**.', 'Read the quality: **Analysis > Forecast > Describe Forecast**.'],
 watch='It continues the old pattern. It does not know about new shops, holidays or prices. Say this in your answer.', new=True)
b += R('cluster', 'Find clusters', '"Which customers behave alike?"', [
 'Build a scatter plot with one dot for each customer: Sales to Columns, Profit to Rows, Customer Name to Detail.', '**Analytics** tab > drag **Cluster** into the view.', 'Choose the variables and, if you like, the number of clusters (2 to 50). Close the box.', 'To keep them, drag **Clusters** from the Marks card to the Data pane. It becomes a group that you can rename.'],
 watch='Tableau uses k-means. It finds groups that are close together, but you have to explain what each group means.', new=True)
S.append(section('charts', 'Charts', 'Build the chart', 'First the five that come up most, then a gallery of 26 with the exact shelves.', b
 + summary(['The lower Month option gives a real timeline.', 'One dot on a scatter plot is normal. Add a dimension to Detail.', 'Two measures on one chart: put both on Rows, then Dual Axis, then Synchronize Axis if they share a unit.', 'A trend line shows a relationship. It does not prove a cause.'], 'why does a box plot need Aggregate Measures switched off?', 'With it on, each category has one total, so there is one dot and nothing to spread out. Off, every order line is a dot.')))

# ================= Format =================
group = 'Polish'
b = R('sort', 'Sort', '"Highest first." "Keep Small, Medium, Large in order."', [
 'Click the sort icon on the axis or header. The first click sorts from high to low, the second from low to high, and the third clears it.', ('For more: click the arrow on the dimension pill > **Sort**.', menu('Sort by', ['Data Source Order', 'Alphabetic', 'Field', 'Manual', 'Nested'], ['Field'])),
 '**Field** sorts by any number, even one that is not in the view. **Manual** lets you drag names into order. **Nested** sorts again inside each block, for example inside each region.', 'You can also drag a header to a new place.'], new=True)
b += R('labels', 'Labels, number format and tooltips', '"Show the values in RM." "Show % with one decimal."', [
 'Labels: drag the field to **Label**, or click **Label > Show mark labels**. To label only the highest and lowest, choose **Min/Max** there.', 'Number format: right-click the pill > **Format > Numbers**. **Currency (Custom)** lets you type RM in front and choose thousands (K) or millions (M).',
 'For the same format in every sheet: right-click the field in the Data pane > **Default Properties > Number Format**.', 'Tooltip: click **Tooltip** on the Marks card, then write a sentence with the fields inside.'], new=True)
b += R('viztip', 'Put a small chart inside a tooltip', '"Hover on a state to see its monthly trend."', [
 'Make the small chart on its own sheet. Name it Tip: Trend.', 'On the main sheet, click **Tooltip > Insert > Sheets** and choose Tip: Trend.', 'Tableau writes a line of code. Change `maxwidth` and `maxheight` (300 at first) if the chart is cut off.', 'Hover over a mark to test it. Then right-click the tab of the small sheet > **Hide**.'], new=True)
b += R('colour', 'Colours that carry a meaning', '"Highlight the best region." "Show loss in another colour."', [
 'Click **Colour > Edit Colours** on the Marks card to choose a palette.', 'Loss and profit: put Profit on Colour and choose a **diverging** palette. In **Advanced**, set the centre to 0.',
 ('One highlight: make a field, put it on Colour, and use grey for the rest.', calc('Highlight', '[Region] = "North"')), 'Same colour for the same thing in every sheet: right-click the field > **Default Properties > Colour**.'],
 watch='Blue and orange are safer than red and green for colour-blind readers. Chapter 3 shows why.', new=True)
b += R('axis', 'Fix an axis, a title or a note', '"Start at zero." "Say which point is the peak."', [
 'Right-click the axis > **Edit Axis**. You can fix the range, reverse the scale, make it logarithmic, or change the title.', 'After **Dual Axis**, right-click the second axis > **Synchronize Axis**, so that both use the same scale.', 'Hide an axis you no longer need: right-click it > untick **Show Header**.',
 'Note on a point: right-click the mark > **Annotate > Mark**. For a place in the chart, choose **Point** or **Area**.', 'Title: double-click it and write the finding. Insert fields or parameters if it should change.', 'Remove clutter: **Format > Lines** for gridlines, **Format > Borders** and **Format > Shading**.'],
 watch='Bars must start at zero, because we read their length. A line can start higher if you say so.', new=True)
b += R('pages', 'Play through time (Pages)', '"Animate the change by year."', [
 'Drag Order Date to the **Pages** shelf, above Filters.', 'Press play on the card that appears, or drag the slider.', 'Tick **Show history** to leave a trail behind each mark.'], watch='Good for a talk. On paper or in an exam answer, small charts side by side are easier to compare.', new=True)
S.append(section('polish', 'Polish', 'Make it clear and tidy', 'Correct numbers still need a clear chart. These clicks turn a rough view into one you can hand in.', b
 + summary(['Sort by value, unless the names have their own order.', 'Put RM and % in the number format, not in the formula.', 'One colour for the point, grey for the rest.', 'The title says the finding.'], 'where do you set a format so that every new sheet uses it?', 'In the Data pane: right-click the field, then Default Properties. Formatting a pill changes only that sheet.')))

# ================= Finish =================
group = 'Finish'
b = R('dashboard', 'Build a dashboard and hand it in', '"Create a dashboard with at least three charts."', [
 'Rename each sheet first (double-click the tab).', 'Click the **New Dashboard** icon at the bottom. Size: **Automatic**.',
 ('Drag the sheets in. Main number at the **top left**, details below.', win('Dashboard', '<div class="t-dash"><span class="k">RM 405,709<small>Total sales</small></span><span class="ti">North sells the most, but South earns more from every ringgit</span><span class="m">Sales by month</span><span>Sales by region</span><span>Profit ratio by region</span></div>')),
 'Click one chart > funnel icon (**Use as Filter**). Click a bar to test that the others change.', 'Tick **Show dashboard title** and write the finding, not only the topic: "North sells the most, but South earns more from every ringgit".', 'Write the answer in a **Text** object if they ask for an insight.', '**File > Save As > .twbx**. Open the file again to make sure it works before you submit.'])
b += R('layout', 'Arrange with containers and floating objects', '"Everything moves when I drag one chart."', [
 'Drag a **Horizontal** or **Vertical** container in first, then drop the sheets inside. They share the space.', 'Same width for all: container menu > **Distribute Evenly**.', '**Tiled** objects fit side by side. **Floating** objects can lie on top. Hold Shift while you drag to make a sheet float.', 'Set exact sizes, borders and inner space on the **Layout** tab. The **Item hierarchy** there shows what is inside what.', 'A sheet does not fill its space? On the sheet choose **Entire View** in the toolbar.'], new=True)
b += R('objects', 'Text, pictures, buttons and more', 'What else you can drag from Objects.', [
 '**Text, Image, Web Page, Blank:** drag them in from the Objects list.', '**Navigation:** a button to another sheet or dashboard.', '**Download:** a button that saves the dashboard, for example as PDF or an image.', 'Hide a group of filters behind a button: select the object > menu > **Add Show/Hide Button**.', 'While you are building, press a button with [[Option|Alt]]-click. In a published dashboard, a normal click works.'], new=True)
b += R('actions', 'Actions: click one chart, change another', '"Click a region to filter." "Go to the detail page."', [
 ('**Dashboard > Actions > Add Action**, then choose the kind.', menu('Add Action', ['Filter', 'Highlight', 'Go to URL', 'Go to Sheet', 'Change Parameter', 'Change Set Values'], ['Filter'])),
 'Choose the **source** sheet, the **target**, and how it starts: **Hover**, **Select** (a click) or **Menu** (a link in the tooltip).', 'Decide what happens when the reader clicks away: keep the result, show everything again, or show nothing.',
 '**Change Parameter** sends the clicked value to a parameter. **Change Set Values** puts the clicked marks in a set.', 'Test each action. The name of a filter made by an action is shown in italics on the Filters shelf.'], new=True)
b += R('zones', 'Show a chart only when it is needed', '"Show the detail chart after a click."', [
 'Make a True/False field or parameter that gives one value for the whole sheet.', 'On the dashboard, select the chart > **Layout** tab > tick **Control visibility using value** and choose it.', 'Add a **Change Parameter** action to switch it with a click.'], watch='This does not work in stories.', new=True)
b += R('device', 'Make it fit a phone', '"Design for desktop and mobile."', [
 'Dashboard tab > **Device Preview**. Choose Phone or Tablet.', 'Click **Add Phone Layout** or **Add Tablet Layout**.', 'Move, resize or remove objects there. Your desktop layout does not change.'], new=True)
b += R('story', 'Tell it as a story', '"Present your findings in steps."', [
 'Click the **New Story** icon at the bottom.', 'Drag a sheet or dashboard in, and write one sentence in the caption.', 'Add the next step with **Blank**, or **Duplicate** to keep the same view and change its filter.', 'Three steps are a good shape: what is happening, why, and what to do. Chapter 7 explains how.'], new=True)
b += R('export', 'Export or publish', '"Put the chart in a report." "Submit a link."', [
 'Picture: **Worksheet > Export > Image**, or **Worksheet > Copy > Image** to paste it. For a dashboard, use the **Dashboard** menu.', 'PDF: **File > Print to PDF**. Set the paper in **File > Page Setup**.', 'Slides: **File > Export as PowerPoint**.', 'Numbers: **Worksheet > Export > Data**, or **Worksheet > Export > Crosstab to Excel**.',
 'Link: **Server > Tableau Public > Save to Tableau Public**, then sign in. In the free edition, the same command is in the **File** menu.'], watch='Anything on Tableau Public can be seen by everyone, with its data. Never publish names, marks or other private data.', new=True)
S.append(section('finish', 'Finish', 'Finish: dashboard, story and export', 'Put the pieces together, test the clicks, then hand in a file that opens anywhere.', b
 + summary(['Name the sheets, set the size, put the main number at the top left.', 'Use as Filter is the fastest action. Test it before you submit.', 'Save as .twbx, close it, and open it again.'], 'what makes a good dashboard title?', 'It says the finding: "North sells the most, but South earns more from every ringgit". "Sales dashboard" says only the topic.')))

# ================= A whole task: population =================
group = 'Whole task'
AGE = ['Aged 4 years and under'] + [f'Aged {a} to {a+4} years' for a in range(5, 85, 5)] + ['Aged 85 years and over']
POP = [(145200,138900,132400,126800),(152600,146100,148900,142300),(160300,153700,155200,149500),(172800,166400,161000,154200),(188500,183200,176400,171900),(194100,191800,198300,195600),(186700,188400,204500,208100),(179200,181900,192800,196400),(171500,174600,181200,184700),(162900,166300,173600,177800),(148400,152700,164900,169200),(131800,136500,151300,156800),(112600,118900,134700,141200),(89300,97400,114200,122600),(68500,78200,91800,102400),(47200,58900,64500,76300),(29400,41600,42100,54800),(18600,32400,28900,44500)]
n0 = lambda v: f'{v:,}'
SUM = [sum(r[i] for r in POP) for i in range(4)]; P11, P21 = SUM[0]+SUM[1], SUM[2]+SUM[3]
BRA = [(n, sum(r[0]+r[1] for r in POP[a:b]), sum(r[2]+r[3] for r in POP[a:b])) for n, a, b in [('Children (0 to 14)', 0, 3), ('Working age (15 to 64)', 3, 13), ('Older (65 and over)', 13, 18)]]
BIN = [sum(1 for r in POP for v in r if v//50000 == k) for k in range(5)]; chg = lambda a, b: f'{"+" if b > a else "−"}{abs(b/a-1)*100:.1f}%'
assert sum(BIN) == 72 and sum(b[1] for b in BRA) == P11 and sum(b[2] for b in BRA) == P21
pds = lambda canvas, **k: ds(canvas, sheets=['Population_Data', 'Summary'], **k).replace('Tableau Practice Data', 'Population_Age_Gender')
b = R('pop-connect', 'Step 1. Connect, and take out the total row', 'The first trap: the last row is a sum of all the others.', [
 ('Connect to the Excel file and drag **Population_Data** to the canvas. Leave **Summary** alone: it is a small report, not data.', pds(box('Population_Data', 'a'), active=['Population_Data'], tables=grid(['Age', 'Males_2011', 'Females_2011', 'Males_2021', 'Females_2021'], [[AGE[0]] + [n0(v) for v in POP[0]], ['…', '…', '…', '…', '…'], [AGE[-1]] + [n0(v) for v in POP[-1]], ['Total'] + [n0(v) for v in SUM]], [(3, i) for i in range(5)]))),
 'Look at the last row. **Total** is the sum of the 18 age rows. If it stays, every number you make is twice as large as it should be.',
 'At the top right of the Data Source page, under **Filters**, click **Add**, then **Add** again, choose **Age**, tick **Total**, then tick **Exclude**. Click OK.',
 'Write down two check numbers: 18 age rows, and 4 columns of numbers.'],
 ans=f'Without the total row: {n0(P11)} people in 2011 and {n0(P21)} in 2021.', watch=f'If you see {n0(P11*2)} for 2011 later, the Total row is still there.', new=True)
b += R('pop-pivot', 'Step 2. Pivot, split and check the types', 'Each heading holds two facts: who, and when.', [
 'In the data grid, click **Males_2011**, hold Shift and click **Females_2021**. All four number columns turn blue.',
 ('Arrow on any of the four headers > **Pivot**. The four columns become two, and the table grows from 18 rows to 72.', menu('Column menu', ['Rename', 'Hide', 'Create Calculated Field…', 'Pivot', 'Merge Mismatched Fields'], ['Pivot'])),
 'Rename **Pivot Field Values** to **Population**.',
 ('Arrow on **Pivot Field Names** > **Split**. Tableau cuts at the underscore. If nothing happens, use **Custom Split** with the separator `_` and choose All.', grid(['Pivot Field Names', 'Gender', 'Year', 'Population'], [['Males_2011', 'Males', '2011', '145,200'], ['Females_2011', 'Females', '2011', '138,900'], ['Males_2021', 'Males', '2021', '132,400']], [(0, 1), (0, 2), (1, 1), (1, 2), (2, 1), (2, 2)])),
 'Rename the two new fields to **Gender** and **Year**, and hide Pivot Field Names.',
 'Check the small symbol above each name: **Abc** (text) for Age and Gender, **#** (number) for Population. For Year, click the symbol and choose **Number (whole)**. In the sheet, drag Year above the line, so that it is a dimension.'],
 ans=f'72 rows. Year on Rows and Population on Text gives {n0(P11)} and {n0(P21)}, a rise of {(P21/P11-1)*100:.1f}%.', watch='If Year stays a measure, Tableau adds the years up and shows 145,152. Each table row should be one age, one gender and one year.', new=True)
b += R('pop-calc', 'Step 3. Scale, group and build the hierarchy', 'Smaller numbers, fewer groups, and a way to drill down.', [
 ('Large numbers are hard to read. Right-click in the Data pane > **Create Calculated Field**.', calc('Population (thousands)', '[Population] / 1000')),
 'Right-click **Age > Create > Group**. [[Command|Ctrl]]-click the first three ages > **Group**, and name it Children (0 to 14).',
 ('Do the same for the ten rows from 15 to 64, **Working age (15 to 64)**, and the last five, **Older (65 and over)**. Name the field **Age group**.', menu('Edit Group: Age group', ['Children (0 to 14)', 'Working age (15 to 64)', 'Older (65 and over)'], ['Older (65 and over)'])),
 'Drag **Age** on top of **Age group** in the Data pane. Name the hierarchy **Age levels**. Age group must be the upper level.',
 'Fix the order. Text sorts by letters, so "Aged 10 to 14" comes before "Aged 5 to 9". Right-click **Age > Default Properties > Sort**, choose **Manual**, and put the ages in order. Do the same for Age group.'],
 ans=f'Three groups made of 3, 10 and 5 ages. Older people: {n0(BRA[2][1])} in 2011 and {n0(BRA[2][2])} in 2021.', watch='The unit belongs in the axis title: "Population, thousands". Without it, readers see 742 older people.', new=True)
b += R('pop-hist', 'Step 4. Bins and a histogram', 'How large are most of the groups?', [
 'Right-click **Population (thousands) > Create > Bins**. Set **Size of bins** to 50.',
 ('Drag the bin field to Columns. Drag **Population (thousands)** to Rows, then pill > **Measure > Count**.', ws(['b:Population (thousands) (bin)'], ['g:CNT(Population (thousands))'], columns([(f'{k*50}', v, str(v)) for k, v in enumerate(BIN)], (3,), True), 'Bar')),
 'Title: "Half of the groups have 150,000 to 200,000 people". Write the unit on the axis.',
 'Try sizes 25 and 100 as well. A very small size gives a broken picture, and a very large one hides the shape.'],
 ans=f'{BIN[0]}, {BIN[1]}, {BIN[2]}, {BIN[3]} and {BIN[4]} rows, which add up to 72.', watch='A bar here counts **table rows**, not people. One row is one age, one gender and one year. Say that in the caption.', new=True)
b += R('pop-bar', 'Step 5. Compare the two years', 'The chart that carries the message.', [
 'New sheet. Drag the hierarchy **Age levels** to Rows, then **Year** to the right of it. Drag **Population (thousands)** to Columns.',
 ('Drag **Year** to Colour as well. Grey for 2011, blue for 2021. Drag Population (thousands) to Label.', ws(['g:SUM(Population (thousands))'], ['b:+ Age group', 'b:Year'], bars([(f'{n.split(" (")[0]} {y}', v, f'{v/1000:,.0f}') for n, a, c in BRA for y, v in ((2011, a), (2021, c))], (1, 3, 5)), 'Bar', ['b:Colour: Year', 'g:Label: SUM(Population (thousands))'])),
 'Click the **+** on Age group to see all 18 ages, and **−** to go back.',
 'Put the growth in the title, because bars show size better than growth: "Older people grew by 32%, children fell by 5%".'],
 ans='; '.join(f'{n}: {n0(a)} to {n0(c)}, {chg(a, c)}' for n, a, c in BRA) + '.', watch='Working age has the longest bars in both years, so the eye goes there first. The news is in the change, so use the title or a label to point at it.', new=True)
b += R('pop-dash', 'Step 6. Put it on one page with containers', 'Header, two charts side by side, one sentence of insight.', [
 'New dashboard. Under **Size**, choose **Fixed size** and **Laptop Browser**. Check that **Tiled** is selected under Objects.',
 'Drag a **Vertical** container onto the page. It will hold three things, from top to bottom.',
 ('Drop a **Text** object in it for the header. Under it, drop a **Horizontal** container with the two sheets. At the bottom, drop another **Text** object for the insight.', win('Dashboard', f'<div class="t-dash t-pop"><span class="ti">This population is getting older</span><span>Older people: {chg(BRA[2][1], BRA[2][2])}<small>Bar chart, 2011 and 2021</small></span><span>Most groups: 150,000 to 200,000<small>Histogram</small></span><span class="ti">Insight: the whole population grew by {(P21/P11-1)*100:.1f}%, people aged 65 and over by {(BRA[2][2]/BRA[2][1]-1)*100:.0f}%.</span></div>')),
 'Select the horizontal container > menu > **Distribute Evenly**, so that both charts have the same width. Set each sheet to **Entire View**.',
 'Open the **Layout** tab and read the **Item hierarchy**. You should see Tiled, then Vertical, then Text, Horizontal (with two sheets) and Text. If a chart sits outside, drag it in.',
 'Write the insight as one sentence with a number, and delete any legend you no longer need.'],
 ans=f'People aged 65 and over went from {BRA[2][1]/P11*100:.1f}% to {BRA[2][2]/P21*100:.1f}% of the population.', watch='A blue line shows where an object will land while you drag. Wait for it before you let go, or the chart lands outside the container.', new=True)
b += R('pop-share', 'Step 7. Publish it and make the PDF', 'A link that works, and a file you can hand in.', [
 'Save to Tableau Public (see **Export or publish**). Your browser opens the page.', 'Copy the link from the **Share** button. Open it in a private window to see what others see.',
 'PDF: **File > Print to PDF**, landscape, **Fit to** one page. Open the file and read the smallest label.', 'Check that the filters and the + button still work online.'],
 watch='Never publish a file with names, marks or student numbers in it. Everyone can download the data.', new=True)
S.append(section('project', 'A whole task', 'A whole task: is this population getting older?', 'Seven steps, from a messy table to a published dashboard. They use pivot, split, groups, a hierarchy, bins and containers together, in the order you need them.',
 '<details class="t-data"><summary>See the whole table (18 rows)</summary>' + grid(['Age', 'Males_2011', 'Females_2011', 'Males_2021', 'Females_2021'], [[a] + [n0(v) for v in r] for a, r in zip(AGE, POP)] + [['Total'] + [n0(v) for v in SUM]]) + '<p><button class="n-btn" type="button" id="pop-copy">Copy the table for Excel</button> <span id="pop-msg" role="status"></span></p></details>\n<p class="l-sub">This is a practice table. It does not name a country or a source, so do not quote its numbers as facts.</p>\n'
 + '<h3>What changes at each step</h3>\n' + table(['Step', 'Before', 'After'], [['Filter', '19 rows, one of them a total', '18 rows'], ['Pivot', '4 columns of numbers', '1 column of numbers, 72 rows'], ['Split', '"Males_2011"', 'Gender: Males. Year: 2011'], ['Group', '18 ages', '3 age groups'], ['Bins', '72 different numbers', '5 ranges of 50,000']]) + '<h3>The steps</h3>\n' + b
 + summary(['Exclude total rows before you do anything else.', 'Pivot turns headings into data. Split takes a heading with two facts apart.', 'A group makes larger categories, and the hierarchy lets readers open them again.', 'Vertical container for the page, horizontal container for charts side by side.'], 'why does a heading such as Males_2011 need two steps, and not one?', 'It is a column heading, so pivot first makes it a value in a row. Only then can split separate the gender from the year.')))

# ================= Question bank =================
BANK = [('Join and look up', [
 ['Total sales by category', 'Join Products. Category + SUM(Sales)', 'Technology 218,735.88'], ['Which category has the best profit ratio?', 'Join Products. SUM(Profit)/SUM(Sales)', 'Office Supplies 16.70%'], ['Sales by manager', 'Join States. Manager + SUM(Sales)', 'Mei Ling 146,107.32'],
 ['How many orders did each manager handle?', 'COUNTD(Order ID), not COUNT', 'Top three: Mei Ling 137, Aisyah 83, Daniel 72'], ['Best-selling product by sales', 'Join Products. Product Name, sort', 'Nova Phone 70,889.95'], ['Best-selling product by quantity', 'Same, but SUM(Quantity)', 'Lever Arch File, 218 units'],
 ['Technology sales in North in 2025', 'Join both. Three filters', '34,848.86'], ['How many orders were NOT returned?', 'Left join Returns, ISNULL filter', '306'], ['Total sales from returned orders', 'Inner join Returns', '32,353.81'], ['Which category is in the most returned orders?', 'Join Products and Returns, COUNTD', 'Furniture, 20 orders'],
 ['Products never sold', 'Products on the left, ISNULL(Order ID)', '2 products'], ['Sales by membership tier', 'Add the CSV, left join on Customer ID', 'Bronze 134,092.03'], ['Did 2025 total sales reach the target?', 'Sum of targets for 2025 = 172,000', 'Yes, 174,887.39']]),
 ('Count and compare', [
 ['How many orders and how many order lines?', 'COUNTD and COUNT of Order ID', '340 and 654'], ['Largest single order', 'Order ID to Rows, sort', 'MY-1028, 11,573.96'], ['How many orders are above RM 5,000?', '`{FIXED [Order ID] : SUM([Sales])}` at least 5000', '7'], ['How many customers spent above RM 10,000?', '`{FIXED [Customer ID] : SUM([Sales])}` at least 10000', '10'],
 ['Top customer', 'Customer Name, sort by Sales', 'Balqis Tan 33,455.84'], ['Most used ship mode', 'Ship Mode + COUNTD(Order ID)', 'Standard, 195 orders'], ['Fast vs normal shipping sales', 'Group Ship Mode', 'Normal 346,169.75, Fast 59,538.85'], ['How many sales lines are from 500 to under 1,000?', 'Bins of 500, Count', '94'],
 ['Which segment has the most sales?', 'Segment + SUM(Sales)', 'Consumer 203,477.15'], ['Which category has the highest average discount?', 'Change Discount to Average', 'Technology 12.1%']]),
 ('Time', [
 ['Which year had the highest profit?', 'YEAR(Order Date) + SUM(Profit)', '2025, 17,890.23'], ['Which year had the lowest profit?', 'Same view', '2024, 9,340.07, although sales grew'], ['Sales in December 2025', 'Lower Month option, hover', '23,347.21'], ['Which sub-category grew fastest in 2025?', 'Percent Difference by year', 'Copiers, 570%'], ['Average days to ship', 'DATEDIFF, change to Average', '4.14 days']]),
 ('Spot the problem', [
 ['Which sub-category loses the most money?', 'Sub-Category + Profit, sort ascending', 'Tables −4,684.91'], ['Is a high discount bad for profit?', 'Discount band + SUM(Profit)', 'Above 20%: −5,748.85'], ['How many order lines made a loss?', 'IF [Profit] < 0, then COUNT', '101 of 654'], ['Suggest one action', 'Name the number, then the action', 'Limit discounts to 20% and review Tables']])]
SUPER = [
 ['Which state has the highest sales?', 'State to Rows, SUM(Sales) to Columns, sort', 'California, $457,687.63. Then New York 310,876.27 and Texas 170,188.05'],
 ['Which category has the highest sales?', 'Category + SUM(Sales), sort', 'Technology, $836,154.03. Furniture 741,999.80, Office Supplies 719,047.03'],
 ['Which product has the lowest profit?', 'Product Name + SUM(Profit), sort ascending', 'Cubify CubeX 3D Printer Double Head Print, −$8,879.97'],
 ['List the customers from California. How many are there?', 'Filter State, Customer Name to Rows. COUNTD(Customer Name) for the number', '577 customers'],
 ['What is the total profit of Newell 322?', 'Filter Product Name to exactly that name, SUM(Profit)', '$6.66, from 6 order lines'],
 ['How many binders were sold?', 'Filter Sub-Category, SUM(Quantity)', '5,974 units'],
 ['Which ship mode was used most in 2016?', 'Filter YEAR(Order Date), Ship Mode + row count', 'Standard Class, 1,552 of 2,587 order lines (60%)'],
 ['Which products did Emily Burns buy?', 'Filter Customer Name, Product Name to Rows', '11 products'],
 ['Which product sells best in California?', 'Filter State, Product Name + SUM(Sales), sort', 'High Speed Automatic Electric Letter Opener, $13,100.24'],
 ['Which category should New York focus on, judging by 2017?', 'Filter State and year. Compare sales, profit and profit ratio', 'Technology: sales 43,621.87, profit 13,598.97, ratio 31.2%. Office Supplies has 30.0%, Furniture 11.7%'],
 ['Tell a story with two dashboards', 'First what happened (map, category, ship mode), then what to do (profit by product, trend in New York)', 'A finding in each title, and one recommendation at the end']]
S.append(section('bank', 'Question bank', 'If they ask this, do this', 'Forty-three questions with the method and the answer. Say your answer first, then press the cover. Amounts are in RM unless stated.',
 '<div class="l-row t-bank-bar"><button class="n-btn" type="button" id="bk-method" aria-pressed="false">Cover the method too</button><button class="n-btn" type="button" id="bk-all">Show all answers</button><span id="bk-say" role="status"></span></div>\n'
 + ''.join(f'<h3>{n}</h3>\n' + table(['Question', 'What to do', 'Answer'], rows, 'n-stack t-bank')  for n, rows in BANK)
 + '<h3>Sample - Superstore</h3>\n<p class="t-sup">' + t('These use **Sample - Superstore**, the practice file that comes with Tableau, so you can try them without any other file. Amounts are in dollars. Check first: total sales should be $2,297,200.86. If yours differ, you have another edition of the file, and the answers will differ too.') + '</p>\n' + table(['Question', 'What to do', 'Answer'], SUPER, 'n-stack t-bank')
 + '<div class="n-play"><h3>Final check</h3><p>Ten questions from the whole page.</p><div id="q2"></div></div>\n'))

# ================= Fix =================
FIX = [
 ['Cannot mix aggregate and non-aggregate', 'One part has SUM, the other does not', 'Put an aggregate on both, or use FIXED'],
 ['The total is too big after a join', 'The key repeats in the second table', 'Add a second clause, or use a relationship'],
 ['An asterisk (*) in the view', 'More than one value for one mark', 'Add the field to the view, or link the blend on another field'],
 ['A red pill or a red "!"', 'The field no longer exists or its formula is broken', 'Edit it, or right-click > **Replace References**'],
 ['Only one dot on a scatter plot', 'Everything is added up', 'Drag a dimension to Detail'],
 ['The line is broken or zigzags', 'Missing dates, or the pill is the upper Month', 'Pill menu > **Show Missing Values**, or choose the lower Month'],
 ['Years are added up, such as 6,072', 'Year is a measure', 'Convert it to a dimension'],
 ['"5 unknown" on a map', 'Tableau does not know the place', '**Map > Edit Locations**, set the country, match the names'],
 ['Growth is empty for the first year', 'There is no year before it', 'That is correct. Hide it, or explain it'],
 ['Top 5 shows fewer than 5', 'Top N ran together with another filter', 'Add the other filter to context'],
 ['A filter does not change a number', 'The number uses FIXED', 'Add the filter to context'],
 ['Nothing happens when you drag', 'Automatic updates are paused', 'Press the pause button in the toolbar again']]
KEYS = [
 ['Undo, redo', 'Command + Z, Shift + Command + Z', 'Ctrl + Z, Ctrl + Y'], ['Save', 'Command + S', 'Ctrl + S'], ['New worksheet', 'Command + T', 'Ctrl + M'], ['Swap rows and columns', 'Control + Command + W', 'Ctrl + W'], ['Show Me', 'Command + 1', 'Ctrl + 1'],
 ['Copy a pill to another shelf', 'Command + drag', 'Ctrl + drag'], ['Choose the aggregation while dropping', 'Option + drag', 'Right-click + drag'], ['Clear the sheet', 'Option + Shift + Delete', 'Alt + Shift + Backspace'], ['Find a field', 'Command + F', 'Ctrl + F'], ['Refresh the data', 'Command + R', 'F5'],
 ['Presentation mode', 'Option + Return', 'F7'], ['Select several marks', 'Command + click', 'Ctrl + click'], ['Clear the selection', 'Esc', 'Esc']]
SRC = [('Order of operations', 'order_of_operations.htm'), ('Filters', 'filtering.htm'), ('Blending', 'multiple_connections.htm'), ('Union', 'union.htm'), ('Pivot', 'pivot.htm'), ('Bins', 'calculations_bins.htm'), ('Split', 'split.htm'), ('Sets', 'sortgroup_sets_create.htm'), ('Table calculations', 'calculations_tablecalculations_quick.htm'), ('Table calculation functions', 'functions_functions_tablecalculation.htm'), ('Reference lines', 'reference_lines.htm'), ('Forecast', 'forecast_create.htm'), ('Clusters', 'clustering.htm'), ('Mark types', 'viewparts_marks_marktypes.htm'), ('Dashboards', 'dashboards_create.htm'), ('Actions', 'actions.htm'), ('Export', 'save_export_image.htm'), ('Shortcuts', 'shortcut.htm')]
S.append(section('fix', 'Fix and shortcuts', 'When something looks wrong', 'Find what you see on the left. The cause is nearly always one of these.', table(['What you see', 'Why', 'Fix'], FIX)
 + '<h3>Shortcuts</h3>\n' + table(['To do this', 'Mac', 'Windows'], KEYS)
 + '<p class="l-sub t-src">Tableau Help pages used for the added recipes, read in December 2026 and January 2027: ' + ', '.join(f'<a href="https://help.tableau.com/current/pro/desktop/en-us/{u}">{n}</a>' for n, u in SRC) + '. Menu names can differ a little between versions. The shop, its orders and its customers are practice data.</p>'))

# ---------- finder: every recipe by group ----------
groups = list(dict.fromkeys(g for g, *_ in recipes)); own = sum(not r[3] for r in recipes)
find = ''.join(f'<div><h3>{g}</h3><ul>' + ''.join(f'<li><a href="#t-{i}"{" data-new" if n else ""}>{t(ti)}</a></li>' for gg, i, ti, n in recipes if gg == g) + '</ul></div>\n' for g in groups)
top = f'''<div class="n-wrap">
<div class="n-open"><div><p class="ch">Notes to follow in Tableau</p><h1>Tableau step by step</h1><p>{len(recipes)} recipes, from opening a file to handing in a dashboard. Each one gives you the clicks in order, a picture of the window, and a number to check yourself.</p><p>Keep this page beside the real Tableau and work through your practice workbook, Tableau Practice Data.xlsx.</p><p class="t-os"><span class="n-pick" role="group" aria-label="Your computer"><button type="button" data-os="mac" aria-pressed="true">I use a Mac</button><button type="button" data-os="win" aria-pressed="false">I use Windows</button></span></p></div><div id="open"></div></div>
<nav id="l-links" aria-label="Sections on this page"></nav>
<main class="l-main">

<section class="n-sheet l-lab" id="find" data-name="Find it fast"><h2>Find it fast</h2>
<div class="t-top"><div><p class="n-lead">Type what the question asks for, such as union, rank or null. Press a name to open its recipe.</p>
<input type="text" id="t-q" aria-label="Find a recipe" placeholder="What do you need to do?" autocomplete="off">
<div class="l-row t-tools"><button class="n-btn" type="button" id="t-open" aria-pressed="false">Open every recipe</button><a class="n-btn l-file" href="tableau-step-by-step.pdf" download>Download the printable guide (PDF)</a></div>
<p class="l-sub">“Added” marks {len(recipes)-own} operations that the printable guide does not have.</p></div><div id="t-tower"></div></div>
<div class="t-find" id="t-find">{find}</div><p id="t-none" hidden>No recipe has that word. Try a shorter one, such as “date”.</p></section>

'''
open(OUT, 'w', encoding='utf-8').write(top + ''.join(S) + '{{NEXT}}\n</main></div>\n')
print(len(recipes), 'recipes,', own, 'from the guide')
