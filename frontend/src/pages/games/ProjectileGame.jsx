import { useState, useEffect } from "react"
import Header from "../../components/header"
import Comments from "../../components/Comments"
import caterpie from "../../assets/caterpie.png"
import pidgey from "../../assets/pidgey.png"
import articuno from "../../assets/articuno.png"
import swellow from "../../assets/swellow.png"
import growlithe from "../../assets/growlithe.png"
import psyduck from "../../assets/psyduck.png"
import pokeball from "../../assets/pokeball.png"
import Footer from "../../components/Footer"

const SPRITES_TERRESTRES = [
    { nome: "Caterpie", imagem: caterpie, escala: 1 },
    { nome: "Growlithe", imagem: growlithe, escala: 1 },
    { nome: "Psyduck", imagem: psyduck, escala: 1 }
]

const SPRITES_AEREOS = [
    { nome: "Pidgey", imagem: pidgey, escala: 1 },
    { nome: "Articuno", imagem: articuno, escala: 1 },
    { nome: "Swellow", imagem: swellow, escala: 1 }
]

const CHANCE_VOADOR = 0.2

const MARGEM_TERRESTRE = {
    x: [520, 790]
}

const MARGEM_AEREA = {
    x: [450, 760],
    y: [160, 300]
}

const LIMITES = {
    angulo: { min: 5, max: 90 },
    velocidade: { min: 5, max: 30 },
    gravidade: { min: 5, max: 20 }
}

const GRAVIDADE_PADRAO = 10
const FOLGA_VELOCIDADE = 0.5
const TENTATIVAS_SORTEIO = 50

const LARGURA = 1000
const ALTURA = 420
const CHAO = ALTURA - 8
const RAIO_BOLA = 22
const RAIO_POKEMON = 31
const INICIO_X = 80
const INICIO_Y = CHAO - RAIO_BOLA
const ESCALA = 8
const DURACAO_PREVIA = 1.8
const PASSO_COLISAO = 1 / 240
const GIRO_BOLA = 720
const BOLA_PARADA = { x: INICIO_X, y: INICIO_Y, rotacao: 0 }

const DURACAO_ABSORCAO = 0.8
const INICIO_ESTRELAS = 0.7
const DURACAO_ESTRELAS = 0.9
const DURACAO_EFEITO = INICIO_ESTRELAS + DURACAO_ESTRELAS
const ESTRELAS = [
    { angulo: -170, distancia: 75, tamanho: 9 },
    { angulo: -143, distancia: 100, tamanho: 13 },
    { angulo: -116, distancia: 80, tamanho: 10 },
    { angulo: -90, distancia: 115, tamanho: 15 },
    { angulo: -64, distancia: 80, tamanho: 10 },
    { angulo: -37, distancia: 100, tamanho: 13 },
    { angulo: -10, distancia: 75, tamanho: 9 }
]
const PONTOS_ESTRELA = Array.from({ length: 10 }, (_, i) => {
    const raio = i % 2 === 0 ? 1 : 0.45
    const angulo = (i * Math.PI) / 5 - Math.PI / 2

    return `${Math.cos(angulo) * raio},${Math.sin(angulo) * raio}`
}).join(" ")

const limitar = (valor) => Math.min(1, Math.max(0, valor))
const suavizar = (p) => p * p * (3 - 2 * p)
const desacelerar = (p) => 1 - (1 - p) ** 3

const sortearEntre = ([minimo, maximo]) =>
    minimo + Math.random() * (maximo - minimo)

function velocidadeMinima(x, y) {
    const distancia = (x - INICIO_X) / ESCALA
    const altura = (INICIO_Y - y) / ESCALA

    return Math.sqrt(GRAVIDADE_PADRAO * (altura + Math.hypot(distancia, altura)))
}

function sortearPosicao(voador, raio) {
    const margem = voador ? MARGEM_AEREA : MARGEM_TERRESTRE
    const limite = LIMITES.velocidade.max - FOLGA_VELOCIDADE

    for (let tentativa = 0; tentativa < TENTATIVAS_SORTEIO; tentativa++) {
        const x = sortearEntre(margem.x)
        const y = voador ? sortearEntre(margem.y) : CHAO - raio

        if (velocidadeMinima(x, y) <= limite) return { x, y }
    }

    return { x: margem.x[0], y: voador ? margem.y[1] : CHAO - raio }
}

function sortearPokemon(anterior) {
    const voador = Math.random() < CHANCE_VOADOR
    const lista = voador ? SPRITES_AEREOS : SPRITES_TERRESTRES
    const opcoes = lista.length > 1
        ? lista.filter((item) => item.nome !== anterior?.sprite?.nome)
        : lista
    const sprite = opcoes[Math.floor(Math.random() * opcoes.length)] ?? null
    const raio = RAIO_POKEMON * (sprite?.escala ?? 1)

    return {
        id: Math.random(),
        tipo: voador ? "voador" : "terrestre",
        sprite,
        raio,
        ...sortearPosicao(voador, raio)
    }
}

