import { Link } from "react-router-dom";
import { PenLine, LogOut } from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";
export const api = axios.create({
  baseURL: (process.env.REACT_APP_URL || "") + "/api",
});
api.interceptors.request.use((c) => {
  const token = localStorage.getItem("token");
  if (token) c.headers.Authorization = "Bearer " + token;
  return c;
});
export function logout() {
  localStorage.removeItem("token");
  window.location.assign("/login");
}
api.interceptors.response.use(
  (r) => r,
  (e) => {
    if (
      e.response?.status === 401 &&
      e.config.headers.Authorization &&
      !e.config.url.startsWith("/users/") &&
      e.config.url !== "/responses"
    )
      logout();
    return Promise.reject(e);
  },
);
export function Brand() {
  return (
    <Link className="brand" to="/dashboard">
      <PenLine />
      FormBuilder
    </Link>
  );
}
export function Shell({ children }) {
  const [name, setName] = useState("");
  useEffect(() => {
    api
      .get("/users/profile")
      .then(({ data }) => setName(data.name))
      .catch(() => setName(""));
  }, []);
  return (
    <>
      <header>
        <nav>
          <Brand />
          <span className="who">{name}</span>
          <button className="quiet" onClick={logout}>
            <LogOut />
            Sign out
          </button>
        </nav>
      </header>
      <main>{children}</main>
    </>
  );
}
export function Back() {
  return (
    <Link className="back" to="/dashboard">
      ← All forms
    </Link>
  );
}
