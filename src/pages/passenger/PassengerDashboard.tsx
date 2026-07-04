import { ArrowRight, Calendar, Car, Navigation } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import type { Trip } from "../../types";

export const PassengerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const response = await apiClient.get<Trip[]>("/trips");
        // Ordenar del más reciente al más antiguo
        const sortedTrips = response.data.sort(
          (a, b) =>
            new Date(b.requestedAt).getTime() -
            new Date(a.requestedAt).getTime(),
        );
        setTrips(sortedTrips);
      } catch (err) {
        console.error("Error fetching trips:", err);
        setError("No se pudo cargar el historial de viajes.");
      } finally {
        setLoading(false);
      }
    };

    fetchTrips();
  }, []);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "PENDING":
        return <span className="badge badge-warning font-bold">Pendiente</span>;
      case "IN_PROGRESS":
        return (
          <span className="badge badge-info font-bold animate-pulse">
            En curso
          </span>
        );
      case "COMPLETED":
        return (
          <span className="badge badge-success font-bold">Completado</span>
        );
      default:
        return <span className="badge badge-ghost">{status}</span>;
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl">
      {/* Banner de bienvenida */}
      <div className="hero bg-base-200 rounded-3xl p-6 md:p-10 mb-8 border border-base-300 shadow-sm">
        <div className="hero-content flex-col md:flex-row justify-between w-full p-0 gap-6">
          <div className="text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-extrabold mb-2">
              ¡Hola, <span className="text-primary">{user?.firstName}</span>!
            </h1>
            <p className="text-base-content/70">
              ¿A dónde quieres ir hoy? Solicita un viaje rápido y seguro.
            </p>
          </div>
          <div className="shrink-0">
            <Link
              to="/passenger/request"
              className="btn btn-primary btn-lg shadow-md font-bold px-8 flex items-center gap-2"
            >
              <Navigation className="h-5 w-5" />
              Solicitar Viaje
            </Link>
          </div>
        </div>
      </div>

      {/* Historial de Viajes */}
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" />
            Tus Viajes Recientes
          </h2>
          <Link
            to="/history"
            className="btn btn-ghost btn-sm text-primary font-bold"
          >
            Ver todo el historial
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : error ? (
          <div className="alert alert-error shadow-sm">
            <span>{error}</span>
          </div>
        ) : trips.length === 0 ? (
          <div className="text-center py-12 bg-base-200/50 rounded-2xl border border-dashed border-base-300">
            <Car className="h-12 w-12 mx-auto text-base-content/30 mb-3" />
            <p className="text-base-content/60 font-semibold mb-2">
              No has realizado ningún viaje aún
            </p>
            <Link
              to="/passenger/request"
              className="btn btn-outline btn-primary btn-sm mt-2"
            >
              Pide tu primer viaje
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trips.slice(0, 6).map((trip) => (
              <div
                key={trip.id}
                className="card bg-base-100 border border-base-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="card-body p-5">
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-semibold text-base-content/50">
                      ID: {trip.id} ·{" "}
                      {new Date(trip.requestedAt).toLocaleDateString()}
                    </span>
                    {getStatusBadge(trip.status)}
                  </div>

                  <div className="flex flex-col gap-2 mb-4">
                    <div className="flex items-start gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-success mt-1.5 shrink-0"></div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-base-content/40 uppercase tracking-wider">
                          Origen
                        </span>
                        <span className="text-sm font-medium line-clamp-1">
                          {trip.pickupAddress}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <div className="w-2.5 h-2.5 rounded-full bg-error mt-1.5 shrink-0"></div>
                      <div className="flex flex-col">
                        <span className="text-xs font-bold text-base-content/40 uppercase tracking-wider">
                          Destino
                        </span>
                        <span className="text-sm font-medium line-clamp-1">
                          {trip.dropoffAddress}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="divider my-0"></div>

                  <div className="flex justify-between items-center mt-3">
                    <div className="flex items-center gap-2">
                      {trip.driver ? (
                        <div className="flex flex-col">
                          <span className="text-xs text-base-content/50">
                            Conductor
                          </span>
                          <span className="text-sm font-bold">
                            {trip.driver.firstName} {trip.driver.lastName}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs italic text-base-content/40">
                          Buscando conductor...
                        </span>
                      )}
                    </div>
                    <Link
                      to={`/passenger/trips/${trip.id}`}
                      className="btn btn-neutral btn-sm normal-case flex items-center gap-1"
                    >
                      Detalle
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
