<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/hades-logo-dark.svg" />
    <img src="docs/assets/hades-logo.svg" alt="Hades" width="180" />
  </picture>
  <h1>Hades Gym Manager API</h1>
  <p><b>API REST para gestionar socios, planes, clases, inscripciones y cuotas de un gimnasio.</b></p>
  <p>
    <a href="https://github.com/Vuadens/DSW-Frontend">Frontend</a> ·
    <a href="https://github.com/Vuadens/Hades-Gym-Manager/blob/main/proposal.md">Propuesta</a>
  </p>
  <a href="https://nodejs.org"><img alt="Node.js" src="https://img.shields.io/badge/Node.js-Express_4-339933?style=flat-square&logo=node.js&logoColor=white"></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white"></a>
  <a href="https://www.prisma.io"><img alt="Prisma 5" src="https://img.shields.io/badge/Prisma-5-2D3748?style=flat-square&logo=prisma&logoColor=white"></a>
  <a href="https://www.mysql.com"><img alt="MySQL" src="https://img.shields.io/badge/MySQL-persistencia-4479A1?style=flat-square&logo=mysql&logoColor=white"></a>
  <a href="https://github.com/Vuadens/DSW-Backend/commits"><img alt="Actividad de commits" src="https://img.shields.io/github/commit-activity/m/Vuadens/DSW-Backend?style=flat-square"></a>
</div>

## Contenido

