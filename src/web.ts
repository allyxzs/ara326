/**
 * ARA 326 — servidor web (módulo `http` nativo, sem dependências).
 *
 * Rotas:
 *   GET /                    página em pt-BR
 *   GET /api/complexo        operações com complexos (?op=&a=&b=)
 *   GET /api/coloring.svg    coloração de domínio em SVG (?f=z2|exp|inv)
 *   GET /api/integral        integral de contorno (?f=&caminho=)
 *   GET /api/raizes          raízes de polinômio (?polinomio=1,0,0,-1)
 * Parâmetro ausente/inválido → 400; rota desconhecida → 404;
 * método diferente de GET → 405.
 */
import * as http from "http";
import { Complex } from "./complex";
import { exp, log } from "./functions";
import { circle, contourIntegral, segment } from "./contour";
import { durandKernerReal } from "./roots";
import { domainColoringSvg } from "./coloring";

function json(res: http.ServerResponse, status: number, obj: unknown): void {
    const corpo = JSON.stringify(obj);
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
    res.end(corpo);
}

function erro(res: http.ServerResponse, status: number, mensagem: string): void {
    json(res, status, { erro: mensagem });
}

function lerComplexo(q: URLSearchParams, nome: string): Complex {
    const v = q.get(nome);
    if (v === null) {
        throw new Error(`falta o parâmetro "${nome}"`);
    }
    try {
        return Complex.parse(v);
    } catch {
        throw new Error(`o parâmetro "${nome}" não é um número complexo válido: "${v}"`);
    }
}

function lerNumero(q: URLSearchParams, nome: string, padrao: number): number {
    const v = q.get(nome);
    if (v === null) return padrao;
    const n = Number(v);
    if (Number.isNaN(n)) {
        throw new Error(`o parâmetro "${nome}" não é um número válido: "${v}"`);
    }
    return n;
}

function complexoJson(z: Complex): { re: number; im: number; texto: string } {
    return { re: z.re, im: z.im, texto: z.toString() };
}

