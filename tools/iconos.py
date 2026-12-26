# Iconos a partir de un dibujo cuadrado de 1024 px o más, sin transparencia: python3 tools/iconos.py dibujo.png   (necesita Pillow)
# El dibujo importante, dentro del 80 % central: los móviles recortan los bordes.
import sys; from pathlib import Path; from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); assert im.width == im.height, 'Tiene que ser cuadrado'; out = Path(__file__).parent.parent / 'icons'
for n, s in [('icono-32', 32), ('icono-180', 180), ('icono-192', 192), ('icono-512', 512), ('icono-mascara-512', 512)]: im.resize((s, s), Image.LANCZOS).save(out / f'{n}.png', optimize=True)
