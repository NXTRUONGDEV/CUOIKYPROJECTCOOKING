import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate  } from "react-router-dom";

import Header from "./components/Header/Header";
import Footer from "./components/Footer/Footer";

import Home from "./pages/Home";
import Detail from "./pages/Detail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AddRecipe from "./pages/AddRecipe";
import ProfileChef from "./pages/ProfileChef";
import ChefRoute from "./utils/ChefRoute";
import ChefDashboard from "./pages/ChefDashboard/index";
import ChefProfileEdit from "./pages/ChefProfileEdit/index";
import MyFavorites from "./pages/MyFavorites";
import MyFollowing from "./pages/MyFollowing";
import AdminDashboard from "./pages/AdminDashboard/index";

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <Router>
      <Header user={user} onLogout={handleLogout} />

      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/detail/:id" element={<Detail user={user} />} />
        <Route path="/login" element={<Login setUser={setUser} />} />
        <Route path="/register" element={<Register setUser={setUser} />} />

        {/* Chef */}
        <Route
          path="/chef/dashboard"
          element={
            user?.role === "chef" ? (
              <ChefDashboard user={user} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Admin */}
        <Route
          path="/admin/dashboard"
          element={
            user?.role === "admin" ? (
              <AdminDashboard user={user} />
            ) : (
              <Navigate to="/login" />
            )
          }
        />


        <Route
          path="/chef/add"
          element={
            <ChefRoute user={user}>
              <AddRecipe user={user} />
            </ChefRoute>
          }
        />

        <Route
          path="/chef/edit/:id"
          element={
            <ChefRoute user={user}>
              <AddRecipe user={user} />
            </ChefRoute>
          }
        />

        <Route
          path="/chef/edit-profile"
          element={
            <ChefRoute user={user}>
              <ChefProfileEdit />
            </ChefRoute>
          }
        />

        {/* User - Favorites and Following */}
        <Route path="/my-favorites" element={<MyFavorites />} />
        <Route path="/my-following" element={<MyFollowing />} />
        <Route path="/profile-chef/:chefId" element={<ProfileChef />} />
        </Routes>

        <Footer />
      </Router>
    );
}

export default App;
