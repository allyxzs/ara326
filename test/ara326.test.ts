/**
 * ARA 326 — testes (node:test, sem frameworks).
 * Rode com: npm test
 */
import { execFile } from "node:child_process";
import * as path from "node:path";
import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { Complex } from "../src/complex";
import { exp, log, pow, powReal, roots, sin, cos, polyEval, polyDerivative, mobiusApply, mobiusCompose, mobiusInverse, mobiusFixedPoints, MOBIUS_DISCO_SEMIPLANO } from "../src/functions";
import { segment, circle, polygon, contourIntegral, pathLength } from "../src/contour";
import { durandKernerReal } from "../src/roots";
import { colorOf, domainColoringSvg, hslToRgb } from "../src/coloring";
import { start } from "../src/web";
import type { Server } from "node:http";

const TAU = 2 * Math.PI;

function perto(a: number, b: number, tol: number): boolean {
    return Math.abs(a - b) <= tol;
}

// ---------- Números complexos ----------

describe("Complex", () => {
    test("soma: (3+2i) + (1-4i) = 4-2i", () => {
        const r = new Complex(3, 2).add(new Complex(1, -4));
        assert.ok(r.eq(new Complex(4, -2)));
    });
    test("subtração: (3+2i) - (1-4i) = 2+6i", () => {
        assert.ok(new Complex(3, 2).sub(new Complex(1, -4)).eq(new Complex(2, 6)));
    });
    test("multiplicação: (1+i)(1-i) = 2", () => {
        assert.ok(new Complex(1, 1).mul(new Complex(1, -1)).eq(new Complex(2, 0)));
    });
    test("multiplicação: i² = -1", () => {
        assert.ok(Complex.I.mul(Complex.I).eq(new Complex(-1, 0)));
    });
    test("divisão: (3+2i)/(1-i) = 0.5+2.5i", () => {
        assert.ok(new Complex(3, 2).div(new Complex(1, -1)).eq(new Complex(0.5, 2.5)));
    });
    test("divisão por zero lança erro", () => {
        assert.throws(() => new Complex(1, 1).div(Complex.ZERO), /divisão por zero/);
    });
    test("conjugado espelha no eixo real", () => {
        assert.ok(new Complex(3, 2).conj().eq(new Complex(3, -2)));
    });
    test("módulo: |3+4i| = 5", () => {
        assert.ok(perto(new Complex(3, 4).abs(), 5, 1e-12));
    });
    test("argumento: arg(1) = 0, arg(i) = π/2, arg(-1) = π", () => {
        assert.ok(perto(Complex.ONE.arg(), 0, 1e-12));
        assert.ok(perto(Complex.I.arg(), Math.PI / 2, 1e-12));
        assert.ok(perto(new Complex(-1, 0).arg(), Math.PI, 1e-12));
    });
    test("forma polar: 1+i = √2·e^{iπ/4}", () => {
        const z = Complex.fromPolar(Math.SQRT2, Math.PI / 4);
        assert.ok(z.eq(new Complex(1, 1)));
    });
    test("parse: 3+2i, 1-4i, 2i, -i, 3, 3+i, 3-i", () => {
        assert.ok(Complex.parse("3+2i").eq(new Complex(3, 2)));
        assert.ok(Complex.parse("1-4i").eq(new Complex(1, -4)));
        assert.ok(Complex.parse("2i").eq(new Complex(0, 2)));
        assert.ok(Complex.parse("-i").eq(new Complex(0, -1)));
        assert.ok(Complex.parse("3").eq(new Complex(3, 0)));
        assert.ok(Complex.parse("3+i").eq(new Complex(3, 1)));
        assert.ok(Complex.parse("3-i").eq(new Complex(3, -1)));
        assert.ok(Complex.parse(" 0.5 - 2.25i ").eq(new Complex(0.5, -2.25)));
    });
    test("parse inválido lança erro", () => {
        assert.throws(() => Complex.parse("banana"), /não consegui ler/);
        assert.throws(() => Complex.parse(""), /não consegui ler/);
    });
    test("toString: 3+2i, 1-4i, i, -i, 5", () => {
        assert.equal(new Complex(3, 2).toString(), "3+2i");
        assert.equal(new Complex(1, -4).toString(), "1-4i");
        assert.equal(Complex.I.toString(), "i");
        assert.equal(new Complex(0, -1).toString(), "-i");
        assert.equal(new Complex(5, 0).toString(), "5");
    });
    test("imutabilidade: a soma não muda os operandos", () => {
        const a = new Complex(3, 2);
        const b = new Complex(1, -4);
        a.add(b);
        assert.ok(a.eq(new Complex(3, 2)));
        assert.ok(b.eq(new Complex(1, -4)));
    });
    test("igualdade aproximada com tolerância", () => {
        assert.ok(new Complex(1, 1).eq(new Complex(1 + 1e-13, 1)));
        assert.ok(!new Complex(1, 1).eq(new Complex(1.001, 1)));
    });
});

