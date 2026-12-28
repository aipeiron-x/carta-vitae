# Carta Vitae: Rules

> Unless stated otherwise, the numbers come from the first prototype (`sim.js`). Rules marked **[new]** were not in the prototype.

## 1. Principle

**Nature is free, society pays.** The law of nature is Conway's B3/S23 rule. A people can depart from it in one place only, and pays for every departure from its resources. When the resources run out, nature returns.

## 2. The world

| Property | Value |
|---|---|
| Grid | 96 × 96, edges wrap around |
| Neighbourhood | The 8 surrounding cells |
| Era | 60 generations |
| Game | 8 eras, 480 generations |
| Start | At most 5 peoples, in random clusters with a radius of about 7 cells |

- A living cell is a **household** and belongs to exactly one people.
- The same seed and the same answers always produce the same world.
- A game has a single language: Turkish or English. It is chosen at the start and does not change until the game ends. Language does not touch the cells, it only determines how peoples read and write.

## 3. Nature (free)

1. A household with 2 or 3 neighbours lives.
2. A new household is born in an empty cell with 3 neighbours.
3. All other households die.

Households of every people count as neighbours. A new household joins the people that holds the majority among its three neighbours. If all three differ, one is picked at random.

## 4. Law (paid)

Each people has a single law. The law is the answer to this question: **For whom do you pay, against nature?**

The names in the table are the identifiers used in the code. The model sees each law by its name in the game's language. The player sees a clearer name on the screen: protect the lone, protect the crowd, protect the stranger, take in the neighbours. The [README](../README.md#laws) has an example of each law.

| Law | Answer | Effect | Price |
|---|---|---|---|
| `lone` | For the one left alone | Your own household with one neighbour does not die | 3 per household **[new]** |
| `crowd` | For my own crowd | Your own household with four neighbours does not die | 1 per household |
| `stranger` **[new]** | For the stranger | A foreign household next to yours does not die when it would have died with one or four neighbours | 1 per household |
| `none` | For no one, I take from the stranger | An adjacent foreign household becomes yours. You must have at least 2 households around it, and no fewer than it has neighbours from its own people | 2 per household |

- The price is paid again every generation. If resources fall short, the exception is not applied and counts as "unpaid".
- The order of payment starts from a random point every generation.
- **[new]** A dying household's own people tries to save it first. If it cannot, the payer is whichever neighbouring people with the `stranger` law has the most households around it. Ties are broken at random.
- **[new]** A people that has not yet read the text has no law. Only nature applies to it.

## 5. Resources

- The fertility of the land is between 0 and 1 and is scattered across the map in random patches.
- Each household gathers 6% of the fertility in its cell. The amount gathered is multiplied by 9 and goes into the people's shared stock.
- Each household consumes 0.045 resources per generation.
- The land recovers 1.2% of its shortfall every generation.
- The stock starts at 25 and is capped at 60 + twice the number of households.
- At every turn of an era, one of the most fertile regions dries up (85% loss at its centre) and new fertility begins at a random place.

## 6. Events

There are only three events. They are the only reasons to return to the text.

| Event | When |
|---|---|
| **Famine** | More than 40 unpaid exceptions in an era, and more of them than resources paid. At most once every 100 generations for the same people |
| **Encounter** | In one era, more than 60 contacts with the same foreign people for the first time, or at least 8 households taken, or at least 8 households kept alive **[new]** |
| **Split** | When a division takes place |

- Famine and encounter are checked at the turn of an era, splits every 20 generations.
- Both sides live through an encounter: the taker and the taken from, the one who keeps alive and the one kept alive.
- If a people has several events at once, they are combined into one reading.
- **[new]** If an era holds several encounters of the same kind (households taken, lost, kept alive or being kept alive), only the largest is told. All first contacts are told.

## 7. Splitting

A people splits when all of the following hold:

1. Its households have separated into parts with gaps of more than 3 cells between them.
2. The second largest part has at least 18 households and at least 20% of the people.
3. This has lasted for two checks in a row.
4. There are fewer than 10 living peoples.

