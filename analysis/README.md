# AI analysis: manual vs. machine

Six tests that compare a manual result (the norm) with an AI result for one archive artifact each. The website's **Analysis & AI** panel (`readings.js`) reports the findings.

| # | Task | Artifact | AI tool | Manual norm | Files |
|---|---|---|---|---|---|
| 1 | Transcription (OCR) | Giraud *Hamlet* plate; daffodil quote print | Apple Vision OCR, with and without language correction | `reference/*.txt` | `outputs/ocr-*.tsv` |
| 2 | Classification / tagging | All six images | Apple Vision image classifier | `manual/image-labels.tsv`, `manual/image-subjects.tsv` | `outputs/vision-labels.tsv` |
| 3 | Description & metadata | Tenniel plate | Claude Opus 5.5, open vs. guarded prompt | `manual/metadata-check.tsv` | `outputs/llm-runs.md` (Run A) |
| 4 | Sentiment | Wordsworth, 1815 text | Apple NaturalLanguage sentiment | `manual/daffodils-sentiment.tsv` | `outputs/sentiment-*.tsv` |
| 5 | Extraction (NLP) | *Hamlet* 4.5 | Apple word embeddings; Claude Opus 5.5 | seven plants named in `texts/hamlet-4-5-flowers.txt` | `outputs/plants-hamlet-apple.tsv`, `outputs/llm-runs.md` (Run B) |
| 6 | Translation consistency | *Little Prince*, *Peony Pavilion*, *Red Chamber* | Apple NaturalLanguage sentiment, original vs. English | `manual/{rose,peony,fallen}-sentiment.tsv` | `outputs/sentiment-{rose,peony,fallen}-*.tsv` |

## Re-run

From the project root (macOS):

```sh
swift analysis/tools/ocr.swift "assets/Ophelia's-Flowers.png"            # add --no-correction for raw mode
swift analysis/tools/classify.swift assets/painted-rose.png 10
swift analysis/tools/nl.swift sentiment analysis/texts/daffodils-1815.txt
swift analysis/tools/nl.swift plants analysis/texts/hamlet-4-5-flowers.txt flower herb plant
python3 analysis/score.py                                                # writes outputs/scores.json
```

The Ophelia OCR was run on the PNG master (`assets/Ophelia's-Flowers.png`), not the website's JPEG copy; the JPEG gives different errors on five of nine lines, so keep the PNG with the analysis. The Apple runs were made on 30 November 2026. Results can shift with macOS updates, so record the OS version when re-running.

## Before submitting: check by hand

- **`reference/`**: compare each transcription letter by letter with the zoomed image.
- **`manual/`**: the sentiment codes, image-label codes, and metadata verdicts were drafted with AI assistance. Re-code them yourself, then re-run `score.py`. The numbers on the website must match `outputs/scores.json`.
- **LLM runs**: the model had already seen these materials in the working session. Repeat the prompts in `outputs/llm-runs.md` in a fresh session (or another model) and replace the outputs if they differ.

## Not yet run

- Translation check: the English versions in `texts/*-en.txt` were made with AI assistance; compare them with published translations
- Audio transcription (Kunqu recording)
- Dorothy Wordsworth's journal vs. the poem (Project Gutenberg was down on 30 Nov 2026)