// ---------- Funções analíticas ----------

describe("funções analíticas", () => {
    test("exp(0) = 1", () => {
        assert.ok(exp(Complex.ZERO).eq(Complex.ONE));
    });
    test("a identidade de Euler: e^{iπ} = −1 (erro < 1e-12)", () => {
        const r = exp(new Complex(0, Math.PI));
        assert.ok(perto(r.re, -1, 1e-12));
        assert.ok(perto(r.im, 0, 1e-12));
    });
    test("exp(1) = e", () => {
        assert.ok(perto(exp(Complex.ONE).re, Math.E, 1e-12));
    });
    test("log(1) = 0", () => {
        assert.ok(log(Complex.ONE).eq(Complex.ZERO));
    });
    test("log(−1) = iπ (ramo principal)", () => {
        assert.ok(log(new Complex(-1, 0)).eq(new Complex(0, Math.PI)));
    });
    test("log(e) = 1", () => {
        assert.ok(perto(log(new Complex(Math.E, 0)).re, 1, 1e-12));
    });
    test("log(0) lança erro", () => {
        assert.throws(() => log(Complex.ZERO), /zero/);
    });
    test("potência: i² = −1", () => {
        assert.ok(pow(Complex.I, new Complex(2, 0)).eq(new Complex(-1, 0)));
    });
    test("potência real: 2^0.5 = √2", () => {
        assert.ok(perto(powReal(new Complex(2, 0), 0.5).re, Math.SQRT2, 1e-12));
    });
    test("raízes cúbicas de 1: cada uma ao cubo é 1", () => {
        const rs = roots(Complex.ONE, 3);
        assert.equal(rs.length, 3);
        for (const r of rs) {
            assert.ok(powReal(r, 3).eq(Complex.ONE, 1e-9));
        }
    });
    test("raízes quartas de 16 incluem 2 e 2i", () => {
        const rs = roots(new Complex(16, 0), 4);
        assert.equal(rs.length, 4);
        assert.ok(rs.some((r) => r.eq(new Complex(2, 0), 1e-9)));
        assert.ok(rs.some((r) => r.eq(new Complex(0, 2), 1e-9)));
    });
    test("sen(0) = 0 e cos(0) = 1", () => {
        assert.ok(sin(Complex.ZERO).eq(Complex.ZERO));
        assert.ok(cos(Complex.ZERO).eq(Complex.ONE));
    });
    test("sen(i) = i·senh(1)", () => {
        assert.ok(perto(sin(Complex.I).im, Math.sinh(1), 1e-12));
        assert.ok(perto(sin(Complex.I).re, 0, 1e-12));
    });
    test("sen²z + cos²z = 1 para z = 1+i", () => {
        const z = new Complex(1, 1);
        const s = sin(z).mul(sin(z)).add(cos(z).mul(cos(z)));
        assert.ok(s.eq(Complex.ONE, 1e-12));
    });
    test("polinômio: z³−1 avaliado em 1 é 0", () => {
        const c = [new Complex(1, 0), Complex.ZERO, Complex.ZERO, new Complex(-1, 0)];
        assert.ok(polyEval(c, Complex.ONE).eq(Complex.ZERO));
    });
    test("derivada de z³−1 é 3z²", () => {
        const c = [new Complex(1, 0), Complex.ZERO, Complex.ZERO, new Complex(-1, 0)];
        const d = polyDerivative(c);
        assert.equal(d.length, 3);
        assert.ok(d[0].eq(new Complex(3, 0)));
        assert.ok(d[1].eq(Complex.ZERO));
        assert.ok(d[2].eq(Complex.ZERO));
    });
    test("Möbius disco→semiplano: m(0) = i, m(−1) = 0, m(i) = −1", () => {
        const m = MOBIUS_DISCO_SEMIPLANO;
        assert.ok(mobiusApply(m, Complex.ZERO).eq(Complex.I, 1e-12));
        assert.ok(mobiusApply(m, new Complex(-1, 0)).eq(Complex.ZERO, 1e-12));
        assert.ok(mobiusApply(m, Complex.I).eq(new Complex(-1, 0), 1e-12));
    });
    test("Möbius inversa desfaz a aplicação", () => {
        const m = MOBIUS_DISCO_SEMIPLANO;
        const inv = mobiusInverse(m);
        const z = new Complex(0.3, -0.4);
        assert.ok(mobiusApply(inv, mobiusApply(m, z)).eq(z, 1e-9));
    });
    test("Möbius composta com a inversa é a identidade", () => {
        const m = MOBIUS_DISCO_SEMIPLANO;
        const id = mobiusCompose(mobiusInverse(m), m);
        const z = new Complex(0.2, 0.5);
        assert.ok(mobiusApply(id, z).eq(z, 1e-9));
    });
    test("ponto fixo de m(z) = 2z é só o 0", () => {
        const m = { a: new Complex(2, 0), b: Complex.ZERO, c: Complex.ZERO, d: Complex.ONE };
        const fixos = mobiusFixedPoints(m);
        assert.equal(fixos.length, 1);
        assert.ok(fixos[0].eq(Complex.ZERO));
    });
    test("Möbius leva ponto ao infinito lança erro", () => {
        assert.throws(
            () => mobiusApply(MOBIUS_DISCO_SEMIPLANO, Complex.ONE),
            /infinito/,
        );
    });
});

