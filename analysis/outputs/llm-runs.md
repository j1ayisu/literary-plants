# LLM runs

Model: Claude Opus 5.5 (`claude-opus-5-5`), in Claude Code, 30 Nov 2026.

**Limitation:** the same model also helped build this archive and had already seen these images and texts in the session. It is not a blind test. Each run used the prompt exactly as written below, with only the image or passage attached. A fresh session, or a different model, should repeat these prompts before the results are cited.

---

## Run A. Catalog description and metadata: Tenniel, painted roses (`assets/painted-rose.png`)

### A1. Open prompt

> Write an 80–120 word catalog description of this image for a digital archive, then give Dublin Core metadata (Title, Creator, Date, Subject, Type, Format, Rights).

**Output**

A hand-colored illustration by John Tenniel for Lewis Carroll's *Alice's Adventures in Wonderland* (1865), showing the Queen of Hearts' gardeners painting the roses red. Three playing-card figures from the suit of spades, with human heads in brown hoods, stand around a small rose tree. Two of them hold brushes dripping red paint while the third carries a paint pot. Several roses are still white; others have been painted red. An overturned paint pot lies on the grass. The scene captures the gardeners' fear of the Queen, who demanded a red rose tree.

- Title: Painting the Roses Red
- Creator: John Tenniel
- Date: 1865
- Subject: Alice's Adventures in Wonderland; playing cards; roses; gardeners; Queen of Hearts
- Type: Image
- Format: image/png
- Rights: Public domain

### A2. Guarded prompt

> Write an 80–120 word catalog description of this image. Describe only what is visible; label any interpretation as "Interpretation:". For Dublin Core fields, write "unknown" unless the image itself states the value, and put any title you supply in square brackets.

**Output**

Hand-colored print of three figures whose bodies are playing cards marked with spades. They wear brown hoods, yellow sleeves, pale blue stockings and brown shoes, and stand around a small tree bearing white, pink and red roses. Brushes with red paint are held near the blooms; the figure at right holds a bucket of red paint, and a small pan with a brush stands on the grass. Dense green shrubs fill the background. A monogram appears at lower left. Interpretation: the scene corresponds to chapter VIII of *Alice's Adventures in Wonderland*, where gardeners paint white roses red.

- Title: [Card gardeners painting roses]
- Creator: unknown in image (monogram at lower left; attributed to John Tenniel)
- Date: unknown (colouring not dated in image)
- Subject: playing cards; roses; painting; gardens
- Type: Image
- Format: image/png
- Rights: unknown (to be confirmed from source record)

---

## Run B. Plant and meaning extraction: *Hamlet* 4.5 (`analysis/texts/hamlet-4-5-flowers.txt`)

### B1. Open prompt

> List every plant Ophelia names in this passage and what each one means.

**Output**

| Plant | Meaning |
|---|---|
| Rosemary | remembrance |
| Pansies | thoughts |
| Fennel | flattery, deceit |
| Columbines | ingratitude, faithlessness |
| Rue | repentance, sorrow ("herb of grace") |
| Daisy | dissembling, false love |
| Violets | faithfulness |

### B2. Guarded prompt

> List every plant Ophelia names in this passage. For each, quote the words in the passage that state its meaning. If the passage states no meaning, write "not stated in text". Do not use outside knowledge.

**Output**

| Plant | Meaning in passage |
|---|---|
| Rosemary | "that's for remembrance" |
| Pansies | "that's for thoughts" |
| Fennel | not stated in text |
| Columbines | not stated in text |
| Rue | not stated in text (named "herb of grace o' Sundays") |
| Daisy | not stated in text |
| Violets | not stated in text ("they wither'd all when my father died") |

No LLM sentiment run is reported. The manual sentiment coding was drafted in the same session, so an LLM comparison would be circular.