const PAGINA = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>ARA 326 — Análise Complexa</title>
<style>
body { font-family: sans-serif; max-width: 760px; margin: 2em auto; padding: 0 1em; color: #222; }
h1 { color: #1f3a93; } code { background: #eef; padding: 0 4px; }
img { max-width: 100%; border: 1px solid #ccc; }
table { border-collapse: collapse; } td, th { border: 1px solid #ccc; padding: 4px 8px; text-align: left; }
</style>
</head>
<body>
<h1>ARA 326 — Análise Complexa</h1>
<p><em>"Onde os números ganham uma segunda dimensão."</em></p>
<p>Um número complexo z = a + bi vive no plano: a parte real no eixo
horizontal, a imaginária no vertical. Aqui você explora funções
analíticas, integrais de contorno, raízes de polinômios e a
coloração de domínio — a técnica que pinta o plano com as cores
de f(z).</p>
<h2>Coloração de domínio de f(z) = z²</h2>
<p>Cada ponto z é pintado com a cor de z²: o matiz é o argumento,
o brilho é o módulo (em escala logarítmica). O zero, no centro,
é o ponto onde todas as cores se encontram.</p>
<img src="/api/coloring.svg?f=z2" alt="Coloração de domínio de z ao quadrado">
<h2>API JSON</h2>
<table>
<tr><th>Rota</th><th>Exemplo</th></tr>
<tr><td><code>/api/complexo</code></td><td><code>?op=soma&amp;a=3+2i&amp;b=1-4i</code> — ops: soma, sub, mult, div, exp, log, conj, modulo, argumento</td></tr>
<tr><td><code>/api/integral</code></td><td><code>?f=1/z&amp;caminho=circulo</code> — f: 1/z, z, exp, z2; caminho: circulo, segmento</td></tr>
<tr><td><code>/api/raizes</code></td><td><code>?polinomio=1,0,0,-1</code> — raízes de z³ − 1</td></tr>
<tr><td><code>/api/coloring.svg</code></td><td><code>?f=exp</code> — f: z2, exp, inv</td></tr>
</table>
<h2>Exemplos para testar</h2>
<ul>
<li><a href="/api/complexo?op=exp&amp;a=0+3.141592653589793i">e^{iπ} = −1</a></li>
<li><a href="/api/integral?f=1/z&amp;caminho=circulo">∮ 1/z dz = 2πi</a></li>
<li><a href="/api/raizes?polinomio=1,0,0,-1">raízes de z³ − 1</a></li>
</ul>
<p>Feito por allyxzs — ARA 326 1.0.0.</p>
</body>
</html>
`;

function rotaComplexo(q: URLSearchParams, res: http.ServerResponse): void {
    const op = q.get("op");
    if (op === null) throw new Error('falta o parâmetro "op" (soma, sub, mult, div, exp, log, conj, modulo, argumento)');
    const a = lerComplexo(q, "a");
    switch (op) {
        case "soma": {
            const b = lerComplexo(q, "b");
            json(res, 200, complexoJson(a.add(b)));
            return;
        }
        case "sub": {
            const b = lerComplexo(q, "b");
            json(res, 200, complexoJson(a.sub(b)));
            return;
        }
        case "mult": {
            const b = lerComplexo(q, "b");
            json(res, 200, complexoJson(a.mul(b)));
            return;
        }
        case "div": {
            const b = lerComplexo(q, "b");
            json(res, 200, complexoJson(a.div(b)));
            return;
        }
        case "exp":
            json(res, 200, complexoJson(exp(a)));
            return;
        case "log":
            json(res, 200, complexoJson(log(a)));
            return;
        case "conj":
            json(res, 200, complexoJson(a.conj()));
            return;
        case "modulo":
            json(res, 200, { modulo: a.abs() });
            return;
        case "argumento":
            json(res, 200, { argumento: a.arg() });
            return;
        default:
            throw new Error(`operação desconhecida: "${op}"`);
    }
}

function funcaoPorNome(nome: string | null): (z: Complex) => Complex {
    switch (nome) {
        case "1/z":
            return (z) => Complex.ONE.div(z);
        case "z":
            return (z) => z;
        case "exp":
            return exp;
        case "z2":
            return (z) => z.mul(z);
        default:
            throw new Error('parâmetro "f" inválido (use 1/z, z, exp ou z2)');
    }
}

function rotaIntegral(q: URLSearchParams, res: http.ServerResponse): void {
    const f = funcaoPorNome(q.get("f"));
    const caminho = q.get("caminho");
    if (caminho === "circulo") {
        const centro = q.get("centro") === null ? Complex.ZERO : lerComplexo(q, "centro");
        const raio = lerNumero(q, "raio", 1);
        if (raio <= 0) throw new Error('o parâmetro "raio" deve ser positivo');
        const valor = contourIntegral(f, circle(centro, raio));
        json(res, 200, complexoJson(valor));
        return;
    }
    if (caminho === "segmento") {
        const z0 = lerComplexo(q, "z0");
        const z1 = lerComplexo(q, "z1");
        const valor = contourIntegral(f, segment(z0, z1));
        json(res, 200, complexoJson(valor));
        return;
    }
    throw new Error('parâmetro "caminho" inválido (use circulo ou segmento)');
}

function rotaRaizes(q: URLSearchParams, res: http.ServerResponse): void {
    const v = q.get("polinomio");
    if (v === null) {
        throw new Error('falta o parâmetro "polinomio" (ex.: 1,0,0,-1 para z³ − 1)');
    }
    const partes = v.split(",").map((p) => p.trim());
    if (partes.length < 2 || partes.some((p) => p === "" || Number.isNaN(Number(p)))) {
        throw new Error(`o parâmetro "polinomio" deve ser uma lista de coeficientes separados por vírgula: "${v}"`);
    }
    const coeffs = partes.map((p) => Number(p));
    const r = durandKernerReal(coeffs);
    json(res, 200, {
        raizes: r.roots.map((z) => complexoJson(z)),
        iteracoes: r.iterations,
        convergiu: r.converged,
    });
}

function rotaColoring(q: URLSearchParams, res: http.ServerResponse): void {
    const nome = q.get("f") ?? "z2";
    let f: (z: Complex) => Complex;
    let titulo: string;
    switch (nome) {
        case "z2":
            f = (z) => z.mul(z);
            titulo = "f(z) = z²";
            break;
        case "exp":
            f = exp;
            titulo = "f(z) = e^z";
            break;
        case "inv":
            f = (z) => Complex.ONE.div(z);
            titulo = "f(z) = 1/z";
            break;
        default:
            throw new Error('parâmetro "f" inválido (use z2, exp ou inv)');
    }
    const svg = domainColoringSvg(f, {
        xmin: -2, xmax: 2, ymin: -2, ymax: 2,
        cols: 48, rows: 48, width: 480, height: 480, title: titulo,
    });
    res.writeHead(200, { "Content-Type": "image/svg+xml; charset=utf-8" });
    res.end(svg);
}

export function handleRequest(req: http.IncomingMessage, res: http.ServerResponse): void {
    try {
        if (req.method !== "GET") {
            erro(res, 405, "só o método GET é aceito");
            return;
        }
        const url = new URL(req.url ?? "/", "http://127.0.0.1");
        const rota = url.pathname;
        const q = url.searchParams;
        if (rota === "/") {
            res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
            res.end(PAGINA);
            return;
        }
        if (rota === "/api/complexo") { rotaComplexo(q, res); return; }
        if (rota === "/api/integral") { rotaIntegral(q, res); return; }
        if (rota === "/api/raizes") { rotaRaizes(q, res); return; }
        if (rota === "/api/coloring.svg") { rotaColoring(q, res); return; }
        erro(res, 404, `rota desconhecida: "${rota}"`);
    } catch (e) {
        erro(res, 400, e instanceof Error ? e.message : "parâmetro inválido");
    }
}

export function start(port: number): http.Server {
    const server = http.createServer(handleRequest);
    server.listen(port, "127.0.0.1");
    return server;
}
