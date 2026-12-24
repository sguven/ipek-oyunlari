# Hayvan Jimnastik Okulu: seslendirme kontrol listesi

Bu dosya `tools/hayvan-jimnastik-ses.py` ile `content/voice-lines.json` dosyasından üretilir. Ana dili Türkçe olan biri her satırı dinleyip son sütunu doldurmalı. **Hece** işaretli satırları mutlaka elle dinleyin: ses modeli tek hece ve kısa kelimelerde yanılabilir.

Anlatıcı: Sıcak, sevecen yetişkin kadın; doğal İstanbul Türkçesi; sakin, gülümseyen, biraz yavaş; bebek ağzı yok.

Bir satırı insan kaydıyla değiştirmek için aynı adla `audio/tr/<id>.mp3` koyun ve satıra `"human": true` ekleyin.

| # | id | Cümle | Kelime | Nerede | Dosya | Kaynak | Elle dinle | Dinleyen notu |
|---|---|---|---|---|---|---|---|---|
| 1 | `karsilama` | Merhaba! Jimnastik okuluna hoş geldin. | 5 | kabuk: ilk dokunuştan sonra | var | voxcpm (seed 1) |  | |
| 2 | `kapi_sec` | Hangi kapıdan girelim? | 3 | kabuk: kapılar ekranı | var | voxcpm (seed 1) |  | |
| 3 | `kapi_yakinda` | Bu kapı çok yakında açılacak. | 5 | kabuk: henüz yapılmamış oyun kapısı | var | voxcpm (seed 1) |  | |
| 4 | `aferin_1` | Aferin sana! | 2 | ortak övgü | var | voxcpm (seed 1) |  | |
| 5 | `aferin_2` | Çok güzel yaptın! | 3 | ortak övgü | var | voxcpm (seed 1) |  | |
| 6 | `aferin_3` | İşte bu! Harika! | 3 | ortak övgü | var | voxcpm (seed 1) |  | |
| 7 | `aferin_4` | Bravo, çok dikkatlisin! | 3 | ortak övgü | var | voxcpm (seed 1) |  | |
| 8 | `aferin_5` | Oh, ne güzel buldun! | 4 | ortak övgü | var | voxcpm (seed 1) |  | |
| 9 | `tekrar_1` | Aa, bir daha bakalım mı? | 5 | ortak: ilk yanlışta nazik tekrar | var | voxcpm (seed 1) |  | |
| 10 | `tekrar_2` | Hadi, bir daha deneyelim. | 4 | ortak: ilk yanlışta nazik tekrar | var | voxcpm (seed 1) |  | |
| 11 | `tekrar_3` | Hmm, başka hangisi olabilir? | 4 | ortak: ilk yanlışta nazik tekrar | var | voxcpm (seed 1) |  | |
| 12 | `tekrar_4` | Bir kez daha dinleyelim mi? | 5 | ortak: ilk yanlışta nazik tekrar | var | voxcpm (seed 1) |  | |
| 13 | `ipucu_1` | Bak, parlayan resme dokun. | 4 | ortak: ikinci yanlışta ipucu | var | voxcpm (seed 1) |  | |
| 14 | `ipucu_2` | Şuna bir bak, parlıyor. | 4 | ortak: ikinci yanlışta ipucu | var | voxcpm (seed 1) |  | |
| 15 | `ipucu_3` | Parlayanı görüyor musun? | 3 | ortak: ikinci yanlışta ipucu | var | voxcpm (seed 1) |  | |
| 16 | `ipucu_4` | İpucu burada, parlayana bak. | 4 | ortak: ikinci yanlışta ipucu | var | voxcpm (seed 1) |  | |
| 17 | `goster_1` | Gel, birlikte yapalım. Şimdi sen dokun. | 6 | ortak: üçüncü yanlışta gösterim | var | voxcpm (seed 1) |  | |
| 18 | `goster_2` | Bak, ben göstereyim. Sıra sende. | 5 | ortak: üçüncü yanlışta gösterim | var | voxcpm (seed 1) |  | |
| 19 | `goster_3` | İşte burada! Sen de dokun. | 5 | ortak: üçüncü yanlışta gösterim | var | voxcpm (seed 1) |  | |
| 20 | `goster_4` | Birlikte bulalım. Şimdi sen dene. | 5 | ortak: üçüncü yanlışta gösterim | var | voxcpm (seed 1) |  | |
| 21 | `bitis` | Bugünlük bu kadar. Şimdi sen de kurbağa gibi zıpla! | 9 (ebeveyn metni) | oturum sonu | var | voxcpm (seed 1) |  | |
| 22 | `dil_giris` | Kim bu? Hadi birlikte bulalım! | 5 | Dil: oyun başı | var | voxcpm (seed 1) |  | |
| 23 | `dinle_1` | Dinle! Bu ses kimin? | 4 | Dil 1. seviye: hayvan sesinden önce | var | voxcpm (seed 1) |  | |
| 24 | `dinle_2` | Bu sesi kim çıkarıyor? | 4 | Dil 1. seviye: hayvan sesinden önce | var | voxcpm (seed 1) |  | |
| 25 | `dinle_3` | Kulak ver. Bu kim? | 4 | Dil 1. seviye: hayvan sesinden önce | var | voxcpm (seed 1) |  | |
| 26 | `dinle_4` | Şşş, dinle. Kim bu? | 4 | Dil 1. seviye: hayvan sesinden önce | var | voxcpm (seed 1) |  | |
| 27 | `ad_kedi` | Kediyi bulalım! | 2 | Dil 2. seviye: adını duy | var | voxcpm (seed 1) |  | |
| 28 | `tarif_kedi` | Miyav diyen, bıyıklı hayvan hangisi? | 5 | Dil 2. seviye: tarifini duy | var | voxcpm (seed 1) |  | |
| 29 | `hece_kedi` | Ke... ke... Kim bu acaba? | 5 | Dil 3. seviye: ilk hece | var | voxcpm (seed 1) | **EVET (hece)** | |
| 30 | `hareket_kedi` | Buldun! Kedi dengede yürüyor. | 4 | Dil: doğru cevaptan sonra hareket | var | voxcpm (seed 1) |  | |
| 31 | `bu_kedi` | Aa, bu kediymiş. | 3 | Dil: yanlış dokunuşta, dokunulan hayvanın adı | var | voxcpm (seed 1) |  | |
| 32 | `tek_kedi` | Ke | 1 | Dil 3. seviye: doğru cevaptan sonra ilk hece tek başına (elle dinlenmeli) | var | voxcpm (seed 13) | **EVET (hece)** | |
| 33 | `ad_kopek` | Köpeği bulalım! | 2 | Dil 2. seviye: adını duy | var | voxcpm (seed 1) |  | |
| 34 | `tarif_kopek` | Hav hav diyen hayvan hangisi? | 5 | Dil 2. seviye: tarifini duy | var | voxcpm (seed 1) |  | |
| 35 | `hece_kopek` | Kö... kö... Kim bu acaba? | 5 | Dil 3. seviye: ilk hece | var | voxcpm (seed 9) | **EVET (hece)** | |
| 36 | `hareket_kopek` | Buldun! Köpek hop diye zıpladı. | 5 | Dil: doğru cevaptan sonra hareket | var | voxcpm (seed 1) |  | |
| 37 | `bu_kopek` | Aa, bu köpekmiş. | 3 | Dil: yanlış dokunuşta, dokunulan hayvanın adı | var | voxcpm (seed 1) |  | |
| 38 | `tek_kopek` | Kö | 1 | Dil 3. seviye: doğru cevaptan sonra ilk hece tek başına (elle dinlenmeli) | var | voxcpm (seed 13) | **EVET (hece)** | |
| 39 | `ad_inek` | İneği bulalım! | 2 | Dil 2. seviye: adını duy | var | voxcpm (seed 1) |  | |
| 40 | `tarif_inek` | Bize süt veren hayvan hangisi? | 5 | Dil 2. seviye: tarifini duy | var | voxcpm (seed 1) |  | |
| 41 | `hece_inek` | İ... i... Kim bu acaba? | 5 | Dil 3. seviye: ilk hece | var | voxcpm (seed 13) | **EVET (hece)** | |
| 42 | `hareket_inek` | Buldun! İnek yavaşça dengede duruyor. | 5 | Dil: doğru cevaptan sonra hareket | var | voxcpm (seed 1) |  | |
| 43 | `bu_inek` | Aa, bu inekmiş. | 3 | Dil: yanlış dokunuşta, dokunulan hayvanın adı | var | voxcpm (seed 1) |  | |
| 44 | `tek_inek` | İ | 1 | Dil 3. seviye: doğru cevaptan sonra ilk hece tek başına (elle dinlenmeli) | var | voxcpm (seed 13) | **EVET (hece)** **otomatik yazıya dökme güvenilir sonuç vermedi; elle dinlenmeli, gerekirse insan kaydıyla değiştirilmeli** | |
| 45 | `ad_tavsan` | Tavşanı bulalım! | 2 | Dil 2. seviye: adını duy | var | voxcpm (seed 2) |  | |
| 46 | `tarif_tavsan` | Kulakları uzun, kuyruğu ponpon hangisi? | 5 | Dil 2. seviye: tarifini duy | var | voxcpm (seed 2) |  | |
| 47 | `hece_tavsan` | Tav... tav... Kim bu acaba? | 5 | Dil 3. seviye: ilk hece | var | voxcpm (seed 5) | **EVET (hece)** | |
| 48 | `hareket_tavsan` | Buldun! Tavşan zıp zıp zıplıyor. | 5 | Dil: doğru cevaptan sonra hareket | var | voxcpm (seed 7) |  | |
| 49 | `bu_tavsan` | Aa, bu tavşanmış. | 3 | Dil: yanlış dokunuşta, dokunulan hayvanın adı | var | voxcpm (seed 2) |  | |
| 50 | `tek_tavsan` | Tav | 1 | Dil 3. seviye: doğru cevaptan sonra ilk hece tek başına (elle dinlenmeli) | var | voxcpm (seed 5) | **EVET (hece)** **otomatik yazıya dökme güvenilir sonuç vermedi; elle dinlenmeli, gerekirse insan kaydıyla değiştirilmeli** | |
| 51 | `ad_kuzu` | Kuzuyu bulalım! | 2 | Dil 2. seviye: adını duy | var | voxcpm (seed 2) |  | |
| 52 | `tarif_kuzu` | Mee diyen, yünlü yavru hangisi? | 5 | Dil 2. seviye: tarifini duy | var | voxcpm (seed 13) |  | |
| 53 | `hece_kuzu` | Ku... ku... Kim bu acaba? | 5 | Dil 3. seviye: ilk hece | var | voxcpm (seed 2) | **EVET (hece)** | |
| 54 | `hareket_kuzu` | Buldun! Kuzu hoplaya zıplaya geliyor. | 5 | Dil: doğru cevaptan sonra hareket | var | voxcpm (seed 2) |  | |
| 55 | `bu_kuzu` | Aa, bu kuzuymuş. | 3 | Dil: yanlış dokunuşta, dokunulan hayvanın adı | var | voxcpm (seed 2) |  | |
| 56 | `tek_kuzu` | Ku | 1 | Dil 3. seviye: doğru cevaptan sonra ilk hece tek başına (elle dinlenmeli) | var | voxcpm (seed 5) | **EVET (hece)** | |
| 57 | `ad_ordek` | Ördeği bulalım! | 2 | Dil 2. seviye: adını duy | var | voxcpm (seed 9) |  | |
| 58 | `tarif_ordek` | Vak vak diyen hayvan hangisi? | 5 | Dil 2. seviye: tarifini duy | var | voxcpm (seed 2) |  | |
| 59 | `hece_ordek` | Ör... ör... Kim bu acaba? | 5 | Dil 3. seviye: ilk hece | var | voxcpm (seed 2) | **EVET (hece)** | |
| 60 | `hareket_ordek` | Buldun! Ördek tek ayağıyla duruyor. | 5 | Dil: doğru cevaptan sonra hareket | var | voxcpm (seed 2) |  | |
| 61 | `bu_ordek` | Aa, bu ördekmiş. | 3 | Dil: yanlış dokunuşta, dokunulan hayvanın adı | var | voxcpm (seed 2) |  | |
| 62 | `tek_ordek` | Ör | 1 | Dil 3. seviye: doğru cevaptan sonra ilk hece tek başına (elle dinlenmeli) | var | voxcpm (seed 2) | **EVET (hece)** **otomatik yazıya dökme güvenilir sonuç vermedi; elle dinlenmeli, gerekirse insan kaydıyla değiştirilmeli** | |
| 63 | `ad_maymun` | Maymunu bulalım! | 2 | Dil 2. seviye: adını duy | var | voxcpm (seed 2) |  | |
| 64 | `tarif_maymun` | Daldan dala atlayan hayvan hangisi? | 5 | Dil 2. seviye: tarifini duy | var | voxcpm (seed 2) |  | |
| 65 | `hece_maymun` | May... may... Kim bu acaba? | 5 | Dil 3. seviye: ilk hece | var | voxcpm (seed 13) | **EVET (hece)** | |
| 66 | `hareket_maymun` | Buldun! Maymun hop hop zıplıyor. | 5 | Dil: doğru cevaptan sonra hareket | var | voxcpm (seed 2) |  | |
| 67 | `bu_maymun` | Aa, bu maymunmuş. | 3 | Dil: yanlış dokunuşta, dokunulan hayvanın adı | var | voxcpm (seed 2) |  | |
| 68 | `tek_maymun` | May | 1 | Dil 3. seviye: doğru cevaptan sonra ilk hece tek başına (elle dinlenmeli) | var | voxcpm (seed 9) | **EVET (hece)** | |
| 69 | `ad_fil` | Fili bulalım! | 2 | Dil 2. seviye: adını duy | var | voxcpm (seed 2) | **otomatik yazıya dökme güvenilir sonuç vermedi; elle dinlenmeli, gerekirse insan kaydıyla değiştirilmeli** | |
| 70 | `tarif_fil` | Uzun hortumlu hayvan hangisi? | 4 | Dil 2. seviye: tarifini duy | var | voxcpm (seed 2) |  | |
| 71 | `hareket_fil` | Buldun! Fil kocaman adımlarla dengede. | 5 | Dil: doğru cevaptan sonra hareket | var | voxcpm (seed 2) |  | |
| 72 | `bu_fil` | Aa, bu filmiş. | 3 | Dil: yanlış dokunuşta, dokunulan hayvanın adı | var | voxcpm (seed 2) |  | |
| 73 | `fen_giris` | Hayvanlar evini arıyor. Yardım eder misin? | 6 | Fen: oyun başı | var | voxcpm (seed 1) |  | |
| 74 | `fen_yemek` | Şimdi de hayvanları doyuralım! | 4 | Fen 3. seviye başı | var | voxcpm (seed 1) |  | |
| 75 | `ev_soru_ari` | Arı nerede yaşar? | 3 | Fen 1-2. seviye: soru | var | voxcpm (seed 1) |  | |
| 76 | `ev_dogru_ari` | Evet! Arı kovanda yaşar. | 4 | Fen: doğru ev | var | voxcpm (seed 1) |  | |
| 77 | `ev_bilgi_ari` | Bir kovanda binlerce arı birlikte yaşar. | 6 | Fen: doğru evden sonra şaşırtıcı bilgi | var | voxcpm (seed 7) |  | |
| 78 | `ev_soru_balik` | Balık nerede yaşar? | 3 | Fen 1-2. seviye: soru | var | voxcpm (seed 1) |  | |
| 79 | `ev_dogru_balik` | Evet! Balık denizde yaşar. | 4 | Fen: doğru ev | var | voxcpm (seed 1) |  | |
| 80 | `ev_bilgi_balik` | Balık suda solungaçlarıyla nefes alır. | 5 | Fen: doğru evden sonra şaşırtıcı bilgi | var | voxcpm (seed 1) |  | |
| 81 | `ev_soru_inek` | İnek nerede yaşar? | 3 | Fen 1-2. seviye: soru | var | voxcpm (seed 1) |  | |
| 82 | `ev_dogru_inek` | Evet! İnek ahırda yaşar. | 4 | Fen: doğru ev | var | voxcpm (seed 1) |  | |
| 83 | `ev_bilgi_inek` | İnek otu yutar, sonra yeniden çiğner. | 6 | Fen: doğru evden sonra şaşırtıcı bilgi | var | voxcpm (seed 1) |  | |
| 84 | `ev_soru_kus` | Kuşun yuvası nerede? | 3 | Fen 1-2. seviye: soru | var | voxcpm (seed 1) |  | |
| 85 | `ev_dogru_kus` | Evet! Kuş yavrularını yuvada büyütür. | 5 | Fen: doğru ev | var | voxcpm (seed 1) |  | |
| 86 | `ev_bilgi_kus` | Kuş yuvasını kuru ot ve tüyle yapar. | 7 | Fen: doğru evden sonra şaşırtıcı bilgi | var | voxcpm (seed 1) |  | |
| 87 | `ev_soru_ayi` | Ayının evi nerede? | 3 | Fen 1-2. seviye: soru | var | voxcpm (seed 7) |  | |
| 88 | `ev_dogru_ayi` | Evet! Ayı ininde yaşar. | 4 | Fen: doğru ev | var | voxcpm (seed 7) |  | |
| 89 | `ev_bilgi_ayi` | Çoğu ayı kışı ininde uyuyarak geçirir. | 6 | Fen: doğru evden sonra şaşırtıcı bilgi | var | voxcpm (seed 1) |  | |
| 90 | `yem_soru_panda` | Bakalım, panda ne yer? | 4 | Fen 3. seviye: soru | var | voxcpm (seed 7) |  | |
| 91 | `yem_dogru_panda` | Evet! Panda bambu yer. | 4 | Fen: doğru yiyecek | var | voxcpm (seed 1) |  | |
| 92 | `yem_bilgi_panda` | Panda günün yarısını yemek yiyerek geçirir. | 6 | Fen: doğru yiyecekten sonra şaşırtıcı bilgi | var | voxcpm (seed 7) |  | |
| 93 | `yem_soru_sincap` | Bakalım, sincap ne yer? | 4 | Fen 3. seviye: soru | var | voxcpm (seed 7) |  | |
| 94 | `yem_dogru_sincap` | Evet! Sincap fındık yer. | 4 | Fen: doğru yiyecek | var | voxcpm (seed 1) |  | |
| 95 | `yem_bilgi_sincap` | Sincap fındıkları toprağa gömüp saklar. | 5 | Fen: doğru yiyecekten sonra şaşırtıcı bilgi | var | voxcpm (seed 1) |  | |
| 96 | `yem_soru_inek` | Bakalım, inek ne yer? | 4 | Fen 3. seviye: soru | var | voxcpm (seed 7) |  | |
| 97 | `yem_dogru_inek` | Evet! İnek yeşil ot yer. | 5 | Fen: doğru yiyecek | var | voxcpm (seed 9) |  | |
| 98 | `yem_bilgi_inek` | İneğin midesi dört bölümlüdür. | 4 | Fen: doğru yiyecekten sonra şaşırtıcı bilgi | var | voxcpm (seed 1) |  | |
| 99 | `yem_soru_ayi` | Bakalım, ayı ne yer? | 4 | Fen 3. seviye: soru | var | voxcpm (seed 7) |  | |
| 100 | `yem_dogru_ayi` | Evet! Ayı balık yer. | 4 | Fen: doğru yiyecek | var | voxcpm (seed 7) |  | |
| 101 | `yem_bilgi_ayi` | Ayı nehirde somon balığı yakalar. | 5 | Fen: doğru yiyecekten sonra şaşırtıcı bilgi | var | voxcpm (seed 1) |  | |
| 102 | `bu_kovan` | Bu bir arı kovanı. | 4 | Fen: yanlış ev/yiyecekte, dokunulanın adı | var | voxcpm (seed 1) |  | |
| 103 | `bu_deniz` | Bu deniz. | 2 | Fen: yanlış ev/yiyecekte, dokunulanın adı | var | voxcpm (seed 1) |  | |
| 104 | `bu_ahir` | Bu bir ahır. | 3 | Fen: yanlış ev/yiyecekte, dokunulanın adı | var | voxcpm (seed 1) |  | |
| 105 | `bu_yuva` | Bu bir kuş yuvası. | 4 | Fen: yanlış ev/yiyecekte, dokunulanın adı | var | voxcpm (seed 7) |  | |
| 106 | `bu_in` | Burası ayının ini. | 3 | Fen: yanlış ev/yiyecekte, dokunulanın adı | var | voxcpm (seed 7) |  | |
| 107 | `bu_bambu` | Bu bambu. | 2 | Fen: yanlış ev/yiyecekte, dokunulanın adı | var | voxcpm (seed 1) |  | |
| 108 | `bu_findik` | Bu fındık. | 2 | Fen: yanlış ev/yiyecekte, dokunulanın adı | var | voxcpm (seed 1) |  | |
| 109 | `bu_ot` | Bu yeşil ot. | 3 | Fen: yanlış ev/yiyecekte, dokunulanın adı | var | voxcpm (seed 7) |  | |
| 110 | `bu_balik_yem` | Bu balık. | 2 | Fen: yanlış ev/yiyecekte, dokunulanın adı | var | voxcpm (seed 1) |  | |
| 111 | `mantik_giris` | Minderleri dizelim, sonra gösteri başlasın! | 5 | Mantık: oyun başı | var | voxcpm (seed 7) |  | |
| 112 | `renk_giris` | Her minderi kendi renginin yanına koy. | 6 | Mantık 1. seviye: yönerge | var | voxcpm (seed 7) |  | |
| 113 | `boy_giris` | Minderleri küçükten büyüğe diz. | 4 | Mantık 2. seviye: yönerge | var | voxcpm (seed 7) |  | |
| 114 | `oruntu_giris` | Sırada hangi minder var? | 4 | Mantık 3. seviye: yönerge | var | voxcpm (seed 7) |  | |
| 115 | `pist_hazir_1` | Pist hazır! Gösteri başlıyor. | 4 | Mantık: pist tamamlanınca | var | voxcpm (seed 9) |  | |
| 116 | `pist_hazir_2` | Minderler yerinde! Gösteri başlasın. | 4 | Mantık: pist tamamlanınca | var | voxcpm (seed 7) |  | |
| 117 | `pist_hazir_3` | Harika dizdin! Şimdi gösteri var. | 5 | Mantık: pist tamamlanınca | var | voxcpm (seed 7) |  | |
| 118 | `pist_hazir_4` | Tamamdır! Hadi bakalım, gösteri zamanı. | 5 | Mantık: pist tamamlanınca | var | voxcpm (seed 7) |  | |
| 119 | `sasirdi_1` | Hmm, sıra biraz karışmış. Bir daha bakalım mı? | 8 | Mantık: sıra yanlışken hayvan durup şaşırır (ilk yanlış) | var | voxcpm (seed 7) |  | |
| 120 | `sasirdi_2` | Aa, durdu! Minderlere bir daha bakalım mı? | 7 | Mantık: sıra yanlışken hayvan durup şaşırır (ilk yanlış) | var | voxcpm (seed 7) |  | |
| 121 | `sasirdi_3` | Hmm, bir şey değişik. Tekrar dener misin? | 7 | Mantık: sıra yanlışken hayvan durup şaşırır (ilk yanlış) | var | voxcpm (seed 7) |  | |
| 122 | `sasirdi_4` | Bir dakika! Minderlere birlikte bakalım mı? | 6 | Mantık: sıra yanlışken hayvan durup şaşırır (ilk yanlış) | var | voxcpm (seed 7) |  | |
| 123 | `min_kirmizi` | Bu kırmızı kalpli minder. | 4 | Mantık 1. seviye: yanlış kutuda, minderin adı | var | voxcpm (seed 7) |  | |
| 124 | `min_mavi` | Bu mavi yıldızlı minder. | 4 | Mantık 1. seviye: yanlış kutuda, minderin adı | var | voxcpm (seed 7) |  | |
| 125 | `min_sari` | Bu sarı benekli minder. | 4 | Mantık 1. seviye: yanlış kutuda, minderin adı | var | voxcpm (seed 7) |  | |
| 126 | `min_yesil` | Bu yeşil çizgili minder. | 4 | Mantık 1. seviye: yanlış kutuda, minderin adı | var | voxcpm (seed 7) |  | |
| 127 | `gosteri_tavsan` | Tavşan minderlerde zıp zıp zıplıyor. | 5 | Mantık: gösteri cümlesi | var | voxcpm (seed 7) |  | |
| 128 | `gosteri_kedi` | Kedi minderlerde dengede yürüyor. | 4 | Mantık: gösteri cümlesi | var | voxcpm (seed 7) |  | |
| 129 | `gosteri_maymun` | Maymun minderlerde hop hop zıplıyor. | 5 | Mantık: gösteri cümlesi | var | voxcpm (seed 7) |  | |
| 130 | `gosteri_kopek` | Köpek minderlerden hop diye zıpladı. | 5 | Mantık: gösteri cümlesi | var | voxcpm (seed 7) |  | |
| 131 | `yar_giris` | Hadi, kendi gösterini hazırlayalım! | 4 | Yaratıcılık: oyun başı | var | voxcpm (seed 7) |  | |
| 132 | `yar_hayvan` | Gösteride kim oynasın? | 3 | Yaratıcılık: hayvan seçimi | var | voxcpm (seed 7) |  | |
| 133 | `yar_kiyafet` | Şimdi ne giysin, sen seç. | 5 | Yaratıcılık: kıyafet seçimi | var | voxcpm (seed 7) |  | |
| 134 | `yar_sahne` | Gösteri nerede olsun? | 3 | Yaratıcılık: sahne seçimi | var | voxcpm (seed 9) |  | |
| 135 | `yar_muzik` | Hangi müzik çalsın? Dinleyip seçebilirsin. | 5 | Yaratıcılık: müzik seçimi | var | voxcpm (seed 7) |  | |
| 136 | `yar_hareket` | Şimdi hareketleri sırayla diz. | 4 | Yaratıcılık: zaman çizelgesi | var | voxcpm (seed 7) |  | |
| 137 | `yar_oynat` | Hazır olunca büyük düğmeye dokun. | 5 | Yaratıcılık: en az 3 hareket dizilince | var | voxcpm (seed 7) |  | |
| 138 | `yar_perde` | Işıklar yandı, perde açılıyor! | 4 | Yaratıcılık: gösteri başı | var | voxcpm (seed 7) |  | |
| 139 | `soru_tavsan_1` | Sence tavşan şimdi ne hissediyor? | 5 | Yaratıcılık: gösteri sonu, açık uçlu soru | var | voxcpm (seed 7) |  | |
| 140 | `soru_tavsan_2` | Sence tavşan şimdi ne yapmak istiyor? | 6 | Yaratıcılık: gösteri sonu, açık uçlu soru | var | voxcpm (seed 7) |  | |
| 141 | `soru_kedi_1` | Sence kedi şimdi ne hissediyor? | 5 | Yaratıcılık: gösteri sonu, açık uçlu soru | var | voxcpm (seed 7) |  | |
| 142 | `soru_kedi_2` | Sence kedi şimdi ne yapmak istiyor? | 6 | Yaratıcılık: gösteri sonu, açık uçlu soru | var | voxcpm (seed 7) |  | |
| 143 | `soru_maymun_1` | Sence maymun şimdi ne hissediyor? | 5 | Yaratıcılık: gösteri sonu, açık uçlu soru | var | voxcpm (seed 7) |  | |
| 144 | `soru_maymun_2` | Sence maymun şimdi ne yapmak istiyor? | 6 | Yaratıcılık: gösteri sonu, açık uçlu soru | var | voxcpm (seed 7) |  | |
| 145 | `soru_ayi_1` | Sence ayıcık şimdi ne hissediyor? | 5 | Yaratıcılık: gösteri sonu, açık uçlu soru | var | voxcpm (seed 7) |  | |
| 146 | `soru_ayi_2` | Sence ayıcık şimdi ne yapmak istiyor? | 6 | Yaratıcılık: gösteri sonu, açık uçlu soru | var | voxcpm (seed 7) |  | |

## Değişkenli gruplar

Oyun bu gruplardan rastgele seçer ve aynı satırı arka arkaya çalmaz.

- `aferin`: 5 satır
- `tekrar`: 4 satır
- `ipucu`: 4 satır
- `goster`: 4 satır
- `dinle`: 4 satır
- `pist_hazir`: 4 satır
- `sasirdi`: 4 satır
- `soru_tavsan`: 2 satır
- `soru_kedi`: 2 satır
- `soru_maymun`: 2 satır
- `soru_ayi`: 2 satır
