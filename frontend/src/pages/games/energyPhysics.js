

export const LARGURA = 1000
export const RAIO_POKEMON = 26
export const RAIO_PISTA = 6.5
export const DISTANCIA_CONTATO = RAIO_POKEMON + RAIO_PISTA
export const ESCALA_PX_METRO = 30
export const ALTURA_REFERENCIA = 394
export const PASSO = 1 / 600 

export const LIMITES_EDITOR = {
    xMin: 60, xMax: 940, yMin: 80, yMax: 340,
    espaco: 70, minPontos: 2, maxPontos: 8,
    raioMinimo: 40
}

const limitar = (v, min, max) => Math.min(Math.max(v, min), max)

export function curvaPorPontos(pontos) {
    const n = pontos.length
    const inclinacoes = []

    for (let i = 0; i < n - 1; i++) {
        inclinacoes.push((pontos[i + 1].y - pontos[i].y) / (pontos[i + 1].x - pontos[i].x))
    }

    const tangentes = pontos.map((_, i) => {
        if (i === 0) return inclinacoes[0]
        if (i === n - 1) return inclinacoes[n - 2]

        const a = inclinacoes[i - 1]
        const b = inclinacoes[i]

        return a * b <= 0 ? 0 : (2 * a * b) / (a + b)
    })

    return pontos.slice(0, -1).map((p, i) => {
        const q = pontos[i + 1]
        const terco = (q.x - p.x) / 3

        return [
            [p.x, p.y],
            [p.x + terco, p.y + tangentes[i] * terco],
            [q.x - terco, q.y - tangentes[i + 1] * terco],
            [q.x, q.y]
        ]
    })
}

function caminhoSVG(segmentos) {
    return segmentos.reduce(
        (d, [, a, b, c]) => `${d} C ${a[0]} ${a[1]} ${b[0]} ${b[1]} ${c[0]} ${c[1]}`,
        `M ${segmentos[0][0][0]} ${segmentos[0][0][1]}`
    )
}

function pontoBezier(s, t, k) {
    const u = 1 - t
    return u * u * u * s[0][k] + 3 * u * u * t * s[1][k] +
        3 * u * t * t * s[2][k] + t * t * t * s[3][k]
}

export function criarPista(segmentos) {
    const linha = []
    const centro = []
    let raioMinimo = Infinity

    segmentos.forEach((seg, indice) => {
        const AMOSTRAS = 300

        for (let i = indice === 0 ? 0 : 1; i <= AMOSTRAS; i++) {
            const t = i / AMOSTRAS
            const u = 1 - t
            const derivada = (k) =>
                3 * u * u * (seg[1][k] - seg[0][k]) +
                6 * u * t * (seg[2][k] - seg[1][k]) +
                3 * t * t * (seg[3][k] - seg[2][k])
            const segunda = (k) =>
                6 * u * (seg[2][k] - 2 * seg[1][k] + seg[0][k]) +
                6 * t * (seg[3][k] - 2 * seg[2][k] + seg[1][k])

            const dx = derivada(0)
            const dy = derivada(1)
            const modulo = Math.hypot(dx, dy) || 1
            const x = pontoBezier(seg, t, 0)
            const y = pontoBezier(seg, t, 1)

            const curvatura = -(dx * segunda(1) - dy * segunda(0)) / modulo ** 3
            if (curvatura > 0) raioMinimo = Math.min(raioMinimo, 1 / curvatura)

            linha.push({ x, y })
            centro.push({
                x: x + (dy / modulo) * DISTANCIA_CONTATO,
                y: y - (dx / modulo) * DISTANCIA_CONTATO
            })
        }
    })

    const percurso = [0]
    const direcoes = []

    for (let i = 1; i < centro.length; i++) {
        const dx = centro[i].x - centro[i - 1].x
        const dy = centro[i].y - centro[i - 1].y
        const d = Math.hypot(dx, dy)

        percurso.push(percurso[i - 1] + d)
        direcoes.push(d > 1e-9 ? Math.atan2(dy, dx) : direcoes[i - 2] ?? 0)
    }

    return {
        caminho: caminhoSVG(segmentos),
        linha,
        centro,
        percurso,
        direcoes,
        comprimento: percurso[percurso.length - 1],
        raioMinimo
    }
}

