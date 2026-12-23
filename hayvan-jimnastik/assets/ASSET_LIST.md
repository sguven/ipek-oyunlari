# Hayvan Jimnastik Okulu: görsel ve ses listesi

Bu dosya `tools/hayvan-jimnastik-gorseller.py` ile `assets/manifest.json` dosyasından üretilir; elle değiştirmeyin.

**Durum:** `placeholder` = etiketli yer tutucu (bitmiş çizim değil), `missing` = dosya yok, oyun onsuz çalışır, `final` = bitmiş ve lisansı kayıtlı.

## Ortak stil paragrafı (her görsel isteminin sonuna eklenir)

> Style: warm storybook-documentary wildlife photograph. Anatomically accurate animal, detailed natural fur or feathers, soft golden late-afternoon light through tall windows, gentle rim light, soft shadows, shallow depth of field, natural slightly warm colours. Friendly, relaxed and calm expression with soft catchlights in the eyes; never scary, never uncanny, no human facial features, not cartoon, not 3D plastic, no clothing unless stated, no text, no logos, no watermark. Same individual animal in every pose of the set: same markings, colours and proportions; camera at the animal's eye level.

## Liste

| Dosya | Tür | Boyut | Saydam | Poz / içerik | Durum | Lisans |
|---|---|---|---|---|---|---|
| `assets/animals/tavsan/idle.webp` | image | 1024x1024 | evet | bekliyor (idle) | placeholder | - |
| `assets/animals/tavsan/blink.webp` | image | 1024x1024 | evet | göz kırpıyor (idle, gözler kapalı) | placeholder | - |
| `assets/animals/tavsan/happy.webp` | image | 1024x1024 | evet | mutlu (happy) | placeholder | - |
| `assets/animals/tavsan/thinking.webp` | image | 1024x1024 | evet | düşünüyor (thinking) | placeholder | - |
| `assets/animals/tavsan/jumping.webp` | image | 1024x1024 | evet | zıplıyor (jumping) | placeholder | - |
| `assets/animals/tavsan/balancing.webp` | image | 1024x1024 | evet | denge (balancing) | placeholder | - |
| `assets/scenes/salon.webp` | image | 2400x1600 | hayır | arka plan | placeholder | - |
| `assets/scenes/kapi-dil.webp` | image | 768x1024 | hayır | oyun kapısı | placeholder | - |
| `assets/scenes/kapi-fen.webp` | image | 768x1024 | hayır | oyun kapısı | placeholder | - |
| `assets/scenes/kapi-mantik.webp` | image | 768x1024 | hayır | oyun kapısı | placeholder | - |
| `assets/scenes/kapi-yaraticilik.webp` | image | 768x1024 | hayır | oyun kapısı | placeholder | - |
| `assets/sounds/tavsan.mp3` | sound |  | hayır | gerçek tavşan kaydı | missing | - |
| `assets/music/salon.mp3` | music |  | hayır | arka plan müziği | missing | - |
| `assets/sounds/alkis.mp3` | sound |  | hayır | yumuşak alkış | missing | - |

## Hazır istemler

### `assets/animals/tavsan/idle.webp`

```
A young wild-type agouti European rabbit (brown-grey fur, cream belly, white fluffy tail, upright ears with dark tips), full body, three-quarter view facing front-left, centred, on a fully transparent background with no ground shadow, sitting calmly on all four paws, ears up, looking at the viewer, mouth closed. Style: warm storybook-documentary wildlife photograph. Anatomically accurate animal, detailed natural fur or feathers, soft golden late-afternoon light through tall windows, gentle rim light, soft shadows, shallow depth of field, natural slightly warm colours. Friendly, relaxed and calm expression with soft catchlights in the eyes; never scary, never uncanny, no human facial features, not cartoon, not 3D plastic, no clothing unless stated, no text, no logos, no watermark. Same individual animal in every pose of the set: same markings, colours and proportions; camera at the animal's eye level.
```

Not: Kabuk bunu nefes alma ve göz kırpma ile canlandırır.

### `assets/animals/tavsan/blink.webp`

```
A young wild-type agouti European rabbit (brown-grey fur, cream belly, white fluffy tail, upright ears with dark tips), full body, three-quarter view facing front-left, centred, on a fully transparent background with no ground shadow, exactly the same pose and framing as the idle image, eyes gently closed, everything else identical. Style: warm storybook-documentary wildlife photograph. Anatomically accurate animal, detailed natural fur or feathers, soft golden late-afternoon light through tall windows, gentle rim light, soft shadows, shallow depth of field, natural slightly warm colours. Friendly, relaxed and calm expression with soft catchlights in the eyes; never scary, never uncanny, no human facial features, not cartoon, not 3D plastic, no clothing unless stated, no text, no logos, no watermark. Same individual animal in every pose of the set: same markings, colours and proportions; camera at the animal's eye level.
```

