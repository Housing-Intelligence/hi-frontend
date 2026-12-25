
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { login } from "../api/authApi";

function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const result = await login({ email, password });

      localStorage.setItem("accessToken", result.accessToken);
      navigate("/chat");
    } catch (error: any) {
      console.error("Login error:", error);

      setError(
        error.response?.data?.message ||
        error.message ||
        "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <section className="login-intro">
        <div className="login-brand">
          <span className="login-brand-mark" />
          HOUSING INTELLIGENCE
        </div>

        <div className="login-intro-content">
          <span className="login-eyebrow">
            MAKE BETTER HOUSING DECISIONS
          </span>

          <h1>
            Find a place
            <br />
            that feels right.
          </h1>

          <p>
            Understand housing, explore neighborhoods,
            and discover the details that make a place
            a better place to live.
          </p>

          <div className="login-features">
            <div>
              <span className="feature-number">01</span>
              <span>Explore neighborhoods</span>
            </div>

            <div>
              <span className="feature-number">02</span>
              <span>Understand local conditions</span>
            </div>

            <div>
              <span className="feature-number">03</span>
              <span>Make informed decisions</span>
            </div>
          </div>
        </div>

        <div className="login-intro-footer">
          Housing Intelligence · Beijing
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="login-card-heading">
            <span className="login-card-eyebrow">WELCOME BACK</span>
            <h2>Sign in</h2>
            <p>Enter your account details to continue.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-field">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>

            <div className="login-field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              className="login-submit"
              type="submit"
              disabled={loading || !email.trim() || !password}
            >
              {loading ? "Signing in..." : "Sign in"}
              {!loading && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <div className="login-card-footer">
            Secure access to your housing workspace.
          </div>
        </div>

        <div className="login-mobile-footer">
          HOUSING INTELLIGENCE · BEIJING
        </div>
      </section>
    </div>
  );
}

export default LoginPage;
