import axios from "axios";
import { ArrowLeft, Award, Clock, Smile, Star } from "lucide-react";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { apiClient } from "../../api/client";
import type { Trip } from "../../types";

export const PassengerTripDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estados del formulario de calificación
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [rateLoading, setRateLoading] = useState(false);
  const [rateError, setRateError] = useState<string | null>(null);

  const pollingIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );

  const fetchTripDetail = useCallback(
    async (showLoading = false) => {
      if (showLoading) setLoading(true);
      try {
        const response = await apiClient.get<Trip>(`/trips/${id}`);
        setTrip(response.data);
        setError(null);
      } catch (err) {
        console.error("Error fetching trip detail:", err);
        setError("No se pudo obtener la información de este viaje.");
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [id],
  );

  // Efecto principal para cargar y hacer polling
  useEffect(() => {
    fetchTripDetail(true);

    // Configurar polling
    pollingIntervalRef.current = setInterval(() => {
      fetchTripDetail(false);
    }, 4000); // Polling cada 4 segundos

    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, [fetchTripDetail]);

  // Efecto para detener el polling si el viaje está completado
  useEffect(() => {
    if (trip && trip.status === "COMPLETED") {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
        console.log("Polling detenido: El viaje ha finalizado.");
      }
    }
  }, [trip]);

  const handleRateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRateError(null);
    setRateLoading(true);

    try {
      const response = await apiClient.post<Trip>(`/trips/${id}/rate`, {
        rating,
        comment: comment.trim() || undefined,
      });
      setTrip(response.data);
    } catch (err) {
      console.error("Error submitting rating:", err);
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setRateError(err.response.data.error);
      } else {
        setRateError("No se pudo calificar el viaje. Intenta de nuevo.");
      }
    } finally {
      setRateLoading(false);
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
        <Link to="/passenger" className="btn btn-outline btn-sm">
          Volver al Dashboard
        </Link>
      </div>
    );
  }

  const getStatusStepClass = (step: string) => {
    const statuses = ["PENDING", "IN_PROGRESS", "COMPLETED"];
    const currentIndex = statuses.indexOf(trip.status);
    const stepIndex = statuses.indexOf(step);

    if (currentIndex >= stepIndex) {
      return "step-primary";
    }
    return "";
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "PENDING":
        return "Esperando Aceptación";
      case "IN_PROGRESS":
        return "En Progreso";
      case "COMPLETED":
        return "Finalizado";
      default:
        return status;
    }
  };

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-4xl">
      <div className="mb-6">
        <Link
          to="/passenger"
          className="btn btn-ghost btn-sm pl-0 gap-1 font-bold"
        >
          <ArrowLeft className="h-4 w-4" />
          Volver a mis viajes
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Información del viaje */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="card bg-base-100 border border-base-200 shadow-xl overflow-hidden">
            {/* Header del viaje */}
            <div className="bg-primary text-primary-content p-6">
              <div className="flex justify-between items-center">
                <span className="text-xs uppercase tracking-wider font-extrabold opacity-75">
                  Detalle del Viaje
                </span>
                <span className="badge badge-secondary font-bold">
                  ID: {trip.id}
                </span>
              </div>
              <h2 className="text-2xl font-black mt-2">
                Estado: {getStatusText(trip.status)}
              </h2>
            </div>

            <div className="card-body gap-6">
              {/* Stepper de estado */}
              <ul className="steps w-full text-xs font-bold">
                <li className={`step ${getStatusStepClass("PENDING")}`}>
                  Solicitado
                </li>
                <li className={`step ${getStatusStepClass("IN_PROGRESS")}`}>
                  Aceptado
                </li>
                <li className={`step ${getStatusStepClass("COMPLETED")}`}>
                  Completado
                </li>
              </ul>

              <div className="divider my-0"></div>

              {/* Direcciones */}
              <div className="flex flex-col gap-4">
                <div className="flex gap-3">
                  <div className="flex flex-col items-center shrink-0 mt-1">
                    <div className="w-4 h-4 rounded-full bg-success"></div>
                    <div className="w-0.5 h-12 bg-base-300"></div>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-extrabold text-base-content/40 uppercase tracking-widest">
                      Punto de Origen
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
                      Punto de Destino
                    </span>
                    <span className="font-semibold text-base mt-0.5">
                      {trip.dropoffAddress}
                    </span>
                  </div>
                </div>
              </div>

              <div className="divider my-0"></div>

              {/* Horarios */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-medium text-base-content/60">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>
                    Pedido: {new Date(trip.requestedAt).toLocaleTimeString()}
                  </span>
                </div>
                {trip.acceptedAt && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-success" />
                    <span>
                      Aceptado: {new Date(trip.acceptedAt).toLocaleTimeString()}
                    </span>
                  </div>
                )}
                {trip.completedAt && (
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-error" />
                    <span>
                      Completado:{" "}
                      {new Date(trip.completedAt).toLocaleTimeString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Calificación ya guardada */}
          {trip.status === "COMPLETED" && trip.passengerRating !== null && (
            <div className="card bg-base-100 border border-base-200 shadow-xl">
              <div className="card-body">
                <h3 className="card-title text-success flex items-center gap-2">
                  <Award className="h-5 w-5" />
                  Viaje Calificado
                </h3>
                <div className="flex items-center gap-1.5 my-2">
                  <div className="flex gap-0.5">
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
                  </div>
                  <span className="font-bold text-lg ml-2">
                    {trip.passengerRating} estrellas
                  </span>
                </div>
                {trip.ratingComment && (
                  <div className="bg-base-200 rounded-xl p-3.5 italic text-sm text-base-content/85">
                    "{trip.ratingComment}"
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Formulario de Calificación (si está completo y sin calificar) */}
          {trip.status === "COMPLETED" && trip.passengerRating === null && (
            <div className="card bg-base-100 border border-base-200 shadow-xl animate-fade-in">
              <div className="card-body">
                <h3 className="card-title text-xl font-bold flex items-center gap-2">
                  <Smile className="h-5 w-5 text-secondary" />
                  Califica a tu Conductor
                </h3>
                <p className="text-sm text-base-content/60">
                  Ayuda a mejorar la comunidad calificando el servicio prestado
                  por {trip.driver?.firstName}.
                </p>

                {rateError && (
                  <div className="alert alert-error shadow-sm py-2 text-sm mt-2">
                    <span>{rateError}</span>
                  </div>
                )}

                <form
                  onSubmit={handleRateSubmit}
                  className="flex flex-col gap-4 mt-2"
                >
                  <div className="form-control">
                    <label className="label">
                      <span className="label-text font-semibold">
                        Puntuación
                      </span>
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((index) => (
                        <button
                          key={index}
                          type="button"
                          className="btn btn-ghost btn-circle hover:bg-transparent"
                          onClick={() => setRating(index)}
                          onMouseEnter={() => setHoverRating(index)}
                          onMouseLeave={() => setHoverRating(null)}
                        >
                          <Star
                            className={`h-8 w-8 transition-transform hover:scale-110 ${
                              index <= (hoverRating ?? rating)
                                ? "text-warning fill-current"
                                : "text-base-300"
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-control">
                    <label className="label py-1">
                      <span className="label-text font-semibold">
                        Comentario (Opcional)
                      </span>
                    </label>
                    <textarea
                      className="textarea textarea-bordered h-24 focus:textarea-primary"
                      placeholder="Ej. Excelente servicio, muy amable y puntual..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className={`btn btn-secondary shadow-md font-bold mt-2 ${
                      rateLoading ? "loading" : ""
                    }`}
                    disabled={rateLoading}
                  >
                    Enviar Calificación
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>

        {/* Información del conductor / estado */}
        <div className="flex flex-col gap-6">
          <div className="card bg-base-100 border border-base-200 shadow-xl">
            <div className="card-body">
              <h3 className="text-lg font-extrabold mb-2 uppercase tracking-wider text-base-content/40">
                Conductor
              </h3>

              {trip.driver ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-3">
                    <div className="avatar placeholder">
                      <div className="bg-secondary text-secondary-content rounded-full w-12 h-12 flex items-center justify-center font-bold text-lg">
                        {trip.driver.firstName.substring(0, 1)}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold text-lg leading-tight">
                        {trip.driver.firstName} {trip.driver.lastName}
                      </h4>
                      <p className="text-xs text-base-content/50">
                        {trip.driver.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between bg-base-200 rounded-xl p-3 border border-base-300">
                    <span className="text-xs font-semibold text-base-content/65">
                      Calificación promedio
                    </span>
                    <div className="flex items-center gap-1 text-warning">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="font-bold text-sm">
                        {trip.driver.rating.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center py-6 gap-3">
                  <span className="loading loading-ring loading-lg text-primary"></span>
                  <div className="flex flex-col gap-1">
                    <span className="font-bold text-sm">
                      Buscando Conductor...
                    </span>
                    <span className="text-xs text-base-content/50">
                      Tu solicitud está en cola de espera.
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Información del pasajero (tú) */}
          <div className="card bg-base-100 border border-base-200 shadow-xl">
            <div className="card-body p-5">
              <h4 className="text-xs uppercase font-extrabold tracking-wider text-base-content/40 mb-2">
                Tu Perfil
              </h4>
              <div className="flex items-center gap-3">
                <div className="avatar placeholder">
                  <div className="bg-primary text-primary-content rounded-full w-9 h-9 flex items-center justify-center font-semibold text-sm">
                    {trip.passenger.firstName.substring(0, 1)}
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-bold">
                    {trip.passenger.firstName} {trip.passenger.lastName}
                  </span>
                  <span className="text-xs text-base-content/50">
                    {trip.passenger.email}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
