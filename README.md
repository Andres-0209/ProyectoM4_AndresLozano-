# Documentación Técnica y Funcional: Proyecto M4 – Gestor de Tareas

**Enlace de la aplicación desplegada:** https://proyecto-m4-andres-lozano.vercel.app

![Pirámide de tareas, con datos de ejemplo](docs/tareas.jpg)

## Contenido

1. [Presentación del proyecto](#1-presentación-del-proyecto)
2. [Funcionalidades principales](#2-funcionalidades-principales)
3. [Tecnologías utilizadas](#3-tecnologías-utilizadas)
4. [Estructura del proyecto](#4-estructura-del-proyecto)
5. [Arquitectura y decisiones técnicas](#5-arquitectura-y-decisiones-técnicas)
6. [Requisitos y pasos para ejecutar localmente](#6-requisitos-y-pasos-para-ejecutar-localmente)
7. [Seguridad en Firestore](#7-seguridad-en-firestore)
8. [Flujo de envío de correos](#8-flujo-de-envío-de-correos)
9. [Cómo ejecutar los tests](#9-cómo-ejecutar-los-tests)
10. [Cómo desplegar en Vercel](#10-cómo-desplegar-en-vercel)
11. [Capturas de la aplicación](#11-capturas-de-la-aplicación)
12. [Registro del uso de IA](#12-registro-del-uso-de-ia)
13. [Conclusiones y recomendaciones](#13-conclusiones-y-recomendaciones)

## 1. Presentación del proyecto

**Nombre:** Gestor de Tareas (Proyecto Integrador M4, Henry).

**Autor:** Andrés Lozano.

**Descripción:** aplicación web de tipo Single Page Application (SPA) para organizar tareas personales por importancia. Cada persona se registra, administra solo sus propias tareas y puede enviarse un resumen por correo.

**Propósito:** que la prioridad se entienda de un vistazo. Las tareas forman una pirámide: la más importante queda en la punta y las demás se acomodan debajo según su importancia.

**Objetivos:**

- Construir una SPA con React y TypeScript, con rutas protegidas y sesión persistente.
- Guardar las tareas en Firestore, con cambios en tiempo real y reglas que protejan los datos de cada usuario.
- Enviar correos con AWS SES desde una función serverless, sin exponer credenciales en el navegador.
- Ofrecer una interfaz tranquila y ordenada en móvil, tableta y escritorio.

## 2. Funcionalidades principales

- **Autenticación:** registro, inicio y cierre de sesión con correo y contraseña. La sesión se mantiene al recargar.
- **Rutas protegidas:** sin sesión no se puede entrar a `/tasks`.
- **Gestión de tareas:** crear, ver, editar, completar y eliminar, con cambios en tiempo real.
- **Resumen por correo:** un botón envía la lista de tareas al correo de la sesión.
- **Estados visibles:** mensajes de carga, éxito y error en cada operación.

**Extras:**

- **Filtros:** todas, pendientes y completadas, con su cantidad.
- **Prioridad y vencimiento:** alta, media o baja, con aviso de tareas vencidas.
- **Drag and drop:** con ratón, pantalla táctil o teclado.
- **Contraseña visible:** botón para verla y campo para confirmarla en el registro.

## 3. Tecnologías utilizadas

| Área | Herramientas |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router |
| Autenticación y datos | Firebase Authentication, Cloud Firestore |
| Funciones serverless | Vercel Functions con Node.js |
| Correo | AWS SES |
| Drag and drop | dnd-kit |
| Pruebas | Vitest, React Testing Library |
| Despliegue | Vercel |

## 4. Estructura del proyecto

```text
├── api/
│   ├── _lib/summary.ts      # Valida las tareas y arma el texto del correo
│   └── send-summary.ts      # Función serverless que envía el correo
├── docs/                    # Capturas
├── src/
│   ├── assets/              # Imágenes, incluido el paisaje de fondo
│   ├── components/          # Piezas de interfaz: formularios, tareas, filtros
│   ├── hooks/               # Sesión y tareas en tiempo real
│   ├── pages/               # Pantallas: login, registro y tareas
│   ├── routes/              # Rutas protegidas y públicas
│   ├── services/            # Comunicación con Firebase y con la API
│   ├── types/               # Tipos compartidos
│   ├── utils/               # Validaciones, orden y cálculo de la pirámide
│   ├── App.tsx              # Definición de rutas
│   ├── index.css            # Estilos globales
│   └── main.tsx             # Punto de entrada
├── tests/                   # Pruebas
├── .env.example             # Plantilla de variables de entorno
├── firestore.rules          # Reglas de seguridad de la base de datos
├── vercel.json              # Rutas de la SPA en Vercel
└── vite.config.ts           # Configuración de Vite y Vitest
```

## 5. Arquitectura y decisiones técnicas

Los componentes no llaman a Firebase directamente: lo hacen a través de `services/`. Así la interfaz se puede probar sin conexión y un cambio de proveedor afecta a una sola capa.

| Decisión | Por qué |
|---|---|
| Suscripciones con `onAuthStateChanged` y `onSnapshot` (patrón Observer) | Avisan de los cambios al momento. Cada `useEffect` cancela su suscripción al terminar, para no dejar escuchas activas. |
| Context para la sesión | El usuario se necesita en varias rutas. No hizo falta otra librería de estado porque el resto es local. |
| Orden en el navegador | La consulta filtra por `userId`. Son listas personales pequeñas, y así no se necesita un índice compuesto. |
| Orden por estado, prioridad, posición, fecha y creación | Cada criterio solo se usa si hay empate en el anterior. |
| Soltar una tarea sobre otra toma su lugar y su prioridad | La pirámide siempre queda ordenada por importancia, sin un modo manual aparte. |
| Escritura en lote con `writeBatch` | Al reordenar se guardan todos los cambios o ninguno. |
| Valores por defecto al leer | Las tareas anteriores a la prioridad se leen como prioridad media, sin migrar datos. |
| Carpeta `api/` en vez de `functions/` | Vercel publica como función los archivos de `api/` sin configuración adicional. |

## 6. Requisitos y pasos para ejecutar localmente

**Requisitos previos**

- Node.js 22.12 o superior.
- Un proyecto de Firebase con Authentication y Firestore.
- Para el correo: una cuenta de AWS con un remitente verificado en SES.

**Pasos**

1. Clonar el repositorio e instalar las dependencias:

   ```bash
   git clone https://github.com/Andres-0209/ProyectoM4_AndresLozano-.git
   cd ProyectoM4_AndresLozano-
   npm install
   ```

2. Crear el archivo `.env` a partir de la plantilla y completar los valores, sin comillas ni comas:

   ```bash
   cp .env.example .env
   ```

3. En Firebase, activar el acceso con correo y contraseña, crear la base de datos y publicar el contenido de `firestore.rules` en **Firestore > Reglas**.

4. Iniciar la aplicación:

   ```bash
   npm run dev
   ```

`npm run dev` solo levanta el frontend. Para probar también la función de correo hace falta la CLI de Vercel: `npx vercel dev`.

**Variables de entorno**

| Variable | Dónde se usa | Descripción |
|---|---|---|
| `VITE_FIREBASE_API_KEY` | Navegador y servidor | Clave web de Firebase |
| `VITE_FIREBASE_AUTH_DOMAIN` | Navegador | Dominio de autenticación |
| `VITE_FIREBASE_PROJECT_ID` | Navegador | ID del proyecto |
| `VITE_FIREBASE_APP_ID` | Navegador | ID de la aplicación |
| `SES_REGION` | Solo servidor | Región de AWS SES |
| `SES_ACCESS_KEY_ID` | Solo servidor | Clave de acceso del usuario IAM |
| `SES_SECRET_ACCESS_KEY` | Solo servidor | Clave secreta del usuario IAM |
| `SES_FROM_EMAIL` | Solo servidor | Correo remitente verificado en SES |

Todo lo que empieza por `VITE_` llega al navegador, por eso las credenciales de AWS no llevan ese prefijo. La clave web de Firebase identifica el proyecto, pero no da acceso a los datos: eso lo controlan las reglas de Firestore. El archivo `.env` está en `.gitignore` y nunca se sube.

## 7. Seguridad en Firestore

Las reglas de [`firestore.rules`](firestore.rules) se aplican en el servidor, aunque alguien modifique el frontend:

- Solo el dueño puede leer, crear, editar o eliminar sus tareas.
- `userId` y `createdAt` no se pueden cambiar después de crear la tarea.
- Solo se aceptan los campos previstos, con sus tipos, longitudes y valores permitidos.

Se comprobaron en la zona de pruebas de Firebase, leyendo la misma tarea con dos usuarios. Las capturas son anteriores a los campos de prioridad, fecha y posición; la condición de propiedad es la misma.

| Otro usuario: lectura rechazada | Dueño: lectura autorizada |
|---|---|
| ![Lectura rechazada](docs/reglas-rechazada.png) | ![Lectura autorizada](docs/reglas-autorizada.png) |

## 8. Flujo de envío de correos

```mermaid
sequenceDiagram
  participant U as Navegador
  participant V as Vercel Function
  participant F as Firebase Auth
  participant S as AWS SES
  U->>V: POST /api/send-summary (token y tareas)
  V->>F: Comprueba el token
  F-->>V: Correo de la sesión
  V->>S: Envía el resumen
  S-->>V: Confirmación
  V-->>U: Resultado
```

- El destinatario sale de la sesión verificada, no de lo que envía el navegador. Nadie puede usar la función para escribir a otra persona.
- El usuario de IAM solo tiene permiso para enviar correos (`ses:SendEmail`).
- La función responde `401` sin sesión válida, `400` con datos incorrectos y `500` si falla el envío.

**Correo recibido desde la aplicación en producción** (se omite la línea del remitente por privacidad):

![Correo con el resumen de tareas](docs/correo.png)

> **Limitación:** la cuenta de AWS SES está en modo de pruebas (sandbox), que solo permite enviar a correos verificados. Con cualquier otra cuenta, el botón mostrará un error. El mensaje también puede llegar a spam, porque el remitente no usa un dominio propio.

## 9. Cómo ejecutar los tests

```bash
npm run test
```

**Aspectos verificados**

| Archivo | Qué comprueba |
|---|---|
| `tests/auth.test.tsx` | Ver y ocultar la contraseña, y que las dos coincidan |
| `tests/tasks.test.tsx` | Formulario, lista, filtros y botón del resumen, incluidos los errores |
| `tests/order.test.ts` | Orden por importancia, drag and drop y columnas de la pirámide |
| `tests/utils.test.ts` | Validaciones y texto del correo |
| `tests/send-summary.test.ts` | Respuestas `200`, `400`, `401` y `500` de la función |

**Resultado:** pasan las 29 pruebas.

```text
Test Files  5 passed (5)
     Tests  29 passed (29)
```

Firebase y AWS se simulan, así que las pruebas no necesitan conexión ni credenciales. También se puede revisar el código con `npm run lint` y compilarlo con `npm run build`.

## 10. Cómo desplegar en Vercel

1. Subir los cambios a GitHub y confirmar que `.gitignore` incluye `.env`.
2. En Vercel, elegir **Add New > Project** e importar el repositorio.
3. En **Environment Variables**, añadir las ocho variables de la sección 6.
4. Pulsar **Deploy**. Después, cada `git push` a `main` publica una versión nueva.
5. Comprobar la aplicación: iniciar sesión, crear una tarea y enviar el resumen.

Si se cambia una variable, hay que volver a desplegar: las que empiezan por `VITE_` se incluyen al compilar.

![Despliegue en producción en Vercel](docs/despliegue.png)

## 11. Capturas de la aplicación

**Registro.** El anillo de luz rodea el formulario. Cada contraseña tiene su botón para verla.

![Pantalla de registro](docs/registro.jpg)

**Escritorio.** Formulario, filtros y la pirámide, con la tarea más importante dentro del anillo.

![Tareas en escritorio](docs/escritorio.png)

**Tableta y móvil.** La pirámide se adapta: en móvil es una columna que se ensancha hacia la base.

| Tableta | Móvil |
|---|---|
| ![Tareas en tableta](docs/tableta.png) | ![Tareas en móvil](docs/movil.png) |

## 12. Registro del uso de IA

Usé Claude durante todo el proyecto. Al principio la IA explicaba cada bloque y yo escribía el código a mano: así hice la autenticación, las rutas, los servicios y los formularios base. Después le pedí que escribiera directamente otras partes, como las reglas de Firestore, la lista de tareas, la función de correo, las pruebas, los extras, el diseño y el borrador de este documento. Yo configuré Firebase, AWS y Vercel, y probé los cambios con mis cuentas.

Estos son los tres prompts que más influyeron:

### 1. El prompt de método de trabajo

**Fragmento clave:**

> "si vas a crear el codigo lo generas por bloques y generando su explicación del funcionamiento, del por que [...] lo generaras para que yo lo escriba de manera manual"

**Por qué es relevante:** definió cómo se construyó la base del proyecto. Al avanzar por bloques, con una explicación y un commit en cada uno, pude preguntar lo que no entendía antes de seguir. De ahí salieron dudas concretas, como por qué usar `??` y no `||`: el primero solo actúa con `null` o `undefined`.

### 2. El prompt de comprensión de permisos en AWS

**Fragmento clave:**

> "que hace este bloque que me diste"
>
> ```json
> {
>   "Version": "2012-10-17",
>   "Statement": [
>     {
>       "Effect": "Allow",
>       "Action": "ses:SendEmail",
>       "Resource": "*"
>     }
>   ]
> }
> ```

**Por qué es relevante:** lo usé con la política de IAM antes de aplicarla. Entendí que el usuario de AWS solo tiene permiso para enviar correos. Es el principio de mínimo privilegio: si la clave se filtrara, no serviría para nada más.

### 3. El prompt de identidad visual

**Fragmento clave:**

> "la tarea mas importante se coloque en la punta y las demas se acomoden segun la importancia [...] que logran transmitir paz y orden"

**Por qué es relevante:** definió el diseño y también la lógica. La pirámide exigió ordenar por importancia, calcular la posición de cada tarjeta y decidir qué ocurre al arrastrar. La paleta y el paisaje se inspiran en una imagen de referencia que compartí.

### Reflexión

- **En qué fue más efectiva:** me dio mayor claridad sobre por dónde comenzar y me ayudó a organizar el flujo que debía seguir, tanto para aprender como para ejecutar el proyecto.
- **Qué entendí mejor:** más que un concepto aislado, el flujo de trabajo al implementar Firebase y AWS.
- **Qué me costó más:** definir las reglas que se deben ejecutar en Firebase. Al principio cometi varios errores, pero haciendo preguntas a claude se logro avanzar con la creación de las reglas de Firebase.

### Buenas prácticas

- Pedir la explicación además del código.
- Comprobar lo que dice la IA. Por ejemplo, me aseguró que las comillas en las variables de entorno no afectaban, y el inicio de sesión falló en producción hasta corregir esos valores.
- No compartir claves en las conversaciones ni subirlas al repositorio.
- Trabajar en pasos pequeños, con pruebas y commits semánticos.

## 13. Conclusiones y recomendaciones

**Conclusiones**

- Separar la interfaz de los servicios permitió añadir prioridad, filtros y drag and drop sin rehacer la base.
- La seguridad depende de las reglas de Firestore y de la función serverless, no de lo que oculte la interfaz.
- Una función serverless basta para enviar correos sin mantener un servidor ni exponer las credenciales de AWS.

**Recomendaciones**

- **Correo:** pedir a AWS la salida del modo de pruebas y usar un dominio propio, para enviar a cualquier usuario y reducir el spam.
- **Pruebas:** automatizar las de las reglas con el emulador de Firebase.
- **Rendimiento:** dividir el JavaScript por rutas, porque Firebase aumenta el tamaño de la carga inicial.
- **Recordatorios:** enviar un aviso automático cuando una tarea esté por vencer.