function posicaoNoTempo({ angulo, velocidade, gravidade }, t) {
    const theta = (angulo * Math.PI) / 180

    return {
        x: INICIO_X + velocidade * Math.cos(theta) * t * ESCALA,
        y: INICIO_Y - (velocidade * Math.sin(theta) * t - (gravidade * t * t) / 2) * ESCALA
    }
}

function bolaNoTempo(parametros, t) {
    return { ...posicaoNoTempo(parametros, t), rotacao: GIRO_BOLA * t }
}

function tempoDeVoo({ angulo, velocidade, gravidade }) {
    return (2 * velocidade * Math.sin((angulo * Math.PI) / 180)) / gravidade
}

function calcularAlcance(parametros) {
    return parametros.velocidade * Math.cos((parametros.angulo * Math.PI) / 180) * tempoDeVoo(parametros)
}

function calcularAlturaMaxima({ angulo, velocidade, gravidade }) {
    return (velocidade * Math.sin((angulo * Math.PI) / 180)) ** 2 / (2 * gravidade)
}

const formatarMetros = (valor) =>
    `${valor.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} m`

function calcularPrevia(parametros) {
    const duracao = Math.min(DURACAO_PREVIA, tempoDeVoo(parametros))

    return Array.from({ length: 36 }, (_, i) => {
        const { x, y } = posicaoNoTempo(parametros, (i / 35) * duracao)
        return `${x},${y}`
    }).join(" ")
}

function useTempoDoEfeito(ativo) {
    const [tempo, setTempo] = useState(0)

    useEffect(() => {
        if (!ativo) return

        let inicioTempo = null
        let frameId

        function atualizar(timestamp) {
            if (inicioTempo === null) inicioTempo = timestamp

            const decorrido = Math.min((timestamp - inicioTempo) / 1000, DURACAO_EFEITO)
            setTempo(decorrido)

            if (decorrido < DURACAO_EFEITO) frameId = requestAnimationFrame(atualizar)
        }

        frameId = requestAnimationFrame(atualizar)

        return () => {
            cancelAnimationFrame(frameId)
            setTempo(0)
        }
    }, [ativo])

    return ativo ? tempo : 0
}

function Estrelas({ origem, progresso }) {
    if (progresso <= 0 || progresso >= 1) return null

    const avanco = desacelerar(progresso)

    return (
        <g data-testid="estrelas" transform={`translate(${origem.x}, ${origem.y})`} aria-hidden="true">
            {ESTRELAS.map((estrela) => {
                const theta = (estrela.angulo * Math.PI) / 180
                const x = Math.cos(theta) * estrela.distancia * avanco
                const y = Math.sin(theta) * estrela.distancia * avanco + 45 * progresso ** 2
                const tamanho = estrela.tamanho * (1 - 0.5 * progresso)

                return (
                    <polygon
                        key={estrela.angulo}
                        points={PONTOS_ESTRELA}
                        transform={`translate(${x}, ${y}) rotate(${360 * progresso}) scale(${tamanho})`}
                        fill="#FFE600"
                        stroke="#B45309"
                        strokeWidth="2"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                        opacity={limitar((1 - progresso) / 0.35)}
                    />
                )
            })}
        </g>
    )
}

function AlvoPokemon({ pokemon, absorcao, destino }) {
    const [falhou, setFalhou] = useState(false)
    const endereco = pokemon.sprite?.imagem
    const tamanho = pokemon.raio * 2
    const descricao = `${pokemon.sprite?.nome ?? "Pokémon"} (${pokemon.tipo})`
    const vermelho = limitar(absorcao / 0.3)
    const encolhimento = suavizar(limitar((absorcao - 0.25) / 0.75))
    const x = pokemon.x + ((destino.x - pokemon.x) * encolhimento)
    const y = pokemon.y + ((destino.y - pokemon.y) * encolhimento)

    return (
        <g
            transform={`translate(${x}, ${y}) scale(${1 - encolhimento})`}
            filter={absorcao > 0 ? "url(#filtro-captura)" : undefined}
            role="img"
            aria-label={descricao}
        >
            <title>{descricao}</title>
            {absorcao > 0 && (
                <filter id="filtro-captura" colorInterpolationFilters="sRGB">
                    <feColorMatrix
                        type="matrix"
                        values={`${1 - vermelho} 0 0 0 ${vermelho}
                            0 ${1 - vermelho} 0 0 ${vermelho * 0.15}
                            0 0 ${1 - vermelho} 0 ${vermelho * 0.15}
                            0 0 0 1 0`}
                    />
                </filter>
            )}
            {endereco && !falhou ? (
                <image
                    href={endereco}
                    x={-tamanho / 2}
                    y={-tamanho / 2}
                    width={tamanho}
                    height={tamanho}
                    preserveAspectRatio="xMidYMid meet"
                    onError={() => setFalhou(true)}
                />
            ) : (
                <>
                    <circle r={pokemon.raio} fill="#FFE600" />
                    <text fill="#1F1F1F" fontSize="16" fontWeight="bold" textAnchor="middle" dominantBaseline="middle">
                        pkmn
                    </text>
                </>
            )}
        </g>
    )
}

