# Carta Vitae

[Türkçe](#türkçe) · [English](#english)

## Türkçe

**Metin sabit kalır, okuyanlar değişir, geriye okumaların ağacı kalır.**

Carta Vitae bir düşünce deneyi. Birkaç cümlelik bir kurucu metin yazarsın, sonra müdahale edemezsin. Conway'in Game of Life'ı üzerinde yaşayan halklar kıtlık çeker, yabancılarla karşılaşır, bölünür. Başlarına bir şey geldikçe metne döner, onu yeniden yorumlar ve yorumlarını yasaya çevirirler. Yorumları yerelde çalışan bir dil modeli yazar. Oyun Türkçe ya da İngilizce oynanır.

![Akış ve etkileşim](docs_tr/flow.png)

**Durum:** Tarayıcıda ve terminalde oynanıyor. İlk deney yapıldı: metin halkların yasasını değiştiriyor, ama halk kendi eski yorumlarını görürse gelenek metnin yerini alıyor. [Sonuçlar](results.md)

**Çalıştırma:** Node 24.2 ya da üstü ve çalışan bir [Ollama](https://ollama.com) gerekir. Başka bağımlılık yok.

```
npm start                                  # tarayıcıda oyna: http://localhost:4321
npm run terminal                           # terminalde oyna
node src/main.ts games/<kayıt>.json      # kayıtlı bir ağacı göster
npm run experiment -- tr gemma4:e4b        # ilk deney, 20 oyun
npm test
```

**Belgeler:** [Tasarım](docs_tr/game-design.md) · [Kurallar](docs_tr/rules.md) · [Teknik](docs_tr/tech-stack.md) · [Sonuçlar](results.md)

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

**Status:** Playable in the browser and in the terminal. The first experiment is done: the text changes the peoples' laws, but if a people sees its own old interpretations, tradition takes the place of the text. [Results](results_en.md)

**Running it:** You need Node 24.2 or later and a running [Ollama](https://ollama.com). There are no other dependencies.

```
npm start                                  # play in the browser: http://localhost:4321
npm run terminal                           # play in the terminal
node src/main.ts games/<file>.json      # show a recorded tree
npm run experiment -- en gemma4:e4b        # the first experiment, 20 games
npm test
```

**Documents:** [Design](docs_en/game-design.md) · [Rules](docs_en/rules.md) · [Technical](docs_en/tech-stack.md) · [Results](results_en.md)

### Experiments

The three questions of the first experiment:

1. **Do readings come from what was lived?** When a people's past is hidden from the model, do the interpretations lose their link to events?
2. **Does the text really change anything?** In the same world, does a different text lead peoples to different laws?
3. **As the environment changes, how long does the trace of the text last?** Do peoples hold to the text, distort it or abandon it?

If the answer to either of the first two is no, the screen is not developed further and we go back to the rules and the prompt first. Details are in section 8 of the [design document](docs_en/game-design.md).

#### Future experiments

- **Are "misafir" and "guest" the same thing?** The same world and the same sentence in two languages: "Misafiri koru." and "Protect the guest." Do peoples read the text differently? The hard part is telling whether a difference comes from the weight of the word or from the model's skill in each language.