- [Sobre el proyecto](#sobre-el-proyecto)
- [Cómo lo desarrollamos](#cómo-lo-desarrollamos)
- [Arquitectura](#arquitectura)
- [Instalación desde cero](#instalación-desde-cero)
- [Actualizar una instalación existente](#actualizar-una-instalación-existente)
- [Variables de entorno](#variables-de-entorno)
- [Scripts](#scripts)
- [Datos de demo](#datos-de-demo)
- [Autenticación](#autenticación)
- [Referencia de la API](#referencia-de-la-api)
- [Reglas de negocio](#reglas-de-negocio)
- [Modelo de dominio](#modelo-de-dominio)
- [Estructura](#estructura)
- [Solución de problemas](#solución-de-problemas)
- [Equipo](#equipo)

## Sobre el proyecto

Hades es nuestro trabajo práctico de **Desarrollo de Software** en la UTN Facultad Regional Rosario. La [consigna](https://github.com/Vuadens/Hades-Gym-Manager) nos pedía una aplicación full stack con frontend y backend independientes, comunicados por una API. Elegimos un problema concreto: centralizar la administración de un gimnasio, con control de cupos, cuotas y actividades.

En este repositorio están la API y el esquema de la base de datos. La interfaz está en [DSW-Frontend](https://github.com/Vuadens/DSW-Frontend).

## Cómo lo desarrollamos

**Empezamos por los CRUD.** Configuramos Prisma y construimos primero Plan, Profesor, Socio y Actividad. Después sumamos Clase e Inscripción, que dependen de esas entidades, y más tarde Turno y el registro de cuotas.

**Volvimos al modelo de dominio.** Al contrastar el código con el diagrama, vimos que los datos personales estaban repetidos entre socios y profesores. Los llevamos a `Persona`, con una tabla por subtipo y clave primaria compartida, para que cada persona tenga un único id en todo el sistema.

**Separamos identidad y credenciales.** El email pasó a `Usuario`, como indica el modelo, y permitimos ingresar con email o DNI. El nombre de usuario quedó solo como nombre visible, para no sumar una credencial más.

**Replanteamos qué es una inscripción.** Una clase se repite cada semana, así que un cupo total no alcanzaba. Convertimos la inscripción en una reserva para una fecha puntual, con ocupación propia, cancelación por baja lógica y asistencia.

**Dejamos las reglas en la API.** El frontend anticipa errores para dar una respuesta rápida, pero acá se valida cada regla. Por eso, una reserva inválida se rechaza aunque alguien saltee la interfaz.

**Cuidamos el primer acceso.** Cada alta crea su cuenta con una contraseña inicial, y obligamos a cambiarla desde el backend, no solo desde la pantalla.

**Corregimos lo que encontramos al probar.** Pasamos los profesores a baja lógica, cortamos el acceso de las cuentas dadas de baja en el momento y dejamos que el socio se dé de baja y cambie de plan por su cuenta. También fijamos el vencimiento de las cuotas el día 10, con la misma regla de mora en la API y en el frontend.

## Arquitectura

Organizamos el código en capas: cada pedido atraviesa la validación y los permisos antes de llegar a la lógica de negocio y a la persistencia.

```mermaid
flowchart LR
    F[Frontend] -->|HTTP + JWT| R[Rutas]
    R --> M[Autenticación<br/>y validación Zod]
    M --> C[Controladores]
    C --> S[Servicios]
    S --> P[Repositorios]
    P --> O[Prisma]
    O --> D[(MySQL)]
```

| Capa | Responsabilidad |
|---|---|
| `api/routes` | Define endpoints y permisos |
| `api/middlewares` | Autenticación, validación y manejo de errores |
| `api/controllers` | Traduce HTTP a llamadas de servicio |
| `services` | Reglas de negocio |
| `repositories` | Consultas con Prisma |
| `schemas` | Esquemas de validación con Zod |

## Instalación desde cero

### Requisitos

- [Node.js](https://nodejs.org). Lo probamos con la versión 24.
- [Git](https://git-scm.com)
- [MySQL](https://dev.mysql.com/downloads/) en ejecución

### Pasos

1. Cloná el repositorio e instalá las dependencias:

   ```bash
   git clone https://github.com/Vuadens/DSW-Backend.git
   cd DSW-Backend
   npm install
   ```

2. Creá la base de datos desde tu cliente de MySQL:

   ```sql
   CREATE DATABASE hades_gym;
   ```

3. Creá el archivo de entorno:

   ```bash
   cp .env.example .env
   ```

4. Generá un secreto para firmar los tokens:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

5. Completá `.env`, reemplazando `USUARIO`, `CONTRASEÑA` y los valores de ejemplo:

   ```env
   PORT=3000
   DATABASE_URL="mysql://USUARIO:CONTRASEÑA@127.0.0.1:3306/hades_gym"
   JWT_SECRET="el-secreto-generado"
   JWT_EXPIRES_IN=1d
   ADMIN_EMAIL=admin@hadesgym.com
   ADMIN_USUARIO=admin
   ADMIN_PASSWORD=una-contraseña-segura
   ADMIN_DNI=00000000
   DEMO_PASSWORD=demo1234
   ```

6. Aplicá las migraciones y generá el cliente de Prisma:

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

7. Cargá los datos iniciales:

   ```bash
   npm run seed
   ```

8. Iniciá el servidor:

   ```bash
   npm run dev
   ```

9. Comprobá que responde:

   ```bash
   curl http://localhost:3000/api/health
   ```

   La respuesta esperada es `{"status":"ok"}`.

Para usar la interfaz, seguí la [guía del frontend](https://github.com/Vuadens/DSW-Frontend#instalación-desde-cero) con `VITE_API_URL=http://localhost:3000`.

## Actualizar una instalación existente

Corré Prisma dentro de esta carpeta y después de `npm install`. Fuera de ella, `npx prisma` descarga otra versión, con comandos distintos.

1. Actualizá el código y las dependencias:

   ```bash
   git switch main
   git pull origin main
   npm install
   ```

2. Elegí una opción según tus datos:

   **Conservar los datos**

   ```bash
   npx prisma migrate deploy
   npx prisma generate
   npm run seed
   ```

   Si la base ya tiene planes, el seed no carga los datos de demo.

   **Empezar de cero**

   Este comando borra todos los datos de la base configurada en `DATABASE_URL`:

   ```bash
   npx prisma migrate reset
   npx prisma generate
   npm run seed
   ```

3. Verificá que no queden migraciones pendientes:

   ```bash
   npx prisma migrate status
   ```

## Variables de entorno

| Variable | Obligatoria | Descripción |
|---|---|---|
| `DATABASE_URL` | Sí | Conexión a MySQL |
| `JWT_SECRET` | Sí | Secreto para firmar los tokens; sin él, la API no inicia |
| `ADMIN_EMAIL` | Sí, para el seed | Email del administrador inicial |
| `ADMIN_PASSWORD` | Sí, para el seed | Contraseña del administrador inicial |
| `PORT` | No | Puerto de la API; por defecto `3000` |
| `JWT_EXPIRES_IN` | No | Duración del token; por defecto `1d` |
| `ADMIN_USUARIO` | No | Nombre visible del administrador; por defecto `admin` |
| `ADMIN_DNI` | No | DNI del administrador; por defecto `00000000` |
| `DEMO_PASSWORD` | No | Contraseña de las cuentas de demo; por defecto `demo1234` |

## Scripts

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga automática |
| `npm run build` | Compila TypeScript en `dist/` |
| `npm start` | Ejecuta la compilación |
| `npm run seed` | Carga los datos iniciales |
| `npm run prisma:generate` | Genera el cliente de Prisma |
| `npm run prisma:migrate` | Crea y aplica una migración en desarrollo |
| `npm run der` | Genera el [DER](docs/der.md) a partir de `prisma/schema.prisma`. Corré antes `npx prisma generate` |
| `npm test` | Pruebas con Jest. Todavía no escribimos pruebas |

## Datos de demo

Armamos un seed para que el sistema no arranque vacío. Se puede repetir sin duplicar datos:

- Crea el administrador inicial (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_DNI`) o le reemplaza el email provisorio.
- Precarga los 21 turnos de trabajo: mañana (07–13), tarde (13–19) y noche (19–23) para cada día de la semana.
- Si la base no tiene planes, carga planes, actividades, materiales, clases, profesores con sus turnos, socios, cuotas del mes e inscripciones.

Las cuentas usan la contraseña `DEMO_PASSWORD`, y se puede ingresar con email o DNI:

| Rol | Email | DNI |
|---|---|---|
| Profesor | `marcos.benitez@hadesgym.com` | `28450111` |
| Profesor | `sofia.rossi@hadesgym.com` | `33120458` |
| Socio al día | `lucas.fernandez@gmail.com` | `38450192` |
| Socio que adeuda la cuota del mes | `ignacio.sosa@outlook.com` | `36980112` |

El resto de las cuentas está en `prisma/seed.ts`. Las cuotas de demo pertenecen al mes en que se corre el seed, y la fecha de alta de los socios es ese mismo día:

- Si corrés el seed hasta el día 10, Ignacio y Julieta deben la cuota del mes: queda pendiente hasta el 10 y en mora desde el 11.
- Si lo corrés después del 10, su primera cuota es la del mes siguiente, así que no deben nada.
- Al cambiar el mes, los socios pasan a deber la cuota nueva, y desde el día 11 quedan en mora.

## Autenticación

Iniciá sesión con email o DNI:

```http
POST /api/auth/login
Content-Type: application/json

{ "identificador": "lucas.fernandez@gmail.com", "password": "demo1234" }
```

Enviá el token recibido en cada pedido protegido:

```http
Authorization: Bearer <token>
```

Toda persona nueva recibe su `Usuario` al crearse, por lo que el alta pide un `email`. Esto incluye el registro público `POST /api/auth/registro`.

La contraseña inicial son los **últimos 6 dígitos del DNI**. Hasta cambiarla con `POST /api/auth/cambiar-password`, que devuelve un token nuevo, las rutas protegidas responden 403. Las cuentas anteriores a este cambio no están alcanzadas.

## Referencia de la API

La URL base es `/api`.

Roles: **A** administrador, **P** profesor, **S** socio. Público significa que no requiere iniciar sesión.

### Autenticación y usuarios

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/health` | Público | Estado del servicio |
| `POST` | `/auth/login` | Público | Iniciar sesión |
| `POST` | `/auth/registro` | Público | Registrar un socio |
| `POST` | `/auth/cambiar-password` | Sesión | Cambiar la contraseña |
| `GET` | `/auth/me` | Sesión | Perfil de la sesión |
| `GET` `POST` | `/usuarios` | A | Listar y crear |
| `GET` `PATCH` `DELETE` | `/usuarios/:id` | A | Consultar, modificar y eliminar |

### Personas

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/socios` | A, P, S | Listar. Con `?planId=` filtra por plan; el socio solo se ve a sí mismo |
| `POST` | `/socios` | A | Crear |
| `GET` | `/socios/:id` | A, P, S | Detalle con plan, cuotas y estado |
| `PATCH` `PUT` `DELETE` | `/socios/:id` | A | Modificar y eliminar |
| `PATCH` | `/socios/:id/baja` | A, S | Dar de baja. El socio se da de baja a sí mismo con fecha de hoy; el admin puede enviar `{ "fechaBaja": "2026-11-05" }` |
| `PATCH` | `/socios/:id/plan` | A, S | Cambiar de plan desde el mes siguiente: `{ "planId": 2 }`; `{ "planId": null }` cancela el cambio |
| `PATCH` | `/socios/:id/reactivar` | A | Reactivar un socio dado de baja |
| `GET` | `/profesores` `/profesores/:id` | A, P | Listar y consultar |
| `POST` | `/profesores` | A | Crear |
| `DELETE` | `/profesores/:id` | A | Dar de baja (baja lógica) |
| `PATCH` | `/profesores/:id/reactivar` | A | Reactivar un profesor dado de baja |
| `PATCH` | `/profesores/:id` | A, P | Modificar |
| `GET` `POST` | `/administradores` | A | Listar y crear |
| `GET` `PATCH` `DELETE` | `/administradores/:id` | A | Consultar, modificar y eliminar |

### Oferta del gimnasio

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/planes` `/planes/:id` | Público | Listar y consultar |
| `POST` `PATCH` `DELETE` | `/planes` `/planes/:id` | A | Crear, modificar y eliminar |
| `GET` | `/actividades` `/actividades/:id` | Público | Listar y consultar |
| `POST` `PATCH` `DELETE` | `/actividades` `/actividades/:id` | A | Crear, modificar y eliminar |
| `GET` | `/clases` | Público | Listar con ocupación. Filtros: `dia`, `fecha`, `idProfesor`, `idActividad` |
| `GET` | `/clases/:id` | Público | Detalle con actividad, profesor y cupos |
| `POST` `PATCH` `DELETE` | `/clases` `/clases/:id` | A | Crear, modificar y eliminar |
| `GET` | `/turnos` `/turnos/:id` | A, P | Listar y consultar |
| `POST` `PATCH` `DELETE` | `/turnos` `/turnos/:id` | A | Crear, modificar y eliminar |
| `PATCH` | `/turnos/:id/cancelar` | A | Cancelar un turno |
| `GET` | `/turnos/:id/profesores` | A, P | Profesores del turno |
| `POST` | `/turnos/:id/profesores` | A | Asignar un profesor |
| `DELETE` | `/turnos/:id/profesores/:idProfesor` | A | Desasignar un profesor |
| `GET` | `/materiales` `/materiales/:id` | A | Listar y consultar |
| `POST` `PATCH` `DELETE` | `/materiales` `/materiales/:id` | A | Crear, modificar y eliminar |

### Inscripciones y cuotas

| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/inscripciones` `/inscripciones/:id` | A, P, S | Listar y consultar |
| `POST` | `/inscripciones` | A, P, S | Inscribir a una clase en una fecha |
| `PATCH` | `/inscripciones/:id/cancelar` | A, P, S | Cancelar |
| `PATCH` | `/inscripciones/:id/asistencia` | A, P | Registrar asistencia |
| `DELETE` | `/inscripciones/:id` | A | Eliminar |
| `GET` | `/cuotas` | A, S | Listar; el socio solo ve las propias |
| `POST` | `/cuotas` | A | Registrar un cobro: `{ "socioId": 1, "mes": "2026-10" }`. `mes` es opcional |

### Errores

Los errores responden con un mensaje en formato JSON:

```json
{ "error": "La cuota de ese mes ya fue cobrada" }
```

| Código | Significado |
|---|---|
| `400` | Datos inválidos o regla de negocio incumplida |
| `401` | Sin sesión, token inválido o vencido, o cuenta desactivada |
| `403` | Sin permiso, o contraseña inicial pendiente de cambio |
| `404` | Recurso inexistente |
| `409` | Conflicto, por ejemplo un valor repetido o registros relacionados |
| `500` | Error interno |

## Reglas de negocio

Estas son las reglas que definimos para cada operación. Las valida la API, sin depender de la interfaz.

**Inscripciones**

- El socio tiene que estar activo, no tener cuotas en mora y tener un plan que incluya la actividad.
- La fecha tiene que coincidir con el día de la clase, y la clase no puede haber comenzado.
- No se permite superar el cupo ni inscribir dos veces al mismo socio.
- Las inscripciones se cancelan con baja lógica, antes de que empiece la clase.
- La asistencia se registra el mismo día de la clase, una vez comenzada.

**Clases**

- Un profesor no puede dictar dos clases superpuestas.
- No se puede asignar una clase ni un turno a un profesor dado de baja.
- El cupo no puede quedar por debajo de los inscriptos de una fecha próxima.

**Materiales**

- No puede haber dos materiales con la misma descripción.
- El stock es un número entero y no puede ser negativo.

**Cuotas**

- Un mes se cobra una sola vez por socio, y no se pueden cobrar meses futuros.
- El valor se toma del plan del socio al registrar el cobro.
- La cuota de cada mes vence el día 10. Hasta ese día está pendiente; desde el 11, si no se pagó, queda en mora.
- Se adeudan todos los meses impagos desde el alta. Si el socio se da de alta después del día 10, su primera cuota es la del mes siguiente.
- El estado del socio es `AL_DIA` (no debe nada), `PENDIENTE` (debe solo meses que no vencieron) o `EN_MORA`.

**Socios**

- Al dar de baja a un socio, se cancelan sus reservas de hoy en adelante y se desactiva su cuenta.
- La fecha de baja no puede ser futura ni anterior a la fecha de alta.
- Al reactivarlo (quitarle la fecha de baja) recupera el acceso.
- El profesor no ve a los socios dados de baja, ni en los listados ni en el detalle.
- El socio puede elegir otro plan activo; el cambio rige desde el primer día del mes siguiente y se puede cancelar hasta entonces.
- Al aplicarse el cambio se cancelan sus reservas desde ese día de actividades que el plan nuevo no incluye.

**Personas**

- La fecha de nacimiento no puede ser futura ni tener un año anterior a 1900.
- El socio tiene que tener al menos 14 años y el profesor al menos 18.

**Profesores**

- La baja es lógica: se registra la fecha de baja, se lo quita de sus turnos y se desactiva su cuenta.
- No se puede dar de baja a un profesor con clases asignadas.
- Al reactivarlo recupera el acceso; los turnos se le asignan de nuevo.

**Acceso**

- Una cuenta desactivada no puede ingresar, y su token deja de servir en el momento.

## Modelo de dominio

![Modelo de dominio](docs/modelo-dominio.svg)

El diagrama se edita en [`docs/modelo-dominio.excalidraw`](docs/modelo-dominio.excalidraw): abrilo en
[excalidraw.com](https://excalidraw.com) con *Abrir*, y al terminar exportalo como SVG sobre
`docs/modelo-dominio.svg`. Las clases en gris y con borde punteado todavía no están implementadas.

El diagrama de la base, generado a partir del schema, está en el [DER](docs/der.md).

### Herencia de Persona

`Persona` es la superclase de `Profesor`, `Socio` y `Administrador`. La implementamos
con una tabla por subtipo y **clave primaria compartida**: la PK de cada subtipo es
`idPersona`, que a su vez es FK a `Persona`. Cada persona tiene un único id en todo
el sistema, así que `/profesores/:id`, `/socios/:id` y `/administradores/:id` usan
el `idPersona`. `Usuario` se vincula a una `Persona` mediante `personaId`, y el JWT
lleva ese `personaId`.

### Diferencias entre el modelo de dominio y el código

Acá registramos en qué nos apartamos del modelo de dominio al implementarlo.
La actualizamos cada vez que cambia el diagrama o el `schema.prisma`.

En noviembre de 2026 actualizamos el diagrama para alinearlo con el código: `Inscripcion` pasó a ser una
reserva por fecha con estado y asistencia, el horario quedó en `Clase`, `Turno` se relaciona con
`Profesor`, y sumamos los atributos de `Usuario`, `Plan` y `Actividad`, la baja de `Profesor` y el cambio
de plan del `Socio`.

#### Lo que quitamos para alinearnos al modelo

| Qué quitamos | Dónde estaba | Migración |
|---|---|---|
| Relación "supervisa" entre profesores (`supervisorId`) y los permisos de supervisor | `Profesor` | `20261029210000_quitar_supervisor_profesor` |
| `email` y `direccion` (los datos cargados se perdieron) | `Socio` | `20261029210100_quitar_email_direccion_socio` |
| `idProfesor` / `idSocio` como ids propios: ahora la PK es `idPersona` | `Profesor`, `Socio` | `20261029210200_persona_modelo_dominio` |
| `socioId` / `profesorId`: reemplazados por `personaId` | `Usuario` | `20261029210200_persona_modelo_dominio` |

Además, `nombre`, `apellido`, `DNI`, `telefono` y `fecha_nac` no los eliminamos: los
**movimos** de `Socio`/`Profesor` a `Persona` (como `dni`, `nombre`, `apellido`,
`telefono`, `fechaNac`), y `Socio.fecha_baja` pasó a llamarse `fechaBaja`.

#### Lo que todavía no implementamos

Están en el diagrama, en gris, y por ahora solo existen en el modo demo del frontend:

- **HistoricoSueldo** (`fechaDesde`, `valor`) y su relación con `Profesor` (1 — 1..*).
- **DetalleCuota** (`concepto`, `subtotal`, `monto`) y su relación con `Cuota` (1..* — 1).
- **Maquina** (`idMaquina`, `nombre`, `descripcion`, `tipo`, `estado`) y **Mantenimiento**
  (`fechaInicio`, `fechaFinEsperada`, `fechaFinReal`, `descripcion`).
- `Actividad.tipo`.

#### Lo que el código tiene y el diagrama omite

- Las claves foráneas (`planId`, `idProfesor`, `personaId`, etc.): en el diagrama son las asociaciones.
- Los campos de auditoría `Usuario.updatedAt`, `Plan.createdAt`, `Plan.updatedAt` y `Actividad.creadaEn`.
- Los valores de los enumerados (`Rol`, `DiaSemana`, `EstadoInscripcion`), que están en el [DER](docs/der.md).

## Estructura

```text
├── prisma/
│   ├── migrations/      Historial de la base de datos
│   ├── schema.prisma    Esquema
│   └── seed.ts          Datos iniciales
├── src/
│   ├── api/             Rutas, controladores y middlewares
│   ├── config/          Entorno y cliente de Prisma
│   ├── repositories/    Acceso a datos
│   ├── schemas/         Validación con Zod
│   ├── services/        Reglas de negocio
│   ├── utils/           Fechas, JWT, contraseñas y errores
│   ├── app.ts           Aplicación Express
│   └── server.ts        Punto de entrada
├── docs/                Modelo de dominio, DER y especificaciones
├── scripts/             Generación del DER
└── tests/               Pruebas unitarias y de integración
```

## Solución de problemas

| Problema | Solución |
|---|---|
| `ENOENT` o `Could not read package.json` | Corré el comando dentro de `DSW-Backend` |
| `npx` pide instalar Prisma o informa `migrate reset has been replaced` | Corré `npm install` y usá Prisma dentro de esta carpeta |
| `JWT_SECRET es obligatorio` | Completá `JWT_SECRET` en `.env` |
| `Can't reach database server` | Iniciá MySQL y revisá host y puerto en `DATABASE_URL` |
| `Access denied` | Corregí el usuario o la contraseña. Los símbolos de la contraseña tienen que estar codificados para URL |
| `Unknown database` | Creá la base del paso 2 |
| Falla una migración en una base vieja | Si no necesitás los datos, usá `npx prisma migrate reset` |
| Las cuentas de demo no ingresan | El seed no las carga si la base ya tiene planes. Usá una base vacía |
| Un socio no puede reservar por cuotas en mora | Desde el día 11 debe la cuota del mes: registrá su cobro o recreá los datos |
| Después de recrear la base, la sesión se cierra con 401 | El token es de un usuario que ya no existe: volvé a ingresar |
| `EPERM` al correr `npx prisma generate` en Windows | El servidor tiene tomado el motor de Prisma: frenalo, generá y volvé a iniciarlo |

## Equipo

Desarrollamos Hades entre cuatro:

- Juan Manuel Hidalgo Alcain
- Joaquín Emiliano Maza
- Lucas Emiliano Blesi
- Julieta Romina Méndez
