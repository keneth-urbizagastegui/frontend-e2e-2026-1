import axios from "axios";
import {
  AlertCircle,
  Car,
  CheckCircle2,
  Navigation,
  Star,
  User,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import type { Trip } from "../../types";

export const DriverDashboard: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const [pendingTrips, setPendingTrips] = useState<Trip[]>([]);
  const [myTrips, setMyTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboardData = async () => {
    try {
      const [pendingRes, myRes] = await Promise.all([
        apiClient.get<Trip[]>("/trips/pending"),
        apiClient.get<Trip[]>("/trips/my"),
      ]);
      setPendingTrips(pendingRes.data);
      setMyTrips(myRes.data);
      setError(null);
    } catch (err) {
      console.error("Error fetching driver dashboard data:", err);
      setError("Ocurrió un error al cargar la información del panel.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchDashboardData();
  }, []);

  const handleAcceptTrip = async (tripId: number) => {
    setError(null);
    setActionLoading(tripId);

    try {
      await apiClient.patch(`/trips/${tripId}/accept`);
      await refreshUser(); // Actualizar disponibilidad en el contexto
      await fetchDashboardData(); // Recargar datos
    } catch (err) {
      console.error("Error accepting trip:", err);
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError("No se pudo aceptar el viaje. Intenta nuevamente.");
      }
    } finally {
      setActionLoading(null);
    }
  };

  const handleCompleteTrip = async (tripId: number) => {
    setError(null);
    setActionLoading(tripId);

    try {
      await apiClient.patch(`/trips/${tripId}/complete`);
      await refreshUser(); // Actualizar disponibilidad en el contexto
      await fetchDashboardData(); // Recargar datos
    } catch (err) {
      console.error("Error completing trip:", err);
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError("No se pudo completar el viaje. Intenta nuevamente.");
      }
    } finally {
      setActionLoading(null);
    }
  };

  // Identificar el viaje activo del conductor
  const activeTrip = myTrips.find((t) => t.status === "IN_PROGRESS");

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl">
      {/* Header del Conductor */}
      <div className="flex flex-col md:flex-row justify-between items-center bg-base-200 border border-base-300 rounded-3xl p-6 md:p-8 mb-8 shadow-sm gap-6">
        <div className="flex items-center gap-4 text-center md:text-left flex-col md:flex-row">
          <div className="avatar placeholder">
            <div className="bg-secondary text-secondary-content rounded-full w-16 h-16 flex items-center justify-center font-bold text-2xl">
              {user?.firstName.substring(0, 1)}
            </div>
          </div>
          <div>
            <h1 className="text-2xl font-black">Panel de Conductor</h1>
            <p className="text-sm text-base-content/65">
              Bienvenido, {user?.firstName} {user?.lastName} ·{" "}
              <span
                className={`badge badge-sm font-bold ${user?.available ? "badge-success" : "badge-error"}`}
              >
                {user?.available
                  ? "Disponible para viajes"
                  : "En servicio (Ocupado)"}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-base-100 rounded-2xl p-4 border border-base-300 shadow-sm shrink-0">
          <div className="flex flex-col items-center">
            <span className="text-xs uppercase font-extrabold tracking-widest text-base-content/40">
              Calificación
            </span>
            <div className="flex items-center gap-1.5 mt-1 text-warning">
              <Star className="h-6 w-6 fill-current" />
              <span className="font-extrabold text-2xl text-base-content">
                {user?.rating.toFixed(1)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-error mb-6 shadow-sm">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Columna Izquierda: Viaje Activo y Viajes Disponibles */}
          <div className="lg:col-span-2 flex flex-col gap-8">
            {/* Viaje Activo (IN_PROGRESS) */}
            {activeTrip && (
              <div className="card bg-secondary text-secondary-content border border-secondary-focus shadow-xl animate-pulse-subtle">
                <div className="card-body p-6">
                  <span className="badge badge-warning font-black uppercase tracking-wider text-xs">
                    Viaje Activo
                  </span>
                  <h2 className="card-title text-2xl font-extrabold mt-1">
                    Viaje en curso
                  </h2>

                  <div className="flex flex-col gap-2 my-4">
                    <div className="flex items-start gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-success mt-1.5 shrink-0"></div>
                      <div className="flex flex-col">
                        <span className="text-xs opacity-60 uppercase font-bold tracking-wider">
                          Origen
                        </span>
                        <span className="text-sm font-semibold">
                          {activeTrip.pickupAddress}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-error mt-1.5 shrink-0"></div>
                      <div className="flex flex-col">
                        <span className="text-xs opacity-60 uppercase font-bold tracking-wider">
                          Destino
                        </span>
                        <span className="text-sm font-semibold">
                          {activeTrip.dropoffAddress}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="divider divider-neutral my-1"></div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-2">
                      <User className="h-5 w-5 text-neutral-content opacity-75" />
                      <div className="flex flex-col">
                        <span className="text-xs opacity-60">Pasajero</span>
                        <span className="text-sm font-bold">
                          {activeTrip.passenger.firstName}{" "}
                          {activeTrip.passenger.lastName}
                        </span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Link
                        to={`/driver/trips/${activeTrip.id}`}
                        className="btn btn-neutral btn-sm normal-case"
                      >
                        Detalle
                      </Link>
                      <button
                        onClick={() => handleCompleteTrip(activeTrip.id)}
                        className={`btn btn-accent btn-sm shadow-md font-bold ${
                          actionLoading === activeTrip.id ? "loading" : ""
                        }`}
                        disabled={actionLoading !== null}
                      >
                        Completar Viaje
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Viajes Disponibles (PENDING) */}
            <div className="flex flex-col gap-4">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Navigation className="h-6 w-6 text-primary" />
                Viajes Solicitados (Disponibles)
              </h2>

              {pendingTrips.length === 0 ? (
                <div className="bg-base-200/50 rounded-2xl p-8 text-center border border-dashed border-base-300">
                  <Car className="h-10 w-10 mx-auto text-base-content/30 mb-2" />
                  <p className="text-base-content/60 font-medium">
                    No hay solicitudes de viaje pendientes en este momento.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {pendingTrips.map((trip) => (
                    <div
                      key={trip.id}
                      className="card bg-base-100 border border-base-200 shadow-sm hover:shadow-md transition-shadow"
                    >
                      <div className="card-body p-5">
                        <div className="flex justify-between items-center mb-3">
                          <span className="text-xs font-semibold text-base-content/40">
                            ID: {trip.id} · Pedido hace:{" "}
                            {Math.round(
                              (Date.now() -
                                new Date(trip.requestedAt).getTime()) /
                                60000,
                            )}{" "}
                            min
                          </span>
                          <span className="badge badge-warning font-bold badge-sm">
                            Esperando Conductor
                          </span>
                        </div>

                        <div className="flex flex-col gap-2 mb-4">
                          <div className="flex items-start gap-2.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-success mt-1.5 shrink-0"></div>
                            <div className="flex flex-col">
                              <span className="text-xs font-semibold text-base-content/40 uppercase tracking-wider">
                                Origen
                              </span>
                              <span className="text-sm font-medium">
                                {trip.pickupAddress}
                              </span>
                            </div>
                          </div>
                          <div className="flex items-start gap-2.5">
                            <div className="w-2.5 h-2.5 rounded-full bg-error mt-1.5 shrink-0"></div>
                            <div className="flex flex-col">
                              <span className="text-xs font-semibold text-base-content/40 uppercase tracking-wider">
                                Destino
                              </span>
                              <span className="text-sm font-medium">
                                {trip.dropoffAddress}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="divider my-0"></div>

                        <div className="flex justify-between items-center mt-3">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-base-content/40" />
                            <div className="flex flex-col">
                              <span className="text-xs text-base-content/50">
                                Pasajero
                              </span>
                              <span className="text-sm font-bold">
                                {trip.passenger.firstName}{" "}
                                {trip.passenger.lastName}
                              </span>
                            </div>
                          </div>

                          <div className="flex gap-2">
                            <Link
                              to={`/driver/trips/${trip.id}`}
                              className="btn btn-ghost btn-sm normal-case text-primary font-bold"
                            >
                              Ver Mapa/Detalle
                            </Link>
                            <button
                              onClick={() => handleAcceptTrip(trip.id)}
                              className={`btn btn-primary btn-sm shadow-md font-bold ${
                                actionLoading === trip.id ? "loading" : ""
                              }`}
                              disabled={actionLoading !== null || !!activeTrip}
                              title={
                                activeTrip
                                  ? "Termina tu viaje activo antes de tomar uno nuevo"
                                  : ""
                              }
                            >
                              Aceptar Viaje
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Columna Derecha: Tus viajes completados recientemente */}
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg flex items-center gap-2 text-base-content/75">
                <CheckCircle2 className="h-5 w-5 text-success" />
                Tus Servicios
              </h3>
              <Link
                to="/history"
                className="text-xs font-bold link link-primary"
              >
                Ver historial
              </Link>
            </div>

            {myTrips.filter((t) => t.status === "COMPLETED").length === 0 ? (
              <div className="bg-base-200/50 rounded-2xl p-4 text-center border border-dashed border-base-300">
                <p className="text-xs text-base-content/55">
                  No has completado viajes recientemente.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {myTrips
                  .filter((t) => t.status === "COMPLETED")
                  .slice(0, 5)
                  .map((trip) => (
                    <div
                      key={trip.id}
                      className="bg-base-100 border border-base-200 rounded-2xl p-4 shadow-sm text-xs flex flex-col gap-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-base-content/65">
                          ID: {trip.id}
                        </span>
                        {trip.passengerRating !== null ? (
                          <div className="flex items-center gap-0.5 text-warning font-bold">
                            <Star className="h-3 w-3 fill-current" />
                            <span>{trip.passengerRating}</span>
                          </div>
                        ) : (
                          <span className="text-base-content/40 italic">
                            Sin calificar
                          </span>
                        )}
                      </div>

                      <div className="flex flex-col gap-1 text-base-content/75">
                        <p className="line-clamp-1">
                          <strong className="text-success">O:</strong>{" "}
                          {trip.pickupAddress}
                        </p>
                        <p className="line-clamp-1">
                          <strong className="text-error">D:</strong>{" "}
                          {trip.dropoffAddress}
                        </p>
                      </div>

                      <div className="divider my-0"></div>

                      <div className="flex justify-between items-center text-[10px] text-base-content/40">
                        <span>Pasajero: {trip.passenger.firstName}</span>
                        <span>
                          {new Date(
                            trip.completedAt || "",
                          ).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
