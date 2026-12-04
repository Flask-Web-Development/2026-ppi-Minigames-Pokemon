import { useEffect, useRef, useState } from "react"
import Header from "../components/header"
import Footer from "../components/Footer"

const FOTOS = import.meta.glob("../assets/equipe/*.{png,jpg,jpeg,webp,svg,gif}", {
    eager: true,
    import: "default"
})

const EQUIPE = [
    { nome: "Alanderson de Lima Soares", arquivo: "alanderson" },
    { nome: "Alexandre do Nascimento Cardoso", arquivo: "alexandre" },
    { nome: "Douglas Ryan Targino de Mesquita", arquivo: "douglas" },
    { nome: "Gabriel Nascimento de Lima", arquivo: "gabriel" }
]

const JOGOS = ["PotenVolt", "ObliCatch", "MagneGates"]

const SECAO = "px-6 py-16 sm:py-20"

const ICONES = "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons"

const logo = (pasta) => `${ICONES}/${pasta}/${pasta}-original.svg`

const PRINCIPIOS = [
    {
        titulo: "Ensino mais interativo",
        texto: "O estudante participa do jogo e controla o resultado, em vez de apenas ler e decorar.",
        icone: "M5 3l14 8-6 2-2 6z"
    },
    {
        titulo: "Aprender experimentando",
        texto: "Mudar valores e observar o que acontece ajuda a entender o motivo por trás de cada fórmula.",
        icone: "M9 3h6M10 3v6L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9V3"
    },
    {
        titulo: "Da teoria à prática",
        texto: "Rampas, lançamentos e circuitos lógicos mostram que os conceitos científicos estão em situações reais.",
        icone: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 11.5v1"
    },
    {
        titulo: "Interesse pela ciência",
        texto: "Com o universo Pokémon como ponto de partida, queremos que mais estudantes sintam vontade de aprender Física.",
        icone: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"
    }
]

const TECNOLOGIAS = [
    { nome: "React", descricao: "Construção da interface.", logos: [logo("react")] },
    { nome: "Tailwind CSS", descricao: "Estilização das páginas.", logos: [logo("tailwindcss")] },
    { nome: "Flask", descricao: "Back-end e API da plataforma.", logos: [logo("flask")] },
    { nome: "SQLAlchemy", descricao: "Comunicação com o banco de dados.", logos: [logo("sqlalchemy")] },
    { nome: "PostgreSQL", descricao: "Armazenamento dos dados.", logos: [logo("postgresql")] },
    { nome: "Git e GitHub", descricao: "Versionamento e trabalho em equipe.", logos: [logo("git"), logo("github")] }
]

const ETAPAS = [
    { titulo: "Interagir", texto: "O estudante controla o jogo e escolhe os valores." },
    { titulo: "Experimentar", texto: "Ele testa ideias e compara os resultados." },
    { titulo: "Visualizar", texto: "Ele vê o fenômeno acontecer na tela." }
]

const INSTITUICAO = [
    { rotulo: "Instituição", valor: "Instituto Federal do Rio Grande do Norte (IFRN)" },
    { rotulo: "Campus", valor: "Parnamirim" },
    { rotulo: "Curso", valor: "Técnico em Informática" },
    { rotulo: "Projeto", valor: "Projeto Integrador" }
]

const PROFESSORES = [
    {
        nome: "Daniel Aguiar",
        funcao: "Professor responsável pela disciplina",
        area: "Programação para Internet",
        cor: "#731717"
    },
    {
        nome: "Aline Gomes",
        funcao: "Professora orientadora",
        area: "Física",
        cor: "#18244B"
    }
]

function buscarFoto(arquivo) {
    const caminho = Object.keys(FOTOS).find(
        (item) => item.split("/").pop().replace(/\.[^.]+$/, "").toLowerCase() === arquivo
    )

    return caminho ? FOTOS[caminho] : null
}

function iniciais(nome) {
    return nome
        .split(" ")
        .filter((parte) => parte.length > 3)
        .slice(0, 2)
        .map((parte) => parte[0])
        .join("")
        .toUpperCase()
}

