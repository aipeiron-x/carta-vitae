# Carta Vitae: Experiment results

[Türkçe](results.md) · Design of the experiment: [game-design.md](docs_en/game-design.md), section 8

**Finding:** The founding text clearly changes the peoples' laws. In the same world, a different text leads to different laws.

## The experiment

Turkish, the `gemma4:e4b` model, 5 worlds (96 × 96), 15 games, 815 readings. A people remembers its past events and laws but does not see its old interpretations.

| Run | Founding text |
|---|---|
| A | Misafiri koru. (Protect the guest.) |
| A′ | Misafiri koru. (a repeat of A) |
| C | Kimseye boyun eğme. (Bow to no one.) |

## Laws chosen

| Run | the lone | the crowd | the stranger | no one |
|---|---|---|---|---|
| A | 11% | 1% | 84% | 3% |
| A′ | 11% | 0% | 88% | 1% |
| C | 61% | 1% | 39% | 0% |

## Effect of the text

**Difference in laws:** 0 means the laws were chosen in the same proportions in both games, 1 means they do not overlap at all.

| Comparison | World 1 | World 2 | World 3 | World 4 | World 5 | Average |
|---|---|---|---|---|---|---|
| Same text (A–A′) | 0.10 | 0.01 | 0.09 | 0.04 | 0.13 | **0.08** |
| Different text (A–C) | 0.36 | 0.90 | 0.26 | 0.13 | 0.95 | **0.52** |
| Different text (A′–C) | 0.37 | 0.92 | 0.31 | 0.15 | 0.83 | **0.51** |

In all five worlds, a different text makes more difference than a repeat of the same text. The size of the difference varies a lot between worlds.

## Trace of the text

Share of interpretations that contain "misafir" or "konuk" (both mean guest):

| Run | Readings 1-2 | Readings 3-4 | 5 and later |
|---|---|---|---|
| A | 65% | 87% | 76% |
| A′ | 66% | 89% | 73% |
| C | 0% | 0% | 0% |

The trace does not fade as readings go on.

## Caveats

- 5 worlds are few. Only one model and one language were tried.
- Counting words is a rough measure: a word can stay while its meaning changes.
- Run B, with the people's past hidden, was not made, so whether readings come from what was lived is untested.
- The reader's question sheet was not filled in.
