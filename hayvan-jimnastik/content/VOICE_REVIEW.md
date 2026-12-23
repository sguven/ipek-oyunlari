# Hayvan Jimnastik Okulu: seslendirme kontrol listesi

Bu dosya `tools/hayvan-jimnastik-ses.py` ile `content/voice-lines.json` dosyasından üretilir. Ana dili Türkçe olan biri her satırı dinleyip son sütunu doldurmalı. **Hece** işaretli satırları mutlaka elle dinleyin: ses modeli tek hece ve kısa kelimelerde yanılabilir.

Anlatıcı: Sıcak, sevecen yetişkin kadın; doğal İstanbul Türkçesi; sakin, gülümseyen, biraz yavaş; bebek ağzı yok.

Bir satırı insan kaydıyla değiştirmek için aynı adla `audio/tr/<id>.mp3` koyun ve satıra `"human": true` ekleyin.

| # | id | Cümle | Kelime | Nerede | Dosya | Kaynak | Elle dinle | Dinleyen notu |
|---|---|---|---|---|---|---|---|---|
| 1 | `karsilama` | Merhaba! Jimnastik okuluna hoş geldin. | 5 | kabuk: ilk dokunuştan sonra | var | voxcpm (seed 1) |  | |
| 2 | `kapi_sec` | Hangi kapıdan girelim? | 3 | kabuk: kapılar ekranı | var | voxcpm (seed 1) |  | |
| 3 | `kapi_yakinda` | Bu kapı çok yakında açılacak. | 5 | kabuk: henüz yapılmamış oyun kapısı | var | voxcpm (seed 1) |  | |
| 4 | `ornek_tanis` | Bu bir tavşan. Ona dokunur musun? | 6 | örnek: tavşan ilk kez görünür | var | voxcpm (seed 1) |  | |
| 5 | `tavsan_ziplar` | Buldun! Tavşan zıp zıp zıplıyor. | 5 | örnek: tavşana dokununca | var | voxcpm (seed 7) |  | |
| 6 | `tavsan_denge` | Tavşan şimdi dengede duruyor. Ne güzel! | 6 | örnek: ikinci dokunuş | var | voxcpm (seed 1) |  | |
| 7 | `aferin_1` | Aferin sana! | 2 | ortak övgü | var | voxcpm (seed 1) |  | |
| 8 | `aferin_2` | Çok güzel yaptın! | 3 | ortak övgü | var | voxcpm (seed 1) |  | |
| 9 | `aferin_3` | İşte bu! Harika! | 3 | ortak övgü | var | voxcpm (seed 1) |  | |
| 10 | `aferin_4` | Bravo, çok dikkatlisin! | 3 | ortak övgü | var | voxcpm (seed 1) |  | |
| 11 | `aferin_5` | Oh, ne güzel buldun! | 4 | ortak övgü | var | voxcpm (seed 1) |  | |
| 12 | `tekrar_1` | Aa, bir daha bakalım mı? | 5 | ortak: ilk yanlışta nazik tekrar | var | voxcpm (seed 1) |  | |
| 13 | `tekrar_2` | Hadi, bir daha deneyelim. | 4 | ortak: ilk yanlışta nazik tekrar | var | voxcpm (seed 1) |  | |
| 14 | `tekrar_3` | Hmm, başka hangisi olabilir? | 4 | ortak: ilk yanlışta nazik tekrar | var | voxcpm (seed 1) |  | |
| 15 | `tekrar_4` | Bir kez daha dinleyelim mi? | 5 | ortak: ilk yanlışta nazik tekrar | var | voxcpm (seed 1) |  | |
| 16 | `ipucu_1` | Bak, parlayan resme dokun. | 4 | ortak: ikinci yanlışta ipucu | var | voxcpm (seed 1) |  | |
| 17 | `ipucu_2` | Şuna bir bak, parlıyor. | 4 | ortak: ikinci yanlışta ipucu | var | voxcpm (seed 1) |  | |
| 18 | `ipucu_3` | Parlayanı görüyor musun? | 3 | ortak: ikinci yanlışta ipucu | var | voxcpm (seed 1) |  | |
| 19 | `ipucu_4` | İpucu burada, parlayana bak. | 4 | ortak: ikinci yanlışta ipucu | var | voxcpm (seed 1) |  | |
| 20 | `goster_1` | Gel, birlikte yapalım. Şimdi sen dokun. | 6 | ortak: üçüncü yanlışta gösterim | var | voxcpm (seed 1) |  | |
| 21 | `goster_2` | Bak, ben göstereyim. Sıra sende. | 5 | ortak: üçüncü yanlışta gösterim | var | voxcpm (seed 1) |  | |
| 22 | `goster_3` | İşte burada! Sen de dokun. | 5 | ortak: üçüncü yanlışta gösterim | var | voxcpm (seed 1) |  | |
| 23 | `goster_4` | Birlikte bulalım. Şimdi sen dene. | 5 | ortak: üçüncü yanlışta gösterim | var | voxcpm (seed 1) |  | |
| 24 | `bitis` | Bugünlük bu kadar. Şimdi sen de kurbağa gibi zıpla! | 9 (ebeveyn metni) | oturum sonu | var | voxcpm (seed 1) |  | |
| 25 | `hece_ta` | ta | 1 | örnek hece (Dil oyunu 3. seviye düzeni) | var | voxcpm (seed 3) | **EVET (hece)** | |
| 26 | `hece_tavsan` | Ta... ta... tavşan. | 3 | örnek ilk hece ipucu | var | voxcpm (seed 11) | **EVET (hece)** | |

## Değişkenli gruplar

Oyun bu gruplardan rastgele seçer ve aynı satırı arka arkaya çalmaz.

- `aferin`: 5 satır
- `tekrar`: 4 satır
- `ipucu`: 4 satır
- `goster`: 4 satır