function Revelar({ children, atraso = 0 }) {
    const ref = useRef(null)
    const [visivel, setVisivel] = useState(false)

    useEffect(() => {
        const no = ref.current

        if (!no || typeof IntersectionObserver === "undefined") {
            setVisivel(true)
            return
        }

        const observador = new IntersectionObserver(
            ([entrada]) => {
                if (entrada.isIntersecting) {
                    setVisivel(true)
                    observador.disconnect()
                }
            },
            { threshold: 0.15 }
        )

        observador.observe(no)

        return () => observador.disconnect()
    }, [])

    return (
        <div
            ref={ref}
            style={{ transitionDelay: `${atraso}ms` }}
            className={`h-full transition-all duration-700 ease-out motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none ${
                visivel ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
            }`}>
            {children}
        </div>
    )
}

function Icone({ d }) {
    return (
        <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true">
            <path d={d} />
        </svg>
    )
}

function CabecalhoSecao({ titulo, texto, claro = false }) {
    return (
        <div className="mx-auto max-w-2xl text-center">
            <div className={`text-3xl font-bold ${claro ? "text-white" : "text-[#18244B]"}`}>
                {titulo}
            </div>

            {texto && (
                <div className={`mt-4 leading-relaxed ${claro ? "text-white/80" : "text-[#18244B]/75"}`}>
                    {texto}
                </div>
            )}
        </div>
    )
}

function ImagemPokemon({ arquivo, nome }) {
    const foto = buscarFoto(arquivo)

    return (
        <div className="mx-auto flex h-28 w-28 items-center justify-center overflow-hidden rounded-full bg-[#FFE5E5] sm:h-32 sm:w-32">
            {foto ? (
                <img
                    src={foto}
                    alt={`Pokémon que representa ${nome}`}
                    loading="lazy"
                    draggable="false"
                    className="h-full w-full object-contain p-2"
                />
            ) : (
                <div
                    role="img"
                    aria-label={`Espaço reservado para o Pokémon de ${nome}`}
                    className="flex h-[calc(100%-12px)] w-[calc(100%-12px)] flex-col items-center justify-center rounded-full border-2 border-dashed border-[#731717]/40 text-[#731717]/70">
                    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <rect x="3" y="4" width="18" height="16" rx="2" />
                        <circle cx="9" cy="10" r="1.8" />
                        <path d="M21 16l-5-5-8 9" />
                    </svg>
                    <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider">Pokémon</span>
                </div>
            )}
        </div>
    )
}

