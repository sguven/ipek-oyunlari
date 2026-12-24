# Hayvan Jimnastik Okulu

Hayvanları ve jimnastiği seven, henüz okumayan 4 yaşındaki bir çocuk için tablet öncelikli, çevrimdışı çalışan bir PWA.
Bütün yönergeler önceden kaydedilmiş Türkçe seslerle verilir; hiçbir şey okumak gerekmez.

**Durum: 2. aşama** (ortak kabuk ve ses sistemi; Dil oyunu "Kim Bu?": 8 hayvan, 3 seviye). Görsellerin hepsi
etiketli **yer tutucudur**; bitmiş çizim değildir. Eksiklerin tam listesi `assets/ASSET_LIST.md` ve `content/VOICE_REVIEW.md` içinde.

## Yapı

Repodaki diğer oyunlar gibi derleme adımı yok: düz HTML, CSS ve tarayıcının kendi JavaScript modülleri. GitHub Pages
dosyaları olduğu gibi yayınlar.

```
hayvan-jimnastik/
  index.html, manifest.webmanifest, sw.js   kabuk, PWA, çevrimdışı önbellek
  core/                                    ortak kod: app (kabuk), audio (ses yöneticisi), animal (hayvan görünümü),
                                           adaptive (seviye + ipucu kuralları), session, store, parent, content, style.css
  games/{dil,fen,mantik,yaraticilik}/      her oyun bağımsız bir modül; kapısına ilk dokunulunca yüklenir
  content/                                 bütün içerik JSON: voice-lines.json, animals.json, games.json
                                           + VOICE_REVIEW.md (seslendirme kontrolü), FACTS.md (bilgi kaynakları)
  assets/                                  manifest.json (her görsel/ses: boyut, saydamlık, poz, lisans, istem), ASSET_LIST.md
  audio/tr/<id>.mp3                        anlatıcı kayıtları
```

Oyun modülü sözleşmesi: `export default { async mount(ctx, stageEl), unmount() }`. `ctx` içinde ses yöneticisi,
içerik, `AnimalView`, seviye durumu ve her tur sonunda çağrılan `roundDone({ firstTry, mistakes })` vardır.

## Hayvan eklemek (kod değişmez)

1. `content/animals.json` içine bir kayıt: `id`, `name`, `firstSyllable`, 5 poz görseli (+ isteğe bağlı `blink`), `sound`, `lines`.
2. `assets/manifest.json` içine görselleri (durum `placeholder`, istem ile). `python3 tools/hayvan-jimnastik-gorseller.py`
   yer tutucuları çizer ve `ASSET_LIST.md` dosyasını günceller.
3. `content/voice-lines.json` içine cümleleri ekleyip `python3 tools/hayvan-jimnastik-ses.py` ile kaydedin.
4. `node tools/hayvan-jimnastik-kontrol.mjs` eksik bir şey kalmadığını söyler.

## Dil: "Kim Bu?"

- 1. seviye: hayvan sesini duy, 2 hayvandan seç. Yalnızca gerçek, lisanslı kaydı (`status: final`) olan hayvanlar hedef olur.
- 2. seviye: adını ya da kısa tarifini duy, 3 hayvandan seç. `descClash` ile tarifi iki hayvana uyabilecekler birlikte gösterilmez.
- 3. seviye: ilk heceyi duy ("Ke... ke... Kim bu acaba?"), 3 hayvandan seç; seçeneklerin ilk harfleri farklıdır. Tek heceli adlar (fil) hedef olmaz.
- Doğru: hayvan bir hareket yapar, anlatıcı adını bir cümlede kullanır. Yanlış: dokunulan hayvanın adı söylenir ("Aa, bu inekmiş."),
  2. yanlışta doğru kart parlar, 3. yanlışta gösterilir ve çocuk dokunarak tamamlar. 5 turun 4'ü ilk denemede doğruysa seviye artar,
  arka arkaya 2 zorlanılan turda sessizce iner. Kurallar `games/dil/rounds.js` ve `core/adaptive.js` içinde.

## Fen: "Kim Nerede Yaşar, Ne Yer?"

- Ortadaki hayvan kartı doğru eve ya da yiyeceğe sürüklenir; sürüklemeden hedefe dokunmak da yeter (hayvana dokunup sonra hedefe dokunmak da çalışır).
- 1. seviye: 2 ev, 2. seviye: 3 ev, 3. seviye: yiyecek eşleştirme. Eşler `content/fen.json` içinde.
- Bir turda savunulabilir iki cevap olmaz: ev turunda `notWith`, yiyecek turunda yalnızca `distractors` gösterilir (ör. ayı fındık ve ot da yer, onun turunda yalnızca bambu çıkar). Testler bunu 900 rastgele turda dener.
- Her doğru eşleşme kısa, şaşırtıcı bir bilgiyle biter; her bilginin kaynağı `content/FACTS.md` içinde (test, kaynaksız bilgi cümlesi kalırsa düşer).
- Yeni hayvanlar (arı, balık, kuş, ayı, panda, sincap) Dil oyununa girmez; Dil yalnızca `lines.name` olan hayvanları kullanır.

## Mantık: "Minderleri Diz"