Not: Idle ile piksel piksel aynı kadraj olmalı; göz kırpma için bir anlığına gösterilir.

### `assets/animals/tavsan/happy.webp`

```
A young wild-type agouti European rabbit (brown-grey fur, cream belly, white fluffy tail, upright ears with dark tips), full body, three-quarter view facing front-left, centred, on a fully transparent background with no ground shadow, sitting a little more upright, ears perked high, bright eyes, nose twitching, clearly content. Style: warm storybook-documentary wildlife photograph. Anatomically accurate animal, detailed natural fur or feathers, soft golden late-afternoon light through tall windows, gentle rim light, soft shadows, shallow depth of field, natural slightly warm colours. Friendly, relaxed and calm expression with soft catchlights in the eyes; never scary, never uncanny, no human facial features, not cartoon, not 3D plastic, no clothing unless stated, no text, no logos, no watermark. Same individual animal in every pose of the set: same markings, colours and proportions; camera at the animal's eye level.
```

### `assets/animals/tavsan/thinking.webp`

```
A young wild-type agouti European rabbit (brown-grey fur, cream belly, white fluffy tail, upright ears with dark tips), full body, three-quarter view facing front-left, centred, on a fully transparent background with no ground shadow, head tilted slightly to one side, one ear turned, curious attentive look, sitting still. Style: warm storybook-documentary wildlife photograph. Anatomically accurate animal, detailed natural fur or feathers, soft golden late-afternoon light through tall windows, gentle rim light, soft shadows, shallow depth of field, natural slightly warm colours. Friendly, relaxed and calm expression with soft catchlights in the eyes; never scary, never uncanny, no human facial features, not cartoon, not 3D plastic, no clothing unless stated, no text, no logos, no watermark. Same individual animal in every pose of the set: same markings, colours and proportions; camera at the animal's eye level.
```

Not: Yanlış sıralamada 'şaşkın' bakış için de kullanılır; asla üzgün ya da korkmuş görünmemeli.

### `assets/animals/tavsan/jumping.webp`

```
A young wild-type agouti European rabbit (brown-grey fur, cream belly, white fluffy tail, upright ears with dark tips), full body, three-quarter view facing front-left, centred, on a fully transparent background with no ground shadow, mid-air joyful hop (a 'binky'), body stretched, hind legs extended behind, front paws tucked, ears up, all paws off the ground. Style: warm storybook-documentary wildlife photograph. Anatomically accurate animal, detailed natural fur or feathers, soft golden late-afternoon light through tall windows, gentle rim light, soft shadows, shallow depth of field, natural slightly warm colours. Friendly, relaxed and calm expression with soft catchlights in the eyes; never scary, never uncanny, no human facial features, not cartoon, not 3D plastic, no clothing unless stated, no text, no logos, no watermark. Same individual animal in every pose of the set: same markings, colours and proportions; camera at the animal's eye level.
```

Not: Kabuk zıplamayı yukarı-aşağı hareket ve ezilip uzama ile ekler; görsel havadaki anı göstermeli.

### `assets/animals/tavsan/balancing.webp`

```
A young wild-type agouti European rabbit (brown-grey fur, cream belly, white fluffy tail, upright ears with dark tips), full body, three-quarter view facing front-left, centred, on a fully transparent background with no ground shadow, carefully standing with all four paws on a low padded wooden gymnastics balance beam (beam included in the image, cut off at both edges), focused calm expression. Style: warm storybook-documentary wildlife photograph. Anatomically accurate animal, detailed natural fur or feathers, soft golden late-afternoon light through tall windows, gentle rim light, soft shadows, shallow depth of field, natural slightly warm colours. Friendly, relaxed and calm expression with soft catchlights in the eyes; never scary, never uncanny, no human facial features, not cartoon, not 3D plastic, no clothing unless stated, no text, no logos, no watermark. Same individual animal in every pose of the set: same markings, colours and proportions; camera at the animal's eye level.
```

Not: Gerçek tavşan anatomisine uygun: tek ayak üstünde değil, dört pati alçak kirişte.

### `assets/scenes/salon.webp`

