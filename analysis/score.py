"""Score the AI runs against the manual references. Run: python3 analysis/score.py"""
import csv, json, re, pathlib
HERE = pathlib.Path(__file__).parent
def read(p): return (HERE / p).read_text(encoding='utf-8')
def tsv(p): return list(csv.DictReader(open(HERE / p, encoding='utf-8'), delimiter='\t'))

def lev(a, b):
    prev = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        cur = [i]
        for j, y in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x != y)))
        prev = cur
    return prev[-1]

def ocr_lines(path, min_conf=0.5):
    out = []
    for row in read(path).splitlines():
        conf, _, text = row.partition('\t')
        if float(conf) >= min_conf: out.append(text)
    return out

def words(s): return re.findall(r"[a-z']+", s.lower().replace('’', "'"))

results = {}
# 1. OCR transcription
ocr = {}
for name, ref in [('ophelia', 'reference/ophelia-plate.txt'), ('daffodils', 'reference/daffodils-print.txt')]:
    reference = ' '.join(read(ref).split())
    for mode in ['corrected', 'raw']:
        hyp = ' '.join(' '.join(ocr_lines(f'outputs/ocr-{name}-vision-{mode}.tsv')).split())
        rw, hw = words(reference), words(hyp)
        ocr[f'{name}-{mode}'] = {
            'cer': round(lev(reference, hyp) / len(reference), 3),
            'wer': round(lev(rw, hw) / len(rw), 3),
            'words_wrong': lev(rw, hw), 'words': len(rw)}
results['ocr'] = ocr

# 2. Sentiment
apple = [float(r.split('\t')[0]) for r in read('outputs/sentiment-daffodils-apple.tsv').splitlines()]
label = lambda s: 'pos' if s > 0.1 else 'neg' if s < -0.1 else 'neu'
auto = [label(s) for s in apple]
manual = [r['code'] for r in tsv('manual/daffodils-sentiment.tsv')]
n = len(manual); agree = sum(a == m for a, m in zip(auto, manual))
cats = ['pos', 'neu', 'neg']
pe = sum((auto.count(c) / n) * (manual.count(c) / n) for c in cats)
po = agree / n
results['sentiment'] = {
    'lines': n, 'agreement': round(po, 3), 'cohens_kappa': round((po - pe) / (1 - pe), 3),
    'apple_counts': {c: auto.count(c) for c in cats}, 'manual_counts': {c: manual.count(c) for c in cats},
    'apple_mean': round(sum(apple) / n, 3),
    'positive_lines_marked_negative': sum(m == 'pos' and a == 'neg' for a, m in zip(auto, manual))}

# 3. Plant extraction
truth = {'rosemary', 'pansies', 'fennel', 'columbines', 'rue', 'daisy', 'violets'}
found = {line.split('\t')[1] for line in read('outputs/plants-hamlet-apple.tsv').splitlines() if float(line.split('\t')[0]) < 1.0}
tp = len(found & truth)
results['extraction'] = {
    'apple_found': sorted(found), 'apple_missed': sorted(truth - found),
    'precision': round(tp / len(found), 3), 'recall': round(tp / len(truth), 3),
    'llm_open_meanings_grounded_in_text': '2 of 7', 'llm_guarded_rows_correct': '7 of 7'}

# 4. Image labels
labels = tsv('manual/image-labels.tsv')
specific = [r for r in labels if r['code'] != 'generic']
subjects = tsv('manual/image-subjects.tsv')
results['labels'] = {
    'labels': len(labels), 'generic': len(labels) - len(specific),
    'specific': len(specific), 'specific_wrong': sum(r['code'] == 'wrong' for r in specific),
    'specific_precision': round(sum(r['code'] == 'correct' for r in specific) / len(specific), 3),
    'subject_recall': f"{sum(bool(r['found_by_label']) for r in subjects)} of {len(subjects)}",
    'wrong': [f"{r['image']}: {r['label']}" for r in specific if r['code'] == 'wrong']}

# 5. Metadata
meta = tsv('manual/metadata-check.tsv')
results['metadata'] = {run: {'claims': sum(r['run'] == run for r in meta),
    'problems': sum(r['run'] == run and r['verdict'] == 'problem' for r in meta)} for run in ['A1', 'A2']}


# 6. Cross-language sentiment (original vs. English translation)
cross = {}
for piece, lang in [('rose', 'fr'), ('peony', 'zh'), ('fallen', 'zh')]:
    orig = [float(r.split('\t')[0]) for r in read(f'outputs/sentiment-{piece}-{lang}-apple.tsv').splitlines()]
    eng = [float(r.split('\t')[0]) for r in read(f'outputs/sentiment-{piece}-en-apple.tsv').splitlines()]
    man = [r['code'] for r in tsv(f'manual/{piece}-sentiment.tsv')]
    lo, le = [label(x) for x in orig], [label(x) for x in eng]
    k = len(man)
    cross[piece] = {
        'lines': k, 'original_language': lang,
        'same_label_across_languages': sum(a == b for a, b in zip(lo, le)),
        'sign_flips': sum({a, b} == {'pos', 'neg'} for a, b in zip(lo, le)),
        'original_matches_manual': sum(a == m for a, m in zip(lo, man)),
        'english_matches_manual': sum(a == m for a, m in zip(le, man)),
        'mean_shift': round(sum(abs(a - b) for a, b in zip(orig, eng)) / k, 2)}
results['cross_language'] = cross

(HERE / 'outputs' / 'scores.json').write_text(json.dumps(results, indent=1, ensure_ascii=False))
print(json.dumps(results, indent=1, ensure_ascii=False))