- Minderler alttaki tepside; mindere dokunup sonra yerine dokunmak ya da sürüklemek ikisi de çalışır. Boy ve örüntüde mindere dokunmak onu ilk boş yere koyar; yerleşmiş bir mindere dokunmak geri alır.
- 1. seviye: 4 minderi renklerine göre 2 kutuya ayır. 2. seviye: 3 minderi küçükten büyüğe diz. 3. seviye: örüntüyü tamamla; ilk 3 başarı AB, sonra AAB ya da ABC.
- Renk hiçbir zaman tek ipucu değil: kırmızı kalpli, mavi yıldızlı, sarı benekli, yeşil çizgili (`content/mantik.json`).
- Pist tamamlanınca bir hayvan minderlerin üstünde yürür ve hareketini yapar. Sıra yanlışsa yanlış minderin önünde durur, düşünür, "Bir daha bakalım mı?" der; düşmez.

## Yaratıcılık: "Gösterimi Hazırla"

- Doğru ya da yanlış yok, puan yok. Sırayla hayvan, kıyafet, sahne ve müzik seçilir (müzik kartına ilk dokunuş dinletir, ikincisi seçer); sağ alttaki ok bir adım geri götürür.
- 3-5 hareket resimli zaman çizelgesine dizilir (dokun ya da sürükle; dolu kareye dokununca hareket çıkar). 3 hareketten sonra büyük oynat düğmesi çıkar.
- Gösteri: perde açılır, ışık yanar, seçilen müzik çalar, hareketler sırayla oynar, perde kapanır, alkış gelir ve anlatıcı tek bir açık uçlu soru sorar. Tekrar izle, düzenle, yeni gösteri.
- Gösteriler yalnızca bu cihazda saklanır (son 12); başlangıçta son 3'ü görünür. Mikrofon hiç kullanılmaz.
- Müzikler ve alkış özgündür: `tools/hayvan-jimnastik-muzik.py` (numpy + ffmpeg) üretir; aynı adla lisanslı bir kayıt konabilir.

## Ses

- Anlatıcı: projenin seçtiği "sevecen anne" sesi (VoxCPM2, sabit bir referans kaydın devamı olarak üretilir; gerçek bir kişiye ait değildir).
- `tools/hayvan-jimnastik-ses.py` sağlayıcıyı `SES_SAGLAYICI` ile değiştirir: `voxcpm`, `elevenlabs`, `google` (Chirp 3 HD), `edge`.
  Anahtarlar repo kökündeki `.env` dosyasında durur (`.env.example`), oyuna hiç gitmez.
- Bir kaydı insan sesiyle değiştirmek: aynı adla `audio/tr/<id>.mp3` koyun, satıra `"human": true` ekleyin.
- Hece satırları (`"syllable": true`) mutlaka elle dinlenmeli; VOICE_REVIEW.md bunları işaretler.
- Konuşmalar üst üste binmez; konuşma sırasında müzik yaklaşık %70 kısılır; övgü ve tekrar cümleleri rastgele seçilir ve arka arkaya aynısı gelmez.

## Henüz eksik olanlar (dürüst liste)

- **Görseller:** Bütün görseller artık gerçek resim: açık model SDXL-Turbo ile buluttaki işlemcide üretildi (Powered by Stability AI; ayrıntı `tools/hayvan-jimnastik-sdxl/README.md`). Fotoğraf değil, yapay zekâ üretimi. Sınırları: hayvanların "mutlu" ve "düşünüyor" pozları ana poza çok benziyor; bazı denge pozlarında kiriş kesimde silindi; göz kırpma karesi üretilemediği için oyundan çıkarıldı; inek ve kuzu gibi hayvanların "zıplama" pozu koşma/yürüme gibi duruyor. Daha iyi bir görsel gelince aynı adla değiştirilir.
- **Hayvan sesleri:** tavşan, ördek, maymun ve fil için lisanslı gerçek kayıt yok (`assets/sounds/*.mp3`). Oyun bu sesler olmadan çalışır.
- **Müzik ve alkış:** `tools/hayvan-jimnastik-muzik.py` ile yapılmış özgün sentez (CC0). Lisanslı stüdyo müziği değil.
- **Hece sesleri:** "Ke", "Tav" gibi tek heceler yapay sesle güvenilir çıkmıyor; `VOICE_REVIEW.md` içindekiler elle dinlenmeli, en iyisi insan kaydıyla değiştirmek.
- **Cihaz testi:** Yalnızca Chromium'da (iPad, Android tablet ve telefon boyutlarında dokunmatik benzetimle) test edildi. Gerçek iPad Safari'de ve gerçek bir Android tablette denenmedi; ilk dokunuşta ses açılması ve uygulamadan dönüş orada ayrıca kontrol edilmeli.
- **Kıyafet yerleşimi:** Kıyafetler her hayvanda aynı yüzdelik noktaya konuyor (`content/yaraticilik.json` anchors); hayvan başına ince ayar yapılmadı.

## Lisanslar

- Kod ve yer tutucular: bu repo için özgün.
- Anlatıcı sesi: VoxCPM2 (Apache-2.0, https://huggingface.co/openbmb/VoxCPM2) ile üretildi.
- Gerçek görseller, hayvan sesleri ve müzik eklendikçe `assets/manifest.json` içinde her dosyanın `license` ve `source` alanı doldurulur;
  `final` durumundaki bir dosyanın lisansı boşsa kontrol aracı hata verir.

## Test

`cd tests && node hayvan-jimnastik-test.js` (bulut ortamında `CHROMIUM_PATH=/opt/pw-browsers/chromium`).
