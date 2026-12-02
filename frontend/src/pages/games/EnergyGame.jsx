import { useState, useRef, useEffect, useMemo } from "react"
import { Link } from "react-router-dom"
import Header from "../../components/header"
import Comments from "../../components/Comments"
import Footer from "../../components/Footer"
import {
    CARTAO, formatar, narrar, Narracao, LegendaEnergias, FormulasAoVivo,
    Historico, Experimentos, Conceitos
} from "./EnergyPanels"
import {
    LARGURA, RAIO_POKEMON, ESCALA_PX_METRO, ALTURA_REFERENCIA, PASSO, LIMITES_EDITOR,
    curvaPorPontos, criarPista, validarPontos, ajustarPosicao, posicaoInicial,
    criarEstado, calcularEnergias, avancar
} from "./energyPhysics"
import voltorb from "../../assets/Voltorb.png"
import electrode from "../../assets/electrode.png"
import minior from "../../assets/minior.png"

const SPRITES = [
    { nome: "Voltorb", imagem: voltorb, escala: 1},
    { nome: "Electrode", imagem: electrode, escala: 1},
    { nome: "Minior", imagem: minior, escala: 1 }
]


const reta = (a, b) => [
    a,
    [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3],
    [a[0] + (2 * (b[0] - a[0])) / 3, a[1] + (2 * (b[1] - a[1])) / 3],
    b
]

const pontos = (lista) => lista.map(([x, y]) => ({ x, y }))

const PISTAS = {
    rampa: {
        nome: "Rampa",
        segmentos: [
            [[80, 100], [230, 100], [250, 330], [430, 330]],
            reta([430, 330], [920, 330])
        ]
    },
    vale: {
        nome: "Vale",
        segmentos: [
            [[80, 100], [250, 100], [260, 330], [500, 330]],
            [[500, 330], [740, 330], [750, 100], [920, 100]]
        ]
    },
    colinas: {
        nome: "Colinas",
        segmentos: curvaPorPontos(pontos([[80, 90], [290, 330], [500, 210], [710, 330], [920, 170]]))
    },
    salto: {
        nome: "Salto",
        segmentos: curvaPorPontos(pontos([[80, 90], [380, 330], [600, 250]]))
    },
    personalizada: { nome: "Minha rampa" }
}

const IDS_PISTAS = Object.keys(PISTAS)

const MAXIMO_HISTORICO = 6

const PONTOS_PADRAO = pontos([[80, 110], [300, 300], [520, 220], [740, 320], [920, 170]])

const limitar = (v, min, max) => Math.min(Math.max(v, min), max)

