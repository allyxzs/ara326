/**
 * ARA 326 — coloração de domínio.
 *
 * Para "ver" uma função f, pintamos cada ponto z do plano com a
 * cor do valor w = f(z):
 *   - o argumento de w vira o MATIZ (vermelho em 0, verde em 2π/3,
 *     azul em 4π/3, como um arco-íris ao redor da origem);
 *   - o módulo de w vira o BRILHO, em escala logarítmica: cada
 *     vez que |w| dobra, o brilho percorre um ciclo, desenhando
 *     anéis ao redor dos zeros e polos;
 *   - linhas escuras marcam |w| = 1, 2, 4, 8… e os argumentos
 *     múltiplos de 30°, como uma grade de referência.
 * Zeros aparecem como centros de arco-íris; polos, como centros
 * de arco-íris invertidos.
 */
import { Complex } from "./complex";

export type RGB = [number, number, number];

/** Conversão HSL → RGB (h em graus, s e l em [0, 1]). */
export function hslToRgb(h: number, s: number, l: number): RGB {
    const c = (1 - Math.abs(2 * l - 1)) * s;
    const hp = ((h % 360) + 360) % 360 / 60;
    const x = c * (1 - Math.abs((hp % 2) - 1));
    let r = 0, g = 0, b = 0;
    if (hp < 1) { r = c; g = x; }
    else if (hp < 2) { r = x; g = c; }
    else if (hp < 3) { g = c; b = x; }
    else if (hp < 4) { g = x; b = c; }
    else if (hp < 5) { r = x; b = c; }
    else { r = c; b = x; }
    const m = l - c / 2;
    return [
        Math.round((r + m) * 255),
        Math.round((g + m) * 255),
        Math.round((b + m) * 255),
    ];
}

/**
 * Cor de um valor w do plano complexo.
 * w = 0 é preto (o "centro" de todo zero).
 */
export function colorOf(w: Complex): RGB {
    if (w.isZero()) return [0, 0, 0];
    const arg = w.arg(); // (−π, π]
    // Matiz: arg 0 → vermelho (0°), 2π/3 → verde (120°), 4π/3 → azul (240°).
    const hue = ((((arg % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI)) * 360;
    const log2m = Math.log2(w.abs());
    const frac = ((log2m % 1) + 1) % 1; // posição no ciclo de brilho
    let light = 0.42 + 0.28 * frac;
    // Grade: escurece perto de |w| = 2^k e de arg múltiplo de 30°.
    const pertoAnel = frac < 0.05 || frac > 0.95;
    const graus = ((arg * 180) / Math.PI + 360) % 30;
    const pertoRaio = graus < 1.5 || graus > 28.5;
    if (pertoAnel || pertoRaio) light *= 0.7;
    return hslToRgb(hue, 0.85, Math.min(0.95, light));
}

export function rgbCss(c: RGB): string {
    return `rgb(${c[0]},${c[1]},${c[2]})`;
}

export interface ColoringOptions {
    xmin: number;
    xmax: number;
    ymin: number;
    ymax: number;
    cols: number;
    rows: number;
    width: number;
    height: number;
    title?: string;
}

/**
 * Gera o SVG da coloração de domínio de f na região dada.
 * Uma linha por retângulo (multi-linha, fácil de conferir).
 */
export function domainColoringSvg(
    f: (z: Complex) => Complex,
    opts: ColoringOptions,
): string {
    const { xmin, xmax, ymin, ymax, cols, rows, width, height } = opts;
    const cw = width / cols;
    const ch = height / rows;
    const linhas: string[] = [];
    linhas.push(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`,
    );
    linhas.push(`<rect width="${width}" height="${height}" fill="#000000"/>`);
    for (let j = 0; j < rows; j++) {
        const y = ymax - ((j + 0.5) / rows) * (ymax - ymin);
        for (let i = 0; i < cols; i++) {
            const x = xmin + ((i + 0.5) / cols) * (xmax - xmin);
            const cor = rgbCss(colorOf(f(new Complex(x, y))));
            const px = (i * cw).toFixed(2);
            const py = (j * ch).toFixed(2);
            linhas.push(
                `<rect x="${px}" y="${py}" width="${cw.toFixed(2)}" height="${ch.toFixed(2)}" fill="${cor}"/>`,
            );
        }
    }
    if (opts.title) {
        linhas.push(
            `<text x="${width / 2}" y="22" font-family="sans-serif" font-size="15" text-anchor="middle" fill="#ffffff">${opts.title}</text>`,
        );
    }
    linhas.push("</svg>");
    return linhas.join("\n") + "\n";
}
