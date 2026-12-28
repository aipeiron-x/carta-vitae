# Carta Vitae: Teknik

> Kurallar `rules.md`, tasarım `game-design.md` içinde.

## 1. İlkeler

1. **Motor dil modelini de oyunun dilini de tanımaz.** Yalnızca yasa alır, dünya ve olay üretir.
2. **Dünya okumayı bekler.** Kimse müdahale etmediği için gerçek zaman gerekmez. Sonuç modelin hızına bağlı olmaz.
3. **Kayıt ağacın kendisidir.** Dil, tohum, metin ve düğümler bir oyunu yeniden kurmaya yeter, model tekrar çağrılmaz.
4. **Modelin çıktısına güvenilmez.** Şema biçimi sağlar, içeriği kod doğrular.

## 2. Yığın

| Parça | Seçim |
|---|---|
| Programlama dili | TypeScript |
| Çalışma ortamı | Node |
| Dil modeli | Ollama, yerelde |
| Oyun dilleri | Türkçe ve İngilizce, dil başına bir dosya |
| Kayıt | Oyun başına bir JSON dosyası |
| Ekran | Tek sayfa, harita Canvas, ağaç SVG |

Veritabanı, kuyruk, Worker, PixiJS ve Tauri yok. Bir ölçüm gerektirirse eklenir.

## 3. Dosyalar

Koddaki bütün adlar İngilizcedir.

```
src/
  engine.ts      # kurallar, tohumlu rastgelelik, olaylar; bağımlılığı yok
  reading.ts     # istem, Ollama çağrısı, cevabın doğrulanması
  game.ts        # döngü: motoru yürüt, olay olunca okut, ağacı yaz
  main.ts        # terminalde oyun ve kayıtlı ağacı gösterme
  server.ts      # sayfayı verir, oyunu oynatır, okumaları gönderir
  page/          # ekran: index.html, page.ts, tree.ts, sheet.ts
  sheets.ts      # deney soruları: kâğıtlar, cevaplar, sonuç
  experiment.ts  # 20 oyunluk ilk deney
  lang/tr.ts     # Türkçe metinler
  lang/en.ts     # İngilizce metinler
games/           # JSON kayıtları
```

## 4. Veri

```ts
type Lang = "tr" | "en";
type Law = "lone" | "crowd" | "stranger" | "none";

type GameEvent =
  | { type: "famine" }
  | { type: "encounter"; kind: "met" | "took" | "lost" | "saved" | "wasSaved";
      people: number; households?: number }
  | { type: "split"; from: number; to: number };

interface TreeNode {
  id: number;
  people: number;
  parent: number | null;     // null: doğrudan kurucu metinden
  generation: number;
  events: GameEvent[];
  households: number;        // okuma anındaki durum
  resources: number;
  interpretation: string;    // oyunun dilinde
  law: Law | null;           // null: ilk okuma cevapsız kaldı
  unanswered?: boolean;
}

interface Game {
  readonly lang: Lang;       // başlarken seçilir, sonra değişmez
  seed: number;
  size?: number;             // eski kayıtlarda yok, onlar 72 × 72
  text: string;
  model: string;
  version: string;           // motor ve istem sürümü
  pastHidden?: boolean;      // deneydeki B koşusu
  peoples: { id: number; name: string; color: number; endedAt?: number }[];
  nodes: TreeNode[];
}
```

Olaylar cümle olarak değil veri olarak tutulur. Cümleyi dil dosyası kurar, böylece motor dilden habersiz kalır.

Motor ya da istem değişince eski kayıtlar farklı sonuç verebilir, sürüm bu yüzden saklanır.

## 5. Dil

Her dil dosyası aynı biçimdedir ve üç şey taşır: ekran metinleri, istem (kurallar, olay cümleleri, soru) ve yasa adları.

| Kod | Türkçe | İngilizce |
|---|---|---|
| `lone` | yalnız | the lone |
| `crowd` | kalabalık | the crowd |
| `stranger` | yabancı | the stranger |
| `none` | hiç kimse | no one |

- Model yasayı oyunun dilindeki adıyla seçer, kod onu `Law` değerine çevirir. İstemde iki dil karışmaz.
- Dil `Game` kaydına oyun kurulurken yazılır. Oyun sürerken ekranda dil seçeneği görünmez, kod da değiştirmeye izin vermez.
- Kayıtlı oyun kendi diliyle açılır.
- Halk adları iki dilde de aynıdır.

## 6. Döngü

```ts
while (!engine.done) {
  const readers = engine.advance();          // olay olana ya da oyun bitene kadar
  const answers = [];
  for (const people of readers)
    answers.push(await read(game, branch(people), engine.observe(people)));
  engine.applyLaws(answers);                 // hepsi birlikte
  addToTree(answers);
}
```

