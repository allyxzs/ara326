/**
 * ARA 326 — raízes de polinômios pelo método de Durand-Kerner.
 *
 * Dadas as n raízes z₁…zₙ de um polinômio mônico, vale
 *   P(z) = ∏ (z − zₖ).
 * O método itera todas as raízes ao mesmo tempo:
 *   zₖ ← zₖ − P(zₖ) / ∏_{j≠k} (zₖ − zⱼ).
 * As raízes começam em pontos distintos do círculo unitário
 * (potências de 0,4 + 0,9i) e a iteração para quando a maior
 * correção fica abaixo de tol (padrão 1e-12) ou após maxIter
 * (padrão 1000) iterações.
 */
import { Complex } from "./complex";
import { polyEval } from "./functions";

export interface DurandKernerResult {
    roots: Complex[];
    iterations: number;
    converged: boolean;
    maxCorrection: number;
}

export function durandKerner(
    coeffs: Complex[],
    tol = 1e-12,
    maxIter = 1000,
): DurandKernerResult {
    const grau = coeffs.length - 1;
    if (grau < 1) {
        throw new Error("o polinômio precisa de grau ≥ 1");
    }
    const lider = coeffs[0];
    if (lider.isZero()) {
        throw new Error("o coeficiente líder não pode ser zero");
    }
    // Normaliza para mônico (dividir por aₙ não muda as raízes).
    const mono = coeffs.map((c) => c.div(lider));
    const n = grau;
    const semente = new Complex(0.4, 0.9);
    const raizes: Complex[] = [];
    let pot = Complex.ONE;
    for (let k = 0; k < n; k++) {
        raizes.push(pot);
        pot = pot.mul(semente);
    }
    let maxCorrecao = Infinity;
    let iter = 0;
    for (iter = 0; iter < maxIter; iter++) {
        maxCorrecao = 0;
        const novas: Complex[] = [];
        for (let k = 0; k < n; k++) {
            const zk = raizes[k];
            let den = Complex.ONE;
            for (let j = 0; j < n; j++) {
                if (j !== k) den = den.mul(zk.sub(raizes[j]));
            }
            const delta = polyEval(mono, zk).div(den);
            maxCorrecao = Math.max(maxCorrecao, delta.abs());
            novas.push(zk.sub(delta));
        }
        for (let k = 0; k < n; k++) raizes[k] = novas[k];
        if (maxCorrecao < tol) {
            return { roots: raizes, iterations: iter + 1, converged: true, maxCorrection: maxCorrecao };
        }
    }
    return { roots: raizes, iterations: maxIter, converged: false, maxCorrection: maxCorrecao };
}

/** Atalho para polinômios de coeficientes reais. */
export function durandKernerReal(
    coeffs: number[],
    tol = 1e-12,
    maxIter = 1000,
): DurandKernerResult {
    return durandKerner(coeffs.map((c) => new Complex(c, 0)), tol, maxIter);
}
