
import { BrowserRouter, Routes, Route } from "react-router-dom"
import NavBar from "./components/NavBar"
import LoginView from "./Views/LoginView"
import CreateAccountView from "./Views/CreateAccountView"
import HomeView from "./Views/HomeView"



function App() {

  return (
    <>
      <BrowserRouter>
        <NavBar/>
        <Routes>
          <Route path='/' element={<LoginView/>} />
          <Route path='/register' element={<CreateAccountView />} />
          <Route path='/home' element={<HomeView />} />
        
        </Routes>
      </BrowserRouter>
  
    </>
  )
}

export default App