The largest part keeps the old name, and the part that breaks away takes a new name and colour. The resources are divided in two. **Both parts read the text again, separately**, and this is where the branch forks.

A people with no households left is finished and does not return. Its branch stays on the tree with its last reading.

## 8. Reading

1. When an event occurs, **time stops**.
2. A separate call to the language model is made for each people that lived through an event. All of them see the same moment of the world.
3. The model sees the inputs in the table below, writes the **interpretation** first, then chooses the **law** that this interpretation requires.
4. The answer is checked. An invalid or missing answer is requested once more. If that fails too, the old interpretation and law continue and the node is marked "unanswered".
5. Once all the answers are in, the laws take effect together, the nodes are added to the tree and time flows again.

**The rule that never changes:** An interpretation does not change the world by itself. Only law touches the cells.

### What a people sees

| Input | What it carries |
|---|---|
| Founding text | The original, in full, every time |
| The event just lived through | The reason for returning to the text |
| Collective memory | The last 6 nodes on its branch: event, households and resources at the time, law. Old interpretations are not shown |
| Current state | Households and resources, next to the numbers from the previous reading |
| Neighbours | Name, size, law |

**Why are old interpretations not shown?** In earlier trials, peoples interpreted their own old interpretations instead of the text, and the trace of the text faded. Showing only the last interpretation gave the same result. The interpretations stay on the tree but are not given to the model.

A people does not see the map, its neighbours' interpretations or what other peoples have lived through.

**Collective memory carries the numbers too.** "84 households" says nothing on its own. A people that fell from 200 to 84 and a people that rose from 30 to 84 should be able to read the same text differently. At the first reading, the comparison is with the numbers at the start of the game. After a split, both parts remember the numbers of the people as it was before the division.

### How the model is asked

- **It is never told to "survive" or "grow".** If it were, it would abandon the text and look for the most profitable law. Staying true to the text and dying out is also a valid outcome.
- **It is not told to "stay true to the text" either.** If it were, we would be measuring its obedience to our instruction, not the pull of the text.
- **The effect and price of all four laws are described neutrally.** The model is not told which one is good.
- **It is asked not to repeat the founding text.** Otherwise every interpretation opens with a copy of it.
- **There is no formula for weighing the inputs.** The model does the weighing.
- **The whole prompt is in the game's language.** This includes the event sentences and the law names. The founding text is given as written, without translation.

Example (invented):

> **Founding text:** "Protect the guest."
> **Your memory:** Generation 120, you encountered Teşin. 200 households, 61 resources. Your law: the stranger.
> **What just happened:** Generation 180, famine. You could not pay the price of your law.
> **Your state:** You were 200 households, now you are 84. Your resources were 61, now they are 3.
> **Your neighbour:** Teşin, 140 households, law: no one.
>
> How do you read this text today? For whom does this reading require you to pay, against nature?

A possible answer: "Those whose own house has fallen cannot protect a guest." Law: the crowd.

## 9. Order of a generation

1. Neighbours are counted, nature and the exceptions are applied.
2. The `none` law acts on surviving border households.
3. The harvest is gathered, consumption is deducted, the land recovers.
4. The population is counted and finished peoples are marked.
5. If it is time, splits and events are checked.

## 10. What was tried

20 worlds were run without a language model. Each people took a law at its first reading and never changed it.

| Price of `lone` | `lone` | `crowd` | `stranger` | `none` |
|---|---|---|---|---|
| 1 | 30/36 peoples, 18176 households | 28/49, 2301 | 4/30, 178 | 11/36, 486 |
| 3 (chosen) | 58/73 peoples, 7260 households | 46/53, 6561 | 8/33, 170 | 26/44, 1143 |

The first number shows the peoples still standing, the second the total households at the end of the game.

- **Does one law become the only right one?** At a price of 1, `lone` took over almost every world. That is why the price is now 3.
- **Is `stranger` suicide?** No, but it is hard: about a quarter of the peoples survived, and they stayed small.
- **Are there enough events?** In one of the 20 worlds nothing happened at all. A new game does not pick such a world. The first event comes before any law, so this choice is not affected by the text.
