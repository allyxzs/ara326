#!/usr/bin/env python3
"""Gera os assets do ARA 326 com PIL + numpy.

Replica a coloração de domínio do src/coloring.ts:
- matiz = argumento de w (vermelho em 0, verde em 2π/3, azul em 4π/3);
- brilho = módulo de w em escala logarítmica (anéis a cada dobra);
- linhas escuras em |w| = 2^k e em argumentos múltiplos de 30°.

- assets/demo.gif: 8 quadros de f(z) = z² + c, com c = 0,4·e^{iθ}
  girando (480x320).
- assets/print.png: coloração de domínio de exp(z), re ∈ [-2, 2],
  im ∈ [-π, π] (820x560).

Uso: python3 tools/make_gifs.py
"""

import math
import os

import numpy as np
from PIL import Image

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(BASE, "assets")


def hsl_para_rgb(h, s, l):
    """HSL (h em graus, s e l em [0, 1]) -> RGB uint8, vetorizado."""
    h = np.mod(h, 360.0)
    c = (1.0 - np.abs(2.0 * l - 1.0)) * s
    hp = h / 60.0
    x = c * (1.0 - np.abs(np.mod(hp, 2.0) - 1.0))
    r = np.zeros_like(h)
    g = np.zeros_like(h)
    b = np.zeros_like(h)
    m0 = hp < 1
    r[m0], g[m0] = c[m0], x[m0]
    m1 = (hp >= 1) & (hp < 2)
    r[m1], g[m1] = x[m1], c[m1]
    m2 = (hp >= 2) & (hp < 3)
    g[m2], b[m2] = c[m2], x[m2]
    m3 = (hp >= 3) & (hp < 4)
    g[m3], b[m3] = x[m3], c[m3]
    m4 = (hp >= 4) & (hp < 5)
    r[m4], b[m4] = x[m4], c[m4]
    m5 = hp >= 5
    r[m5], b[m5] = c[m5], x[m5]
    m = l - c / 2.0
    rgb = np.stack([r + m, g + m, b + m], axis=-1)
    return (np.clip(rgb, 0.0, 1.0) * 255).astype(np.uint8)


def colorir(w):
    """w: array complexo -> imagem RGB (mesma regra do coloring.ts)."""
    modulo = np.abs(w)
    arg = np.angle(w)
    matiz = np.mod(arg, 2.0 * math.pi) / (2.0 * math.pi) * 360.0
    log2m = np.log2(np.where(modulo == 0, 1.0, modulo))
    frac = np.mod(log2m, 1.0)
    luz = 0.42 + 0.28 * frac
    perto_anel = (frac < 0.05) | (frac > 0.95)
    graus = np.mod(np.degrees(arg) + 360.0, 30.0)
    perto_raio = (graus < 1.5) | (graus > 28.5)
    luz = np.where(perto_anel | perto_raio, luz * 0.7, luz)
    luz = np.clip(luz, 0.0, 0.95)
    rgb = hsl_para_rgb(matiz, 0.85, luz)
    rgb[modulo == 0] = [0, 0, 0]
    return rgb


def grade(xmin, xmax, ymin, ymax, largura, altura):
    """Plano complexo amostrado: array (altura, largura) de complexos."""
    xs = np.linspace(xmin, xmax, largura)
    ys = np.linspace(ymax, ymin, altura)  # y cresce para baixo na imagem
    xx, yy = np.meshgrid(xs, ys)
    return xx + 1j * yy


def main():
    os.makedirs(ASSETS, exist_ok=True)

    # demo.gif: f(z) = z² + c, c girando no círculo |c| = 0,4.
    z = grade(-2, 2, -2, 2, 120, 80)
    quadros = []
    for k in range(8):
        theta = 2 * math.pi * k / 8
        c = 0.4 * complex(math.cos(theta), math.sin(theta))
        img = Image.fromarray(colorir(z * z + c)).resize((480, 320), Image.NEAREST)
        quadros.append(img)
    gif_path = os.path.join(ASSETS, "demo.gif")
    quadros[0].save(
        gif_path, save_all=True, append_images=quadros[1:], duration=400, loop=0
    )
    print("demo.gif:", os.path.getsize(gif_path), "bytes")
  
    # print.png: coloração de domínio de exp(z).
    zp = grade(-2, 2, -math.pi, math.pi, 820, 560)
    img = Image.fromarray(colorir(np.exp(zp)))
    png_path = os.path.join(ASSETS, "print.png")
    img.save(png_path)
    print("print.png:", os.path.getsize(png_path), "bytes")


if __name__ == "__main__":
    main()
