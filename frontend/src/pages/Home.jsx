import { useRef, useEffect } from "react"
import { useLocation } from "react-router-dom"
import Header from "../components/header"
import minigames from "../data/minigames"
import MinigameCard from "../components/MinigameCard"
import pokeball from "../assets/bigPokeBall.png"
import Footer from "../components/footer"

function Home() {
    const jogosRef = useRef(null)
    const location = useLocation()

    function irParaJogos() {
        jogosRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center"
        })
    }

    useEffect(() => {
        if (location.state?.rolarPara === "jogos") {
            irParaJogos()
        }
    }, [location.key])

    return (
        <div
            className="flex min-h-screen w-full flex-col bg-[#731717]"
            style={{ fontFamily: "'Inter', sans-serif" }}
        >
            <Header />

            <main className="flex flex-1 flex-col">
                <section className="bg-[#731717] text-white">
                    <div className="mx-auto flex w-full max-w-[1440px] flex-col-reverse items-center gap-8 px-6 py-10 md:flex-row md:justify-between lg:px-[60px] lg:py-16">
                        <div className="flex flex-col items-center text-center md:items-start md:text-left">
                            <p className="max-w-[720px] text-3xl font-bold leading-tight sm:text-4xl lg:text-5xl lg:leading-[1.2]">
                                A física fica mais fácil com seus Pokémon favoritos
                            </p>

                            <p className="mt-6 text-base font-semibold lg:text-lg">
                                Minijogos interativos, desafios e conceitos de física de um jeito divertido.
                            </p>

                            <button
                                type="button"
                                onClick={irParaJogos}
                                className="mt-8 h-12 rounded-full bg-[#FFE5E5] px-6 text-base font-semibold text-[#731717] transition-transform hover:scale-105"
                            >
                                JOGAR AGORA
                            </button>
                        </div>

                        <img
                            src={pokeball}
                            alt=""
                            className="h-36 w-36 shrink-0 object-contain sm:h-48 sm:w-48 lg:mr-12 lg:h-64 lg:w-64"
                        />
                    </div>
                </section>

                <section
                    ref={jogosRef}
                    className="flex-1 bg-[#FFE5E5]"
                >
                    <div className="mx-auto w-full max-w-[1440px] px-6 py-12 lg:px-[60px] lg:py-16">
                        <h2 className="text-2xl font-bold text-[#18244B]">
                            Jogos
                        </h2>

                        <p className="mt-2 text-sm text-[#18244B]/70">
                            Cada jogo ensina um conceito diferente.
                        </p>

                        <div className="mt-8 grid grid-cols-1 justify-items-center gap-8 sm:grid-cols-2 md:grid-cols-3 lg:gap-12 xl:gap-20">
                            {minigames.map((minigame) => (
                                <MinigameCard
                                    key={minigame.id}
                                    minigame={minigame}
                                />
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    )
}

export default Home