// ---------- Integração de contorno ----------

describe("integração de contorno", () => {
    test("∮ 1/z dz ao redor do círculo unitário = 2πi (erro < 1e-6)", () => {
        const v = contourIntegral((z) => Complex.ONE.div(z), circle(Complex.ZERO, 1));
        assert.ok(perto(v.re, 0, 1e-6));
        assert.ok(perto(v.im, TAU, 1e-6));
    });
    test("∮ e^z dz em caminho fechado ≈ 0 (Cauchy)", () => {
        const v = contourIntegral(exp, circle(Complex.ZERO, 1));
        assert.ok(v.abs() < 1e-9);
    });
    test("∮ z dz em caminho fechado ≈ 0", () => {
        const v = contourIntegral((z) => z, circle(Complex.ZERO, 1));
        assert.ok(v.abs() < 1e-9);
    });
    test("∫ 1 dz de 0 a 1+i é 1+i", () => {
        const v = contourIntegral(() => Complex.ONE, segment(Complex.ZERO, new Complex(1, 1)));
        assert.ok(v.eq(new Complex(1, 1), 1e-9));
    });
    test("∫ z dz de 0 a 1 é 1/2", () => {
        const v = contourIntegral((z) => z, segment(Complex.ZERO, Complex.ONE));
        assert.ok(perto(v.re, 0.5, 1e-9));
        assert.ok(perto(v.im, 0, 1e-9));
    });
    test("comprimento do círculo unitário é 2π", () => {
        assert.ok(perto(pathLength(circle(Complex.ZERO, 1)), TAU, 1e-9));
    });
    test("∮ 1/z dz ao redor de um quadrado ≈ 2πi", () => {
        const q = polygon([
            new Complex(1, 1), new Complex(-1, 1),
            new Complex(-1, -1), new Complex(1, -1),
        ]);
        // Poligonal tem cantos (saltos na derivada): Simpson precisa de
        // mais pontos do que num círculo suave — n = 20000 dá erro < 1e-3.
        const v = contourIntegral((z) => Complex.ONE.div(z), q, 20000);
        assert.ok(perto(v.re, 0, 1e-3));
        assert.ok(perto(v.im, TAU, 1e-3));
    });
});

// ---------- Raízes (Durand-Kerner) ----------

