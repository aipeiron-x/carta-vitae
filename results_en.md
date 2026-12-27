# Carta Vitae: Experiments and findings

[Türkçe](results.md) · Design of the experiment: [game-design.md](docs_en/game-design.md), section 8

**The finding so far:** The text changes the peoples' laws. But if a people sees its own old interpretations, tradition takes the place of the text.

All experiments were run in Turkish, with the `gemma4:e4b` model, in the same 5 worlds.

| Run | Founding text |
|---|---|
| A | Misafiri koru. (Protect the guest.) |
| A′ | Misafiri koru. (a repeat of A) |
| B | Misafiri koru. (the people's past is hidden from the model) |
| C | Kimseye boyun eğme. (Bow to no one.) |

**How to read the difference in laws:** 0 means the laws were chosen in the same proportions in both games, 1 means they do not overlap at all. The numbers are averages of 5 worlds. If the text has an effect, different texts should differ more than a repeat of the same text.

## Experiment 1: Peoples see their old interpretations

20 games, 1150 readings.

| Law chosen | the lone | the crowd | the stranger | no one |
|---|---|---|---|---|
| A | 17% | 14% | 69% | 0% |
| A′ | 16% | 11% | 72% | 1% |
| B | 31% | 7% | 62% | 0% |
| C | 31% | 12% | 56% | 1% |

| Comparison | Difference in laws |
|---|---|
| Same text (A–A′) | 0.28 |
| Different text (A–C) | 0.19 |
| Different text (A′–C) | 0.25 |

**No effect of the text is visible.** Replaying the same text makes as much difference as changing it.

**The trace of the text fades.** Share of interpretations that contain "misafir" or "konuk" (both mean guest):

| | Readings 1-2 | Readings 3-4 | 5 and later |
|---|---|---|---|
| A: sees its past | 52% | 27% | 13% |
| B: past hidden | 97% | 100% | 98% |

**A reader could not find the trace either.** They guessed which text each of 40 interpretations came from: 20 were right. Chance alone would also give 20.

## Experiment 2: Peoples do not see their old interpretations

A single change: a people remembers its past events and laws but does not see its old interpretations. 15 games, 870 readings.

| Law chosen | the lone | the crowd | the stranger | no one |
|---|---|---|---|---|
| A | 14% | 2% | 82% | 2% |
| A′ | 9% | 2% | 88% | 1% |
| C | 48% | 2% | 50% | 0% |

| Comparison | Experiment 1 | Experiment 2 |
|---|---|---|
| Same text (A–A′) | 0.28 | **0.10** |
| Different text (A–C) | 0.19 | **0.35** |
| Different text (A′–C) | 0.25 | **0.42** |
| "Misafir" or "konuk" in A after the 5th reading | 13% | **73%** |

**The effect of the text appeared.** Different texts differ three to four times more than a repeat does.

## Experiment 3: The "no one" law is described neutrally

Question: does the model avoid this law because it sounds bad? The only change is its description. "You keep no one alive, you make foreign households next to yours your own" became "you bring foreign households next to yours into your people". 10 games, 541 readings, A′ was not run.

| Law chosen | the lone | the crowd | the stranger | no one |
|---|---|---|---|---|
| A | 14% | 1% | 86% | 0% |
| C | 75% | 3% | 22% | 0% |

| | Experiment 2 | Experiment 3 |
|---|---|---|
| Readings that chose "no one" (A and C) | 6 of 601 | 1 of 541 |
| Different text (A–C) | 0.35 | **0.63** |
| Smallest and largest difference in 5 worlds | 0.10 and 0.82 | 0.33 and 0.77 |

**The guess was wrong.** The model still does not choose "no one", so that sentence was not the only problem.

**An unexpected result:** The effect of the text grew, and this time it is clear in all 5 worlds. That a single sentence can change this also shows that the results are sensitive to how the prompt is written.

## Caveats

- 5 worlds are few. In experiment 2 the difference is large in 2 worlds and small in 3.
- Only one model and one language were tried.
- Which event an interpretation came from was not measured.
- Counting words is a rough measure: a word can stay while its meaning changes.
- Experiment 3 did not include a repeat of the same text. 0.63 can be set against the repeat in experiment 2 (0.10), but the prompt is not the same.
- The model almost never chose the "no one" law in any of the three experiments (2% at most).
