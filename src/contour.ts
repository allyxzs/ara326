/**
 * ARA 326 — integração de contorno.
 *
 * A integral de f ao longo de um caminho γ é
 *   ∮ f(z) dz = ∫ f(γ(t))·γ'(t) dt,  t de 0 a 1.
 * O cálculo numérico usa a regra de Simpson composta (n par de
 * subintervalos). Para funções analíticas em caminho fechado, o
 * teorema de Cauchy diz que a integral é zero; para 1/z ao redor
 * da origem, o teorema dos resíduos dá 2πi.
 */
import { Complex } from "./complex";

/** Um caminho no plano complexo, parametrizado por t ∈ [0, 1]. */
export interface Path {
    point(t: number): Complex;
    derivative(t: number): Complex;
}

/** Segmento de reta de z0 a z1: γ(t) = z0 + t·(z1 − z0). */
export function segment(z0: Complex, z1: Complex): Path {
    const delta = z1.sub(z0);
    return {
        point: (t: number) => z0.add(delta.mul(new Complex(t, 0))),
        derivative: () => delta,
    };
}

/** Círculo de centro c e raio r: γ(t) = c + r·e^{2πit}. */
export function circle(center: Complex, radius: number): Path {
    return {
        point: (t: number) => {
            const ang = 2 * Math.PI * t;
            return center.add(Complex.fromPolar(radius, ang));
        },
        derivative: (t: number) => {
            const ang = 2 * Math.PI * t;
            // γ'(t) = 2πi·r·e^{2πit}
            return Complex.fromPolar(2 * Math.PI * radius, ang + Math.PI / 2);
        },
    };
}

/** Poligonal pelos vértices dados (fecha voltando ao primeiro). */
export function polygon(vertices: Complex[]): Path {
    if (vertices.length < 2) {
        throw new Error("uma poligonal precisa de ao menos 2 vértices");
    }
    const fechado = [...vertices, vertices[0]];
    const n = fechado.length - 1;
    return {
        point: (t: number) => {
            const u = Math.min(Math.max(t, 0), 1) * n;
            const k = Math.min(Math.floor(u), n - 1);
            const frac = u - k;
            return segment(fechado[k], fechado[k + 1]).point(frac);
        },
        derivative: (t: number) => {
            const u = Math.min(Math.max(t, 0), 1) * n;
            const k = Math.min(Math.floor(u), n - 1);
            return fechado[k + 1].sub(fechado[k]).mul(new Complex(n, 0));
        },
    };
}

/**
 * Integral de contorno por Simpson composta.
 * n é o número de subintervalos (par; padrão 2000, o que dá erro
 * < 1e-6 no teste de 1/z ao redor do círculo unitário). Caminhos
 * com cantos (poligonais) têm saltos na derivada e precisam de
 * mais pontos: n = 20000 dá erro < 1e-3 no quadrado unitário.
 */
export function contourIntegral(
    f: (z: Complex) => Complex,
    path: Path,
    n = 2000,
): Complex {
    if (n < 2) {
        throw new Error("a integral precisa de ao menos 2 subintervalos");
    }
    if (n % 2 === 1) n += 1;
    const h = 1 / n;
    const g = (t: number): Complex => f(path.point(t)).mul(path.derivative(t));
    let acc = g(0).add(g(1));
    for (let k = 1; k < n; k++) {
        const peso = k % 2 === 1 ? 4 : 2;
        acc = acc.add(g(k * h).mul(new Complex(peso, 0)));
    }
    return acc.mul(new Complex(h / 3, 0));
}

/** Comprimento do caminho, por Simpson sobre |γ'(t)|. */
export function pathLength(path: Path, n = 1000): number {
    if (n % 2 === 1) n += 1;
    const h = 1 / n;
    let acc = path.derivative(0).abs() + path.derivative(1).abs();
    for (let k = 1; k < n; k++) {
        acc += (k % 2 === 1 ? 4 : 2) * path.derivative(k * h).abs();
    }
    return (acc * h) / 3;
}
