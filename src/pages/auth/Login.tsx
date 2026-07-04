import axios from "axios";
import { AlertTriangle, Car, Lock, Mail } from "lucide-react";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export const Login: React.FC = () => {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Redirigir si ya hay un usuario logueado
  React.useEffect(() => {
    if (user) {
      navigate(user.role === "DRIVER" ? "/driver" : "/passenger");
    }
  }, [user, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(email, password);
      // El useEffect anterior se encargará de la redirección
    } catch (err) {
      console.error(err);
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError(
          "Ocurrió un error al intentar iniciar sesión. Por favor, intenta de nuevo.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-base-300 px-4">
      <div className="card w-full max-w-md bg-base-100 shadow-2xl border border-base-200">
        <div className="card-body">
          <div className="flex flex-col items-center gap-2 mb-6">
            <div className="p-3 bg-primary text-primary-content rounded-2xl shadow-md">
              <Car className="h-8 w-8" />
            </div>
            <h2 className="text-3xl font-extrabold tracking-wider text-center">
              UBER<span className="text-secondary">CLONE</span>
            </h2>
            <p className="text-sm text-base-content/60">
              Bienvenido de vuelta. Ingresa tus credenciales.
            </p>
          </div>

          {error && (
            <div className="alert alert-error mb-4 shadow-sm py-3">
              <AlertTriangle className="h-5 w-5 shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold">
                  Correo electrónico
                </span>
              </label>
              <div className="input input-bordered flex items-center gap-2">
                <Mail className="h-4 w-4 text-base-content/40" />
                <input
                  type="email"
                  className="grow"
                  placeholder="ejemplo@uber.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold">Contraseña</span>
              </label>
              <div className="input input-bordered flex items-center gap-2">
                <Lock className="h-4 w-4 text-base-content/40" />
                <input
                  type="password"
                  className="grow"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className={`btn btn-primary mt-4 w-full text-base font-bold shadow-md ${
                loading ? "loading" : ""
              }`}
              disabled={loading}
            >
              {loading ? "Iniciando sesión..." : "Iniciar Sesión"}
            </button>
          </form>

          <div className="divider my-6 text-xs text-base-content/40 uppercase">
            ¿No tienes cuenta?
          </div>

          <p className="text-center text-sm text-base-content/70">
            Regístrate como pasajero o conductor en segundos.{" "}
            <Link to="/register" className="link link-primary font-semibold">
              Regístrate aquí
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
