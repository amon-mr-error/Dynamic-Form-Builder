import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import terrier from "../terrier.webp";
import { Brand, api } from "../components/UI";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
export default function LoginPage({ register = false }) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [show, setShow] = useState(false),
    go = useNavigate();
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post(
        register ? "/users" : "/users/login",
        Object.fromEntries(new FormData(e.currentTarget)),
      );
      localStorage.setItem("token", data.token);
      go("/dashboard");
    } catch (e) {
      setError(
        e.response?.data?.message || "Could not connect. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="auth">
      <Brand />
      <div className="entry">
        <img
          src={terrier}
          alt="A scruffy terrier with a pencil, sitting on a stack of paperwork"
        />
        <section>
          <form className="paper" onSubmit={submit}>
            <h1>{register ? "Create an account" : "Welcome back"}</h1>
            <p>
              {register
                ? "You can try out a form before you share it."
                : "Sign in to pick up where you left off."}
            </p>
            {register && (
              <label>
                Full name
                <input name="name" autoComplete="name" required />
              </label>
            )}
            <label>
              Email address
              <input
                placeholder="you@example.com"
                name="email"
                type="email"
                autoComplete="email"
                required
              />
            </label>
            <label>
              Password
              <span className="password">
                <input
                  name="password"
                  placeholder={
                    register ? "At least 6 characters" : "Enter your password"
                  }
                  minLength={register ? 6 : undefined}
                  type={show ? "text" : "password"}
                  autoComplete={register ? "new-password" : "current-password"}
                  required
                />
                <button
                  type="button"
                  className="quiet"
                  aria-label={show ? "Hide password" : "Show password"}
                  onClick={() => setShow(!show)}
                >
                  {show ? <EyeOff /> : <Eye />}
                </button>
              </span>
            </label>
            {error && <p role="alert">{error}</p>}
            <button disabled={busy}>
              {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
              <ArrowRight />
            </button>
          </form>
          <div>
            {register ? "Already have an account?" : "New to FormBuilder?"}{" "}
            <Link to={register ? "/login" : "/register"}>
              {register ? "Sign in" : "Create account"}
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