```
A sunlit children's gymnastics hall, wide landscape view at a 4-year-old's eye level: honey-coloured wooden floor, soft blue and peach foam mats, a low padded balance beam, a small trampoline, wall bars, tall windows with warm sunlight and gentle dust motes, plants in the corners; empty of people and animals, calm and tidy, lots of open floor space in the lower middle third for characters. Style: warm storybook-documentary wildlife photograph. Anatomically accurate animal, detailed natural fur or feathers, soft golden late-afternoon light through tall windows, gentle rim light, soft shadows, shallow depth of field, natural slightly warm colours. Friendly, relaxed and calm expression with soft catchlights in the eyes; never scary, never uncanny, no human facial features, not cartoon, not 3D plastic, no clothing unless stated, no text, no logos, no watermark. Same individual animal in every pose of the set: same markings, colours and proportions; camera at the animal's eye level.
```

Not: Karakterler üstüne yerleşir; orta-alt bölge boş kalmalı. Dikey ekranda ortadan kırpılır.

### `assets/scenes/kapi-dil.webp`

```
Portrait picture card: an arched wooden door in the gym hall, slightly open, a curious rabbit and a cat peeking out of it together. Clear single focal point, readable at small size. Style: warm storybook-documentary wildlife photograph. Anatomically accurate animal, detailed natural fur or feathers, soft golden late-afternoon light through tall windows, gentle rim light, soft shadows, shallow depth of field, natural slightly warm colours. Friendly, relaxed and calm expression with soft catchlights in the eyes; never scary, never uncanny, no human facial features, not cartoon, not 3D plastic, no clothing unless stated, no text, no logos, no watermark. Same individual animal in every pose of the set: same markings, colours and proportions; camera at the animal's eye level.
```

### `assets/scenes/kapi-fen.webp`

```
Portrait picture card: an arched wooden door opening onto a sunny meadow with a beehive, a pond and a forest edge, a bear cub and a bee visible. Clear single focal point, readable at small size. Style: warm storybook-documentary wildlife photograph. Anatomically accurate animal, detailed natural fur or feathers, soft golden late-afternoon light through tall windows, gentle rim light, soft shadows, shallow depth of field, natural slightly warm colours. Friendly, relaxed and calm expression with soft catchlights in the eyes; never scary, never uncanny, no human facial features, not cartoon, not 3D plastic, no clothing unless stated, no text, no logos, no watermark. Same individual animal in every pose of the set: same markings, colours and proportions; camera at the animal's eye level.
```

### `assets/scenes/kapi-mantik.webp`

```
Portrait picture card: an arched wooden door with three soft gymnastics mats of different sizes, colours and textures (striped, dotted, plain) stacked beside it, a monkey sitting on top. Clear single focal point, readable at small size. Style: warm storybook-documentary wildlife photograph. Anatomically accurate animal, detailed natural fur or feathers, soft golden late-afternoon light through tall windows, gentle rim light, soft shadows, shallow depth of field, natural slightly warm colours. Friendly, relaxed and calm expression with soft catchlights in the eyes; never scary, never uncanny, no human facial features, not cartoon, not 3D plastic, no clothing unless stated, no text, no logos, no watermark. Same individual animal in every pose of the set: same markings, colours and proportions; camera at the animal's eye level.
```

### `assets/scenes/kapi-yaraticilik.webp`

```
Portrait picture card: an arched wooden door framed by a small red theatre curtain and warm spotlights, a duckling standing on the little stage. Clear single focal point, readable at small size. Style: warm storybook-documentary wildlife photograph. Anatomically accurate animal, detailed natural fur or feathers, soft golden late-afternoon light through tall windows, gentle rim light, soft shadows, shallow depth of field, natural slightly warm colours. Friendly, relaxed and calm expression with soft catchlights in the eyes; never scary, never uncanny, no human facial features, not cartoon, not 3D plastic, no clothing unless stated, no text, no logos, no watermark. Same individual animal in every pose of the set: same markings, colours and proportions; camera at the animal's eye level.
```

### `assets/sounds/tavsan.mp3`

Gerçek, lisanslı bir tavşan kaydı (CC0 / CC BY): burun çekiştirme, hafif ayak vurma ya da havuç kemirme; 1-2 sn, gürültüsüz, -16 LUFS.

Not: Tavşanlar çoğunlukla sessizdir; Dil 1. seviyede (sesten hayvanı bul) tavşan sesli tur olarak kullanılmaz, sadece örnek sahnede efekt olur.

### `assets/music/salon.mp3`

Özgün ya da lisanslı (CC0/CC BY), sakin, akustik, 90-100 BPM, döngüye uygun 60-90 sn enstrümantal; ani ses yok. Konuşma sırasında oyun bunu yaklaşık %70 kısar.

### `assets/sounds/alkis.mp3`

Lisanslı, kısa (2-3 sn), yumuşak çocuk/aile alkışı; çığlık ve ıslık yok.
