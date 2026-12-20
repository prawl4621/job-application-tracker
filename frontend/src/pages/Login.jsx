import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { request, signIn } from "../utils/api";

export default function Login({ register = false }) {
  const [error, setError] = useState(
    location.search.includes("expired")
      ? "Session expired. Sign in again or start a new demo."
      : "",
  );
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    const data = Object.fromEntries(new FormData(event.target));
    try {
      if (register) await request("/register", "POST", data);
      await signIn(data.email, data.password);
      navigate("/");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  return (
    <main className="auth">
      <form onSubmit={submit}>
        <Link className="brand" to="/">
          <img src="/favicon.svg" alt="" />
          Applyflow
        </Link>
        <h1>{register ? "Create account" : "Sign in"}</h1>
        <p>Temporary workspace. Use fictional details only.</p>
        <label>
          Email
          <input required type="email" name="email" maxLength="120" />
        </label>
        <label>
          Password
          <input
            required
            type="password"
            name="password"
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={busy}>
          {register ? "Create account" : "Sign in"}
        </button>
        <Link to={register ? "/login" : "/register"}>
          {register ? "Already registered? Sign in" : "Create account"}
        </Link>
        <Link to="/">Back to workspace</Link>
      </form>
    </main>
  );
}
