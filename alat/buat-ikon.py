"""alat/buat-ikon.py - Ikon aplikasi untuk komputer (Windows, Linux, ChromeOS): sudut melengkung, gradasi lembut, pojok
transparan. Sumber: img/logo.png. Hasil: img/ikon-192.png dan img/ikon-512.png (manifest.json, purpose "any").
HP tetap memakai img/icon-maskable.png yang dipotong sendiri oleh sistemnya.   python3 alat/buat-ikon.py"""
from PIL import Image, ImageChops, ImageDraw

N = 2048  # digambar besar lalu diperkecil supaya tepinya halus
TEPI, LENGKUNG = round(N * 0.045), 0.235
ATAS, BAWAH = (255, 255, 255), (205, 230, 217)

latar = Image.new("RGB", (N, N))
g = Image.linear_gradient("L").resize((N, N))
miring = ImageChops.blend(g, g.transpose(Image.Transpose.ROTATE_90), 0.3)
latar = Image.composite(Image.new("RGB", (N, N), BAWAH), Image.new("RGB", (N, N), ATAS), miring)
kotak = (TEPI, TEPI, N - TEPI, N - TEPI)
r = round((N - 2 * TEPI) * LENGKUNG)
topeng = Image.new("L", (N, N), 0)
ImageDraw.Draw(topeng).rounded_rectangle(kotak, r, fill=255)
hasil = Image.new("RGBA", (N, N), (*BAWAH, 0))
hasil.paste(latar, (0, 0), topeng)
# Garis tepi tipis supaya tetap terlihat di latar terang
garis = Image.new("RGBA", (N, N), (0, 0, 0, 0))
ImageDraw.Draw(garis).rounded_rectangle(kotak, r, outline=(31, 90, 67, 46), width=N // 170)
hasil = Image.alpha_composite(hasil, garis)
logo = Image.open("img/logo.png").convert("RGBA")
logo = logo.crop(logo.getbbox())
t = round(N * 0.74)
logo = logo.resize((round(logo.width * t / logo.height), t), Image.LANCZOS)
hasil.alpha_composite(logo, ((N - logo.width) // 2, (N - t) // 2))
for s in (192, 512):
    hasil.resize((s, s), Image.LANCZOS).save(f"img/ikon-{s}.png", optimize=True)