export function validarPontos(pontos) {
    const L = LIMITES_EDITOR

    if (pontos.length < L.minPontos || pontos.length > L.maxPontos) {
        return `A pista precisa ter de ${L.minPontos} a ${L.maxPontos} pontos.`
    }

    const fora = pontos.some((p) =>
        p.x < L.xMin || p.x > L.xMax || p.y < L.yMin || p.y > L.yMax)

    if (fora) return "Há um ponto fora da área permitida."

    if (pontos.some((p, i) => i > 0 && p.x - pontos[i - 1].x < L.espaco)) {
        return "Os pontos estão próximos demais."
    }

    if (criarPista(curvaPorPontos(pontos)).raioMinimo < L.raioMinimo) {
        return "Essa curva ficaria fechada demais para o Pokémon."
    }

    return null
}

export function pontoDoCentro(pista, s) {
    const { centro, percurso, direcoes } = pista
    const alvo = limitar(s, 0, pista.comprimento)
    let baixo = 0
    let alto = percurso.length - 1

    while (alto - baixo > 1) {
        const meio = (baixo + alto) >> 1
        if (percurso[meio] <= alvo) baixo = meio
        else alto = meio
    }

    const trecho = percurso[alto] - percurso[baixo]
    const f = trecho > 0 ? (alvo - percurso[baixo]) / trecho : 0

    const anterior = direcoes[Math.max(0, baixo - 3)]
    const posterior = direcoes[Math.min(direcoes.length - 1, baixo + 3)]
    const janela =
        percurso[Math.min(percurso.length - 1, baixo + 4)] -
        percurso[Math.max(0, baixo - 2)]
    const giro = Math.atan2(Math.sin(posterior - anterior), Math.cos(posterior - anterior))
    const angulo = direcoes[Math.min(direcoes.length - 1, baixo)]

    return {
        x: centro[baixo].x + (centro[alto].x - centro[baixo].x) * f,
        y: centro[baixo].y + (centro[alto].y - centro[baixo].y) * f,
        tx: Math.cos(angulo),
        ty: Math.sin(angulo),
        curvatura: janela > 0 ? -giro / janela : 0
    }
}

function maisProximoNaLinha(pista, x, y) {
    let melhor = { distancia: Infinity }
    const { linha } = pista

    for (let i = 1; i < linha.length; i++) {
        const a = linha[i - 1]
        const dx = linha[i].x - a.x
        const dy = linha[i].y - a.y
        const t = limitar(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1)
        const distancia = Math.hypot(x - a.x - dx * t, y - a.y - dy * t)

        if (distancia < melhor.distancia) {
            melhor = { distancia, x: a.x + dx * t, y: a.y + dy * t }
        }
    }

    return melhor
}

function percursoMaisProximo(pista, x, y) {
    let indice = 0
    let menor = Infinity

    pista.centro.forEach((p, i) => {
        const d = (p.x - x) ** 2 + (p.y - y) ** 2
        if (d < menor) {
            menor = d
            indice = i
        }
    })

    return pista.percurso[indice]
}

export function ajustarPosicao(pista, x, y) {
    const posicao = {
        x: limitar(x, RAIO_POKEMON, LARGURA - RAIO_POKEMON),
        y: limitar(y, RAIO_POKEMON, ALTURA_REFERENCIA)
    }

    if (maisProximoNaLinha(pista, posicao.x, posicao.y).distancia >= DISTANCIA_CONTATO) {
        return posicao
    }

    const p = pontoDoCentro(pista, percursoMaisProximo(pista, posicao.x, posicao.y))
    return { x: p.x, y: p.y }
}

export function posicaoInicial(pista) {
    const p = pontoDoCentro(pista, 28)
    return { x: p.x, y: p.y }
}

export function criarEstado({ x, y }) {
    return { x, y, vx: 0, vy: 0, omega: 0, angulo: 0, contato: false, s: 0, parado: false }
}

export function calcularEnergias(estado, massa, gravidade, energiaInicial = null) {
    const altura = Math.max(0, (ALTURA_REFERENCIA - estado.y) / ESCALA_PX_METRO)
    const velocidade = Math.hypot(estado.vx, estado.vy) / ESCALA_PX_METRO
    const raio = RAIO_POKEMON / ESCALA_PX_METRO

    const potencial = massa * gravidade * altura
    const cinetica = 0.5 * massa * velocidade ** 2 + 0.2 * massa * (raio * estado.omega) ** 2
    const termica = energiaInicial === null
        ? 0
        : Math.max(0, energiaInicial - potencial - cinetica)

    return { potencial, cinetica, termica }
}


