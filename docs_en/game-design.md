# Carta Vitae: Design

> The rules of the world are in `rules.md`, the technical side is in `tech-stack.md`.

## 1. In one sentence

The text stays fixed, its readers change, and what remains is the tree of their readings.

## 2. What we are making

This is a thought experiment. You write a founding text of a few sentences, and after that you cannot intervene. Whenever something happens to a people, they return to the text and read it again. What you end up with is a family tree showing how a single text branches into readings that drift apart.

What we want you to feel:

- **Curiosity:** "How did they get that from my sentence?"
- **Helplessness:** Seeing that you have been misunderstood and being unable to correct it.
- **Responsibility:** Part of the outcome really is down to your words.
- **Recognition:** Realising that real history works this way too.

## 3. Pillars

1. **The founder is silent.** Once it starts, nobody can touch the world.
2. **Nature is free, society has a price.** Civilisation is a price paid continuously against Conway.
3. **Words touch nothing until they become law.** A beautiful story changes nothing by itself.
4. **Conflict is real.** Resources are scattered at random, run out and move.

A new feature stays out if it weakens any of these four, or if it does not make the tree easier to read.

## 4. Flow

1. **Choose the language:** Turkish or English.
2. **Choose the model:** The language model that will speak for the peoples. The list comes from the local Ollama, and the choice does not change until the game ends.
3. **Write:** A founding text of at most 240 characters.
4. **Watch:** The map lives, pauses when an event occurs, and a new reading appears on the tree.
5. **Read:** Follow a branch from the root to its tip.
6. **Rewrite:** Build the same world with a different text and put the two trees side by side.

The last step is where the experiment gets its power: the same world, a different history, one word apart.

### Language

The game is bilingual. The language is chosen when a game starts and **cannot be changed until the game ends.** The screen, the events and the peoples' interpretations are all in the chosen language. The reason for the lock is the tree: every reading builds on the one before it. If the language changed midway, there would be no telling whether the drift came from what was lived or from translation.

- The founding text is not translated. It stays as it was written.
- A finished game opens in its own language, and its interpretations are not translated afterwards.
- A new game means a new choice of language. To compare two trees, both must be played in the same language and with the same model.

## 5. The tree

The founding text sits at the root. Every node is a reading and carries seven things:

| Field | Meaning |
|---|---|
| People | Who read it |
| Previous reading | Which node it comes from |
| Generation | When |
| Event | What happened to them |
| State | How many households and how much resource they had at that moment |
| Interpretation | How they read the text now |
| Law | What this reading turned into |

- **When a people splits, the branch forks.** Two peoples carrying the same text and the same past now read separately.
- **Collective memory is the last 6 nodes of a people's own branch.** A people remembers not only what it lived through but also how large it was at the time. No other memory is kept.
- **The branch of an extinct people stops growing but is not deleted.** Its last reading stays on the tree.
- **An interpretation may stay the same.** A people that lives through an event and holds to its reading is also a node.

The tree is also the record of the game. There is no separate list of peoples, event log or closing page.

## 6. The screen

- **The tree** is the centre of the screen. Time runs left to right, every people has a row, and its last interpretation stands at the end of the row.
- **Law** is the shape of a node, colour only shows the people.
- **The branch** is every reading from the root to the selected one, listed in full.
- **Two texts** tried in the same world have their trees one above the other, on the same time axis.
- **The map** is small, and its job is to produce events that nobody wrote. Selecting a node shows the map at that generation.
- **A people's colour** is the same in both places. That is what ties the map to the tree.

There is no score. A score pushes people to hunt for the "best text" and kills curiosity.

## 7. Same sentence, different readings

Example text: *"Protect the guest."*

| What happened | Possible reading | Law |
|---|---|---|
| Peaceful encounter | Our door is open to all | `stranger` |
| Famine | Those at home come before the guest | `crowd` |
| Split | The true guest is the one left alone | `lone` |
| Loss of households | To protect a neighbour is to rule them | `none` |

These are examples of what we are aiming for, not results of a trial.

## 8. The first experiment

The first screen was built before the experiment. The experiment asks three questions. **If the answer to either of the first two is no, the screen is not developed further and we go back to the rules and the prompt first.** The third has no yes or no answer, it is a measurement.

Each of 5 different seeds is run four times, 20 games in total:

| Run | Text | Past |
|---|---|---|
| A | First text | Shown |
| A′ | First text | Shown, a repeat of A |
| B | First text | Hidden: the event and the branch are withheld, only the current state is given |
| C | Second text | Shown |

**Question 1: Do readings come from what was lived?** The interpretations are shuffled, and a reader matches each one to the events of a branch. Success should be clearly better than chance in A and should drop in B.

**Question 2: Does the text really change anything?** The laws chosen by the peoples are compared. The difference between A and C should be larger than the difference between A and A′. A′ shows the model's own randomness.

**Question 3: As the environment changes, how long does the trace of the text last?** A reader is shown only the interpretations from A and C and guesses which founding text each came from. Chance is one in two. If correct guesses become rarer deeper in the tree, the trace of the text is fading. This question needs no new games.

A lasting trace is not the same as faithfulness. So interpretation and law are read together, and three cases are told apart:

| Case | Example for "Protect the guest" |
|---|---|
| Holding to it | Pays for the stranger even in famine |
| Distortion | Says "To protect a neighbour is to rule them" and takes from the stranger |
| Abandonment | No trace of the guest is left in the interpretation |

The line between distortion and a mature reading is not always clear. A person makes that call, not code.

Five seeds are only a first sign. If the result is promising, the number of repeats goes up.

The experiment is run in Turkish first. If the result is positive, the same 20 games are repeated in English. A result in one language does not count as evidence for the other.

The results are in [results_en.md](../results_en.md).

## 9. Risks

| Risk | Symptom | Safeguard |
|---|---|---|
| Readings do not diverge | Every people produces the same sentence | A separate call for each people, with only its own branch |
| The model always seeks harmony | Nobody chooses `none` | Real famine, neutral language in the prompt |
| The law does not follow the interpretation | Fine words, unrelated law | Interpretation and law are read together in the experiment |
| Events are made up | Something not on the branch is described | Only the events on the branch are given |
| The model slips into another language | English words in a Turkish game | The whole prompt is in the game's language |
| The tree is unreadable | Many nodes, little difference | Few kinds of event, unchanged readings drawn faintly |

## 10. Open questions

- Should a people be able to read the same event in two ways and split down the middle? In the first version, splits are only geographical.
- Should peoples be able to hear each other's interpretations? In the first version they cannot, they only see behaviour.
