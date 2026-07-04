import axios from "axios";
import { ArrowLeft, CheckCircle, Clock, Star } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiClient } from "../../api/client";
import { useAuth } from "../../context/AuthContext";
import type { Trip } from "../../types";

export const DriverTripDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { refreshUser } = useAuth();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTripDetail = async () => {
      try {
        const response = await apiClient.get<Trip>(`/trips/${id}`);
        setTrip(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching driver trip detail:", err);
        setError("No se pudo obtener el detalle de este viaje.");
      } finally {
        setLoading(false);
      }
    };

    fetchTripDetail();
  }, [id]);

  const handleCompleteTrip = async () => {
    if (!trip) return;
    setActionLoading(true);
    setError(null);

    try {
      const response = await apiClient.patch<Trip>(
        `/trips/${trip.id}/complete`,
      );
      setTrip(response.data);
      await refreshUser(); // Actualizar la disponibilidad del conductor en el AuthContext
    } catch (err) {
      console.error("Error completing trip:", err);
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError("No se pudo completar el viaje. Intenta nuevamente.");
      }
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-base-300">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="container mx-auto p-4 max-w-lg">
        <div className="alert alert-error shadow-sm mb-4">
          <span>
            {error || "El viaje no existe o no tienes permiso para verlo."}
          </span>
        </div>
        <Link to="/driver" className="btn btn-outline btn-sm">
          Volver al Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-4xl">
      <div className="mb-6">
        <Link
          to="/driver"
          className="btn btn-ghost btn-sm pl-0 gap-1 font-bold"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver al Dashboard
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Contenido Principal */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="card bg-base-100 border border-base-200 shadow-xl overflow-hidden">
            {/* Header */}
            <div
              className={`p-6 text-white ${trip.status === "COMPLETED" ? "bg-success" : "bg-secondary"}`}
            >
              <div className="flex justify-between items-center text-xs uppercase tracking-wider font-extrabold opacity-75">
                <span>Servicio Conductor</span>
                <span>ID: {trip.id}</span>
              </div>
              <h2 className="text-2xl font-black mt-2">
                {trip.status === "PENDING" && "Viaje Solicitado"}
                {trip.status === "IN_PROGRESS" && "Viaje Activo / En Curso"}
                {trip.status === "COMPLETED" && "Viaje Finalizado Exitosamente"}
              </h2>
            </div>

            <div className="card-body gap-6">
              {/* Direcciones */}
              <div className="flex flex-col gap-4">
                <div className="flex gap-3">
                  <div className="flex flex-col items-center shrink-0 mt-1">
                    <div className="w-4 h-4 rounded-full bg-success"></div>
                    <div className="w-0.5 h-12 bg-base-300"></div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-extrabold text-base-content/40 uppercase tracking-widest">
                      Origen (Punto de Encuentro)
                    </span>
                    <span className="font-semibold text-base mt-0.5">
                      {trip.pickupAddress}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="flex flex-col items-center shrink-0 mt-1">
                    <div className="w-4 h-4 rounded-full bg-error"></div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-extrabold text-base-content/40 uppercase tracking-widest">
                      Destino
                    </span>
                    <span className="font-semibold text-base mt-0.5">
                      {trip.dropoffAddress}
                    </span>
                  </div>
                </div>
              </div>

              <div className="divider my-0"></div>

              {/* Tiempos de registro */}
              <div className="flex flex-col gap-2 text-xs font-semibold text-base-content/60">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>
                    Pedido a las:{" "}
                    {new Date(trip.requestedAt).toLocaleTimeString()} (
                    {new Date(trip.requestedAt).toLocaleDateString()})
                  </span>
                </div>
                {trip.acceptedAt && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-success" />
                    <span>
                      Aceptado a las:{" "}
                      {new Date(trip.acceptedAt).toLocaleTimeString()}
                    </span>
                  </div>
                )}
                {trip.completedAt && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-error" />
                    <span>
                      Completado a las:{" "}
                      {new Date(trip.completedAt).toLocaleTimeString()}
                    </span>
                  </div>
                )}
              </div>

              {/* Botón de completar viaje */}
              {trip.status === "IN_PROGRESS" && (
                <div className="mt-4">
                  <button
                    onClick={handleCompleteTrip}
                    className={`btn btn-accent btn-block shadow-md font-bold text-base ${
                      actionLoading ? "loading" : ""
                    }`}
                    disabled={actionLoading}
                  >
                    Marcar Viaje como Completado
                  </button>
                </div>
              )}

              {/* Resumen al completar */}
              {trip.status === "COMPLETED" && (
                <div className="alert alert-success shadow-sm mt-2 py-3 flex gap-2">
                  <CheckCircle className="h-5 w-5 shrink-0" />
                  <div className="text-xs font-bold">
                    ¡Viaje completado! Has vuelto a estar disponible para
                    recibir nuevos pasajeros.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Calificación recibida */}
          {trip.status === "COMPLETED" && (
            <div className="card bg-base-100 border border-base-200 shadow-xl">
              <div className="card-body">
                <h3 className="card-title text-warning flex items-center gap-1">
                  <Star className="h-5 w-5 fill-current" />
                  Calificación del Pasajero
                </h3>

                {trip.passengerRating !== null ? (
                  <div className="flex flex-col gap-3 mt-2">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-6 w-6 ${
                            star <= (trip.passengerRating || 0)
                              ? "text-warning fill-current"
                              : "text-base-300"
                          }`}
                        />
                      ))}
                      <span className="font-extrabold ml-2 text-lg">
                        {trip.passengerRating} estrellas
                      </span>
                    </div>

                    {trip.ratingComment && (
                      <div className="bg-base-200 border border-base-300 rounded-xl p-3.5 italic text-sm text-base-content/85">
                        "{trip.ratingComment}"
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-sm italic text-base-content/50 mt-1">
                    El pasajero aún no ha calificado este viaje.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Panel lateral: Pasajero */}
        <div className="flex flex-col gap-6">
          <div className="card bg-base-100 border border-base-200 shadow-xl">
            <div className="card-body">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-base-content/40 mb-3">
                Pasajero
              </h3>
              <div className="flex items-center gap-3">
                <div className="avatar placeholder">
                  <div className="bg-primary text-primary-content rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg">
                    {trip.passenger.firstName.substring(0, 1)}
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-base leading-tight">
                    {trip.passenger.firstName} {trip.passenger.lastName}
                  </h4>
                  <p className="text-xs text-base-content/50">
                    {trip.passenger.email}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
