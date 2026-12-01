import { useState, useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import Header from "../../components/header"
import Comments from "../../components/Comments"
import Footer from "../../components/Footer"
import caterpie from "../../assets/caterpie.png"
import pidgey from "../../assets/pidgey.png"
import articuno from "../../assets/articuno.png"
import swellow from "../../assets/swellow.png"
import growlithe from "../../assets/growlithe.png"
import psyduck from "../../assets/psyduck.png"
import pokeball from "../../assets/pokeball.png"
import {
    CARTAO,
    CORES_RASTRO,
    formatar,
    Formulas,
    Historico,
    Experimentos,
    Conceitos
} from "./ProjectilePanels"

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
const TOPO = 190
const BASE = 450
const CHAO = 412
const RAIO_BOLA = 22
const RAIO_POKEMON = 31
const INICIO_X = 80
const INICIO_Y = CHAO - RAIO_BOLA
const ESCALA = 8
const DURACAO_PREVIA = 1.8
const PASSO_COLISAO = 1 / 240
const VELOCIDADE_LENTA = 0.35
const MAXIMO_HISTORICO = 5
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
const limitarEntre = (valor, minimo, maximo) => Math.min(maximo, Math.max(minimo, valor))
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

function calcularPontos(parametros, duracao) {
    return Array.from({ length: 48 }, (_, i) => {
        const { x, y } = posicaoNoTempo(parametros, (i / 47) * duracao)
        return `${x},${y}`
    }).join(" ")
}

function calcularPrevia(parametros) {
    return calcularPontos(parametros, Math.min(DURACAO_PREVIA, tempoDeVoo(parametros)))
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

function diagnosticar(parametros, alvo) {
    const vx = parametros.velocidade * Math.cos((parametros.angulo * Math.PI) / 180)
    const tempoAteAlvo = (alvo.x - INICIO_X) / (vx * ESCALA)

    if (tempoAteAlvo > tempoDeVoo(parametros)) return "curto"

    return posicaoNoTempo(parametros, tempoAteAlvo).y < alvo.y ? "cima" : "baixo"
}

function criarDica(parametros, alvo) {
    const situacao = diagnosticar(parametros, alvo)
    const noMaximo = parametros.velocidade >= LIMITES.velocidade.max

    if (situacao === "cima") {
        return "A Pokébola passou por cima do Pokémon. Experimente diminuir um pouco a velocidade inicial."
    }

    if (situacao === "curto" && parametros.angulo > 75) {
        return "A Pokébola caiu antes de chegar ao Pokémon. Com um ângulo tão alto, quase toda a velocidade vai para cima. Experimente diminuir o ângulo."
    }

    const inicio = situacao === "curto"
        ? "A Pokébola caiu antes de chegar ao Pokémon."
        : "A Pokébola passou por baixo do Pokémon."

    return noMaximo
        ? `${inicio} A velocidade já está no máximo. Experimente mudar o ângulo ou diminuir a gravidade.`
        : `${inicio} Experimente aumentar um pouco a velocidade inicial.`
}

function narrar({ parametros, tempo, lancado, pausado, resultado, alvo, comSetas }) {
    if (resultado === "capturado") {
        return "Muito bem! Veja na tabela abaixo os valores que você usou."
    }

    if (resultado === "errou") return criarDica(parametros, alvo)

    if (!lancado) {
        const convite = "Veja onde o Pokémon está, ajuste os controles e clique em ▶."

        return comSetas ? `${convite} As setas mostram como a velocidade se divide.` : convite
    }

    const vy = parametros.velocidade * Math.sin((parametros.angulo * Math.PI) / 180) - parametros.gravidade * tempo
    const aviso = pausado ? "Pausado. " : ""

    if (Math.abs(vy) < 1.5) {
        return `${aviso}Perto do topo: vy está quase em zero, mas vx continua igual.`
    }

    return vy > 0
        ? `${aviso}Subindo: a gravidade faz a velocidade vertical (vy) diminuir.`
        : `${aviso}Descendo: agora vy aponta para baixo e aumenta.`
}

function Vetor({ centro, eixo, velocidade }) {
    if (Math.abs(velocidade) < 0.3) return null

    const horizontal = eixo === "x"
    const sentido = Math.sign(velocidade)
    const fim = RAIO_BOLA + 24 + Math.abs(velocidade) * 3.5
    const cor = horizontal ? "#FFE600" : "#00F0FF"
    const rotacao = horizontal ? 0 : -90 * sentido
    const forma = `M ${RAIO_BOLA} -4 H ${fim - 16} V -11 L ${fim} 0 L ${fim - 16} 11 V 4 H ${RAIO_BOLA} Z`
    const textoX = horizontal ? centro.x + fim + 8 : centro.x + 14
    const textoY = horizontal ? centro.y + 6 : centro.y - sentido * (fim - 8)

    return (
        <g pointerEvents="none" data-testid={`vetor-${eixo}`}>
            <path
                d={forma}
                transform={`translate(${centro.x}, ${centro.y}) rotate(${rotacao})`}
                fill={cor}
                stroke="#1F1F1F"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <text
                x={Math.min(textoX, LARGURA - 90)}
                y={textoY}
                fontSize="20"
                fontWeight="bold"
                fill={cor}
                stroke="#1F1F1F"
                strokeWidth="4"
                paintOrder="stroke">
                {horizontal ? "vx" : "vy"} {formatar(Math.abs(velocidade))}
            </text>
        </g>
    )
}

function Rotulo({ x, y, children, ...props }) {
    return (
        <text
            x={x}
            y={y}
            fontSize="19"
            fontWeight="bold"
            textAnchor="middle"
            fill="#FFFFFF"
            stroke="#1F1F1F"
            strokeWidth="4"
            paintOrder="stroke"
            pointerEvents="none"
            {...props}>
            {children}
        </text>
    )
}

function Regua() {
    return (
        <g aria-hidden="true" pointerEvents="none" fill="#FFFFFF" stroke="#FFFFFF">
            {Array.from({ length: 12 }, (_, i) => (
                <g key={`x-${i}`}>
                    <line x1={INICIO_X + i * 80} y1={CHAO} x2={INICIO_X + i * 80} y2={CHAO + 8} strokeWidth="2" />
                    <text x={INICIO_X + i * 80} y={CHAO + 30} fontSize="18" textAnchor="middle" stroke="none">{i * 10}</text>
                </g>
            ))}
            <text x={LARGURA - 8} y={CHAO + 30} fontSize="18" textAnchor="end" stroke="none">m</text>
            {Array.from({ length: 6 }, (_, i) => (
                <g key={`y-${i}`}>
                    <line x1="42" y1={INICIO_Y - (i + 1) * 80} x2={LARGURA} y2={INICIO_Y - (i + 1) * 80} strokeWidth="1" opacity="0.2" />
                    <text x="6" y={INICIO_Y - (i + 1) * 80 + 6} fontSize="17" stroke="none" opacity="0.85">{(i + 1) * 10}</text>
                </g>
            ))}
            <text x="6" y={-TOPO + 22} fontSize="17" stroke="none">altura (m)</text>
        </g>
    )
}

function BotaoBarra({ rotulo, children, ...props }) {
    return (
        <button
            type="button"
            aria-label={rotulo}
            title={rotulo}
            className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/15 disabled:opacity-30"
            {...props}>
            {children}
        </button>
    )
}

function Icone({ d, preenchido = false }) {
    return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill={preenchido ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={d} />
        </svg>
    )
}

function Alternador({ nome, ativo, onAlterar }) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={ativo}
            onClick={() => onAlterar(!ativo)}
            className="flex w-full items-center justify-between py-1.5 text-xs font-semibold text-[#731717]">
            {nome}
            <span className={`relative h-5 w-9 rounded-full transition-colors ${ativo ? "bg-[#731717]" : "bg-gray-300"}`}>
                <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${ativo ? "left-[18px]" : "left-0.5"}`} />
            </span>
        </button>
    )
}

function ProjectileGame() {
    const [angulo, setAngulo] = useState(45)
    const [velocidade, setVelocidade] = useState(20)
    const [gravidade, setGravidade] = useState(GRAVIDADE_PADRAO)

    const [pokemon, setPokemon] = useState(() => sortearPokemon())
    const [lancamento, setLancamento] = useState(null)
    const [tempo, setTempo] = useState(0)
    const [pausado, setPausado] = useState(false)
    const [resultado, setResultado] = useState(null)
    const [historico, setHistorico] = useState([])

    const [mostrarVetores, setMostrarVetores] = useState(true)
    const [mostrarMedidas, setMostrarMedidas] = useState(true)
    const [mostrarRastros, setMostrarRastros] = useState(true)
    const [cameraLenta, setCameraLenta] = useState(false)

    const [mostrarMenu, setMostrarMenu] = useState(true)
    const [ajudaAberta, setAjudaAberta] = useState(false)
    const [telaCheia, setTelaCheia] = useState(false)

    const areaJogoRef = useRef(null)
    const ajudaRef = useRef(null)
    const tempoRef = useRef(0)
    const totalLancamentosRef = useRef(0)

    const parametros = lancamento ?? { angulo, velocidade, gravidade }
    const trajetoria = calcularPrevia(parametros)
    const posicaoBola = lancamento ? bolaNoTempo(lancamento, tempo) : BOLA_PARADA
    const emVoo = lancamento !== null && resultado === null
    const bloqueado = emVoo || resultado === "capturado"

    const radianos = (parametros.angulo * Math.PI) / 180
    const vx = parametros.velocidade * Math.cos(radianos)
    const vy0 = parametros.velocidade * Math.sin(radianos)
    const vy = vy0 - parametros.gravidade * tempo
    const alturaAtual = Math.max(0, (INICIO_Y - posicaoBola.y) / ESCALA)
    const distanciaAtual = (posicaoBola.x - INICIO_X) / ESCALA

    const tempoTopo = vy0 / parametros.gravidade
    const topo = posicaoNoTempo(parametros, tempoTopo)
    const mostrarTopo = lancamento !== null && tempo >= tempoTopo && topo.y >= -TOPO && topo.x <= LARGURA
    const pousou = resultado === "errou" && tempo >= tempoDeVoo(parametros)

    const bolaAcimaDaTela = posicaoBola.y < -TOPO - RAIO_BOLA && posicaoBola.x <= LARGURA
    const tempoEfeito = useTempoDoEfeito(resultado === "capturado")
    const absorcao = limitar(tempoEfeito / DURACAO_ABSORCAO)
    const progressoEstrelas = limitar((tempoEfeito - INICIO_ESTRELAS) / DURACAO_ESTRELAS)
    const rotacaoEmPe = Math.round(posicaoBola.rotacao / 360) * 360
    const rotacaoBola = posicaoBola.rotacao + (rotacaoEmPe - posicaoBola.rotacao) * suavizar(absorcao)

    const distanciaAlvo = (pokemon.x - INICIO_X) / ESCALA
    const alturaAlvo = Math.max(0, (INICIO_Y - pokemon.y) / ESCALA)
    const podeTelaCheia = typeof document !== "undefined" && document.fullscreenEnabled

    useEffect(() => {
        if (!lancamento || resultado || pausado) return

        const duracao = tempoDeVoo(lancamento)
        const fator = cameraLenta ? VELOCIDADE_LENTA : 1
        let tempoVerificado = tempoRef.current
        let anterior = null
        let frameId

        function atualizarTempo(valor) {
            tempoRef.current = valor
            setTempo(valor)
        }

        function finalizar(instante, final) {
            atualizarTempo(instante)
            setResultado(final)

            totalLancamentosRef.current += 1

            const registro = {
                ...lancamento,
                numero: totalLancamentosRef.current,
                tempo: duracao,
                altura: calcularAlturaMaxima(lancamento),
                alcance: calcularAlcance(lancamento),
                capturou: final === "capturado",
                pontos: calcularPontos(lancamento, instante),
                marcador: posicaoNoTempo(lancamento, Math.min(instante, duracao / 2))
            }

            setHistorico((atuais) => [registro, ...atuais].slice(0, MAXIMO_HISTORICO))
        }

        function animar(timestamp) {
            if (anterior === null) anterior = timestamp

            const t = Math.min(tempoRef.current + ((timestamp - anterior) / 1000) * fator, duracao)
            anterior = timestamp

            while (true) {
                const instante = Math.min(tempoVerificado, t)
                const posicao = posicaoNoTempo(lancamento, instante)
                const distancia = Math.hypot(posicao.x - pokemon.x, posicao.y - pokemon.y)

                if (distancia <= RAIO_BOLA + pokemon.raio) {
                    finalizar(instante, "capturado")
                    return
                }

                if (posicao.x > LARGURA + RAIO_BOLA) {
                    finalizar(instante, "errou")
                    return
                }

                if (instante >= t) break

                tempoVerificado += PASSO_COLISAO
            }

            if (t >= duracao) {
                finalizar(duracao, "errou")
                return
            }

            atualizarTempo(t)
            frameId = requestAnimationFrame(animar)
        }

        frameId = requestAnimationFrame(animar)

        return () => cancelAnimationFrame(frameId)
    }, [lancamento, pokemon, resultado, pausado, cameraLenta])

    useEffect(() => {
        function atualizarTelaCheia() {
            setTelaCheia(document.fullscreenElement === areaJogoRef.current)
        }

        document.addEventListener("fullscreenchange", atualizarTelaCheia)

        return () => {
            document.removeEventListener("fullscreenchange", atualizarTelaCheia)
        }
    }, [])

    function reposicionarPokebola() {
        tempoRef.current = 0
        setTempo(0)
        setPausado(false)
        setLancamento(null)
        setResultado(null)
    }

    function lancarPokebola() {
        reposicionarPokebola()
        setLancamento({ angulo, velocidade, gravidade })
    }

    function invocarPokemon() {
        setPokemon(sortearPokemon(pokemon))
        reposicionarPokebola()
    }

    function acaoPrincipal() {
        if (resultado === "capturado") {
            invocarPokemon()
        } else if (emVoo) {
            setPausado((atual) => !atual)
        } else {
            lancarPokebola()
        }
    }

    function reiniciar() {
        if (resultado === "capturado") {
            invocarPokemon()
        } else {
            reposicionarPokebola()
        }
    }

    function alterarControle(alterar, valor) {
        if (resultado === "errou") reposicionarPokebola()

        alterar(valor)
    }

    function prepararExperimento({ valores, observar }) {
        reiniciar()
        setAngulo(valores.angulo)
        setVelocidade(valores.velocidade)
        setGravidade(valores.gravidade)

        if (observar) {
            setCameraLenta(true)
            setMostrarVetores(true)
            setMostrarMedidas(true)
        }

        areaJogoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    }

    function abrirAjuda() {
        setAjudaAberta((atual) => !atual)

        if (!ajudaAberta) {
            requestAnimationFrame(() =>
                ajudaRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
            )
        }
    }

    function alternarTelaCheia() {
        const acao = document.fullscreenElement
            ? document.exitFullscreen()
            : areaJogoRef.current.requestFullscreen()

        acao?.catch((erro) => console.error("Erro na tela cheia:", erro))
    }

    let textoAcao = "Lançar Pokébola"

    if (resultado === "capturado") textoAcao = "Próximo Pokémon"
    else if (resultado === "errou") textoAcao = "Lançar de novo"
    else if (emVoo) textoAcao = pausado ? "Continuar" : "Pausar"

    const controles = [
        { nome: "Ângulo", ajuda: "A inclinação do lançamento.", valor: angulo, unidade: "°", ...LIMITES.angulo, alterar: setAngulo },
        { nome: "Velocidade inicial", ajuda: "A rapidez com que a bola sai.", valor: velocidade, unidade: " m/s", ...LIMITES.velocidade, alterar: setVelocidade },
        { nome: "Gravidade", ajuda: "Quanto a velocidade vertical muda a cada segundo.", valor: gravidade, unidade: " m/s²", ...LIMITES.gravidade, alterar: setGravidade }
    ]

    const medidores = [
        { nome: "Tempo", valor: `${formatar(tempo)} s` },
        { nome: "vx (para o lado)", valor: `${formatar(vx)} m/s` },
        {
            nome: Math.abs(vy) < 0.05 ? "vy (parada)" : vy > 0 ? "vy (subindo ↑)" : "vy (descendo ↓)",
            valor: `${formatar(Math.abs(vy))} m/s`
        },
        { nome: "Altura", valor: `${formatar(alturaAtual)} m` },
        { nome: "Distância", valor: `${formatar(distanciaAtual)} m` }
    ]

    return (
        <div
            className="flex min-h-screen w-full flex-col bg-[#FFE5E5] text-[#18244B]"
            style={{ fontFamily: "'Inter', sans-serif" }}>
            <Header />

            <main className="mx-auto w-full max-w-[1440px] flex-1 px-3 py-6 sm:px-6 lg:px-8 lg:py-10">
                <div
                    ref={areaJogoRef}
                    className={`grid grid-cols-1 items-start gap-3 ${
                        mostrarMenu
                            ? "lg:grid-cols-[250px_minmax(0,1fr)_240px]"
                            : "lg:grid-cols-[minmax(0,1fr)_240px]"
                    } ${telaCheia ? "content-start overflow-auto bg-[#FFE5E5] p-3" : ""}`}>

                    {mostrarMenu && (
                        <aside className={`order-2 p-3 lg:order-1 ${CARTAO}`}>
                            <div className="flex items-center justify-between border-b border-[#18244B]/30 pb-2">
                                <p className="text-sm font-bold">Menu</p>
                                <button
                                    type="button"
                                    aria-label="Fechar menu"
                                    onClick={() => setMostrarMenu(false)}
                                    className="px-1 text-xl leading-none hover:text-[#731717]">
                                    ×
                                </button>
                            </div>

                            <div className="pt-2">
                                <p className="text-sm font-bold">Controles</p>

                                {controles.map((controle) => (
                                    <label key={controle.nome} className="block py-2">
                                        <span className="flex justify-between text-xs">
                                            <span className="font-semibold">{controle.nome}</span>
                                            <span className="tabular-nums">{controle.valor}{controle.unidade}</span>
                                        </span>
                                        <input
                                            type="range"
                                            aria-label={controle.nome}
                                            min={controle.min}
                                            max={controle.max}
                                            value={controle.valor}
                                            disabled={bloqueado}
                                            onChange={(e) => alterarControle(controle.alterar, Number(e.target.value))}
                                            className="mt-2 w-full accent-[#731717] disabled:opacity-50"
                                        />
                                        <span className="block text-[11px] text-gray-500">{controle.ajuda}</span>
                                    </label>
                                ))}

                                {bloqueado && (
                                    <p className="text-[11px] font-semibold text-[#731717]">
                                        Clique em ⟳ para mudar os controles.
                                    </p>
                                )}
                            </div>

                            <div className="mt-2 border-t border-[#18244B]/30 pt-2">
                                <p className="mb-1 text-sm font-bold">Visualizar</p>
                                <Alternador nome="Setas de velocidade" ativo={mostrarVetores} onAlterar={setMostrarVetores} />
                                <Alternador nome="Medidas" ativo={mostrarMedidas} onAlterar={setMostrarMedidas} />
                                <Alternador nome="Rastros anteriores" ativo={mostrarRastros} onAlterar={setMostrarRastros} />
                                <Alternador nome="Câmera lenta" ativo={cameraLenta} onAlterar={setCameraLenta} />
                            </div>
                        </aside>
                    )}

                    <section className={`order-1 min-w-0 overflow-hidden rounded-lg bg-[#808080] shadow-md ${mostrarMenu ? "lg:order-2" : ""}`}>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 bg-[#731717] px-3 py-2 text-white">
                            <Link
                                to="/"
                                aria-label="Voltar ao início"
                                title="Voltar ao início"
                                className="flex h-9 w-9 items-center justify-center rounded-full text-white hover:bg-white/15">
                                <Icone d="M19 12H5M11 6l-6 6 6 6" />
                            </Link>

                            <p className="text-sm font-bold sm:text-base">ObliCatch</p>

                            <div className="ml-auto flex items-center gap-1">
                                <BotaoBarra rotulo={textoAcao} onClick={acaoPrincipal}>
                                    <Icone preenchido d={emVoo && !pausado ? "M7 5h3v14H7zM14 5h3v14h-3z" : "M7 4l13 8-13 8z"} />
                                </BotaoBarra>
                                <BotaoBarra
                                    rotulo="Mostrar ou ocultar o menu"
                                    aria-expanded={mostrarMenu}
                                    onClick={() => setMostrarMenu((atual) => !atual)}>
                                    <Icone d="M5 7h14M5 12h14M5 17h14" />
                                </BotaoBarra>
                                <BotaoBarra rotulo="Reiniciar lançamento" onClick={reiniciar}>
                                    <Icone d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5" />
                                </BotaoBarra>
                                <BotaoBarra rotulo="Como jogar" aria-expanded={ajudaAberta} onClick={abrirAjuda}>
                                    <Icone d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" />
                                </BotaoBarra>
                                {podeTelaCheia && (
                                    <BotaoBarra
                                        rotulo={telaCheia ? "Sair da tela cheia" : "Tela cheia"}
                                        onClick={alternarTelaCheia}>
                                        <Icone d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
                                    </BotaoBarra>
                                )}
                            </div>
                        </div>

                        <div className="relative w-full">
                            <svg
                                viewBox={`0 ${-TOPO} ${LARGURA} ${TOPO + BASE}`}
                                className="block aspect-[1000/640] w-full select-none"
                                role="group"
                                aria-label="Campo do jogo">
                                <rect x="0" y={CHAO} width={LARGURA} height={BASE - CHAO} fill="#555555" />
                                <Regua />

                                {mostrarRastros && historico.slice(0, CORES_RASTRO.length).reverse().map((item) => {
                                    const cor = CORES_RASTRO[item.numero % CORES_RASTRO.length]

                                    return (
                                        <g key={item.numero} data-testid="rastro" pointerEvents="none">
                                            <polyline points={item.pontos} fill="none" stroke={cor} strokeWidth="3" opacity="0.65" />
                                            {item.marcador.y >= -TOPO && item.marcador.x <= LARGURA && (
                                                <Rotulo x={item.marcador.x} y={item.marcador.y - 8} style={{ fill: cor }}>
                                                    {item.numero}
                                                </Rotulo>
                                            )}
                                        </g>
                                    )
                                })}

                                <polyline
                                    points={trajetoria}
                                    fill="none"
                                    stroke="#FFFFFF"
                                    strokeWidth="4"
                                    strokeDasharray="10 9"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />

                                {mostrarMedidas && mostrarTopo && (
                                    <g data-testid="topo">
                                        <line x1={topo.x} y1={topo.y} x2={topo.x} y2={INICIO_Y} stroke="#FFFFFF" strokeWidth="2" strokeDasharray="4 6" />
                                        <circle cx={topo.x} cy={topo.y} r="6" fill="#FFFFFF" stroke="#1F1F1F" strokeWidth="2" />
                                        <Rotulo x={limitarEntre(topo.x, 175, LARGURA - 175)} y={Math.max(topo.y - 34, -TOPO + 70)}>
                                            ponto mais alto: {formatar(calcularAlturaMaxima(parametros))} m (vy = 0)
                                        </Rotulo>
                                    </g>
                                )}

                                {mostrarMedidas && pousou && posicaoBola.x <= LARGURA && (
                                    <g data-testid="alcance">
                                        <path d={`M ${INICIO_X} ${INICIO_Y - 9} V ${INICIO_Y + 9} M ${INICIO_X} ${INICIO_Y} H ${posicaoBola.x} M ${posicaoBola.x} ${INICIO_Y - 9} V ${INICIO_Y + 9}`} fill="none" stroke="#EEFF07" strokeWidth="3" />
                                        <Rotulo x={limitarEntre((INICIO_X + posicaoBola.x) / 2, 100, LARGURA - 100)} y={INICIO_Y - 12}>
                                            alcance: {formatar(calcularAlcance(parametros))} m
                                        </Rotulo>
                                    </g>
                                )}

                                {absorcao < 1 && (
                                    <AlvoPokemon
                                        key={pokemon.id}
                                        pokemon={pokemon}
                                        absorcao={absorcao}
                                        destino={posicaoBola}
                                    />
                                )}

                                {mostrarMedidas && resultado !== "capturado" && (
                                    <g data-testid="medida-alvo">
                                        <Rotulo x={pokemon.x} y={pokemon.y - pokemon.raio - 30}>
                                            distância: {formatar(distanciaAlvo, 0)} m
                                        </Rotulo>
                                        <Rotulo x={pokemon.x} y={pokemon.y - pokemon.raio - 8}>
                                            altura: {formatar(alturaAlvo, 0)} m
                                        </Rotulo>
                                    </g>
                                )}

                                <g
                                    data-testid="bola"
                                    transform={`translate(${posicaoBola.x}, ${posicaoBola.y}) rotate(${rotacaoBola})`}>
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

                                {mostrarVetores && !resultado && (
                                    <>
                                        <Vetor centro={posicaoBola} eixo="x" velocidade={vx} />
                                        <Vetor centro={posicaoBola} eixo="y" velocidade={vy} />
                                    </>
                                )}

                                <Estrelas origem={posicaoBola} progresso={progressoEstrelas} />

                                {bolaAcimaDaTela && (
                                    <polygon
                                        data-testid="indicador"
                                        points="0,6 -12,26 12,26"
                                        transform={`translate(${posicaoBola.x}, ${-TOPO})`}
                                        fill="#FFFFFF"
                                    />
                                )}
                            </svg>

                            {resultado && (
                                <p data-testid="resultado" className="pointer-events-none absolute left-1/2 top-3 w-max max-w-[90%] -translate-x-1/2 rounded-full bg-white px-4 py-1.5 text-center text-xs font-bold text-[#731717] shadow sm:text-sm">
                                    {resultado === "capturado" ? "Pokémon capturado!" : "Não foi dessa vez!"}
                                </p>
                            )}
                        </div>

                        <p aria-live="polite" className="flex min-h-[3.25rem] items-center justify-center bg-[#262626] px-4 py-2 text-center text-xs font-semibold text-white sm:text-sm">
                            {narrar({ parametros, tempo, lancado: lancamento !== null, pausado, resultado, alvo: pokemon, comSetas: mostrarVetores })}
                        </p>

                        <div className="grid grid-cols-3 gap-px bg-[#731717]/20 sm:grid-cols-5">
                            {medidores.map((medidor) => (
                                <div key={medidor.nome} className="bg-white px-2 py-2 text-center">
                                    <p className="text-[11px] text-gray-600">{medidor.nome}</p>
                                    <p className="text-sm font-bold tabular-nums">{medidor.valor}</p>
                                </div>
                            ))}
                            <div className="bg-white sm:hidden" />
                        </div>

                        <div className="flex flex-wrap justify-center gap-2 bg-[#731717] px-2 py-3">
                            <button
                                type="button"
                                onClick={acaoPrincipal}
                                className="whitespace-nowrap rounded-full bg-white px-6 py-2 text-xs font-bold text-[#731717] hover:bg-[#FFE5E5] sm:text-sm">
                                {textoAcao}
                            </button>
                            <button
                                type="button"
                                onClick={invocarPokemon}
                                className="whitespace-nowrap rounded-full border border-white/70 px-6 py-2 text-xs font-semibold text-white hover:bg-white/15 sm:text-sm">
                                Novo Pokémon
                            </button>
                        </div>
                    </section>

                    <aside className="order-3 flex flex-col gap-3">
                        <Formulas parametros={parametros} revelado={resultado !== null} />

                        <div ref={ajudaRef} className={CARTAO}>
                            <button
                                type="button"
                                aria-expanded={ajudaAberta}
                                onClick={() => setAjudaAberta((atual) => !atual)}
                                className="flex w-full items-center justify-between px-3 py-3 text-sm font-bold">
                                Como jogar
                                <span className={`transition-transform ${ajudaAberta ? "rotate-180" : ""}`}>▾</span>
                            </button>

                            {ajudaAberta && (
                                <div className="space-y-2 px-3 pb-3 text-xs leading-relaxed">
                                    <p><span className="font-bold">Objetivo:</span> acertar o Pokémon com a Pokébola.</p>
                                    <ol className="list-decimal space-y-1 pl-4">
                                        <li>Veja a que distância e altura o Pokémon está.</li>
                                        <li>Ajuste o ângulo, a velocidade inicial e a gravidade no menu.</li>
                                        <li>Clique em ▶ para lançar. Durante o voo, o mesmo botão pausa e continua.</li>
                                        <li>Se errar, leia a dica abaixo do campo e mude um valor por vez.</li>
                                    </ol>
                                    <p>A linha branca tracejada mostra só o começo do caminho.</p>
                                    <p>As medidas são contadas do centro da Pokébola, no ponto de lançamento, até o centro do Pokémon. Como os dois têm tamanho, basta a bola encostar nele para capturar.</p>
                                    <p>Use ⟳ para trazer a Pokébola de volta ou o botão Novo Pokémon para mudar o alvo.</p>
                                    <p><span className="font-bold">Quer aprender mais?</span> Abaixo do jogo há a tabela dos seus lançamentos, experimentos guiados e explicações sobre o lançamento oblíquo.</p>
                                </div>
                            )}
                        </div>
                    </aside>
                </div>

                <div className="mt-6 space-y-3">
                    <Historico lancamentos={historico} onLimpar={() => setHistorico([])} />
                    <Experimentos bloqueado={emVoo} onPreparar={prepararExperimento} />
                    <Conceitos />
                </div>

                <div className="mt-8">
                    <Comments minigameId={2} />
                </div>
            </main>

            <Footer />
        </div>
    )
}

export default ProjectileGame
