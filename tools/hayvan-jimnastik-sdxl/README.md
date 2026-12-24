# Hayvan Jimnastik Okulu görselleri (SDXL-Turbo)

Oyundaki bütün görseller bu klasördeki betiklerle, buluttaki işlemcide (GPU'suz) Stability AI'ın açık modeli
**SDXL-Turbo** ile üretildi. Powered by Stability AI. Model lisansı: Stability AI Community License
(https://huggingface.co/stabilityai/sdxl-turbo/blob/main/LICENSE.md); çıktılar bize aittir.

Akış (venv'de torch, diffusers, rembg[cpu] kurulu; bf16 gerekir, fp32 16 GB belleğe sığmaz):
1. `jobs1.py`, `jobs4.py` aday iş listeleri yazar; `gen.py jobs.json` adayları üretir (512 px, ~10 sn/resim).
2. Adaylar gözle seçilir: `picks.json` (hayvanların ana pozu), `final_a.json`, `final_b.json` (her dosya için seçilen aday).
3. Diğer pozlar ana pozdan img2img ile (`jobs3.py`), zıplama ayrıca metinden (`jobs6.json`).
4. `final.py final_x.json` büyütür, hafifçe yeniden işler (img2img 0.3), saydam olanların arka planını rembg (isnet) ile siler, webp yazar.
5. Minderler `mats.py` ile kesilir; kırmızı minderin gri yüzeyi `recol.py` ile kırmızıya boyandı (model kırmızı yüzey vermedi).

Bilinen sınırlar: göz kırpma karesi üretilemedi (oyundan çıkarıldı); mutlu ve düşünüyor pozları ana poza çok yakın;
bazı denge pozlarında kiriş kesimle silindi.