describe("Durand-Kerner", () => {
    test("z³ − 1: raízes 1, (−1+i√3)/2, (−1−i√3)/2", () => {
        const r = durandKernerReal([1, 0, 0, -1]);
        assert.ok(r.converged);
        const esperado = [
            new Complex(1, 0),
            new Complex(-0.5, Math.sqrt(3) / 2),
            new Complex(-0.5, -Math.sqrt(3) / 2),
        ];
        assert.equal(r.roots.length, 3);
        for (const e of esperado) {
            assert.ok(r.roots.some((z) => z.eq(e, 1e-8)), `falta a raiz ${e}`);
        }
        for (const z of r.roots) {
            const p = z.mul(z).mul(z).sub(Complex.ONE);
            assert.ok(p.abs() < 1e-9);
        }
    });
    test("grau 4: raízes 1, 2, 1+i, 1−i", () => {
        const r = durandKernerReal([1, -5, 10, -10, 4]);
        assert.ok(r.converged);
        const esperado = [
            new Complex(1, 0), new Complex(2, 0),
            new Complex(1, 1), new Complex(1, -1),
        ];
        for (const e of esperado) {
            assert.ok(r.roots.some((z) => z.eq(e, 1e-8)), `falta a raiz ${e}`);
        }
    });
    test("z² + 1: raízes i e −i", () => {
        const r = durandKernerReal([1, 0, 1]);
        assert.ok(r.converged);
        assert.ok(r.roots.some((z) => z.eq(Complex.I, 1e-8)));
        assert.ok(r.roots.some((z) => z.eq(new Complex(0, -1), 1e-8)));
    });
    test("linear z − 3: raiz 3", () => {
        const r = durandKernerReal([1, -3]);
        assert.ok(r.converged);
        assert.ok(r.roots[0].eq(new Complex(3, 0), 1e-9));
    });
    test("relata iterações e convergência", () => {
        const r = durandKernerReal([1, 0, 0, -1]);
        assert.ok(r.iterations > 0 && r.iterations < 1000);
        assert.ok(r.maxCorrection < 1e-12);
    });
});

// ---------- Coloração de domínio ----------

describe("coloração de domínio", () => {
    test("hslToRgb: vermelho puro e branco", () => {
        assert.deepEqual(hslToRgb(0, 1, 0.5), [255, 0, 0]);
        assert.deepEqual(hslToRgb(0, 0, 1), [255, 255, 255]);
    });
    test("colorOf(0) é preto", () => {
        assert.deepEqual(colorOf(Complex.ZERO), [0, 0, 0]);
    });
    test("colorOf(1) é avermelhado (matiz 0)", () => {
        const [r, g, b] = colorOf(Complex.ONE);
        assert.ok(r > g && r > b);
    });
    test("SVG gerado contém <svg> e cols×rows retângulos", () => {
        const svg = domainColoringSvg((z) => z.mul(z), {
            xmin: -2, xmax: 2, ymin: -2, ymax: 2,
            cols: 8, rows: 6, width: 120, height: 90,
        });
        assert.ok(svg.includes("<svg"));
        assert.ok(svg.includes("</svg>"));
        assert.equal((svg.match(/<rect/g) ?? []).length, 8 * 6 + 1); // + fundo
    });
    test("SVG com título inclui o título", () => {
        const svg = domainColoringSvg((z) => z, {
            xmin: -1, xmax: 1, ymin: -1, ymax: 1,
            cols: 2, rows: 2, width: 40, height: 40, title: "f(z) = z",
        });
        assert.ok(svg.includes("f(z) = z"));
    });
});

// ---------- Web ----------

