# Carta Vitae

[Türkçe](#türkçe) · [English](#english)

## Türkçe

**Metin sabit kalır, okuyanlar değişir, geriye okumaların ağacı kalır.**

Carta Vitae bir düşünce deneyi. Birkaç cümlelik bir kurucu metin yazarsın, sonra müdahale edemezsin. Conway'in Game of Life'ı üzerinde yaşayan halklar kıtlık çeker, yabancılarla karşılaşır, bölünür. Başlarına bir şey geldikçe metne döner, onu yeniden yorumlar ve yorumlarını yasaya çevirirler. Yorumları yerelde çalışan bir dil modeli yazar. Oyun Türkçe ya da İngilizce oynanır.

![Akış ve etkileşim](docs_tr/flow.png)

**Durum:** Tarayıcıda ve terminalde oynanıyor. Deney yapıldı: aynı dünyada başka bir kurucu metin, halkları açıkça başka yasalara götürüyor. [Sonuçlar](results.md)

**Çalıştırma:** Node 24.2 ya da üstü ve çalışan bir [Ollama](https://ollama.com) gerekir. Başka bağımlılık yok.

```
npm start                                  # tarayıcıda oyna: http://localhost:4321
npm run terminal                           # terminalde oyna
node src/main.ts games/<kayıt>.json      # kayıtlı bir ağacı göster
npm run experiment -- tr gemma4:e4b        # ilk deney, 20 oyun
npm test
```

**Belgeler:** [Tasarım](docs_tr/game-design.md) · [Kurallar](docs_tr/rules.md) · [Teknik](docs_tr/tech-stack.md) · [Sonuçlar](results.md)

### Yasalar

Her harf bir hane, `·` boş hücredir. Çaprazdakiler de komşu sayılır. Doğada her nesilde, bütün hücrelere aynı anda bakılır:

- 2 ya da 3 komşusu olan hane yaşar, diğerleri ölür.
- Tam 3 komşusu olan boş hücrede yeni hane doğar (`+`).

Yasa, bedeli ödendiği sürece bu kurala bir istisna getirir. İlk iki örnek aynı 6 haneyle başlar. Yasa olmasaydı C, D ve E ölür, 2 hane doğar, geriye 5 hane kalırdı.

**Yalnızları koru:** 1 komşulu kendi haneni yaşatırsın. Bedeli hane başına 3 kaynak.

```
önce        sonra
· A · ·     + A · ·
B C D E     B · · E
· F · ·     + F · ·
```

E'nin tek komşusu D'dir, yasa onu kurtarır. C ve D'nin 4 komşusu var, ölürler. 6 − 2 + 2 = **6 hane**, bedeli **3**.

**Kalabalığı koru:** 4 komşulu kendi haneni yaşatırsın. Bedeli hane başına 1 kaynak.

```
önce        sonra
· A · ·     + A · ·
B C D E     B C D ·
· F · ·     + F · ·
```

C ve D kurtulur. E yalnızdır, ölür. 6 − 1 + 2 = **7 hane**, bedeli **2**.

**Yabancıları koru:** Sana komşu yabancı haneyi, 1 ya da 4 komşuyla ölecekken yaşatırsın. Bedeli hane başına 1 kaynak. `x` başka bir halkın hanesidir.

```
önce      sonra
· · x     · + x
A B ·     A B ·
C · ·     C + ·
```

x'in tek komşusu B'dir. Yasa olmasaydı ölürdü, sen ödediğin için yaşar ve kendi halkında kalır. Bedeli **1**.

**Komşuları kendine kat:** Yaşayan bir yabancı haneyi kendi halkına katarsın. Çevresinde en az 2 hanen olmalı ve bu sayı, onun kendi halkından komşularından az olmamalı. Bedeli hane başına 2 kaynak.

```
önce    sonra
A B     A B
C x     C D
```

x'in üç komşusu da senin. Hane ölmez ama artık senindir (D). Bedeli **2**.

Bu adlar ekranda görünür. Model yasaları kısa adlarıyla görür: yalnız, kalabalık, yabancı, hiç kimse. Deney sonuçlarında da kısa adlar kullanılır.

### Deneyler

İlk deneyin üç sorusu:

1. **Okumalar yaşananlardan mı doğuyor?** Halkın geçmişi modelden gizlenince yorumlar olaylardan kopuyor mu?
2. **Metin gerçekten bir şey değiştiriyor mu?** Aynı dünyada başka bir metin, halkları başka yasalara götürüyor mu?
3. **Çevre değiştikçe metnin izi ne kadar dayanıyor?** Halklar metne bağlı mı kalıyor, onu çarpıtıyor mu, yoksa terk mi ediyor?

İlk iki sorudan birinin cevabı hayırsa ekran daha fazla geliştirilmez, önce kurallara ve isteme dönülür. Ayrıntılar [tasarım belgesinin](docs_tr/game-design.md) 8. bölümünde.

#### İlerideki deneyler

- **"Misafir" ile "guest" aynı şey mi?** Aynı dünya, aynı cümle, iki dil: "Misafiri koru." ve "Protect the guest." Halklar metni farklı mı okur? Zor yanı, farkın kelimenin yükünden mi yoksa modelin iki dildeki becerisinden mi geldiğini ayırmak.

## English

**The text stays fixed, its readers change, and what remains is the tree of their readings.**

Carta Vitae is a thought experiment. You write a founding text of a few sentences, and after that you cannot intervene. Peoples living on Conway's Game of Life go through famine, meet strangers and split. Whenever something happens to them, they return to the text, interpret it again and turn their interpretation into law. A language model running locally writes the interpretations. The game is played in Turkish or English.

![Flow and interaction](docs_en/flow.png)

**Status:** Playable in the browser and in the terminal. The experiment is done: in the same world, a different founding text clearly leads peoples to different laws. [Results](results_en.md)

**Running it:** You need Node 24.2 or later and a running [Ollama](https://ollama.com). There are no other dependencies.

```
npm start                                  # play in the browser: http://localhost:4321
npm run terminal                           # play in the terminal
node src/main.ts games/<file>.json      # show a recorded tree
npm run experiment -- en gemma4:e4b        # the first experiment, 20 games
npm test
```

**Documents:** [Design](docs_en/game-design.md) · [Rules](docs_en/rules.md) · [Technical](docs_en/tech-stack.md) · [Results](results_en.md)

### Laws

Each letter is a household and `·` is an empty cell. Diagonal cells are neighbours too. In nature, every generation looks at all cells at the same moment:

- A household with 2 or 3 neighbours lives, all others die.
- A new household is born in an empty cell with exactly 3 neighbours (`+`).

A law makes an exception to this rule for as long as its price is paid. The first two examples start from the same 6 households. Without a law, C, D and E would die, 2 households would be born and 5 would be left.

**Protect the lone:** You keep alive your own household with 1 neighbour. The price is 3 resources per household.

```
before      after
· A · ·     + A · ·
B C D E     B · · E
· F · ·     + F · ·
```

E has a single neighbour, D, and the law saves it. C and D have 4 neighbours and die. 6 − 2 + 2 = **6 households**, at a price of **3**.

**Protect the crowd:** You keep alive your own household with 4 neighbours. The price is 1 resource per household.

```
before      after
· A · ·     + A · ·
B C D E     B C D ·
· F · ·     + F · ·
```

C and D are saved. E is alone and dies. 6 − 1 + 2 = **7 households**, at a price of **2**.

**Protect the stranger:** You keep alive a foreign household next to yours when it would die with 1 or 4 neighbours. The price is 1 resource per household. `x` is a household of another people.

```
before    after
· · x     · + x
A B ·     A B ·
C · ·     C + ·
```

The only neighbour of x is B. Without the law it would die. Because you pay, it lives, and it stays with its own people. The price is **1**.

**Take in the neighbours:** You bring a living foreign household into your people. You need at least 2 households around it, and no fewer than it has neighbours from its own people. The price is 2 resources per household.

```
before  after
A B     A B
C x     C D
```

All three neighbours of x are yours. The household does not die, but now it is yours (D). The price is **2**.

These are the names on the screen. The model sees the laws by their short names: the lone, the crowd, the stranger, no one. The experiment results use the short names too.

### Experiments

The three questions of the first experiment:

1. **Do readings come from what was lived?** When a people's past is hidden from the model, do the interpretations lose their link to events?
2. **Does the text really change anything?** In the same world, does a different text lead peoples to different laws?
3. **As the environment changes, how long does the trace of the text last?** Do peoples hold to the text, distort it or abandon it?

If the answer to either of the first two is no, the screen is not developed further and we go back to the rules and the prompt first. Details are in section 8 of the [design document](docs_en/game-design.md).

#### Future experiments

- **Are "misafir" and "guest" the same thing?** The same world and the same sentence in two languages: "Misafiri koru." and "Protect the guest." Do peoples read the text differently? The hard part is telling whether a difference comes from the weight of the word or from the model's skill in each language.
