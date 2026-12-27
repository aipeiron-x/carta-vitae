# Carta Vitae: Tasarım

> Dünyanın kuralları `rules.md`, teknik kısım `tech-stack.md` içinde.

## 1. Tek cümle

Metin sabit kalır, okuyanlar değişir, geriye okumaların ağacı kalır.

## 2. Ne yapıyoruz

Bu bir düşünce deneyi. Birkaç cümlelik bir kurucu metin yazarsın, sonra müdahale edemezsin. Halklar başlarına bir şey geldikçe metne döner ve onu yeniden okur. Sonunda elinde, tek bir metnin nasıl birbirinden uzaklaşan okumalara dallandığını gösteren bir soy ağacı olur.

Yaşatmak istediğimiz:

- **Merak:** "Benim cümlemden bunu nasıl çıkardılar?"
- **Çaresizlik:** Yanlış anlaşıldığını görüp düzeltememek.
- **Sorumluluk:** Sonucun bir kısmı gerçekten senin kelimelerin yüzünden.
- **Tanıma:** Gerçek tarihte de böyle olduğunu fark etmek.

## 3. Sütunlar

1. **Kurucu susar.** Başladıktan sonra kimse dünyaya dokunamaz.
2. **Doğa bedava, toplum bedelli.** Medeniyet, Conway'e karşı sürekli ödenen bir bedeldir.
3. **Söz yasaya dönüşmeden dokunmaz.** Güzel hikâye tek başına hiçbir şeyi değiştirmez.
4. **Çatışma gerçektir.** Kaynak rastgele dağılır, tükenir ve yer değiştirir.

Yeni bir özellik bu dört maddeden birini zayıflatıyorsa ya da ağacı daha okunur kılmıyorsa girmez.

## 4. Akış

1. **Dili seç:** Türkçe ya da İngilizce.
2. **Modeli seç:** Halkların sesi olacak dil modeli. Liste yerel Ollama'dan gelir, seçim oyun bitene kadar değişmez.
3. **Yaz:** En çok 240 karakterlik kurucu metin.
4. **İzle:** Harita yaşar, bir olay olunca durur, ağaçta yeni bir okuma belirir.
5. **Oku:** Bir dalı kökten ucuna kadar izle.
6. **Yeniden yaz:** Aynı dünyayı başka bir metinle kur, iki ağacı yan yana koy.

Son adım deneyin asıl gücü: aynı dünya, tek kelime farkla başka bir tarih.

### Dil

Oyun iki dillidir. Dil oyun başlarken seçilir ve **oyun bitene kadar değiştirilemez.** Ekran, olaylar ve halkların yorumları seçilen dildedir. Dilin kilitli olmasının nedeni ağaçtır: her okuma bir öncekinin üstüne kurulur, ortada dil değişirse kaymanın yaşananlardan mı çeviriden mi geldiği bilinemez.

- Kurucu metin çevrilmez, nasıl yazıldıysa öyle kalır.
- Biten oyun kendi dilinde açılır, yorumları sonradan çevrilmez.
- Yeni oyunda dil yeniden seçilir. İki ağacı karşılaştırmak için ikisinin de aynı dilde ve aynı modelle oynanmış olması gerekir.

## 5. Ağaç

Kökte kurucu metin durur. Her düğüm bir okumadır ve yedi şey taşır:

| Alan | Anlamı |
|---|---|
| Halk | Kim okudu |
| Önceki okuma | Hangi düğümden geliyor |
| Nesil | Ne zaman |
| Olay | Başına ne geldi |
| Durum | O gün kaç hanesi ve ne kadar kaynağı vardı |
| Yorum | Metni şimdi nasıl okuyor |
| Yasa | Bu okuma neye dönüştü |

- **Halk bölününce dal ikiye ayrılır.** Aynı metni ve aynı geçmişi taşıyan iki halk artık ayrı okur.
- **Toplumsal hafıza, halkın kendi dalının son 6 düğümüdür.** Halk yalnızca ne yaşadığını değil, o gün ne kadar büyük olduğunu da hatırlar. Ayrıca tutulan bir hafıza yoktur.
- **Yok olan halkın dalı durur ama silinmez.** Son okuması ağaçta kalır.
- **Yorum değişmeyebilir.** Olay yaşayıp aynı okumada direnen halk da bir düğümdür.

Ağaç aynı zamanda oyunun kaydıdır. Ayrı bir halk listesi, olay günlüğü ya da kapanış sayfası yoktur.

## 6. Ekran