function passoNaPista(e, pista, gravidade, friccao, dt) {
    const g = gravidade * ESCALA_PX_METRO
    const p = pontoDoCentro(pista, e.s)
    const v = e.vx * p.tx + e.vy * p.ty

    const normal = g * p.tx + v * v * p.curvatura

    if (normal < 0) {
        return { ...e, contato: false }
    }

    const aGravidade = (5 / 7) * g * p.ty
    const aResistencia = friccao * normal
    let novaV

    if (Math.abs(v) < 0.5 && Math.abs(aGravidade) <= aResistencia + 1e-6) {
        novaV = 0
    } else {
        const sentido = Math.abs(v) < 0.5 ? Math.sign(aGravidade) : Math.sign(v)
        novaV = v + (aGravidade - sentido * aResistencia) * dt

        if (friccao > 0 && v * novaV < 0) novaV = 0
    }

    const s = e.s + novaV * dt
    const saiu = s < 0 || s > pista.comprimento
    const q = pontoDoCentro(pista, s)
    const sobra = s - limitar(s, 0, pista.comprimento)

    return {
        ...e,
        s,
        x: q.x + q.tx * sobra,
        y: q.y + q.ty * sobra,
        vx: q.tx * novaV,
        vy: q.ty * novaV,
        omega: novaV / RAIO_POKEMON,
        contato: !saiu,
        parado: !saiu && novaV === 0 && Math.abs((5 / 7) * g * q.ty) <= friccao * g * q.tx + 1e-6
    }
}

function passoNoAr(e, pista, gravidade, dt) {
    const g = gravidade * ESCALA_PX_METRO
    let { vx, omega } = e
    let vy = e.vy + g * dt
    let x = e.x + vx * dt
    let y = e.y + e.vy * dt + 0.5 * g * dt * dt

    const toque = maisProximoNaLinha(pista, x, y)

    if (toque.distancia < DISTANCIA_CONTATO - 0.02 && toque.distancia > 0) {
        const nx = (x - toque.x) / toque.distancia
        const ny = (y - toque.y) / toque.distancia
        const vNormal = vx * nx + vy * ny

        if (vNormal < 0) {
            const limiteEnergia = 0.5 * (vx * vx + vy * vy) + 0.2 * (RAIO_POKEMON * omega) ** 2 - g * y
            x = toque.x + nx * DISTANCIA_CONTATO
            y = toque.y + ny * DISTANCIA_CONTATO
            vx -= vNormal * nx
            vy -= vNormal * ny

            const porCima = ny < 0 && toque.x > pista.linha[0].x + 0.5 &&
                toque.x < pista.linha[pista.linha.length - 1].x - 0.5

            if (porCima) {
                const s = percursoMaisProximo(pista, x, y)
                const p = pontoDoCentro(pista, s)
                const antes = vx * p.tx + vy * p.ty
                let v = (5 * antes + 2 * RAIO_POKEMON * omega) / 7

                const maximo = (10 / 7) * Math.max(0, limiteEnergia + g * p.y)
                if (v * v > maximo) v = Math.sign(v) * Math.sqrt(maximo)

                return {
                    ...e, s, x: p.x, y: p.y,
                    vx: p.tx * v, vy: p.ty * v,
                    omega: v / RAIO_POKEMON, contato: true
                }
            }
        }
    }

    if (x < RAIO_POKEMON || x > LARGURA - RAIO_POKEMON) {
        x = limitar(x, RAIO_POKEMON, LARGURA - RAIO_POKEMON)
        vx = 0
    }

    if (y >= ALTURA_REFERENCIA) {
        return { ...e, x, y: ALTURA_REFERENCIA, vx: 0, vy: 0, omega: 0, contato: false, parado: true }
    }

    return { ...e, x, y, vx, vy, omega }
}

export function avancar(estado, pista, gravidade, friccao, dt = PASSO) {
    const novo = estado.contato
        ? passoNaPista(estado, pista, gravidade, friccao, dt)
        : passoNoAr(estado, pista, gravidade, dt)

    novo.angulo = estado.angulo + novo.omega * dt

    return novo
}