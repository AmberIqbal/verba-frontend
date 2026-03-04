import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Signup from "./Component/Signup/signup";
import PrivateRoute from "./Component/PrivateRoute";
import axios from "axios";
import Login from "./Component/Login/login";
import Contact from "./Component/Contact/contact";
import "./App.css";
function App() {
  return (
    <div>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route path="/signup" element={<Signup />} />
          <Route
            path="/contact"
            element={
              <PrivateRoute>
                <Contact />
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
    </div>
  );
}

export default App;