- **Ağaç** ekranın merkezidir. Zaman soldan sağa akar, her halkın bir satırı vardır, satırın sonunda halkın son yorumu yazar.
- **Yasa** düğümün biçimidir, renk yalnızca halkı gösterir.
- **Dal**, seçilen okumaya kökten gelen bütün okumalardır ve tam metinleriyle listelenir.
- **İki metin** aynı dünyada denendiyse ağaçlar aynı zaman ekseninde alt alta durur.
- **Harita** küçüktür ve görevi kimsenin yazmadığı olaylar üretmektir. Bir düğüm seçilince harita o nesli gösterir.
- **Halk rengi** iki yerde aynıdır, haritayı ağaca bağlayan şey budur.

Puan yoktur. Puan insanı "en iyi metni" aramaya iter ve merakı öldürür.

## 7. Aynı cümle, başka okumalar

Örnek metin: *"Misafiri koru."*

| Yaşanan | Olası okuma | Yasa |
|---|---|---|
| Barışçıl karşılaşma | Kapımız herkese açık | `stranger` (yabancı) |
| Kıtlık | Misafirden önce evdekiler | `crowd` (kalabalık) |
| Kopuş | Asıl misafir, yalnız kalandır | `lone` (yalnız) |
| Hane kaybı | Komşuyu korumak onu yönetmektir | `none` (hiç kimse) |

Bunlar hedeflenen örneklerdir, bir denemenin sonucu değildir.

## 8. İlk deney

İlk ekran deneyden önce yapıldı. Deney üç soru sorar. **İlk iki sorudan birinin cevabı hayırsa ekran daha fazla geliştirilmez, önce kurallara ve isteme dönülür.** Üçüncüsünün cevabı evet ya da hayır değil, bir ölçüdür.

5 farklı tohumun her biri dört kez koşulur, toplam 20 oyun:

| Koşu | Metin | Geçmiş |
|---|---|---|
| A | Birinci metin | Açık |
| A′ | Birinci metin | Açık, A'nın tekrarı |
| B | Birinci metin | Kapalı: olay ve dal gösterilmez, yalnızca bugünkü durum |
| C | İkinci metin | Açık |

**Soru 1: Okumalar yaşananlardan mı doğuyor?** Yorumlar karıştırılır, bir okuyucu her yorumu bir dalın olaylarıyla eşleştirir. A'da başarı şanstan belirgin biçimde iyi olmalı, B'de düşmeli.

**Soru 2: Metin gerçekten bir şey değiştiriyor mu?** Halkların seçtiği yasalar karşılaştırılır. A ile C arasındaki fark, A ile A′ arasındaki farktan büyük olmalı. A′ modelin kendi rastgeleliğini gösterir.

**Soru 3: Çevre değiştikçe metnin izi ne kadar dayanıyor?** Okuyucuya A ve C'den yalnızca yorumlar gösterilir, hangi kurucu metinden doğduklarını tahmin eder. Şans payı yarı yarıyadır. Ağaçta derine indikçe doğru tahmin azalıyorsa metnin izi siliniyordur. Bu soru yeni oyun gerektirmez.

İzin sürmesi sadakat demek değildir. Bu yüzden yorum ve yasa birlikte okunur ve üç durum ayrılır:

| Durum | "Misafiri koru" örneği |
|---|---|
| Bağlılık | Kıtlıkta bile yabancı için öder |
| Çarpıtma | "Komşuyu korumak onu yönetmektir" der, yabancıdan alır |
| Terk | Yorumda misafirin izi kalmaz |

Çarpıtma ile olgun bir okuma arasındaki sınır her zaman net değildir. Bu ayrımı kod değil insan yapar.

Beş tohum yalnızca ilk işarettir, umut verirse tekrar sayısı artırılır.

Deney önce Türkçe koşulur. Olumlu çıkarsa aynı 20 oyun İngilizce tekrarlanır. Bir dilin sonucu diğeri için kanıt sayılmaz.

Sonuçlar [results.md](../results.md) içinde.

## 9. Riskler

| Risk | Belirti | Önlem |
|---|---|---|
| Okumalar ayrışmaz | Bütün halklar aynı cümleyi kurar | Her halka ayrı çağrı, yalnızca kendi dalı |
| Model hep uzlaşır | Kimse `none` seçmez | Gerçek kıtlık, istemde tarafsız dil |
| Yorum yasayı tutmaz | Güzel söz, alakasız yasa | Deneyde yorum ve yasa birlikte okunur |
| Olay uydurulur | Dalda olmayan şey anlatılır | Yalnızca daldaki olaylar verilir |
| Model başka dile kayar | Türkçe oyunda İngilizce kelimeler | İstem baştan sona oyunun dilinde |
| Ağaç okunmaz | Çok düğüm, az fark | Az olay türü, değişmeyen okuma sönük çizilir |

## 10. Açık sorular

- Bir halk, aynı olayı iki türlü okuyup ortadan bölünebilmeli mi? İlk sürümde bölünme yalnızca coğrafidir.
- Halklar birbirinin yorumunu duyabilmeli mi? İlk sürümde duymazlar, yalnızca davranışı görürler.
