import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"

import Header from "../components/header"
import PokeNewton from "../assets/pokenewtonRed.png"
import API_URL from "../config/api"
import Footer from "../components/Footer"

const CLASSE_CAMPO = "h-[52px] w-full rounded-full border-2 border-white/80 bg-[#550F0F] px-5 text-white outline-none transition-colors placeholder:text-white/40 focus:border-[#EEFF07]"

function IconeOlho({ aberto }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      {!aberto && <path strokeLinecap="round" strokeLinejoin="round" d="M4 4l16 16" />}
    </svg>
  )
}

function Campo({ id, rotulo, children, ...props }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="pl-4 font-pixel text-sm text-white sm:text-base">
        {rotulo}
      </label>
      <div className="relative">
        <input
          id={id}
          required
          className={`${CLASSE_CAMPO} ${children ? "pr-12" : ""}`}
          {...props}
        />
        {children}
      </div>
    </div>
  )
}

function BotaoVisibilidade({ visivel, onClick, rotulo }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={rotulo}
      aria-pressed={visivel}
      className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-white/60 transition-colors hover:text-white"
    >
      <IconeOlho aberto={visivel} />
    </button>
  )
}

function Cadastro() {
  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [senhaConfirm, setSenhaConfirm] = useState("")
  const [mostrarSenha, setMostrarSenha] = useState(false)
  const [mostrarSenhaConfirm, setMostrarSenhaConfirm] = useState(false)

  const navigate = useNavigate()

  const [mensagem, setMensagem] = useState("")
  const [carregando, setCarregando] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setMensagem("")

    if (senha !== senhaConfirm) {
      setMensagem("As senhas não coincidem.")
      return
    }

    setCarregando(true)

    try {
      const resposta = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          nome,
          email,
          senha,
          senha_confirm: senhaConfirm
        })
      })

      const dados = await resposta.json()

      if (!resposta.ok) {
        setMensagem(dados.erro || "Não foi possível realizar o cadastro.")
        return
      }

      setMensagem("Cadastro realizado com sucesso!")
      
      setNome("")
      setEmail("")
      setSenha("")
      setSenhaConfirm("")
      navigate("/login")

    } catch (error) {
      setMensagem("Erro ao conectar com o servidor.")
      console.error(error)
    } finally {
      setCarregando(false)
    }
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-[#731717]">
      <Header />

      <main className="grid flex-1 grid-cols-1 md:min-h-[680px] md:grid-cols-[46%_54%] lg:min-h-[max(680px,calc(100vh-74px))]">
        <section className="flex flex-col items-center justify-center px-6 py-10">
          <div className="w-full max-w-[500px]">
            <p className="mx-auto mb-8 max-w-[420px] text-center font-pixel text-4xl leading-tight text-white drop-shadow-[0_5px_3px_rgba(0,0,0,0.55)] sm:text-5xl">
              Crie uma Conta!
            </p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <Campo
                id="nome"
                rotulo="Nome de Usuário"
                type="text"
                autoComplete="username"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
              />

              <Campo
                id="email"
                rotulo="Email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />

              <Campo
                id="senha"
                rotulo="Senha"
                type={mostrarSenha ? "text" : "password"}
                autoComplete="new-password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
              >
                <BotaoVisibilidade
                  visivel={mostrarSenha}
                  onClick={() => setMostrarSenha((prev) => !prev)}
                  rotulo="Alternar visibilidade da senha"
                />
              </Campo>

              <Campo
                id="senha-confirmacao"
                rotulo="Confirmar Senha"
                type={mostrarSenhaConfirm ? "text" : "password"}
                autoComplete="new-password"
                value={senhaConfirm}
                onChange={(e) => setSenhaConfirm(e.target.value)}
              >
                <BotaoVisibilidade
                  visivel={mostrarSenhaConfirm}
                  onClick={() => setMostrarSenhaConfirm((prev) => !prev)}
                  rotulo="Alternar visibilidade da confirmação de senha"
                />
              </Campo>

              <button
                type="submit"
                disabled={carregando}
                className="mx-auto mt-6 min-h-[56px] w-full max-w-[290px] cursor-pointer rounded-full bg-[#DFC8C8] px-6 font-pixel text-2xl text-[#550F0F] shadow-[0_5px_8px_rgba(0,0,0,0.35)] transition-transform hover:scale-105 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {carregando ? "Registrando..." : "Registrar"}
              </button>
            </form>

            <p aria-live="polite" className="mt-4 min-h-[20px] text-center text-sm font-semibold text-white">
              {mensagem}
            </p>

            <p className="mt-2 text-center text-sm text-white">
              Já possui uma conta?{" "}
              <Link to="/login" className="font-bold text-[#EEFF07] hover:underline">
                Faça login
              </Link>
            </p>

            <p className="mt-3 text-center">
              <Link to="/" className="text-sm text-white/60 hover:text-white">
                Voltar para o início
              </Link>
            </p>
          </div>
        </section>

        <div className="relative hidden overflow-hidden md:block">
          <img
            src={PokeNewton}
            alt="PokéNewton"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-black/75 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 left-0 w-6 bg-gradient-to-b from-[#7E2323] via-[#FEA7A7] to-[#DB3434] lg:w-8" />
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default Cadastro
