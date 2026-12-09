/**
 * ARA 326 — números complexos.
 *
 * Um número complexo z = a + bi vive no plano: a é a parte real (eixo
 * horizontal) e b é a parte imaginária (eixo vertical). A classe abaixo
 * é imutável: `re` e `im` são `readonly` e toda operação devolve um
 * novo Complex, sem tocar no original. Isso evita mutação acidental
 * nos testes e nos algoritmos (Durand-Kerner, integrais, Möbius).
 */
export class Complex {
    readonly re: number;
    readonly im: number;

    constructor(re: number, im = 0) {
        this.re = re;
        this.im = im;
    }

    static readonly ZERO = new Complex(0, 0);
    static readonly ONE = new Complex(1, 0);
    static readonly I = new Complex(0, 1);

    /** Cria a partir da forma polar: r·(cos θ + i·sen θ). */
    static fromPolar(r: number, theta: number): Complex {
        return new Complex(r * Math.cos(theta), r * Math.sin(theta));
    }

    /**
     * Lê strings como "3+2i", "1-4i", "2i", "-i", "3", "3+i" ou
     * "0.5-2.25i" (espaços são ignorados). Lança erro se não reconhecer.
     */
    static parse(s: string): Complex {
        const t = s.replace(/\s+/g, "");
        if (t === "" ) {
            throw new Error(`não consegui ler o número complexo "${s}"`);
        }
        if (t === "i" || t === "+i") return Complex.I;
        if (t === "-i") return new Complex(0, -1);
        // Sem "i": número real puro.
        if (!t.includes("i")) {
            const re = Number(t);
            if (Number.isNaN(re)) {
                throw new Error(`não consegui ler o número complexo "${s}"`);
            }
            return new Complex(re, 0);
        }
        // Com "i": separa parte real e imaginária no último + ou -.
        if (!t.endsWith("i")) {
            throw new Error(`não consegui ler o número complexo "${s}"`);
        }
        const corpo = t.slice(0, -1); // tira o "i"
        let pos = -1;
        for (let k = corpo.length - 1; k > 0; k--) {
            if (corpo[k] === "+" || corpo[k] === "-") {
                pos = k;
                break;
            }
        }
        let re = 0;
        let imTxt: string;
        if (pos === -1) {
            imTxt = corpo; // só imaginário, ex.: "2", "-3", "" (o "i" puro)
        } else {
            re = Number(corpo.slice(0, pos));
            imTxt = corpo.slice(pos);
            if (Number.isNaN(re)) {
                throw new Error(`não consegui ler o número complexo "${s}"`);
            }
        }
        let im: number;
        if (imTxt === "" || imTxt === "+") im = 1;
        else if (imTxt === "-") im = -1;
        else {
            im = Number(imTxt);
            if (Number.isNaN(im)) {
                throw new Error(`não consegui ler o número complexo "${s}"`);
            }
        }
        return new Complex(re, im);
    }

    add(o: Complex): Complex {
        return new Complex(this.re + o.re, this.im + o.im);
    }

    sub(o: Complex): Complex {
        return new Complex(this.re - o.re, this.im - o.im);
    }

    mul(o: Complex): Complex {
        return new Complex(
            this.re * o.re - this.im * o.im,
            this.re * o.im + this.im * o.re,
        );
    }

    /** Divisão por zero lança erro (em C não existe 1/0). */
    div(o: Complex): Complex {
        const d = o.re * o.re + o.im * o.im;
        if (d === 0) {
            throw new Error("divisão por zero em números complexos");
        }
        return new Complex(
            (this.re * o.re + this.im * o.im) / d,
            (this.im * o.re - this.re * o.im) / d,
        );
    }

    neg(): Complex {
        return new Complex(-this.re, -this.im);
    }

    /** Conjugado: espelha no eixo real (a + bi ↦ a − bi). */
    conj(): Complex {
        return new Complex(this.re, -this.im);
    }

    /** Módulo |z| = √(a² + b²): a distância até a origem. */
    abs(): number {
        return Math.hypot(this.re, this.im);
    }

    /** Argumento principal, em (−π, π]: o ângulo com o eixo real. */
    arg(): number {
        return Math.atan2(this.im, this.re);
    }

    /** Igualdade aproximada (tol = 1e-12 por padrão). */
    eq(o: Complex, tol = 1e-12): boolean {
        return Math.abs(this.re - o.re) <= tol && Math.abs(this.im - o.im) <= tol;
    }

    isZero(tol = 1e-12): boolean {
        return this.abs() <= tol;
    }

    toString(): string {
        const r = (x: number): number => Math.round(x * 1e10) / 1e10;
        const rr = r(this.re);
        const ri = r(this.im);
        if (ri === 0) return String(rr);
        if (rr === 0) {
            if (ri === 1) return "i";
            if (ri === -1) return "-i";
            return `${ri}i`;
        }
        const sinal = ri > 0 ? "+" : "-";
        const parteIm = Math.abs(ri) === 1 ? "i" : `${Math.abs(ri)}i`;
        return `${rr}${sinal}${parteIm}`;
    }
}
