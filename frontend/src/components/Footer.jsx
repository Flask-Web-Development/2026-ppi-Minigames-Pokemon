
import { Link } from "react-router-dom"

const LINKS = {
    equipe: "/about",
    projeto: "https://github.com/Flask-Web-Development/",
    github: "https://github.com/Flask-Web-Development/2026-ppi-Minigames-Pokemon",
    documentacao: "https://github.com/Flask-Web-Development/2026-ppi-Minigames-Pokemon/blob/main/README.md"
}

const COLUNAS = [
    {
        titulo: "Sobre nós",
        itens: [
            { nome: "Equipe", url: LINKS.equipe },
            { nome: "Projeto", url: LINKS.projeto }
        ]
    },
    {
        titulo: "Técnico",
        itens: [
            { nome: "GitHub", url: LINKS.github },
            { nome: "Documentação", url: LINKS.documentacao }
        ]
    }
]

function ItemRodape({ nome, url }) {
    if (!url) return <span>{nome}</span>

    if (url.startsWith("/")) {
        return (
            <Link
                to={url}
                className="relative z-10 inline-block cursor-pointer hover:underline"
            >
                {nome}
            </Link>
        )
    }

    return (
        <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 inline-block cursor-pointer hover:underline"
        >
            {nome}
        </a>
    )
}

function Footer() {
    return (
        <footer
            className="w-full bg-[#731717] text-white"
            style={{ fontFamily: "'Inter', sans-serif" }}
        >
            <div className="mx-auto w-full max-w-[1440px] px-6 py-10 lg:px-[52px]">
                <div className="flex flex-col gap-10 lg:flex-row lg:justify-between">
                    <div className="max-w-[640px]">
                        <div
                            role="img"
                            aria-label="PokéNewton"
                            className="flex items-baseline text-[28px] text-[#EEFF07]"
                            style={{
                                fontFamily: "'Luckiest Guy', cursive",
                                WebkitTextStroke: "4px #0800E2",
                                paintOrder: "stroke fill"
                            }}
                        >
                            {"PokéNewTon".split("").map((letra, i) => (
                                <span
                                    key={i}
                                    className={[1, 3, 5, 6, 8].includes(i) ? "text-[21px]" : ""}
                                >
                                    {letra}
                                </span>
                            ))}
                        </div>

                        <p className="mt-4 text-sm leading-relaxed">
                            O PokéNewTon nasceu com a ideia de facilitar o aprendizado
                            de Física por meio de jogos, tornando a experiência mais
                            leve e divertida. Aqui, cada conceito vira um desafio
                            para você explorar, testar e descobrir.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-8 text-sm sm:grid-cols-3 lg:gap-20 lg:pr-12 lg:pt-4">
                        {COLUNAS.map((coluna) => (
                            <div key={coluna.titulo}>
                                <nav className="text-lg font-bold">
                                    {coluna.titulo}
                                </nav>

                                <ul className="mt-4 space-y-4">
                                    {coluna.itens.map((item) => (
                                        <li key={item.nome}>
                                            <ItemRodape
                                                nome={item.nome}
                                                url={item.url}
                                            />
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}

                        <div>
                            <nav className="text-lg font-bold">Atalhos</nav>

                            <ul className="mt-4 space-y-4">
                                <li>
                                    <Link
                                        to="/"
                                        onClick={() => window.scrollTo(0, 0)}
                                        className="hover:underline"
                                    >
                                        Início
                                    </Link>
                                </li>

                                <li>
                                    <Link
                                        to="/"
                                        state={{ rolarPara: "jogos" }}
                                        className="hover:underline"
                                    >
                                        Jogos
                                    </Link>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>

                <hr className="mt-16 border-white/40" />

                <div className="mx-auto mt-6 max-w-4xl text-center">
                    <p className="text-[10px] leading-relaxed text-white/65 sm:text-xs">
                        Pokémon, seus personagens, nomes e elementos visuais são
                        propriedades intelectuais protegidas de seus respectivos
                        titulares, incluindo Nintendo, Creatures Inc. e GAME FREAK inc.
                        O PokéNewton é um projeto acadêmico independente, sem vínculo,
                        patrocínio ou aprovação da The Pokémon Company.
                    </p>
                </div>
            </div>
        </footer>
    )
}

export default Footer
