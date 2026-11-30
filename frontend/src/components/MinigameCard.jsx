import { useState } from "react"
import { useNavigate } from "react-router-dom"
import QuestionMarkImg from "../assets/QuestionMark.png"
import potenvoltImg from "../assets/potenvolt.png"
import oblicatchImg from "../assets/oblicatch.png"
import magnegateImg from "../assets/magnegate.png"

const IMAGENS = {
    1: potenvoltImg,
    2: oblicatchImg,
    3: magnegateImg
}

function MinigameCard({ minigame }) {
    const navigate = useNavigate()
    const [mostrarDetalhes, setMostrarDetalhes] = useState(false)

    return (
        <article className="relative aspect-square w-full max-w-sm rounded-2xl shadow-[0_4px_6px_rgba(0,0,0,0.35)] transition-transform duration-200 hover:-translate-y-1">

            <button
                type="button"
                onClick={() => navigate(`/game/${minigame.id}`)}
                aria-label={`Jogar ${minigame.title}`}
                className="block h-full w-full cursor-pointer overflow-hidden rounded-2xl bg-[#7F7F7F]">
                <img
                    src={IMAGENS[minigame.id]}
                    alt=""
                    className="h-full w-full object-cover" />
            </button>

            <button
                type="button"
                aria-label={`Mais informações sobre ${minigame.title}`}
                aria-expanded={mostrarDetalhes}
                onClick={() => setMostrarDetalhes((aberto) => !aberto)}
                onBlur={() => setMostrarDetalhes(false)}
                className="peer absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full">
                <img src={QuestionMarkImg} alt="" className="h-full w-full object-contain" />
            </button>

            <div
                className={`pointer-events-none absolute left-3 right-3 top-16 z-10 rounded-lg bg-white p-3 text-sm text-gray-900 shadow-lg peer-hover:block ${mostrarDetalhes ? "block" : "hidden"}`}>
                {minigame.details || minigame.description}
            </div>
        </article>
    )
}

export default MinigameCard
