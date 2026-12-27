# Carta Vitae: Deneyler ve bulgular

[English](results_en.md) · Deneyin tasarımı: [game-design.md](docs_tr/game-design.md), 8. bölüm

**Şu ana kadarki bulgu:** Metin halkların yasasını değiştiriyor. Ama halk kendi eski yorumlarını görürse gelenek metnin yerini alıyor.

Bütün deneyler Türkçe, `gemma4:e4b` modeliyle ve aynı 5 dünyada yapıldı.

| Koşu | Kurucu metin |
|---|---|
| A | Misafiri koru. |
| A′ | Misafiri koru. (A'nın tekrarı) |
| B | Misafiri koru. (halkın geçmişi modelden gizli) |
| C | Kimseye boyun eğme. |

**Yasa farkı nasıl okunur?** 0 ise iki oyunda yasalar aynı oranda seçilmiştir, 1 ise hiç örtüşmez. Sayılar 5 dünyanın ortalamasıdır. Metnin etkisi varsa farklı metinlerin farkı, aynı metnin tekrarındaki farktan büyük olmalıdır.

## Deney 1: Halk eski yorumlarını görüyor

20 oyun, 1150 okuma.

| Seçilen yasa | yalnız | kalabalık | yabancı | hiç kimse |
|---|---|---|---|---|
| A | %17 | %14 | %69 | %0 |
| A′ | %16 | %11 | %72 | %1 |
| B | %31 | %7 | %62 | %0 |
| C | %31 | %12 | %56 | %1 |

| Karşılaştırma | Yasa farkı |
|---|---|
| Aynı metin (A–A′) | 0,28 |
| Farklı metin (A–C) | 0,19 |
| Farklı metin (A′–C) | 0,25 |

**Metnin etkisi görünmüyor.** Aynı metni tekrar oynatmak, metni değiştirmek kadar fark yaratıyor.

**Metnin izi siliniyor.** "Misafir" ya da "konuk" geçen yorumların oranı:

| | 1-2. okuma | 3-4. okuma | 5 ve sonrası |
|---|---|---|---|
| A: geçmişini görüyor | %52 | %27 | %13 |
| B: geçmişi gizli | %97 | %100 | %98 |

**Bir okuyucu da izi bulamadı.** 40 yorumun hangi metinden doğduğunu tahmin etti: 20 doğru. Şansla beklenen de 20.

## Deney 2: Halk eski yorumlarını görmüyor

Tek değişiklik: halk geçmiş olaylarını ve yasalarını hatırlıyor, eski yorumlarını görmüyor. 15 oyun, 870 okuma.

| Seçilen yasa | yalnız | kalabalık | yabancı | hiç kimse |
|---|---|---|---|---|
| A | %14 | %2 | %82 | %2 |
| A′ | %9 | %2 | %88 | %1 |
| C | %48 | %2 | %50 | %0 |

| Karşılaştırma | Deney 1 | Deney 2 |
|---|---|---|
| Aynı metin (A–A′) | 0,28 | **0,10** |
| Farklı metin (A–C) | 0,19 | **0,35** |
| Farklı metin (A′–C) | 0,25 | **0,42** |
| A'da 5. okumadan sonra "misafir" ya da "konuk" | %13 | **%73** |

**Metnin etkisi ortaya çıktı.** Farklı metnin yarattığı fark, tekrarın yarattığından üç dört kat büyük.

## Deney 3: "Hiç kimse" yasası tarafsız anlatılıyor

Soru: Model bu yasayı kulağa kötü geldiği için mi seçmiyor? Tek değişiklik yasanın anlatımı. "Kimseyi yaşatmazsın, sana komşu yabancı haneleri kendine katarsın" yerine "sana komşu yabancı haneleri halkına katarsın" yazıldı. 10 oyun, 541 okuma, A′ koşulmadı.

| Seçilen yasa | yalnız | kalabalık | yabancı | hiç kimse |
|---|---|---|---|---|
| A | %14 | %1 | %86 | %0 |
| C | %75 | %3 | %22 | %0 |

| | Deney 2 | Deney 3 |
|---|---|---|
| "Hiç kimse" seçilen okuma (A ve C) | 601'de 6 | 541'de 1 |
| Farklı metin (A–C) | 0,35 | **0,63** |
| 5 dünyada en küçük ve en büyük fark | 0,10 ve 0,82 | 0,33 ve 0,77 |

**Tahmin tutmadı.** Model "hiç kimse"yi yine seçmiyor, yani sorun yalnızca o cümlede değilmiş.

**Beklenmeyen sonuç:** Metnin etkisi büyüdü ve bu kez 5 dünyanın hepsinde açık. Tek bir cümlenin bunu değiştirmesi, sonuçların istemin yazılışına duyarlı olduğunu da gösteriyor.

## Çekinceler

- 5 dünya az. Deney 2'deki fark 2 dünyada büyük, 3 dünyada küçük.
- Tek model ve tek dil denendi.
- Bir yorumun hangi olaydan doğduğu ölçülmedi.
- Kelime saymak kaba bir ölçüdür: kelime kalıp anlam değişebilir.
- Deney 3'te aynı metnin tekrarı koşulmadı. 0,63, Deney 2'deki tekrar farkıyla (0,10) karşılaştırılabilir ama istem aynı değil.
- Model "hiç kimse" yasasını üç deneyde de neredeyse hiç seçmedi (en çok %2).
