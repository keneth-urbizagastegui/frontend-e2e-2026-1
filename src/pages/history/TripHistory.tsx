import { Calendar, Eye, Filter, Star } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import type { Trip, TripStatus } from "../../types";

type FilterStatus = "ALL" | TripStatus;

export const TripHistory: React.FC = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [filteredTrips, setFilteredTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<FilterStatus>("ALL");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) return;
      setLoading(true);
      try {
        const endpoint = user.role === "DRIVER" ? "/trips/my" : "/trips";
        const response = await apiClient.get<Trip[]>(endpoint);
        // Ordenar del más reciente al más antiguo
        const sorted = response.data.sort(
          (a, b) =>
            new Date(b.requestedAt).getTime() -
            new Date(a.requestedAt).getTime(),
        );
        setTrips(sorted);
        setFilteredTrips(sorted);
        setError(null);
      } catch (err) {
        console.error("Error fetching trip history:", err);
        setError("No se pudo cargar el historial de viajes.");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  // Aplicar filtro cuando cambie el filtro o la lista de viajes
  useEffect(() => {
    if (statusFilter === "ALL") {
      setFilteredTrips(trips);
    } else {
      setFilteredTrips(trips.filter((t) => t.status === statusFilter));
    }
  }, [statusFilter, trips]);

  const getStatusBadge = (status: TripStatus) => {
    switch (status) {
      case "PENDING":
        return (
          <span className="badge badge-warning font-semibold">Pendiente</span>
        );
      case "IN_PROGRESS":
        return <span className="badge badge-info font-semibold">En curso</span>;
      case "COMPLETED":
        return (
          <span className="badge badge-success font-semibold">Completado</span>
        );
      default:
        return <span className="badge badge-ghost">{status}</span>;
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-5xl">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight flex items-center gap-2">
            <Calendar className="h-7 w-7 text-primary" />
            Historial de Viajes
          </h1>
          <p className="text-sm text-base-content/65">
            Mostrando tus viajes como{" "}
            <strong className="text-secondary">
              {user?.role === "DRIVER" ? "Conductor" : "Pasajero"}
            </strong>
          </p>
        </div>

        {/* Filtros */}
        <div className="flex items-center gap-2 bg-base-200 border border-base-300 rounded-xl px-3 py-1.5 w-full sm:w-auto shadow-sm">
          <Filter className="h-4 w-4 text-base-content/40" />
          <span className="text-xs font-bold text-base-content/60 uppercase">
            Filtrar por:
          </span>
          <select
            className="select select-ghost select-xs focus:bg-transparent font-bold focus:outline-none"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as FilterStatus)}
          >
            <option value="ALL">Todos los Estados</option>
            <option value="PENDING">Pendientes</option>
            <option value="IN_PROGRESS">En Progreso</option>
            <option value="COMPLETED">Completados</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="alert alert-error shadow-sm mb-6">
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-16">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      ) : filteredTrips.length === 0 ? (
        <div className="text-center py-16 bg-base-200/50 rounded-3xl border border-dashed border-base-300">
          <Calendar className="h-12 w-12 mx-auto text-base-content/30 mb-3" />
          <p className="text-base-content/65 font-bold">
            No se encontraron viajes
          </p>
          <p className="text-xs text-base-content/45 mt-1">
            Intenta cambiar el filtro de estado o realiza tu primer viaje.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto bg-base-100 border border-base-200 rounded-2xl shadow-sm">
          <table className="table table-zebra w-full text-left">
            <thead>
              <tr className="bg-base-200/80 text-xs font-extrabold uppercase text-base-content/60 tracking-wider">
                <th className="py-4">ID</th>
                <th>Fecha y Hora</th>
                <th>Ruta (Origen / Destino)</th>
                <th>{user?.role === "DRIVER" ? "Pasajero" : "Conductor"}</th>
                <th>Estado</th>
                <th>Calificación</th>
                <th className="text-right py-4 pr-6">Acciones</th>
              </tr>
            </thead>
            <tbody className="text-sm font-medium">
              {filteredTrips.map((trip) => {
                const otherParty =
                  user?.role === "DRIVER" ? trip.passenger : trip.driver;
                const detailLink =
                  user?.role === "DRIVER"
                    ? `/driver/trips/${trip.id}`
                    : `/passenger/trips/${trip.id}`;

                return (
                  <tr
                    key={trip.id}
                    className="hover:bg-base-200/30 transition-colors"
                  >
                    <td className="font-bold text-primary py-4">#{trip.id}</td>
                    <td>
                      <div className="flex flex-col">
                        <span>
                          {new Date(trip.requestedAt).toLocaleDateString()}
                        </span>
                        <span className="text-xs text-base-content/40">
                          {new Date(trip.requestedAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div className="flex flex-col gap-1 max-w-xs">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] bg-success/20 text-success font-black px-1 rounded">
                            O
                          </span>
                          <span className="line-clamp-1 text-xs">
                            {trip.pickupAddress}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] bg-error/20 text-error font-black px-1 rounded">
                            D
                          </span>
                          <span className="line-clamp-1 text-xs">
                            {trip.dropoffAddress}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>
                      {otherParty ? (
                        <div className="flex items-center gap-2">
                          <div className="avatar placeholder">
                            <div className="bg-neutral text-neutral-content rounded-full w-7 h-7 flex items-center justify-center font-bold text-xs">
                              {otherParty.firstName.substring(0, 1)}
                            </div>
                          </div>
                          <div className="flex flex-col">
                            <span>
                              {otherParty.firstName} {otherParty.lastName}
                            </span>
                            {user?.role === "PASSENGER" && (
                              <div className="flex items-center gap-0.5 text-warning text-xs">
                                <Star className="h-3 w-3 fill-current" />
                                <span>{otherParty.rating.toFixed(1)}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs italic text-base-content/40">
                          No asignado
                        </span>
                      )}
                    </td>
                    <td>{getStatusBadge(trip.status)}</td>
                    <td>
                      {trip.passengerRating !== null ? (
                        <div className="flex items-center gap-1 text-warning">
                          <Star className="h-4 w-4 fill-current" />
                          <span className="font-bold">
                            {trip.passengerRating}
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-base-content/30 italic">
                          —
                        </span>
                      )}
                    </td>
                    <td className="text-right py-4 pr-6">
                      <Link
                        to={detailLink}
                        className="btn btn-ghost btn-xs text-primary font-bold items-center gap-1 inline-flex hover:bg-primary/10"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Ver
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
