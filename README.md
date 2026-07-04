# Uber Clone Frontend — CS2031 DBP 2026-1

Frontend desarrollado en **React** con **TypeScript**, **Vite** y **Tailwind CSS / DaisyUI**, que interactúa con el backend de Spring Boot para implementar un flujo completo de solicitud, aceptación, realización y calificación de viajes (E2E).

## Integrantes
* **Angeles Nuñez, Esteban Eduardo**
* **Mar Carrillo, Christian Hernan**
* **Urbizagastegui Fernández, Keneth Joseph**

---

## Tecnologías Utilizadas

* **React 19**: Biblioteca de UI para construir componentes interactivos y dinámicos.
* **TypeScript**: Tipado estático para garantizar la robustez del código y autocompletado en el desarrollo.
* **Vite 8**: Herramienta de compilación ultra rápida para desarrollo frontend.
* **Tailwind CSS v4** + **DaisyUI v5**: Framework de diseño y componentes pre-estilizados listos para usar con un estilo moderno y premium.
* **React Router DOM 7**: Enrutador para manejar la navegación entre las diferentes páginas del aplicativo.
* **Axios 1.18**: Cliente HTTP configurado con interceptores para adjuntar automáticamente el token JWT y redirigir al login en caso de error de sesión (401).
* **Lucide React**: Conjunto de iconos vectoriales modernos y limpios.
* **Oxlint 1.71**: Linter veloz que ayuda a mantener el código limpio y libre de errores comunes.

---

## Levantar el Proyecto

### 1. Requisitos Previos
Asegúrate de tener instalado **Node.js** (versión 18 o superior recomendada) y **npm**.

### 2. Instalar Dependencias
Ejecuta el siguiente comando en la raíz del proyecto frontend:
```bash
npm install
```

### 3. Configurar Variables de Entorno
Crea un archivo `.env` o `.env.local` en la raíz del frontend (puedes tomar de referencia el archivo `.env.example`):
```env
VITE_API_BASE_URL=http://localhost:8080
```
*Si no se especifica esta variable, el proyecto utilizará por defecto `http://localhost:8080` como URL del backend.*

### 4. Ejecutar Servidor de Desarrollo
Inicia el entorno local de Vite con el comando:
```bash
npm run dev
```
- El proyecto estará disponible en: `http://localhost:5173` (o el puerto que te indique la consola).

### 5. Compilar para Producción
Para generar el empaquetado de producción optimizado:
```bash
npm run build
```

---

## Estructura del Proyecto

El código fuente se encuentra organizado dentro de la carpeta `src`:

* **`src/api/`**: Contiene la configuración de Axios (`client.ts`) para la comunicación directa con los endpoints de la API, incluyendo el interceptor de peticiones (token Bearer) y el de respuestas (redirección a login si expira).
* **`src/components/`**: Componentes reutilizables de UI (como modales de calificación, badges de estado, layouts).
* **`src/context/`**: Contexto global para manejar el estado de autenticación del usuario.
* **`src/pages/`**: Páginas principales de la aplicación:
  * `Login` / `Register`: Formularios de autenticación con selector de rol (`PASSENGER` o `DRIVER`).
  * `Dashboard` / `Home`: Vistas generales personalizadas según el rol.
  * `Trips`: Formularios de solicitud y visualización detallada del viaje actual o pasado.
  * `History`: Listas e historiales de viajes completados con opciones de filtrado.
* **`src/types/`**: Definiciones de interfaces y tipos de TypeScript (`User`, `Trip`, `Role`, `TripStatus`) para asegurar consistencia con las entidades de la API.

---

## Funcionalidades Frontend Implementadas

El frontend cubre de manera completa los requerimientos del examen final / laboratorio de integración:

1. **Login / Registro**:
   * Formulario con soporte para campos requeridos, validación de contraseña de mínimo 6 caracteres.
   * Selector de Rol (`PASSENGER` o `DRIVER`).
   * Almacenamiento persistente del JWT en `localStorage` y adjuntado dinámico en los headers de Axios.

2. **Dashboard de Pasajero**:
   * Muestra la información de perfil del usuario logueado.
   * Acceso rápido para solicitar un nuevo viaje.
   * Listado interactivo de sus viajes con badges de colores según el estado (`PENDING` en amarillo, `IN_PROGRESS` en azul, `COMPLETED` en verde).

3. **Solicitud de Viaje**:
   * Formulario donde el pasajero indica la dirección de origen y destino.
   * Muestra los conductores disponibles en tiempo real antes de confirmar la solicitud.
   * Creación del viaje e inicio de redirección automática.

4. **Detalle del Viaje (Vista Pasajero)**:
   * Muestra los detalles de la ruta y el estado del conductor.
   * **Polling automático** (cada 3-5 segundos) para monitorear el estado del viaje mientras sea `PENDING` o `IN_PROGRESS`.
   * Formulario interactivo de calificación por estrellas (1 a 5) y comentario opcional una vez el viaje pasa a `COMPLETED`.

5. **Dashboard del Conductor**:
   * Visualización del promedio de rating personal.
   * Lista en tiempo real de viajes pendientes (`PENDING`) que pueden ser aceptados inmediatamente.
   * Sección destacada para gestionar el viaje activo (`IN_PROGRESS`).

6. **Detalle de Viaje (Vista Conductor)**:
   * Datos del pasajero y direcciones del servicio.
   * Botón para cambiar el estado a Completado (`COMPLETED`), lo que automáticamente vuelve a marcar al conductor como disponible (`available: true`).

7. **Historial de Viajes**:
   * Tabla con el historial completo de viajes realizados.
   * Filtro por estado para una rápida búsqueda y auditoría del historial.