describe("web", () => {
    let server: Server;
    let base = "";
    before(async () => {
        server = start(0);
        await new Promise<void>((resolve) => server.once("listening", resolve));
        const addr = server.address();
        if (typeof addr !== "object" || addr === null) throw new Error("servidor não subiu");
        base = `http://127.0.0.1:${addr.port}`;
    });
    after(() => {
        server.close();
    });

    test("GET / retorna 200 com a página em pt-BR", async () => {
        const r = await fetch(`${base}/`);
        assert.equal(r.status, 200);
        const texto = await r.text();
        assert.ok(texto.includes("ARA 326"));
        assert.ok(texto.includes("Análise Complexa"));
    });
    test("GET /api/complexo soma 3+2i e 1-4i", async () => {
        const r = await fetch(`${base}/api/complexo?op=soma&a=3%2B2i&b=1-4i`);
        assert.equal(r.status, 200);
        const j = await r.json() as { re: number; im: number };
        assert.ok(perto(j.re, 4, 1e-9));
        assert.ok(perto(j.im, -2, 1e-9));
    });
    test("GET /api/complexo exp de iπ ≈ −1", async () => {
        const r = await fetch(`${base}/api/complexo?op=exp&a=0%2B3.141592653589793i`);
        assert.equal(r.status, 200);
        const j = await r.json() as { re: number; im: number };
        assert.ok(perto(j.re, -1, 1e-9));
    });
    test("GET /api/complexo sem parâmetro retorna 400", async () => {
        const r = await fetch(`${base}/api/complexo?op=soma&a=1`);
        assert.equal(r.status, 400);
    });
    test("GET /api/complexo com número inválido retorna 400", async () => {
        const r = await fetch(`${base}/api/complexo?op=soma&a=banana&b=1`);
        assert.equal(r.status, 400);
    });
    test("GET /api/integral 1/z no círculo retorna 2πi", async () => {
        const r = await fetch(`${base}/api/integral?f=1%2Fz&caminho=circulo`);
        assert.equal(r.status, 200);
        const j = await r.json() as { re: number; im: number };
        assert.ok(perto(j.im, TAU, 1e-6));
    });
    test("GET /api/raizes de z³−1 retorna 3 raízes", async () => {
        const r = await fetch(`${base}/api/raizes?polinomio=1,0,0,-1`);
        assert.equal(r.status, 200);
        const j = await r.json() as { raizes: { re: number; im: number }[]; convergiu: boolean };
        assert.equal(j.raizes.length, 3);
        assert.ok(j.convergiu === true);
    });
    test("GET /api/coloring.svg retorna SVG", async () => {
        const r = await fetch(`${base}/api/coloring.svg?f=z2`);
        assert.equal(r.status, 200);
        assert.ok((r.headers.get("content-type") ?? "").includes("image/svg+xml"));
        const texto = await r.text();
        assert.ok(texto.includes("<svg"));
    });
    test("GET em rota desconhecida retorna 404", async () => {
        const r = await fetch(`${base}/rota-que-nao-existe`);
        assert.equal(r.status, 404);
    });
    test("POST retorna 405", async () => {
        const r = await fetch(`${base}/`, { method: "POST" });
        assert.equal(r.status, 405);
    });
});

// ---------- CLI ----------

describe("CLI", () => {
    const cli = path.join(__dirname, "..", "src", "cli.js");
    function rodar(args: string[]): Promise<{ code: number; out: string; err: string }> {
        return new Promise((resolve) => {
            execFile("node", [cli, ...args], (erro, stdout, stderr) => {
                resolve({ code: erro ? (erro.code as number) : 0, out: stdout, err: stderr });
            });
        });
    }
    test("--version imprime ARA 326 1.0.0", async () => {
        const r = await rodar(["--version"]);
        assert.equal(r.code, 0);
        assert.equal(r.out.trim(), "ARA 326 1.0.0");
    });
    test("demo roda e mostra e^{iπ} = −1", async () => {
        const r = await rodar(["demo"]);
        assert.equal(r.code, 0);
        assert.ok(r.out.includes("ARA 326"));
        assert.ok(r.out.includes("2πi") || r.out.includes("2π"));
    });
    test("soma 3+2i 1-4i imprime 4-2i", async () => {
        const r = await rodar(["soma", "3+2i", "1-4i"]);
        assert.equal(r.code, 0);
        assert.ok(r.out.includes("4-2i"));
    });
    test("raizes 1,0,0,-1 imprime 3 raízes", async () => {
        const r = await rodar(["raizes", "1,0,0,-1"]);
        assert.equal(r.code, 0);
        assert.ok(r.out.includes("z = 1"));
    });
    test("comando desconhecido sai com código 1", async () => {
        const r = await rodar(["banana"]);
        assert.equal(r.code, 1);
        assert.ok(r.err.includes("desconhecido"));
    });
    test("soma sem argumentos sai com código 1", async () => {
        const r = await rodar(["soma", "1"]);
        assert.equal(r.code, 1);
    });
});
