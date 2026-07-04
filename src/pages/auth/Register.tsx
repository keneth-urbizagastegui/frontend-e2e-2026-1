import axios from "axios";
import { ArrowRight, Car, Lock, Mail, ShieldAlert, User } from "lucide-react";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { Role } from "../../types";

export const Register: React.FC = () => {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<Role>("PASSENGER");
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

    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setLoading(true);

    try {
      await register(firstName, lastName, email, password, role);
      // El useEffect anterior se encargará de la redirección
    } catch (err) {
      console.error(err);
      if (axios.isAxiosError(err) && err.response && err.response.data) {
        // Puede venir como { error: "msg" } o errores de validación de campos { field: "msg" }
        const data = err.response.data as Record<string, unknown>;
        if (data.error && typeof data.error === "string") {
          setError(data.error);
        } else if (typeof data === "object" && data !== null) {
          // Si es un objeto de errores de validación, mostrar el primero
          const firstKey = Object.keys(data)[0];
          setError(`${firstKey}: ${String(data[firstKey])}`);
        } else {
          setError(
            "Ocurrió un error al registrarse. Por favor, intenta de nuevo.",
          );
        }
      } else {
        setError(
          "Ocurrió un error de red o de servidor. Por favor, intenta de nuevo.",
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-base-300 px-4 py-8">
      <div className="card w-full max-w-lg bg-base-100 shadow-2xl border border-base-200">
        <div className="card-body">
          <div className="flex flex-col items-center gap-2 mb-6">
            <div className="p-3 bg-primary text-primary-content rounded-2xl shadow-md">
              <Car className="h-8 w-8" />
            </div>
            <h2 className="text-3xl font-extrabold tracking-wider text-center">
              Crear Cuenta
            </h2>
            <p className="text-sm text-base-content/60">
              Regístrate en Uber Clone para empezar a viajar o conducir.
            </p>
          </div>

          {error && (
            <div className="alert alert-error mb-4 shadow-sm py-3">
              <ShieldAlert className="h-5 w-5 shrink-0" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text font-semibold">Nombre</span>
                </label>
                <div className="input input-bordered flex items-center gap-2">
                  <User className="h-4 w-4 text-base-content/40" />
                  <input
                    type="text"
                    className="grow"
                    placeholder="Juan"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-control">
                <label className="label py-1">
                  <span className="label-text font-semibold">Apellido</span>
                </label>
                <div className="input input-bordered flex items-center gap-2">
                  <User className="h-4 w-4 text-base-content/40" />
                  <input
                    type="text"
                    className="grow"
                    placeholder="Perez"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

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
                  placeholder="juan.perez@uber.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold">
                  Contraseña (Mínimo 6 caracteres)
                </span>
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

            <div className="form-control">
              <label className="label py-1">
                <span className="label-text font-semibold">
                  Selecciona tu Rol
                </span>
              </label>
              <div className="flex gap-4 mt-1">
                <label className="label cursor-pointer flex-1 justify-start gap-3 border border-base-300 rounded-xl px-4 py-3 bg-base-200/50 hover:bg-base-200 transition-colors">
                  <input
                    type="radio"
                    name="role"
                    className="radio radio-primary"
                    checked={role === "PASSENGER"}
                    onChange={() => setRole("PASSENGER")}
                  />
                  <div>
                    <span className="label-text font-bold block">Pasajero</span>
                    <span className="text-xs text-base-content/50">
                      Quiero pedir viajes rápidos
                    </span>
                  </div>
                </label>

                <label className="label cursor-pointer flex-1 justify-start gap-3 border border-base-300 rounded-xl px-4 py-3 bg-base-200/50 hover:bg-base-200 transition-colors">
                  <input
                    type="radio"
                    name="role"
                    className="radio radio-secondary"
                    checked={role === "DRIVER"}
                    onChange={() => setRole("DRIVER")}
                  />
                  <div>
                    <span className="label-text font-bold block">
                      Conductor
                    </span>
                    <span className="text-xs text-base-content/50">
                      Quiero ofrecer viajes
                    </span>
                  </div>
                </label>
              </div>
            </div>

            <button
              type="submit"
              className={`btn btn-primary mt-4 w-full text-base font-bold shadow-md ${
                loading ? "loading" : ""
              }`}
              disabled={loading}
            >
              {loading ? "Creando cuenta..." : "Registrarse"}
            </button>
          </form>

          <div className="divider my-6 text-xs text-base-content/40 uppercase">
            ¿Ya tienes cuenta?
          </div>

          <p className="text-center text-sm text-base-content/70">
            Inicia sesión con tu correo existente.{" "}
            <Link
              to="/login"
              className="link link-primary font-semibold flex items-center justify-center gap-1 mt-1"
            >
              Iniciar Sesión <ArrowRight className="h-4 w-4" />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
