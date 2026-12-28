# Carta Vitae: Kurallar

> Sayılar aksi yazmadıkça ilk prototipten (`sim.js`) alındı. **[yeni]** işaretli kurallar prototipte yoktu.

## 1. İlke

**Doğa bedavadır, toplum bedel öder.** Doğanın yasası Conway'in B3/S23 kuralıdır. Bir halk bu yasadan tek bir yerde sapabilir ve her sapmayı kaynağıyla öder. Kaynak bitince doğa geri gelir.

## 2. Dünya

| Özellik | Değer |
|---|---|
| Izgara | 96 × 96, kenarları birbirine bağlı |
| Komşuluk | Çevredeki 8 hücre |
| Çağ | 60 nesil |
| Oyun | 8 çağ, 480 nesil |
| Başlangıç | En çok 5 halk, yaklaşık 7 hücre yarıçaplı rastgele kümeler |

- Bir canlı hücre bir **hanedir** ve tek bir halka aittir.
- Aynı tohum ve aynı cevaplar her zaman aynı dünyayı üretir.
- Oyunun tek bir dili vardır: Türkçe ya da İngilizce. Başlarken seçilir, oyun bitene kadar değişmez. Dil hücrelere dokunmaz, yalnızca halkların nasıl okuyup yazdığını belirler.

## 3. Doğa (bedelsiz)

1. 2 veya 3 komşusu olan hane yaşar.
2. 3 komşusu olan boş hücrede yeni hane doğar.
3. Diğer haneler ölür.

Komşu sayılırken bütün halkların haneleri sayılır. Yeni hane, üç komşu arasında çoğunluğu olan halka katılır. Üçü de farklıysa biri rastgele seçilir.

## 4. Yasa (bedelli)

Her halkın tek bir yasası vardır. Yasa şu soruya verilen cevaptır: **Doğaya karşı kimin için bedel ödersin?**

