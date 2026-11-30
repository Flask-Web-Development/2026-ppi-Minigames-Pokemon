import { useState, useEffect } from "react"
import Header from "../../components/Header"
import Comments from "../../components/Comments"
import caterpie from "../../assets/caterpie.png"
import pidgey from "../../assets/pidgey.png"
import articuno from "../../assets/articuno.png"
import swellow from "../../assets/swellow.png"
import growlithe from "../../assets/growlithe.png"
import psyduck from "../../assets/psyduck.png"
import pokeball from "../../assets/pokeball.png"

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
    x: [720, 880]
}

const MARGEM_AEREA = {
    x: [650, 880],
    y: [100, 280]
}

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

const sortearEntre = ([minimo, maximo]) =>
    minimo + Math.random() * (maximo - minimo)

function sortearPokemon() {
    const voador = Math.random() < CHANCE_VOADOR
    const lista = voador ? SPRITES_AEREOS : SPRITES_TERRESTRES
    const margem = voador ? MARGEM_AEREA : MARGEM_TERRESTRE
    const sprite = lista[Math.floor(Math.random() * lista.length)] ?? null

    return {
        id: Math.random(),
        tipo: voador ? "voador" : "terrestre",
        sprite,
        x: sortearEntre(margem.x),
        y: voador ? sortearEntre(MARGEM_AEREA.y) : CHAO - RAIO_POKEMON
    }
}

function posicaoNoTempo({ angulo, velocidade, gravidade }, t) {
    const theta = (angulo * Math.PI) / 180

    return {
        x: INICIO_X + velocidade * Math.cos(theta) * t * ESCALA,
        y: INICIO_Y - (velocidade * Math.sin(theta) * t - (gravidade * t * t) / 2) * ESCALA
    }
}

function tempoDeVoo({ angulo, velocidade, gravidade }) {
    return (2 * velocidade * Math.sin((angulo * Math.PI) / 180)) / gravidade
}

function calcularPrevia(parametros) {
    const duracao = Math.min(DURACAO_PREVIA, tempoDeVoo(parametros))

    return Array.from({ length: 36 }, (_, i) => {
        const { x, y } = posicaoNoTempo(parametros, (i / 35) * duracao)
        return `${x},${y}`
    }).join(" ")
}

function AlvoPokemon({ pokemon }) {
    const [imagemCarregada, setImagemCarregada] = useState(false)
    const endereco = pokemon.sprite?.imagem
    const tamanho = RAIO_POKEMON * 2 * (pokemon.sprite?.escala ?? 1)
    const descricao = `${pokemon.sprite?.nome ?? "Pokémon"} (${pokemon.tipo})`

    useEffect(() => {
        if (!endereco) return

        let ativo = true
        const imagem = new Image()

        imagem.onload = () => {
            if (ativo) setImagemCarregada(true)
        }
        imagem.src = endereco

        return () => {
            ativo = false
        }
    }, [endereco])

    return (
        <g transform={`translate(${pokemon.x}, ${pokemon.y})`} role="img" aria-label={descricao}>
            <title>{descricao}</title>
            {imagemCarregada ? (
                <image
                    href={endereco}
                    x={-tamanho / 2}
                    y={-tamanho / 2}
                    width={tamanho}
                    height={tamanho}
                    preserveAspectRatio="xMidYMid meet"
                />
            ) : (
                <>
                    <circle r={RAIO_POKEMON} fill="#FFE600" />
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
    const [gravidade, setGravidade] = useState(10)

    const [pokemon, setPokemon] = useState(sortearPokemon)
    const [lancamento, setLancamento] = useState(null)
    const [posicaoBola, setPosicaoBola] = useState({ x: INICIO_X, y: INICIO_Y })
    const [resultado, setResultado] = useState(null)

    const trajetoria = calcularPrevia(lancamento ?? { angulo, velocidade, gravidade })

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

                if (distancia <= RAIO_BOLA + RAIO_POKEMON) {
                    setPosicaoBola(posicao)
                    setResultado("capturado")
                    return
                }

                if (posicao.x > LARGURA + RAIO_BOLA) {
                    setPosicaoBola(posicao)
                    setResultado("errou")
                    return
                }

                if (instante >= t) break

                tempoVerificado += PASSO_COLISAO
            }

            setPosicaoBola(posicaoNoTempo(lancamento, t))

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

    function voltarPokebola() {
        if (resultado === "capturado") setPokemon(sortearPokemon())

        setLancamento(null)
        setResultado(null)
        setPosicaoBola({ x: INICIO_X, y: INICIO_Y })
    }

    const controles = [
        { nome: "Ângulo (θ)", valor: angulo, unidade: "°", min: 0, max: 90, alterar: setAngulo },
        { nome: "Velocidade inicial (v₀)", valor: velocidade, unidade: " m/s", min: 0, max: 30, alterar: setVelocidade },
        { nome: "Gravidade (g)", valor: gravidade, unidade: " m/s²", min: 1, max: 20, alterar: setGravidade }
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

                            {resultado !== "capturado" && (
                                <AlvoPokemon key={pokemon.id} pokemon={pokemon} />
                            )}

                            <g
                                data-testid="bola"
                                transform={`translate(${posicaoBola.x}, ${posicaoBola.y})`}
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
                        </svg>

                        {resultado && (
                            <p aria-live="polite" className="pointer-events-none absolute left-1/2 top-2 w-max max-w-[90%] -translate-x-1/2 rounded-full bg-[#29395D] px-4 py-1.5 text-center text-xs font-semibold sm:text-sm">
                                {resultado === "capturado" ? "Pokémon capturado!" : "Não foi dessa vez. Ajuste e tente de novo."}
                            </p>
                        )}

                        <div className="flex justify-center py-2 sm:absolute sm:bottom-3 sm:left-1/2 sm:-translate-x-1/2 sm:py-0">
                            <button
                                type="button"
                                onClick={lancamento ? voltarPokebola : lancarPokebola}
                                className="whitespace-nowrap rounded-full bg-[#4779E8] px-5 py-1.5 text-xs font-semibold transition-colors hover:bg-blue-600 sm:px-8 sm:text-sm">
                                {lancamento ? "VOLTAR POKEBOLA" : "LANÇAR POKEBOLA"}
                            </button>
                        </div>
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
                </div>
            </main>
        </div>
    )
}

export default ProjectileGame
