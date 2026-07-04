import axios from "axios";
import { ArrowLeft, MapPin, Navigation, Star, Users } from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiClient } from "../../api/client";
import type { User as UserType } from "../../types";

export const RequestTrip: React.FC = () => {
  const navigate = useNavigate();
  const [pickupAddress, setPickupAddress] = useState("");
  const [dropoffAddress, setDropoffAddress] = useState("");
  const [availableDrivers, setAvailableDrivers] = useState<UserType[]>([]);
  const [driversLoading, setDriversLoading] = useState(true);
  const [requestLoading, setRequestLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Cargar conductores disponibles al montar el componente
  useEffect(() => {
    const fetchDrivers = async () => {
      try {
        const response = await apiClient.get<UserType[]>("/drivers/available");
        setAvailableDrivers(response.data);
      } catch (err) {
        console.error("Error fetching available drivers:", err);
      } finally {
        setDriversLoading(false);
      }
    };

    fetchDrivers();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!pickupAddress.trim() || !dropoffAddress.trim()) {
      setError("Por favor, ingresa el origen y destino.");
      return;
    }

    setRequestLoading(true);

    try {
      const response = await apiClient.post("/trips", {
        pickupAddress,
        dropoffAddress,
      });
      const newTrip = response.data;
      // Redirigir al detalle del viaje creado
      navigate(`/passenger/trips/${newTrip.id}`);
    } catch (err) {
      console.error("Error requesting trip:", err);
      if (axios.isAxiosError(err) && err.response?.data?.error) {
        setError(err.response.data.error);
      } else {
        setError("Ocurrió un error al solicitar el viaje. Intenta de nuevo.");
      }
    } finally {
      setRequestLoading(false);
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
          Volver al Dashboard
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulario de solicitud */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="card bg-base-100 border border-base-200 shadow-xl">
            <div className="card-body">
              <h2 className="card-title text-2xl font-bold mb-4 flex items-center gap-2">
                <Navigation className="h-6 w-6 text-primary" />
                Pedir Nuevo Viaje
              </h2>

              {error && (
                <div className="alert alert-error mb-4 shadow-sm py-3">
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text font-bold">
                      Dirección de Origen (Pickup)
                    </span>
                  </label>
                  <div className="input input-bordered flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-success" />
                    <input
                      type="text"
                      className="grow"
                      placeholder="Ej. Av. Javier Prado 1200, San Isidro"
                      value={pickupAddress}
                      onChange={(e) => setPickupAddress(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-control">
                  <label className="label py-1">
                    <span className="label-text font-bold">
                      Dirección de Destino (Dropoff)
                    </span>
                  </label>
                  <div className="input input-bordered flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-error" />
                    <input
                      type="text"
                      className="grow"
                      placeholder="Ej. Parque de la Reserva, Lima"
                      value={dropoffAddress}
                      onChange={(e) => setDropoffAddress(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className={`btn btn-primary mt-6 w-full text-base font-bold shadow-md ${
                    requestLoading ? "loading" : ""
                  }`}
                  disabled={requestLoading}
                >
                  {requestLoading ? "Solicitando..." : "Confirmar Viaje"}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Conductores disponibles */}
        <div className="flex flex-col gap-6">
          <div className="card bg-base-100 border border-base-200 shadow-xl">
            <div className="card-body p-6">
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <Users className="h-5 w-5 text-secondary" />
                Conductores Cerca
              </h3>

              {driversLoading ? (
                <div className="flex justify-center items-center py-6">
                  <span className="loading loading-spinner text-secondary"></span>
                </div>
              ) : availableDrivers.length === 0 ? (
                <div className="bg-base-200/50 rounded-xl p-4 text-center border border-dashed border-base-300">
                  <p className="text-xs text-base-content/60">
                    No hay conductores disponibles en este momento. Aún puedes
                    pedir un viaje y esperar a que uno se conecte.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {availableDrivers.map((driver) => (
                    <div
                      key={driver.id}
                      className="flex items-center justify-between p-3 bg-base-200 rounded-xl border border-base-300 shadow-sm"
                    >
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">
                          {driver.firstName} {driver.lastName}
                        </span>
                        <span className="text-xs text-base-content/50">
                          Disponible
                        </span>
                      </div>
                      <div className="flex items-center gap-1 badge badge-warning py-2.5">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        <span className="text-xs font-extrabold">
                          {driver.rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
