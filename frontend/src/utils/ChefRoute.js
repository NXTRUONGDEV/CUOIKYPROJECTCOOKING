import { Navigate } from "react-router-dom";

const ChefRoute = ({ user, children }) => {
  // Chưa login
  if (!user) {
    return <Navigate to="/login" />;
  }

  // Không phải chef
  if (user.role !== "chef") {
    return <Navigate to="/" />;
  }

  return children;
};

export default ChefRoute;
