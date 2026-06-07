import { Route, Routes } from "react-router-dom";
import HomePage from "./pages/Home-Page";
import SignupPage from "./pages/Signup-Page";
import LoginPage from "./pages/Login-Page";

function App() {
  return (
    <div className="flex h-dvh w-full items-center justify-center">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </div>
  );
}

export default App;
