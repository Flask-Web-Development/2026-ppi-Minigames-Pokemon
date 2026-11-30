import { BrowserRouter, Routes, Route } from "react-router-dom"
import Home from "./pages/Home"
import ProjectileGame from "./pages/games/ProjectileGame"
import EnergyGame from "./pages/games/EnergyGame"
import LogicGates from "./pages/games/LogicGates"
import Register from "./pages/Register"
import Login from "./pages/Login"
import About from "./pages/AboutUs"
import { useEffect } from "react"
import API_URL from "./config/api"

import KarnaughTest from "./pages/games/KarnaughTest"


function App() {
  useEffect(() => {
    fetch(`${API_URL}/`)
      .then(res => res.json())
      .then(data => console.log("Flask:", data))
      .catch(error => console.error("Erro de conexão:", error))
  }, [])
  
  return (
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />}></Route>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/game/1" element={<EnergyGame />} ></Route>
        <Route path="/game/2" element={<ProjectileGame />}></Route>
        <Route path="/game/3" element={<LogicGates />}></Route>
        <Route path="/test" element={<KarnaughTest />}></Route>
      </Routes>
      
  )
}

export default App