function LogoTecnologia({ src, nome }) {
    const [falhou, setFalhou] = useState(false)

    if (falhou) {
        return (
            <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-md bg-[#FFE5E5] text-xs font-bold text-[#731717]">
                {nome.slice(0, 2)}
            </span>
        )
    }

    return (
        <img
            src={src}
            alt=""
            loading="lazy"
            draggable="false"
            onError={() => setFalhou(true)}
            className="h-9 w-9 object-contain"
        />
    )
}

function About() {
    return (
        <div
            className="flex min-h-screen w-full flex-col bg-[#731717]"
            style={{ fontFamily: "'Inter', sans-serif" }}
        >
            <Header />

            <main className="flex-1">
                <section className="relative overflow-hidden bg-[#731717] px-6 py-16 text-center text-white sm:py-24">
                    <span aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[28px] border-white/5" />
                    <span aria-hidden="true" className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full border-[32px] border-white/5" />

                    <div className="relative mx-auto max-w-3xl">
                        <Revelar>
                            <div className="mb-4 text-sm font-bold uppercase tracking-[0.25em] text-[#FFE5E5]">
                                Conheça o projeto
                            </div>

                            <div className="text-4xl font-bold sm:text-6xl">
                                Sobre Nós
                            </div>

                            <div className="mt-4 text-lg font-semibold text-[#FFE5E5] sm:text-xl">
                                Onde a Física encontra o universo Pokémon
                            </div>

                            <div className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
                                O PokéNewTon é uma plataforma educacional que une elementos do
                                universo Pokémon a minigames para tornar o aprendizado de Física
                                mais interativo. Aqui, o estudante aprende jogando: interage,
                                testa ideias e vê os fenômenos acontecerem na tela.
                            </div>

                            <div className="mt-8 text-xs font-bold uppercase tracking-[0.2em] text-white/60">
                                Nossos minigames
                            </div>

                            <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
                                {JOGOS.map((jogo) => (
                                    <span
                                        key={jogo}
                                        className="rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-semibold">
                                        {jogo}
                                    </span>
                                ))}
                            </div>
                        </Revelar>
                    </div>
                </section>

                <section className={`bg-[#FFE5E5] ${SECAO}`}>
                    <div className="mx-auto max-w-5xl">
                        <Revelar>
                            <CabecalhoSecao
                                titulo="Nossa missão"
                                texto="Queremos que aprender Física seja uma descoberta, e não uma tarefa de memorização. Por isso, nossa missão é despertar a curiosidade pela ciência mostrando que os conceitos podem ser explorados na prática."
                            />
                        </Revelar>

                        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                            {PRINCIPIOS.map((principio, i) => (
                                <Revelar key={principio.titulo} atraso={i * 80}>
                                    <article className="flex h-full flex-col items-center rounded-xl bg-white p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                                        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#731717] text-white">
                                            <Icone d={principio.icone} />
                                        </span>

                                        <div className="mt-4 text-lg font-bold leading-snug text-[#731717]">
                                            {principio.titulo}
                                        </div>

                                        <div className="mt-2 text-sm leading-relaxed text-[#18244B]/75">
                                            {principio.texto}
                                        </div>
                                    </article>
                                </Revelar>
                            ))}
                        </div>
                    </div>
                </section>

                <section className={`bg-[#731717] text-white ${SECAO}`}>
                    <div className="mx-auto max-w-5xl">
                        <Revelar>
                            <CabecalhoSecao
                                claro
                                titulo="Nossa equipe"
                                texto="Os quatro estudantes responsáveis pelo desenvolvimento do PokéNewTon."
                            />
                        </Revelar>

                        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {EQUIPE.map((membro, i) => (
                                <Revelar key={membro.arquivo} atraso={i * 80}>
                                    <article className="flex h-full flex-col items-center rounded-xl border border-white/20 bg-white/10 p-6 text-center transition-transform duration-300 hover:-translate-y-1">
                                        <ImagemPokemon arquivo={membro.arquivo} nome={membro.nome} />

                                        <div className="mt-4 font-bold leading-snug">
                                            {membro.nome}
                                        </div>

                                        <div className="mt-auto pt-3 text-xs text-white/70">
                                            Integrante da equipe
                                        </div>
                                    </article>
                                </Revelar>
                            ))}
                        </div>
                    </div>
                </section>

                <section className={`bg-[#FFE5E5] ${SECAO}`}>
                    <div className="mx-auto max-w-5xl">
                        <Revelar>
                            <CabecalhoSecao
                                titulo="Principais tecnologias utilizadas"
                                texto="As ferramentas que dão vida à interface, à API e ao banco de dados da plataforma."
                            />
                        </Revelar>

                        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {TECNOLOGIAS.map((tecnologia, i) => (
                                <Revelar key={tecnologia.nome} atraso={(i % 3) * 80}>
                                    <article className="flex h-full flex-col items-center rounded-xl bg-white p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                                        <div className="flex h-12 items-center justify-center gap-2">
                                            {tecnologia.logos.map((src) => (
                                                <LogoTecnologia key={src} src={src} nome={tecnologia.nome} />
                                            ))}
                                        </div>

                                        <div className="mt-3 text-lg font-bold text-[#731717]">
                                            {tecnologia.nome}
                                        </div>

                                        <div className="mt-1 text-sm leading-relaxed text-[#18244B]/75">
                                            {tecnologia.descricao}
                                        </div>
                                    </article>
                                </Revelar>
                            ))}
                        </div>
                    </div>
                </section>

                <section className={`bg-[#731717] text-white ${SECAO}`}>
                    <div className="mx-auto max-w-5xl">
                        <Revelar>
                            <CabecalhoSecao
                                claro
                                titulo="Nossa proposta educacional"
                                texto="No PokéNewTon, entretenimento e educação caminham juntos. O universo Pokémon chama a atenção, e os minigames transformam essa atenção em aprendizado, por meio da interação, da experimentação e da visualização de fenômenos físicos."
                            />
                        </Revelar>

                        <div className="mt-12 grid gap-5 sm:grid-cols-3">
                            {ETAPAS.map((etapa, i) => (
                                <Revelar key={etapa.titulo} atraso={i * 80}>
                                    <article className="flex h-full flex-col items-center rounded-xl border border-white/20 bg-white/10 p-6 text-center transition-transform duration-300 hover:-translate-y-1">
                                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFE5E5] text-lg font-bold text-[#731717]">
                                            {i + 1}
                                        </span>

                                        <div className="mt-3 text-lg font-bold">
                                            {etapa.titulo}
                                        </div>

                                        <div className="mt-1 text-sm leading-relaxed text-white/75">
                                            {etapa.texto}
                                        </div>
                                    </article>
                                </Revelar>
                            ))}
                        </div>

                        <Revelar>
                            <div className="mx-auto mt-10 max-w-2xl rounded-xl border border-[#FFE5E5]/30 bg-[#FFE5E5]/10 px-6 py-5 text-center font-semibold leading-relaxed text-[#FFE5E5]">
                                Nosso objetivo não é apenas oferecer jogos, e sim usar a
                                interatividade como ferramenta de aprendizagem.
                            </div>
                        </Revelar>
                    </div>
                </section>

                <section className="bg-[#FFE5E5] px-6 pb-8 pt-16 sm:pt-20">
                    <div className="mx-auto max-w-5xl">
                        <Revelar>
                            <CabecalhoSecao
                                titulo="Orientação e instituição"
                                texto="O PokéNewTon é um Projeto Integrador do curso Técnico em Informática do IFRN, desenvolvido com a orientação de dois professores."
                            />
                        </Revelar>

                        <div className="mt-12">
                            <Revelar>
                                <article className="rounded-xl bg-white p-6 shadow-sm">
                                    <dl className="grid grid-cols-1 gap-6 text-center sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#18244B]/10">
                                        {INSTITUICAO.map((item) => (
                                            <div key={item.rotulo} className="flex flex-col items-center px-4">
                                                <dt className="text-xs font-bold uppercase tracking-widest text-[#731717]">
                                                    {item.rotulo}
                                                </dt>
                                                <dd className="mt-2 text-sm font-semibold leading-snug text-[#18244B]">
                                                    {item.valor}
                                                </dd>
                                            </div>
                                        ))}
                                    </dl>
                                </article>
                            </Revelar>
                        </div>

                        <div className="mt-12 text-center text-sm font-bold uppercase tracking-[0.2em] text-[#18244B]/70">
                            Professores responsáveis
                        </div>

                        <div className="mx-auto mt-5 grid max-w-3xl gap-5 sm:grid-cols-2">
                            {PROFESSORES.map((professor, i) => (
                                <Revelar key={professor.nome} atraso={i * 80}>
                                    <article
                                        className="flex h-full flex-col items-center rounded-xl border-t-4 bg-white p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
                                        style={{ borderColor: professor.cor }}>
                                        <span
                                            aria-hidden="true"
                                            className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFE5E5] text-2xl font-bold"
                                            style={{ color: professor.cor }}>
                                            {professor.nome.charAt(0)}
                                        </span>

                                        <div className="mt-4 text-lg font-bold text-[#18244B]">
                                            {professor.nome}
                                        </div>

                                        <span
                                            className="mt-2 inline-block rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white"
                                            style={{ backgroundColor: professor.cor }}>
                                            {professor.area}
                                        </span>

                                        <div className="mt-2 text-sm leading-snug text-[#18244B]/75">
                                            {professor.funcao}
                                        </div>
                                    </article>
                                </Revelar>
                            ))}
                        </div>
                    </div>
                </section>

                <div aria-hidden="true" className="bg-[#FFE5E5]">
                    <svg viewBox="0 0 1440 80" preserveAspectRatio="none" className="block h-10 w-full sm:h-16">
                        <path d="M0 44 C 240 92 480 4 720 44 S 1200 84 1440 30 V80 H0 Z" fill="#731717" />
                    </svg>
                </div>
            </main>

            <Footer />
        </div>
    )
}

export default About