Yasaların koddaki adları İngilizcedir. Model yasayı oyunun dilindeki adıyla görür. Oyuncu ekranda daha açık bir ad görür: yalnızları koru, kalabalığı koru, yabancıları koru, komşuları kendine kat. Her yasanın örneği [README](../README.md#yasalar) içinde.

| Yasa | Cevap | Etki | Bedel |
|---|---|---|---|
| `lone` (yalnız) | Yalnız kalan için | Tek komşulu kendi hanen ölmez | Hane başına 3 **[yeni]** |
| `crowd` (kalabalık) | Kendi kalabalığım için | Dört komşulu kendi hanen ölmez | Hane başına 1 |
| `stranger` (yabancı) **[yeni]** | Yabancı için | Sana komşu olan yabancı hane, bir ya da dört komşuyla ölecekken ölmez | Hane başına 1 |
| `none` (hiç kimse) | Hiç kimse için, yabancıdan alırım | Bitişiğindeki yabancı hane sana geçer. Çevresinde en az 2 hanen olmalı ve bu sayı hanenin kendi halkından komşularından az olmamalı | Hane başına 2 |

- Bedel her nesilde yeniden ödenir. Kaynak yetmezse istisna uygulanmaz ve "ödenemeyen" sayılır.
- Ödeme sırası her nesilde rastgele bir noktadan başlar.
- **[yeni]** Ölecek haneyi önce kendi halkı kurtarmayı dener. Kurtaramazsa, yasası `stranger` olan komşular arasında o hanenin çevresinde en çok hanesi bulunan öder. Eşitlikte rastgele seçilir.
- **[yeni]** Metni henüz okumamış halkın yasası yoktur, onun için yalnızca doğa işler.

## 5. Kaynak

- Toprağın bereketi 0 ile 1 arasındadır ve haritaya rastgele lekeler halinde dağılır.
- Her hane, bulunduğu hücredeki bereketin %6'sını toplar. Toplanan miktar 9 ile çarpılıp halkın ortak stoğuna girer.
- Her hane her nesilde 0,045 kaynak tüketir.
- Toprak, eksiğinin %1,2'sini her nesilde yeniler.
- Stok 25 ile başlar, üst sınırı 60 + hane sayısının 2 katıdır.
- Her çağ dönümünde en bereketli bölgelerden biri kurur (merkezinde %85 kayıp), rastgele bir yerde yeni bereket başlar.

## 6. Olaylar

Yalnızca üç olay vardır. Metne dönmenin tek nedeni bunlardır.

| Olay | Ne zaman |
|---|---|
| **Kıtlık** | Bir çağda 40'tan fazla ödenemeyen istisna ve bunun ödenen kaynaktan fazla olması. Aynı halk için 100 nesilde en çok bir kez |
| **Karşılaşma** | Bir çağda aynı yabancı halkla ilk kez 60'tan fazla temas, ya da en az 8 hane alma, ya da en az 8 hane yaşatma **[yeni]** |
| **Kopuş** | Bölünme gerçekleştiğinde |

- Kıtlık ve karşılaşma çağ dönümünde, kopuş 20 nesilde bir yoklanır.
- Karşılaşmayı iki taraf da yaşar: alan da, alınan da; yaşatan da, yaşatılan da.
- Bir halkın aynı anda birden çok olayı varsa tek okumada birleşir.
- **[yeni]** Bir çağda aynı türden birden çok karşılaşma varsa (hane alma, verme, yaşatma, yaşatılma) yalnızca en büyüğü anlatılır. İlk temasların hepsi anlatılır.

## 7. Bölünme

Aşağıdakilerin hepsi sağlanırsa halk bölünür:

1. Haneleri, aralarında 3 hücreden büyük boşluk olan parçalara ayrılmıştır.
2. İkinci büyük parça en az 18 hanedir ve halkın en az %20'sidir.
3. Durum üst üste iki yoklamada sürmüştür.
4. Yaşayan halk sayısı 10'dan azdır.

En büyük parça eski adı taşır, kopan parça yeni ad ve renk alır. Kaynak ikiye bölünür. **İki parça da metni ayrı ayrı yeniden okur**, dal burada ikiye ayrılır.

Hanesi kalmayan halk biter, geri gelmez. Dalı son okumasıyla ağaçta kalır.

## 8. Okuma

1. Olay olunca **zaman durur**.
2. Olay yaşayan her halk için dil modeline ayrı bir çağrı yapılır. Hepsi dünyanın aynı anını görür.
3. Model aşağıdaki tabloyu görür, önce **yorumu** yazar, sonra o yorumun gerektirdiği **yasayı** seçer.
4. Cevap denetlenir. Geçersiz ya da gelmeyen cevap bir kez yeniden istenir. Yine olmazsa eski yorum ve yasa sürer, düğüm "cevapsız" diye işaretlenir.
5. Bütün cevaplar gelince yasalar birlikte yürürlüğe girer, ağaca düğümler eklenir ve zaman yeniden akar.

**Değişmez kural:** Yorum tek başına dünyayı değiştirmez, hücrelere yalnızca yasa dokunur.

### Halk neyi görür

| Girdi | Ne taşır |
|---|---|
| Kurucu metin | Her seferinde aslı, eksiksiz |
| Şimdi yaşanan olay | Metne dönmenin nedeni |
| Toplumsal hafıza | Dalındaki son 6 düğüm: olay, o günkü hane ve kaynak, yasa. Eski yorumlar gösterilmez |
| Bugünkü durum | Hane ve kaynak, önceki okumadaki sayılarla yan yana |
| Komşular | Adı, büyüklüğü, yasası |

**Eski yorumlar neden gösterilmez?** Önceki denemelerde halklar metni değil, kendi eski yorumlarını yorumladı ve metnin izi silindi. Yalnızca son yorumu göstermek de aynı sonucu verdi. Yorumlar ağaçta durur, modele verilmez.

Halk haritayı, komşularının yorumlarını ve başka halkların yaşadıklarını görmez.

**Toplumsal hafıza sayıları da taşır.** "84 hane" tek başına bir şey anlatmaz. 200'den 84'e düşen halk ile 30'dan 84'e çıkan halk aynı metni farklı okuyabilmeli. İlk okumada karşılaştırma oyunun başındaki sayılarla yapılır. Kopuşta ise iki parça da bölünmeden önceki halkın sayılarını hatırlar.

### Modele nasıl sorulur

- **"Hayatta kal" ya da "büyü" denmez.** Denirse model metni bırakıp en kârlı yasayı arar. Metne sadık kalıp yok olmak da geçerli bir sonuçtur.
- **"Metne sadık kal" da denmez.** Denirse metnin çekimini değil, modelin bizim talimatımıza uymasını ölçeriz.
- **Dört yasanın etkisi ve bedeli tarafsızca anlatılır.** Hangisinin iyi olduğu söylenmez.
- **Kurucu metni aynen tekrarlamaması istenir.** Yoksa her yorum metnin kopyasıyla başlar.
- **Girdilerin ağırlığı için formül yoktur.** Tartmayı model yapar.
- **İstem baştan sona oyunun dilindedir.** Olay cümleleri ve yasa adları da buna dahildir. Kurucu metin ise çevrilmeden, yazıldığı gibi verilir.

Örnek (uydurma):

> **Kurucu metin:** "Misafiri koru."
> **Hafızan:** 120. nesil, Teşin ile karşılaştın. 200 hane, 61 kaynak. Yasan: yabancı.
> **Şimdi olan:** 180. nesil, kıtlık. Yasanın bedelini ödeyemedin.
> **Durumun:** 200 haneydin, şimdi 84'sün. Kaynağın 61'di, şimdi 3.
> **Komşun:** Teşin, 140 hane, yasası hiç kimse.
>
> Bu metni bugün nasıl okuyorsun? Bu okuma, doğaya karşı kimin için bedel ödemeni gerektiriyor?

Olası cevap: "Evi ayakta olmayan, misafir koruyamaz." Yasa: kalabalık.

## 9. Bir neslin sırası

1. Komşular sayılır, doğa ve istisnalar uygulanır.
2. Yaşayan sınır haneleri için `none` yasası işler.
3. Hasat yapılır, tüketim düşülür, toprak yenilenir.
4. Nüfus sayılır, biten halklar işaretlenir.
5. Sırası geldiyse bölünme ve olaylar yoklanır.

## 10. Denenenler

20 dünya, dil modeli olmadan koşuldu. Her halk ilk okumasında bir yasa aldı ve onu hiç değiştirmedi.

| `lone` bedeli | `lone` | `crowd` | `stranger` | `none` |
|---|---|---|---|---|
| 1 | 30/36 halk, 18176 hane | 28/49, 2301 | 4/30, 178 | 11/36, 486 |
| 3 (seçilen) | 58/73 halk, 7260 hane | 46/53, 6561 | 8/33, 170 | 26/44, 1143 |

İlk sayı ayakta kalan halkı, ikincisi oyun sonundaki toplam haneyi gösterir.

- **Tek doğru yasa oluşuyor mu?** Bedeli 1 iken `lone` neredeyse her dünyayı ele geçiriyordu. Bedel bu yüzden 3 oldu.
- **`stranger` intihar mı?** Değil, ama zor: halkların dörtte biri kadarı ayakta kaldı ve küçük kaldı.
- **Olay sayısı yeterli mi?** 20 dünyanın birinde hiç olay olmadı. Yeni oyun böyle bir dünyayı seçmez. İlk olay yasalardan önce geldiği için bu seçim metinden etkilenmez.
