import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import 'bootstrap/dist/css/bootstrap.min.css';

// 2. Import Font Awesome CSS (cho các icon)
import '@fortawesome/fontawesome-free/css/all.min.css';

// 3. Import CSS tùy chỉnh của theme (sẽ tạo ở bước 3)

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App/>
  </React.StrictMode>
);