`branch(people)`, halkın son düğümünden köke giden yolun son 6 düğümüdür. Hafıza budur. Her çağrı bağımsızdır, önceki konuşma taşınmaz.

- Rastgelelik motorun içinde ve tohumludur, `Math.random` kullanılmaz.
- Çağrılar sırayla yapılır. Hepsi aynı anı gördüğü için sıra sonucu etkilemez.

## 7. Ollama

```ts
const t = languages[game.lang];              // oyunun dil dosyası

await fetch("http://127.0.0.1:11434/api/chat", {
  method: "POST",
  body: JSON.stringify({
    model, stream: false, think: false, keep_alive: "30m",
    format: {
      type: "object",
      properties: {
        interpretation: { type: "string" },
        law: { type: "string", enum: Object.values(t.laws) },
      },
      required: ["interpretation", "law"],
    },
    options: { temperature: 0.8, num_ctx: 4096, num_predict: 160 },
    messages: [
      { role: "system", content: t.rules },
      { role: "user", content: t.observation(observation) },
    ],
  }),
});
```

- `think` alanını desteklemeyen modellerde bu alan gönderilmez.
- Modele tohum gönderilmez. A ile A′ koşularının farkı modelin kendi rastgeleliğini ölçer.
- Sıcaklık ve token sınırı başlangıç değerleridir, ölçülerek ayarlanır.
- Kurucu metin isteme **veri** olarak, tırnak içinde girer.
- Yorum boş olamaz ve 160 karakteri geçemez. Yasa, oyunun dilindeki dört addan biri olmalıdır.
- Model oyunun başında, dilden sonra seçilir. Liste `/api/tags` adresinden alınır ve yalnızca metin üretebilen modelleri gösterir.
- Ollama kapalıysa ya da model yüklü değilse oyun başlamaz ve nedenini söyler.

### Ekranla konuşma

- **Tarayıcı aynı motoru çalıştırır.** Sunucu `.ts` dosyalarını türlerini silerek verir, derleme adımı yoktur.
- **Yalnızca okumalar taşınır.** Sunucu oyunu oynar, her yeni düğümü satır satır JSON olarak gönderir. Harita sayfada, tohumdan ve yasalardan yeniden kurulur. Eski bir düğüme dönmek de aynı yolla olur.
- **Deney soruları ekrandan cevaplanır.** Cevap anahtarı sunucuda kalır, sonuç ancak bütün sorular bitince gösterilir.
- **Sayfa kapanırsa oyun durur** ve kaydedilmez.
- Sunucu yalnızca `127.0.0.1` dinler ve başka sitelerden gelen istekleri reddeder. Yorumlar HTML olarak değil düz metin olarak basılır.

## 8. Model seçimi

İlk adaylar `gemma4:e4b` ve `qwen3:8b`. Hangisinin daha iyi okuduğu henüz ölçülmedi. Aynı 20 gözlem ikisine de, hem Türkçe hem İngilizce verilir. İki dilde farklı model daha iyi çıkabilir. Şunlara bakılır:

- Geçerli cevap oranı ve süresi
- Dilin doğallığı, hangi modelin yazdığı bilinmeden
- Cevabın oyunun dilinde kalması
- Dalda olmayan olay uydurma sayısı
- Yorum ile yasanın tutarlılığı

## 9. Testler

- **Doğa:** Block, blinker ve glider beklenen biçimde ilerler.
- **Bedel:** Kaynağı sıfır olan halk hiçbir istisna uygulayamaz.
- **Kaynak:** Stok eksiye düşmez, üst sınırı aşmaz.
- **Tekrar:** Kayıttan kurulan oyun aynı son duruma ulaşır.
- **Okuma:** Bozuk JSON, eksik alan ve zaman aşımı oyunu durdurmaz.
- **Dil:** İki dil dosyasında aynı alanlar vardır. Her yasa adı doğru koda çevrilir. Aynı tohum ve aynı yasalar iki dilde de aynı dünyayı üretir.

## 10. Yol

1. **Motor (yapıldı):** Prototipten sadeleştirilir, testleri yazılır. Dört yasa model olmadan denenir.
2. **Okuma (yapıldı):** İki dil dosyası yazılır, Ollama bağlanır, ağaç terminale düz metin olarak basılır.
3. **Ekran (yapıldı):** Tarayıcıda oynanır, kayıtlı oyunları açar. Deneyden önceye alındı.
4. **Deney (Türkçesi yapıldı, İngilizcesi sırada):** `game-design.md` 8. bölüm. **İlk iki sorudan birinin cevabı hayırsa ekran daha fazla geliştirilmez.**

## 11. Açık konular

- Hedef bilgisayarın ekran kartı ve belleği bilinmiyor. Model boyutu ve duraklamaların süresi buna bağlı.
