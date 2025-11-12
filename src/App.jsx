
import { BrowserRouter, Routes, Route } from "react-router-dom"
import NavBar from "./components/NavBar"
import LoginView from "./Views/LoginView"
import CreateAccountView from "./Views/CreateAccountView"
import HomeView from "./Views/HomeView"
import SubmitView from "./Views/SubmitView"
import RecipeSearchView from "./Views/RecipeSearchView"
import RecipeDetailView from "./Views/RecipeDetailView"
import EditView from "./Views/EditView"
import ProfileView from "./Views/ProfileView"



function App() {

  return (
    <>
      <BrowserRouter>
        <NavBar/>
        <Routes>
          <Route path='/' element={<LoginView/>} />
          <Route path='/register' element={<CreateAccountView />} />
          <Route path='/home' element={<HomeView />} />
          <Route path='/submit' element={<SubmitView />} /> 
          <Route path='/search' element={<RecipeSearchView />} />
          <Route path='/recipes/:id' element={<RecipeDetailView />} />
          <Route path='/edit/:id' element={<EditView />} />
          <Route path='/profile' element={<ProfileView />} />

        </Routes>
      </BrowserRouter>
  
    </>
  )
}

export default App