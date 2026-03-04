import { Navigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
function PrivateRoute({ children }) {
  const authToken = localStorage.getItem("authToken");
  const isTokenExpired = (authToken) => {
    if (!authToken) {
      return true;
    }
    try {
      const decodedToken = jwtDecode(authToken);
      const currentTime = Date.now() / 1000;
      return decodedToken.exp < currentTime;
    } catch (error) {
      console.error("Error decoding token:", error);

      return true;
    }
  };
  if (authToken && !isTokenExpired(authToken)) {
    return children;
  } else {
    localStorage.removeItem("authToken");
    return <Navigate to="/login" replace />;
  }
}
export default PrivateRoute;