function Vetor({ centro, eixo, velocidade }) {
    if (Math.abs(velocidade) < 6) return null

    const sentido = Math.sign(velocidade)
    const comprimento = Math.min(130, 30 + Math.abs(velocidade) * 0.2)
    const horizontal = eixo === "x"
    const cor = horizontal ? "#FFE600" : "#00F0FF"
    const inicio = RAIO_POKEMON
    const fim = inicio + comprimento

    const rotacao = horizontal ? (sentido > 0 ? 0 : 180) : (sentido > 0 ? 90 : -90)
    const forma = `M ${inicio} -4 H ${fim - 16} V -11 L ${fim} 0 L ${fim - 16} 11 V 4 H ${inicio} Z`

    const texto = {
        x: centro.x + (horizontal ? sentido * (fim + 8) : 12),
        y: centro.y + (horizontal ? -14 : sentido * fim + (sentido > 0 ? -4 : 14))
    }

    return (
        <g pointerEvents="none">
            <path
                d={forma}
                transform={`translate(${centro.x}, ${centro.y}) rotate(${rotacao})`}
                fill={cor}
                stroke="#1F1F1F"
                strokeWidth="2"
                strokeLinejoin="round"
            />
            <text
                x={limitar(texto.x, 45, LARGURA - 45)}
                y={texto.y}
                textAnchor={horizontal ? "middle" : "start"}
                fontSize="15"
                fontWeight="bold"
                fill={cor}
                stroke="#1F1F1F"
                strokeWidth="4"
                paintOrder="stroke">
                v<tspan fontSize="11" dy="3">{horizontal ? "x" : "y"}</tspan>
                <tspan dy="-3"> {formatar(Math.abs(velocidade) / ESCALA_PX_METRO)} m/s</tspan>
            </text>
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
        <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill={preenchido ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true">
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

function Controle({ nome, texto, dica, ...props }) {
    return (
        <label className="block py-2">
            <span className="flex justify-between text-xs">
                <span className="font-semibold text-[#731717]">{nome}</span>
                <span>{texto}</span>
            </span>
            <input
                type="range"
                className="mt-2 w-full accent-[#731717] disabled:opacity-50"
                {...props}
            />
            {dica && <span className="mt-1 block text-[11px] leading-snug text-gray-500">{dica}</span>}
        </label>
    )
}

function Explicacao({ titulo, formula, children }) {
    return (
        <details name="formulas" className={`group ${CARTAO}`}>
            <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-3 text-sm font-bold">
                {titulo}
                <span className="transition-transform group-open:rotate-180">▾</span>
            </summary>
            <div className="space-y-2 px-3 pb-3 text-xs leading-relaxed">
                <p className="rounded-md bg-[#FFE5E5] p-2 text-center font-bold">{formula}</p>
                {children}
            </div>
        </details>
    )
}

function EnergyGame() {
    const [pistaSelecionada, setPistaSelecionada] = useState("rampa")
    const [pontosEditados, setPontosEditados] = useState(PONTOS_PADRAO)
    const [pontoAtivo, setPontoAtivo] = useState(null)
    const [avisoEditor, setAvisoEditor] = useState("")

    const [nomeSprite, setNomeSprite] = useState(SPRITES[0].nome)
    const sprite = SPRITES.find((item) => item.nome === nomeSprite) ?? SPRITES[0]

    const [massa, setMassa] = useState(1)
    const [friccao, setFriccao] = useState(0)
    const [gravidade, setGravidade] = useState(9.8)

    const [mostrarGrafico, setMostrarGrafico] = useState(true)
    const [mostrarRegua, setMostrarRegua] = useState(true)
    const [mostrarVetores, setMostrarVetores] = useState(true)

    const [mostrarMenu, setMostrarMenu] = useState(true)
    const [mostrarAjuda, setMostrarAjuda] = useState(false)
    const [telaCheia, setTelaCheia] = useState(false)

    const [invertido, setInvertido] = useState(false)
    const [historico, setHistorico] = useState([])
    const [resultado, setResultado] = useState(null)

    const personalizada = pistaSelecionada === "personalizada"

    const pista = useMemo(
        () => criarPista(
            pistaSelecionada === "personalizada"
                ? curvaPorPontos(pontosEditados)
                : PISTAS[pistaSelecionada].segmentos
        ),
        [pistaSelecionada, pontosEditados]
    )

    const [status, setStatus] = useState("pronta")
    const [quadro, setQuadro] = useState(() => criarEstado(posicaoInicial(pista)))

    useEffect(() => {
        if (quadro.vx < -1) setInvertido(true)
        else if (quadro.vx > 1) setInvertido(false)
    }, [quadro.vx])

    const estadoRef = useRef(quadro)
    const energiaInicialRef = useRef(null)
    const lancamentoRef = useRef(null)
    const arrasteRef = useRef(null)
    const svgRef = useRef(null)
    const areaJogoRef = useRef(null)
    const corridaRef = useRef(null)
    const totalCorridasRef = useRef(0)

    const executando = status === "executando"

    function atualizarEstado(estado) {
        estadoRef.current = estado
        setQuadro(estado)
    }

    function registrarCorrida(motivo) {
        const corrida = corridaRef.current

        if (!corrida) return

        corridaRef.current = null

        const duracao = corrida.passos * PASSO
        const perda = (corrida.termica / Math.max(corrida.energiaInicial, 0.000001)) * 100

        if (motivo !== "interrompida") setResultado({ motivo, perda })

        if (motivo === "interrompida" && corrida.passos < 60) return

        totalCorridasRef.current += 1

        const registro = {
            numero: totalCorridasRef.current,
            fase: corrida.fase,
            massa: corrida.massa,
            friccao: corrida.friccao,
            gravidade: corrida.gravidade,
            energiaInicial: corrida.energiaInicial,
            velocidadeMaxima: corrida.velocidadeMaxima,
            termica: corrida.termica,
            perda,
            duracao,
            motivo
        }

        setHistorico((atuais) => [registro, ...atuais].slice(0, MAXIMO_HISTORICO))
    }

    function preparar(posicao) {
        registrarCorrida("interrompida")
        setResultado(null)
        setInvertido(false)
        energiaInicialRef.current = null
        atualizarEstado(criarEstado(posicao))
        setStatus("pronta")
    }

    function lancar(posicao) {
        setInvertido(false)
        const estado = criarEstado(posicao)
        const { potencial, cinetica } = calcularEnergias(estado, massa, gravidade)

        lancamentoRef.current = { x: posicao.x, y: posicao.y }
        energiaInicialRef.current = potencial + cinetica
        setResultado(null)

        corridaRef.current = {
            fase: PISTAS[pistaSelecionada].nome,
            massa,
            friccao,
            gravidade,
            energiaInicial: potencial + cinetica,
            velocidadeMaxima: 0,
            termica: 0,
            passos: 0
        }
        atualizarEstado(estado)
        setStatus("executando")
    }

    function alternarSimulacao() {
        if (arrasteRef.current) return

        setPontoAtivo(null)
        setAvisoEditor("")

        if (status === "executando") setStatus("pausada")
        else if (status === "pausada") setStatus("executando")
        else if (status === "terminada") lancar(lancamentoRef.current)
        else lancar(estadoRef.current)
    }

    function reiniciarSimulacao() {
        arrasteRef.current = null
        preparar(posicaoInicial(pista))
    }

    function selecionarPista(id) {
        if (status !== "pronta" || arrasteRef.current) return

        setPistaSelecionada(id)
        setPontoAtivo(null)
        setAvisoEditor("")

        preparar(posicaoInicial(criarPista(
            id === "personalizada" ? curvaPorPontos(pontosEditados) : PISTAS[id].segmentos
        )))
    }


    function aplicarPontos(novos) {
        const erro = validarPontos(novos)

        if (erro) {
            setAvisoEditor(erro)
            return false
        }

        setAvisoEditor("")
        setPontosEditados(novos)
        preparar(posicaoInicial(criarPista(curvaPorPontos(novos))))

        return true
    }

    function adicionarPonto() {
        if (pontosEditados.length >= LIMITES_EDITOR.maxPontos) return

        const trechos = pontosEditados
            .slice(1)
            .map((p, i) => ({ i, largura: p.x - pontosEditados[i].x }))
            .sort((a, b) => b.largura - a.largura)

        for (const { i } of trechos) {
            const meio = curvaPorPontos(pontosEditados)[i]
            const novo = {
                x: (meio[0][0] + meio[3][0]) / 2,
                y: limitar(
                    (meio[0][1] + 3 * meio[1][1] + 3 * meio[2][1] + meio[3][1]) / 8,
                    LIMITES_EDITOR.yMin,
                    LIMITES_EDITOR.yMax
                )
            }
            const novos = [...pontosEditados.slice(0, i + 1), novo, ...pontosEditados.slice(i + 1)]

            if (!validarPontos(novos)) {
                aplicarPontos(novos)
                setPontoAtivo(i + 1)
                return
            }
        }

        setAvisoEditor("Não há espaço para outro ponto. Afaste os pontos primeiro.")
    }

    function removerPonto() {
        if (pontoAtivo === null) {
            setAvisoEditor("Toque em um ponto da pista para escolher qual remover.")
            return
        }

        if (aplicarPontos(pontosEditados.filter((_, i) => i !== pontoAtivo))) {
            setPontoAtivo(null)
        }
    }

    function restaurarPontos() {
        aplicarPontos(PONTOS_PADRAO)
        setPontoAtivo(null)
    }


    function obterPontoSVG(event) {
        const ponto = new DOMPoint(event.clientX, event.clientY)

        return ponto.matrixTransform(
            svgRef.current.getScreenCTM().inverse()
        )
    }

    function iniciarArraste(event, tipo, origem, indice = null) {
        if (executando || arrasteRef.current || event.button !== 0) return

        event.preventDefault()

        const ponto = obterPontoSVG(event)

        arrasteRef.current = {
            tipo,
            indice,
            pointerId: event.pointerId,
            dx: ponto.x - origem.x,
            dy: ponto.y - origem.y
        }

        svgRef.current.setPointerCapture(event.pointerId)

        if (tipo === "bola") preparar({ x: origem.x, y: origem.y })
        else setPontoAtivo(indice)
    }

    function moverArraste(event) {
        const arraste = arrasteRef.current

        if (!arraste || event.pointerId !== arraste.pointerId) return

        const ponto = obterPontoSVG(event)
        const x = ponto.x - arraste.dx
        const y = ponto.y - arraste.dy

        if (arraste.tipo === "bola") {
            preparar(ajustarPosicao(pista, x, y))
            return
        }

        const { xMin, xMax, yMin, yMax, espaco } = LIMITES_EDITOR
        const i = arraste.indice
        const anterior = pontosEditados[i - 1]
        const proximo = pontosEditados[i + 1]

        const novo = {
            x: limitar(x, anterior ? anterior.x + espaco : xMin, proximo ? proximo.x - espaco : xMax),
            y: limitar(y, yMin, yMax)
        }

        aplicarPontos(pontosEditados.map((p, j) => (j === i ? novo : p)))
    }

    function finalizarArraste(event) {
        if (arrasteRef.current?.pointerId === event.pointerId) {
            arrasteRef.current = null
        }
    }

    function prepararExperimento(valores) {
        arrasteRef.current = null
        setPistaSelecionada(valores.pista)
        setPontoAtivo(null)
        setAvisoEditor("")
        setMassa(valores.massa)
        setFriccao(valores.friccao)
        setGravidade(valores.gravidade)
        setMostrarMenu(true)
        setMostrarGrafico(true)

        if (valores.vetores) setMostrarVetores(true)

        preparar(posicaoInicial(criarPista(
            valores.pista === "personalizada"
                ? curvaPorPontos(pontosEditados)
                : PISTAS[valores.pista].segmentos
        )))

        areaJogoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
    }

    function alternarTelaCheia() {
        const acao = document.fullscreenElement
            ? document.exitFullscreen()
            : areaJogoRef.current.requestFullscreen()

        acao?.catch((erro) => console.error("Erro na tela cheia:", erro))
    }

    useEffect(() => {
        function atualizarTelaCheia() {
            setTelaCheia(document.fullscreenElement === areaJogoRef.current)
        }

        document.addEventListener("fullscreenchange", atualizarTelaCheia)

        return () => {
            document.removeEventListener("fullscreenchange", atualizarTelaCheia)
        }
    }, [])

    useEffect(() => {
        if (!executando) return

        let quadroId
        let ultimoTempo = null
        let acumulado = 0

        function animar(timestamp) {
            if (ultimoTempo !== null) {
                acumulado += Math.min((timestamp - ultimoTempo) / 1000, 0.05)
            }

            ultimoTempo = timestamp

            let estado = estadoRef.current

            const corrida = corridaRef.current

            while (acumulado >= PASSO && !estado.parado) {
                estado = avancar(estado, pista, gravidade, friccao)
                acumulado -= PASSO

                if (corrida) {
                    corrida.passos += 1
                    corrida.velocidadeMaxima = Math.max(
                        corrida.velocidadeMaxima,
                        Math.hypot(estado.vx, estado.vy) / ESCALA_PX_METRO
                    )
                }
            }

            if (corrida && estado.contato) {
                corrida.termica = calcularEnergias(
                    estado, corrida.massa, corrida.gravidade, corrida.energiaInicial
                ).termica
            }

            atualizarEstado(estado)

            if (estado.parado) {
                registrarCorrida(estado.y >= ALTURA_REFERENCIA ? "chao" : "parou")
                setStatus("terminada")
                return
            }

            quadroId = requestAnimationFrame(animar)
        }

        quadroId = requestAnimationFrame(animar)

        return () => cancelAnimationFrame(quadroId)
    }, [executando, pista, gravidade, friccao])

    const energias = calcularEnergias(quadro, massa, gravidade, energiaInicialRef.current)

    const energiaTotal = Math.max(
        energiaInicialRef.current ??
        energias.potencial + energias.cinetica,
        0.000001
    )

    const barrasEnergia = [
        { nome: "Ep", cor: "#36CE77", valor: energias.potencial },
        { nome: "Ec", cor: "#F2CE48", valor: energias.cinetica },
        { nome: "Et", cor: "#FF704A", valor: energias.termica }
    ]

    const mensagemFim = quadro.y >= ALTURA_REFERENCIA
        ? "O Pokémon chegou ao chão."
        : "O Pokémon parou na pista."

    const bloqueado = status !== "pronta"
    const indicePista = IDS_PISTAS.indexOf(pistaSelecionada)
    const podeTelaCheia = document.fullscreenEnabled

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
                                    className="px-1 text-xl leading-none text-gray-400 hover:text-[#731717]">
                                    ×
                                </button>
                            </div>

                            <div className="border-b border-[#18244B]/30 py-2">
                                <p className="mb-1 text-sm font-bold">Visualizar</p>
                                <Alternador nome="Gráfico" ativo={mostrarGrafico} onAlterar={setMostrarGrafico} />
                                <Alternador nome="Régua" ativo={mostrarRegua} onAlterar={setMostrarRegua} />
                                <Alternador nome="Vetores" ativo={mostrarVetores} onAlterar={setMostrarVetores} />
                            </div>

                            <div className="pt-2">
                                <p className="text-sm font-bold">Controles</p>

                                <Controle
                                    nome="Massa"
                                    texto={`${formatar(massa)} kg`}
                                    dica="Muda o valor das energias, não o movimento."
                                    min="0.5"
                                    max="10"
                                    step="0.5"
                                    value={massa}
                                    disabled={bloqueado}
                                    onChange={(e) => setMassa(Number(e.target.value))}
                                />
                                <Controle
                                    nome="Resistência"
                                    texto={`μ = ${formatar(friccao, 3)}`}
                                    dica="Quanto maior, mais energia vira calor no caminho."
                                    min="0"
                                    max="0.1"
                                    step="0.005"
                                    value={friccao}
                                    disabled={bloqueado}
                                    onChange={(e) => setFriccao(Number(e.target.value))}
                                />
                                <Controle
                                    nome="Gravidade"
                                    texto={`${formatar(gravidade)} m/s²`}
                                    dica="Terra: 9,8. Marte: 3,7. Lua: 1,6."
                                    min="1"
                                    max="20"
                                    step="0.1"
                                    value={gravidade}
                                    disabled={bloqueado}
                                    onChange={(e) => setGravidade(Number(e.target.value))}
                                />

                                {bloqueado && (
                                    <p className="text-[11px] text-gray-500">
                                        Reinicie a simulação para alterar os controles e a fase.
                                    </p>
                                )}
                            </div>

                            <div className="mt-3 border-t border-[#18244B]/30 pt-3">
                                <p className="mb-2 text-sm font-bold">Pokémon</p>

                                <div className="grid grid-cols-3 gap-2">
                                    {SPRITES.map((item) => (
                                        <button
                                            key={item.nome}
                                            type="button"
                                            onClick={() => setNomeSprite(item.nome)}
                                            aria-label={`Escolher ${item.nome}`}
                                            aria-pressed={sprite.nome === item.nome}
                                            title={item.nome}
                                            className={`flex aspect-square items-center justify-center overflow-hidden rounded-lg border-2 p-1 ${
                                                sprite.nome === item.nome
                                                    ? "border-[#731717] bg-[#FFE5E5]"
                                                    : "border-gray-200 bg-white hover:bg-[#FFE5E5]"
                                            }`}>
                                            <img
                                                src={item.imagem}
                                                alt=""
                                                draggable="false"
                                                className="h-full w-full object-contain"
                                                style={{ imageRendering: "pixelated" }}
                                            />
                                        </button>
                                    ))}
                                </div>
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

                            <p className="text-sm font-bold sm:text-base">PotenVolt</p>

                            <div className="flex items-center rounded-full bg-black/25">
                                <button
                                    type="button"
                                    aria-label="Fase anterior"
                                    disabled={bloqueado || indicePista <= 0}
                                    onClick={() => selecionarPista(IDS_PISTAS[indicePista - 1])}
                                    className="h-8 w-8 rounded-full text-lg hover:bg-white/15 disabled:opacity-30">
                                    ‹
                                </button>

                                <select
                                    aria-label="Escolher fase"
                                    value={pistaSelecionada}
                                    disabled={bloqueado}
                                    onChange={(e) => selecionarPista(e.target.value)}
                                    className="cursor-pointer bg-transparent px-1 text-sm font-semibold disabled:cursor-not-allowed">
                                    {IDS_PISTAS.map((id, i) => (
                                        <option key={id} value={id} className="text-black">
                                            Fase {i + 1}: {PISTAS[id].nome}
                                        </option>
                                    ))}
                                </select>

                                <button
                                    type="button"
                                    aria-label="Próxima fase"
                                    disabled={bloqueado || indicePista >= IDS_PISTAS.length - 1}
                                    onClick={() => selecionarPista(IDS_PISTAS[indicePista + 1])}
                                    className="h-8 w-8 rounded-full text-lg hover:bg-white/15 disabled:opacity-30">
                                    ›
                                </button>
                            </div>

                            <div className="ml-auto flex items-center gap-1">
                                <BotaoBarra
                                    rotulo={executando ? "Pausar simulação" : "Iniciar simulação"}
                                    onClick={alternarSimulacao}>
                                    <Icone preenchido d={executando ? "M7 5h3v14H7zM14 5h3v14h-3z" : "M7 4l13 8-13 8z"} />
                                </BotaoBarra>
                                <BotaoBarra
                                    rotulo="Mostrar ou ocultar o menu"
                                    aria-expanded={mostrarMenu}
                                    onClick={() => setMostrarMenu((atual) => !atual)}>
                                    <Icone d="M5 7h14M5 12h14M5 17h14" />
                                </BotaoBarra>
                                <BotaoBarra rotulo="Reiniciar simulação" onClick={reiniciarSimulacao}>
                                    <Icone d="M20 12a8 8 0 1 1-2.4-5.7M20 4v5h-5" />
                                </BotaoBarra>
                                <BotaoBarra
                                    rotulo="Ajuda"
                                    aria-expanded={mostrarAjuda}
                                    onClick={() => setMostrarAjuda((atual) => !atual)}>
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

                        <div className="relative aspect-[3/2] w-full">
                            <svg
                                ref={svgRef}
                                viewBox="0 0 1000 420"
                                preserveAspectRatio="xMidYMax meet"
                                className="absolute inset-0 h-full w-full touch-none select-none"
                                onPointerMove={moverArraste}
                                onPointerUp={finalizarArraste}
                                onPointerCancel={finalizarArraste}
                            >
                                {mostrarRegua && (
                                    <g pointerEvents="none" fill="white" stroke="white">
                                        {Array.from({ length: 16 }, (_, i) => (
                                            <g key={`x-${i}`}>
                                                <line x1={50 + i * 60} y1="41" x2={50 + i * 60} y2={ALTURA_REFERENCIA} strokeWidth="1" opacity="0.2" />
                                                <text x={50 + i * 60} y="416" fontSize="12" textAnchor="middle" stroke="none">{i * 2}</text>
                                            </g>
                                        ))}
                                        {Array.from({ length: 7 }, (_, i) => (
                                            <g key={`y-${i}`}>
                                                <line x1="50" y1={ALTURA_REFERENCIA - i * 60} x2="950" y2={ALTURA_REFERENCIA - i * 60} strokeWidth={i === 0 ? 2 : 1} opacity={i === 0 ? 1 : 0.2} />
                                                <text x="40" y={ALTURA_REFERENCIA + 4 - i * 60} fontSize="12" textAnchor="end" stroke="none">{i * 2}</text>
                                            </g>
                                        ))}
                                        <line x1="50" y1={ALTURA_REFERENCIA} x2="50" y2="25" strokeWidth="2" />
                                        <text x="972" y={ALTURA_REFERENCIA + 4} fontSize="13" stroke="none">m</text>
                                        <text x="50" y="18" fontSize="13" textAnchor="middle" stroke="none">h (m)</text>
                                    </g>
                                )}

                                <path
                                    d={pista.caminho}
                                    fill="none"
                                    stroke="#555555"
                                    strokeWidth="13"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />

                                {personalizada && !bloqueado && pontosEditados.map((p, i) => (
                                    <g
                                        key={i}
                                        className="cursor-move"
                                        onPointerDown={(e) => iniciarArraste(e, "ponto", p, i)}>
                                        <circle cx={p.x} cy={p.y} r="26" fill="transparent" />
                                        <circle
                                            cx={p.x}
                                            cy={p.y}
                                            r="12"
                                            fill={pontoAtivo === i ? "#EEFF07" : "#FFFFFF"}
                                            stroke="#731717"
                                            strokeWidth="4"
                                        />
                                    </g>
                                ))}

                                <g
                                    transform={`translate(${quadro.x}, ${quadro.y}) rotate(${quadro.angulo * 180 / Math.PI})`}
                                    onPointerDown={(e) => iniciarArraste(e, "bola", estadoRef.current)}
                                    style={{ cursor: executando ? "default" : "grab" }}>
                                    <circle r="34" fill="transparent" />
                                    <image
                                        href={sprite.imagem}
                                        transform={invertido ? "scale(-1, 1)" : undefined}
                                        x={-RAIO_POKEMON * (sprite.escala ?? 1)}
                                        y={-RAIO_POKEMON * (sprite.escala ?? 1)}
                                        width={RAIO_POKEMON * 2 * (sprite.escala ?? 1)}
                                        height={RAIO_POKEMON * 2 * (sprite.escala ?? 1)}
                                        preserveAspectRatio="xMidYMid meet"
                                    />
                                </g>

                                {mostrarVetores && (
                                    <>
                                        <Vetor centro={quadro} eixo="x" velocidade={quadro.vx} />
                                        <Vetor centro={quadro} eixo="y" velocidade={quadro.vy} />
                                    </>
                                )}
                            </svg>

                            {status === "terminada" && (
                                <p aria-live="polite" className="pointer-events-none absolute left-1/2 top-3 w-max max-w-[90%] -translate-x-1/2 rounded-full bg-white px-4 py-2 text-center text-xs font-semibold text-[#731717] shadow">
                                    {mensagemFim} ▶ repete e ⟳ reinicia.
                                </p>
                            )}

                            {mostrarAjuda && (
                                <div className="absolute inset-3 z-10 overflow-y-auto rounded-lg bg-white p-4 text-xs leading-relaxed shadow-lg sm:text-sm">
                                    <p className="mb-2 font-bold text-[#731717]">Como jogar</p>
                                    <p className="mb-2">
                                        Acompanhe o movimento de um Pokémon esférico por diferentes pistas e observe como as energias se transformam durante o percurso.
                                    </p>
                                    <p className="mb-2">
                                        Arraste o Pokémon para escolher a posição inicial e clique em ▶. Experimente alterar a massa, a resistência ao rolamento e a gravidade. Repare que a massa não muda a trajetória, só o valor das energias.
                                    </p>
                                    <p className="mb-2">
                                        Em "Minha rampa", arraste os pontos brancos para mudar o formato. Use os botões para adicionar ou remover pontos.
                                    </p>
                                    <p className="mb-2">
                                        As setas mostram as componentes da velocidade: amarela na horizontal (vx) e azul na vertical (vy).
                                    </p>
                                    <p className="mb-2">
                                        Arrastar o Pokémon com a simulação pausada, ou clicar em reiniciar, começa uma nova simulação.
                                    </p>
                                    <p className="mb-3">
                                        <span className="font-bold">Quer aprender mais?</span> A faixa escura abaixo do jogo explica o que está acontecendo. Mais abaixo, há a tabela das suas simulações, experimentos e explicações sobre as energias.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setMostrarAjuda(false)}
                                        className="rounded-full bg-[#731717] px-5 py-1.5 text-xs font-semibold text-white">
                                        Fechar
                                    </button>
                                </div>
                            )}
                        </div>

                        <Narracao texto={narrar({ status, quadro, friccao, personalizada, resultado })} />

                        {personalizada && (
                            <div className="flex flex-wrap items-center justify-center gap-2 bg-[#5C1212] p-3 text-white">
                                <button type="button" onClick={adicionarPonto} disabled={bloqueado || pontosEditados.length >= LIMITES_EDITOR.maxPontos} className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#731717] disabled:opacity-40">
                                    + Ponto
                                </button>
                                <button type="button" onClick={removerPonto} disabled={bloqueado || pontosEditados.length <= LIMITES_EDITOR.minPontos} className="rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-[#731717] disabled:opacity-40">
                                    − Ponto
                                </button>
                                <button type="button" onClick={restaurarPontos} disabled={bloqueado} className="rounded-full border border-white/60 px-4 py-1.5 text-xs font-semibold disabled:opacity-40">
                                    Restaurar rampa
                                </button>
                                <p aria-live="polite" className="w-full text-center text-xs text-white/85">
                                    {bloqueado
                                        ? "Reinicie (⟳) para voltar a editar."
                                        : avisoEditor || "Arraste os pontos brancos para moldar a sua rampa."}
                                </p>
                            </div>
                        )}
                    </section>

                    <aside className="order-3 flex flex-col gap-3">
                        {mostrarGrafico && (
                            <div className={`space-y-3 p-3 ${CARTAO}`}>
                                {barrasEnergia.map((energia) => (
                                    <div key={energia.nome} className="flex items-center gap-2">
                                        <span className="w-6 text-sm font-semibold">
                                            E<sub>{energia.nome.slice(1)}</sub>
                                        </span>
                                        <div className="h-3.5 flex-1 overflow-hidden rounded-full bg-gray-200">
                                            <div
                                                className="h-full rounded-full"
                                                style={{
                                                    backgroundColor: energia.cor,
                                                    width: `${Math.min(100, energia.valor / energiaTotal * 100)}%`
                                                }}
                                            />
                                        </div>
                                        <span className="w-16 text-right text-[11px] tabular-nums">
                                            {formatar(energia.valor)} J
                                        </span>
                                    </div>
                                ))}
                                <LegendaEnergias />
                            </div>
                        )}

                        <FormulasAoVivo
                            quadro={quadro}
                            massa={massa}
                            gravidade={gravidade}
                            energias={energias}
                            energiaInicial={energiaInicialRef.current}
                        />

                        <Explicacao titulo="Potencial Gravitacional" formula="Ep = m · g · h">
                            <p>É a energia guardada na altura. Quanto mais alto o Pokémon está, mais energia potencial ele tem.</p>
                            <p>m: massa; g: gravidade; h: altura (medida a partir do chão do gráfico).</p>
                        </Explicacao>

                        <Explicacao titulo="Cinética" formula="Ec = ½ · m · v² + ⅕ · m · r² · ω²">
                            <p>É a energia do movimento. Como o Pokémon rola, uma parte dela está em andar para a frente e outra em girar.</p>
                            <p>v: velocidade; r: raio; ω: velocidade de giro.</p>
                        </Explicacao>

                        <Explicacao titulo="Térmica" formula="Et = E₀ − Ep − Ec">
                            <p>É a energia que virou calor e não volta a virar movimento. Ela aparece por causa da resistência, do pouso depois de um salto e das batidas.</p>
                            <p>E₀: energia total no começo.</p>
                        </Explicacao>
                    </aside>
                </div>

                <div className="mt-6 space-y-3">
                    <Historico corridas={historico} onLimpar={() => setHistorico([])} />
                    <Experimentos onPreparar={prepararExperimento} />
                    <Conceitos />
                </div>

                <div className="mt-8">
                    <Comments minigameId={1} />
                </div>
            </main>

            <Footer />
        </div>
    )
}

export default EnergyGame
