
import Header from "../components/Header"
import Footer from "../components/Footer"

const EQUIPE = [
    "Alanderson Lima",
    "Alexandre do Nascimento",
    "Douglas Mesquita",
    "Gabriel Nascimento"
]

function About() {
    return (
        <div
            className="flex min-h-screen w-full flex-col bg-[#731717]"
            style={{ fontFamily: "'Inter', sans-serif" }}
        >
            <Header />

            <main className="flex-1">
                <section className="bg-[#731717] px-6 py-16 text-center text-white sm:py-24">
                    <div className="mx-auto max-w-4xl">
                        <p className="mb-4 text-sm font-bold uppercase tracking-[0.25em] text-[#FFE5E5]">
                            Conheça nosso projeto
                        </p>

                        <div className="text-4xl font-bold sm:text-6xl">
                            Sobre o PokéNewTon
                        </div>

                        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/85 sm:text-lg">
                            Aprender pode ser uma aventura! Unimos educação,
                            tecnologia e o universo Pokémon para transformar
                            conceitos de física e lógica em experiências
                            interativas.
                        </p>
                    </div>
                </section>

                <section className="bg-[#FFE5E5] px-6 py-16">
                    <div className="mx-auto max-w-5xl">
                        <div className="text-center text-3xl font-bold text-[#18244B]">
                            Nossa proposta
                        </div>

                        <p className="mx-auto mt-6 max-w-3xl text-center leading-relaxed text-[#18244B]/80">
                            O PokéNewTon é um projeto educacional desenvolvido
                            com o objetivo de tornar o aprendizado mais
                            acessível e interessante por meio de minijogos.
                            Cada jogo apresenta desafios que incentivam o
                            jogador a experimentar, raciocinar e compreender
                            conceitos enquanto aprende.
                        </p>

                        <div className="mt-12 grid gap-6 sm:grid-cols-2">
                            <article className="rounded-xl bg-white p-6 shadow-sm">
                                <div className="text-xl font-bold text-[#731717]">
                                    Aprendizado interativo
                                </div>

                                <p className="mt-3 text-sm leading-relaxed text-[#18244B]/75">
                                    Transformamos conceitos teóricos em
                                    desafios práticos, permitindo que o
                                    usuário aprenda explorando e testando
                                    diferentes possibilidades.
                                </p>
                            </article>

                            <article className="rounded-xl bg-white p-6 shadow-sm">
                                <div className="text-xl font-bold text-[#731717]">
                                    Tecnologia e educação
                                </div>

                                <p className="mt-3 text-sm leading-relaxed text-[#18244B]/75">
                                    Utilizamos desenvolvimento web para
                                    construir experiências educativas,
                                    aproximando programação e conhecimento
                                    científico.
                                </p>
                            </article>
                        </div>
                    </div>
                </section>

                <section className="bg-[#731717] px-6 py-16 text-white">
                    <div className="mx-auto max-w-5xl">
                        <div className="text-center text-3xl font-bold">
                            Nossa equipe
                        </div>

                        <p className="mt-4 text-center text-sm text-white/75">
                            Conheça os integrantes responsáveis pelo projeto.
                        </p>

                        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {EQUIPE.map((nome) => (
                                <article
                                    key={nome}
                                    className="rounded-xl border border-white/20 bg-white/10 p-6 text-center transition-transform hover:-translate-y-1"
                                >
                                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#FFE5E5] text-2xl font-bold text-[#731717]">
                                        {nome.charAt(0)}
                                    </div>

                                    <div className="mt-4 font-bold">
                                        {nome}
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    )
}

export default About
