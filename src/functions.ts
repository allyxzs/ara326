/**
 * ARA 326 — funções analíticas sobre os complexos.
 *
 * Uma função é analítica quando é derivável em todo ponto de um
 * domínio (satisfaz as equações de Cauchy-Riemann). As funções
 * abaixo estendem as clássicas do cálculo real para o plano
 * complexo: exp, log (ramo principal), potências, raízes, seno,
 * cosseno, polinômios e transformações de Möbius.
 */
import { Complex } from "./complex";

/** e^z = e^a·(cos b + i·sen b), para z = a + bi. */
export function exp(z: Complex): Complex {
    const r = Math.exp(z.re);
    return new Complex(r * Math.cos(z.im), r * Math.sin(z.im));
}

/**
 * Logaritmo no ramo principal: log z = ln|z| + i·arg(z), com
 * arg(z) em (−π, π]. O corte é o eixo real negativo. log(0) não
 * existe e lança erro.
 */
export function log(z: Complex): Complex {
    if (z.isZero()) {
        throw new Error("logaritmo de zero não existe");
    }
    return new Complex(Math.log(z.abs()), z.arg());
}

/**
 * Potência complexa: a^b = exp(b·log a). Para b real, é a
 * generalização natural de a^b; para b inteiro positivo, coincide
 * com a multiplicação repetida.
 */
export function pow(a: Complex, b: Complex): Complex {
    if (a.isZero()) {
        if (b.re > 0 && b.im === 0) return Complex.ZERO;
        throw new Error("0 elevado a expoente não positivo não existe");
    }
    return exp(log(a).mul(b));
}

/** Potência com expoente real (atalho de pow com b real). */
export function powReal(a: Complex, b: number): Complex {
    return pow(a, new Complex(b, 0));
}

/**
 * As n raízes n-ésimas de a: r·e^{i(θ + 2πk)/n}, k = 0..n−1,
 * onde r = |a|^{1/n} e θ = arg(a).
 */
export function roots(a: Complex, n: number): Complex[] {
    if (!Number.isInteger(n) || n < 1) {
        throw new Error("o índice da raiz deve ser um inteiro ≥ 1");
    }
    if (a.isZero()) return [Complex.ZERO];
    const r = Math.pow(a.abs(), 1 / n);
    const t0 = a.arg() / n;
    const out: Complex[] = [];
    for (let k = 0; k < n; k++) {
        out.push(Complex.fromPolar(r, t0 + (2 * Math.PI * k) / n));
    }
    return out;
}

/** sen z = sen a·cosh b + i·cos a·sinh b. */
export function sin(z: Complex): Complex {
    return new Complex(
        Math.sin(z.re) * Math.cosh(z.im),
        Math.cos(z.re) * Math.sinh(z.im),
    );
}

/** cos z = cos a·cosh b − i·sen a·sinh b. */
export function cos(z: Complex): Complex {
    return new Complex(
        Math.cos(z.re) * Math.cosh(z.im),
        -Math.sin(z.re) * Math.sinh(z.im),
    );
}

/**
 * Avalia um polinômio em z (método de Horner).
 * Coeficientes do maior grau ao termo constante:
 * [1, 0, 0, -1] é z³ − 1.
 */
export function polyEval(coeffs: Complex[], z: Complex): Complex {
    let acc = Complex.ZERO;
    for (const c of coeffs) {
        acc = acc.mul(z).add(c);
    }
    return acc;
}

/** Coeficientes da derivada do polinômio (mesma ordem). */
export function polyDerivative(coeffs: Complex[]): Complex[] {
    const n = coeffs.length - 1; // grau
    if (n < 1) return [Complex.ZERO];
    const out: Complex[] = [];
    for (let k = 0; k < n; k++) {
        out.push(coeffs[k].mul(new Complex(n - k, 0)));
    }
    return out;
}

/**
 * Transformação de Möbius: m(z) = (a·z + b)/(c·z + d), com
 * a·d − b·c ≠ 0. Leva círculos e retas em círculos e retas.
 */
export interface Mobius {
    a: Complex;
    b: Complex;
    c: Complex;
    d: Complex;
}

export function mobiusApply(m: Mobius, z: Complex): Complex {
    const num = m.a.mul(z).add(m.b);
    const den = m.c.mul(z).add(m.d);
    if (den.isZero()) {
        throw new Error("a transformação de Möbius leva este ponto ao infinito");
    }
    return num.div(den);
}

export function mobiusDet(m: Mobius): Complex {
    return m.a.mul(m.d).sub(m.b.mul(m.c));
}

/** Composição m1 ∘ m2 (aplica m2 primeiro, depois m1). */
export function mobiusCompose(m1: Mobius, m2: Mobius): Mobius {
    return {
        a: m1.a.mul(m2.a).add(m1.b.mul(m2.c)),
        b: m1.a.mul(m2.b).add(m1.b.mul(m2.d)),
        c: m1.c.mul(m2.a).add(m1.d.mul(m2.c)),
        d: m1.c.mul(m2.b).add(m1.d.mul(m2.d)),
    };
}

/** Inversa: troca a↔d, nega b e c, divide pelo determinante. */
export function mobiusInverse(m: Mobius): Mobius {
    const det = mobiusDet(m);
    if (det.isZero()) {
        throw new Error("transformação de Möbius degenerada (determinante zero)");
    }
    return {
        a: m.d.div(det),
        b: m.b.neg().div(det),
        c: m.c.neg().div(det),
        d: m.a.div(det),
    };
}

/**
 * Pontos fixos: resolve c·z² + (d−a)·z − b = 0.
 * Devolve 0, 1 ou 2 pontos (contando multiplicidade, 2 no caso
 * genérico; 1 quando c = 0; nenhum extra quando a função é a
 * identidade — caso que devolve [] por convenção).
 */
export function mobiusFixedPoints(m: Mobius): Complex[] {
    const { a, b, c, d } = m;
    if (c.isZero() && b.isZero() && a.eq(d)) {
        return []; // identidade: todo ponto é fixo
    }
    if (c.isZero()) {
        // (d − a)·z − b = 0
        return [b.div(a.sub(d))];
    }
    // Fórmula de Bhaskara em C: z = [−(d−a) ± √((d−a)² + 4bc)] / 2c
    const meio = d.sub(a);
    const disc = meio.mul(meio).add(new Complex(4, 0).mul(b).mul(c));
    const raiz = roots(disc, 2)[0];
    const doisC = new Complex(2, 0).mul(c);
    return [meio.neg().add(raiz).div(doisC), meio.neg().sub(raiz).div(doisC)];
}

/**
 * A Möbius clássica disco → semiplano: m(z) = i·(1+z)/(1−z).
 * Leva o disco unitário |z| < 1 no semiplano superior Im(w) > 0,
 * com m(0) = i, m(−1) = 0 e m(i) = −1.
 */
export const MOBIUS_DISCO_SEMIPLANO: Mobius = {
    a: Complex.I,
    b: Complex.I,
    c: new Complex(-1, 0),
    d: Complex.ONE,
};
