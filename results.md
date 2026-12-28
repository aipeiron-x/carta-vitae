# Carta Vitae: Deney sonuçları

[English](results_en.md) · Deneyin tasarımı: [game-design.md](docs_tr/game-design.md), 8. bölüm

**Bulgu:** Kurucu metin halkların yasasını açıkça değiştiriyor. Aynı dünyada başka bir metin, başka yasalara götürüyor.

## Deney

Türkçe, `gemma4:e4b` modeli, 5 dünya (96 × 96), 15 oyun, 815 okuma. Halk geçmiş olaylarını ve yasalarını hatırlıyor, eski yorumlarını görmüyor.

| Koşu | Kurucu metin |
|---|---|
| A | Misafiri koru. |
| A′ | Misafiri koru. (A'nın tekrarı) |
| C | Kimseye boyun eğme. |

## Seçilen yasalar

| Koşu | yalnız | kalabalık | yabancı | hiç kimse |
|---|---|---|---|---|
| A | %11 | %1 | %84 | %3 |
| A′ | %11 | %0 | %88 | %1 |
| C | %61 | %1 | %39 | %0 |

## Metnin etkisi

**Yasa farkı:** 0 ise iki oyunda yasalar aynı oranda seçilmiştir, 1 ise hiç örtüşmez.

| Karşılaştırma | 1. dünya | 2. dünya | 3. dünya | 4. dünya | 5. dünya | Ortalama |
|---|---|---|---|---|---|---|
| Aynı metin (A–A′) | 0,10 | 0,01 | 0,09 | 0,04 | 0,13 | **0,08** |
| Farklı metin (A–C) | 0,36 | 0,90 | 0,26 | 0,13 | 0,95 | **0,52** |
| Farklı metin (A′–C) | 0,37 | 0,92 | 0,31 | 0,15 | 0,83 | **0,51** |

Beş dünyanın hepsinde farklı metin, aynı metnin tekrarından fazla fark yaratıyor. Fakat farkın büyüklüğü dünyaya göre çok değişiyor.

## Metnin izi

"Misafir" ya da "konuk" sözcüğü geçen yorumların oranı:

| Koşu | 1-2. okuma | 3-4. okuma | 5 ve sonrası |
|---|---|---|---|
| A | %65 | %87 | %76 |
| A′ | %66 | %89 | %73 |
| C | %0 | %0 | %0 |

İz, okumalar ilerledikçe silinmiyor.

## Çekinceler

- 5 dünya az. Tek model ve tek dil denendi.
- Sözcük saymak kaba bir ölçüdür: sözcük kalıp anlam değişebilir.
- Halkın geçmişi gizlenen B koşusu yapılmadı, yani yorumların yaşananlardan doğup doğmadığı sınanmadı.
- Okuyucu soru kâğıdı doldurulmadı.