function ProjectileGame() {
    const [angulo, setAngulo] = useState(45)
    const [velocidade, setVelocidade] = useState(20)
    const [gravidade, setGravidade] = useState(GRAVIDADE_PADRAO)

    const [pokemon, setPokemon] = useState(() => sortearPokemon())
    const [lancamento, setLancamento] = useState(null)
    const [posicaoBola, setPosicaoBola] = useState(BOLA_PARADA)
    const [resultado, setResultado] = useState(null)

    const parametros = lancamento ?? { angulo, velocidade, gravidade }
    const trajetoria = calcularPrevia(parametros)
    const bolaAcimaDaTela = posicaoBola.y < -RAIO_BOLA && posicaoBola.x <= LARGURA
    const tempoEfeito = useTempoDoEfeito(resultado === "capturado")
    const absorcao = limitar(tempoEfeito / DURACAO_ABSORCAO)
    const progressoEstrelas = limitar((tempoEfeito - INICIO_ESTRELAS) / DURACAO_ESTRELAS)
    const rotacaoEmPe = Math.round(posicaoBola.rotacao / 360) * 360
    const rotacaoBola = posicaoBola.rotacao + (rotacaoEmPe - posicaoBola.rotacao) * suavizar(absorcao)

    useEffect(() => {
        if (!lancamento) return

        const duracao = tempoDeVoo(lancamento)
        let inicioTempo = null
        let tempoVerificado = 0
        let frameId

        function animar(timestamp) {
            if (inicioTempo === null) inicioTempo = timestamp

            const t = Math.min((timestamp - inicioTempo) / 1000, duracao)

            while (true) {
                const instante = Math.min(tempoVerificado, t)
                const posicao = posicaoNoTempo(lancamento, instante)
                const distancia = Math.hypot(posicao.x - pokemon.x, posicao.y - pokemon.y)

                if (distancia <= RAIO_BOLA + pokemon.raio) {
                    setPosicaoBola(bolaNoTempo(lancamento, instante))
                    setResultado("capturado")
                    return
                }

                if (posicao.x > LARGURA + RAIO_BOLA) {
                    setPosicaoBola(bolaNoTempo(lancamento, instante))
                    setResultado("errou")
                    return
                }

                if (instante >= t) break

                tempoVerificado += PASSO_COLISAO
            }

            setPosicaoBola(bolaNoTempo(lancamento, t))

            if (t < duracao) {
                frameId = requestAnimationFrame(animar)
            } else {
                setResultado("errou")
            }
        }

        frameId = requestAnimationFrame(animar)

        return () => cancelAnimationFrame(frameId)
    }, [lancamento, pokemon])

    function lancarPokebola() {
        if (lancamento) return

        setLancamento({ angulo, velocidade, gravidade })
    }

    function reposicionarPokebola() {
        setLancamento(null)
        setResultado(null)
        setPosicaoBola(BOLA_PARADA)
    }

    function invocarPokemon() {
        setPokemon(sortearPokemon(pokemon))
        reposicionarPokebola()
    }

    function voltarPokebola() {
        if (resultado === "capturado") {
            invocarPokemon()
        } else {
            reposicionarPokebola()
        }
    }

    const controles = [
        { nome: "Ângulo (θ)", valor: angulo, unidade: "°", ...LIMITES.angulo, alterar: setAngulo },
        { nome: "Velocidade inicial (v₀)", valor: velocidade, unidade: " m/s", ...LIMITES.velocidade, alterar: setVelocidade },
        { nome: "Gravidade (g)", valor: gravidade, unidade: " m/s²", ...LIMITES.gravidade, alterar: setGravidade }
    ]

    return (
        <div className="flex min-h-screen w-full flex-col bg-[#0F1730] text-white">
            <Header />
            <main className="flex flex-1 items-center justify-center px-3 py-6 sm:px-6">
                <div className="w-full max-w-5xl">
                    <div className="relative w-full overflow-hidden rounded-t-lg bg-[#858585]">
                        <svg viewBox={`0 0 ${LARGURA} ${ALTURA}`} className="block aspect-[1000/420] w-full">
                            <rect x="0" y={CHAO} width={LARGURA} height={ALTURA - CHAO} fill="#555555" />

                            <polyline
                                points={trajetoria}
                                fill="none"
                                stroke="#FFFFFF"
                                strokeWidth="3"
                                strokeDasharray="9 8"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />

                            {absorcao < 1 && (
                                <AlvoPokemon
                                    key={pokemon.id}
                                    pokemon={pokemon}
                                    absorcao={absorcao}
                                    destino={posicaoBola}
                                />
                            )}

                            <g
                                data-testid="bola"
                                transform={`translate(${posicaoBola.x}, ${posicaoBola.y}) rotate(${rotacaoBola})`}
                            >
                                <title>Pokébola</title>
                                <image
                                    href={pokeball}
                                    x={-RAIO_BOLA}
                                    y={-RAIO_BOLA}
                                    width={RAIO_BOLA * 2}
                                    height={RAIO_BOLA * 2}
                                    preserveAspectRatio="xMidYMid meet"
                                />
                            </g>
                            <Estrelas origem={posicaoBola} progresso={progressoEstrelas} />
                            {bolaAcimaDaTela && (
                                <polygon
                                    data-testid="indicador"
                                    points="0,6 -12,26 12,26"
                                    transform={`translate(${posicaoBola.x}, 0)`}
                                    fill="#FFFFFF"
                                />
                            )}
                        </svg>

                        {resultado && (
                            <p aria-live="polite" className="pointer-events-none absolute left-1/2 top-2 w-max max-w-[90%] -translate-x-1/2 rounded-full bg-[#29395D] px-4 py-1.5 text-center text-xs font-semibold sm:text-sm">
                                {resultado === "capturado"
                                    ? "Pokémon capturado!"
                                    : `Não foi dessa vez. Alcance: ${formatarMetros(calcularAlcance(parametros))} · Altura máxima: ${formatarMetros(calcularAlturaMaxima(parametros))}`}
                            </p>
                        )}
                    </div>

                    <div className="flex flex-wrap justify-center gap-2 bg-[#858585] px-2 py-2">
                        <button
                            type="button"
                            onClick={lancamento ? voltarPokebola : lancarPokebola}
                            className="whitespace-nowrap rounded-full bg-[#4779E8] px-5 py-1.5 text-xs font-semibold transition-colors hover:bg-blue-600 sm:px-8 sm:text-sm">
                            {lancamento ? "VOLTAR POKEBOLA" : "LANÇAR POKEBOLA"}
                        </button>
                        <button
                            type="button"
                            onClick={invocarPokemon}
                            className="whitespace-nowrap rounded-full bg-[#29395D] px-5 py-1.5 text-xs font-semibold transition-colors hover:bg-[#17264B] sm:px-8 sm:text-sm">
                            NOVO POKÉMON
                        </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 rounded-b-lg bg-[#17264B] p-3 sm:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)] sm:p-4">
                        <div className="flex flex-col justify-around gap-3">
                            {controles.map((controle) => (
                                <label key={controle.nome} className="block">
                                    <span className="flex justify-between text-xs sm:text-sm">
                                        <span>{controle.nome}</span>
                                        <span>{controle.valor}{controle.unidade}</span>
                                    </span>
                                    <input
                                        type="range"
                                        min={controle.min}
                                        max={controle.max}
                                        value={controle.valor}
                                        disabled={!!lancamento}
                                        onChange={(e) => controle.alterar(Number(e.target.value))}
                                        className="w-full accent-[#4779E8] disabled:opacity-50"
                                    />
                                </label>
                            ))}
                        </div>
                        <div className="rounded bg-[#29395D] p-3 text-[11px] leading-relaxed sm:text-xs">
                            Neste minigame, você deve arremessar uma Pokébola no Pokémon. O objetivo é analisar e compreender como funciona um lançamento oblíquo.
                            <br />
                            O alcance horizontal e a altura máxima se comportam de maneiras diferentes. Sem resistência do ar, e quando a bola cai na mesma altura de onde saiu, o ângulo de maior alcance para uma mesma velocidade inicial é 45°. Teste:
                            <br />
                            Mantenha a velocidade inicial fixa, por exemplo em 20 m/s, e compare os ângulos de 30°, 60° e 45°. Os alcances de 30° e 60° são iguais, e o de 45° é maior.
                            <br />
                            A trajetória é uma parábola por causa da gravidade. A velocidade horizontal permanece constante, enquanto a vertical diminui na subida, chega a zero no ponto mais alto e inverte o sentido na descida.
                            <br />
                            A linha tracejada mostra apenas o começo do trajeto. Divirta-se e capture muitos Pokémon!
                        </div>
                    </div>
                    <Comments minigameId={2} />
                    <Footer />
                </div>
            </main>
        </div>
    )
}

export default ProjectileGame