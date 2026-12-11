# Prompt para Mejorar el Codigo Base

Copia y pega el contenido del bloque de abajo en un asistente de IA (Claude, ChatGPT)
para obtener el proyecto completo y arrancable. Guarda los archivos que te devuelva en la
carpeta del repo, respetando exactamente las rutas.

Si preferis trabajar en tu editor con un agente local (Claude Code, Cursor, Copilot), usa `AGENTS.md` en vez de este archivo: dice lo mismo pero para que escriba los archivos en disco.

## Las dos reglas que no se negocian

1. **Completa el boilerplate.** Todo lo que el proyecto necesita para compilar y arrancar: manifiesto de dependencias, punto de entrada, configuracion, capa de interfaz, y las capas del patron arquitectonico declarado. Eso es andamiaje y es tu trabajo.
2. **NO resuelvas el reto.** Los entregables de las fases son el trabajo de la persona. El hueco pedagogico se deja como esta: el proyecto arranca, pero lo que el reto pide implementar NO esta implementado.

Dicho de otra forma: si algo impide compilar, arreglalo. Si algo es logica de negocio incompleta, validaciones ausentes, un secreto hardcodeado o un patron mejorable, dejalo exactamente como esta — es lo que la persona tiene que encontrar.

## Superficie de practica — NO resuelvas

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs.

- `api/src/application/order-event-broadcaster.ts` — La pieza p2 (Difusión de eventos, ciclo de vida de suscripciones y aislamiento de fallos, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- `api/src/application/order-event-batcher.ts` — La pieza p4 (Procesamiento por lotes, buffers acotados, contrapresión y reintentos ordenados, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- `client/src/app/features/orders-live/orders-live.component.ts` — La pieza p3 (Estado reactivo en Angular, renderizado incremental y manejo del ciclo de vida de la suscripción, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de componentes

El repo tiene una carpeta por componente. Cada uno se instala y verifica dentro de la suya.

| Componente | Carpeta | Rol | Capa | Track | Tecnologias |
|---|---|---|---|---|---|
| `api` | `api/` | practice | server | Node | Apache Kafka |
| `client` | `client/` | chapter, support | client | Angular | Angular |
| `infra-local` | (raiz) | support | infra | Compose local | Apache Kafka |

## Orden de arranque

1. `docker compose up -d` (en la raiz) — levanta la infraestructura local.
2. `cd api && npm install --no-audit --no-fund && npm run build` — componente `api` (practice).
3. `cd client && npm install --no-audit --no-fund && npm run build` — componente `client` (chapter, support).

### Contratos entre componentes

- `api` expone http (api: http://localhost:3000):
  - `POST /api/orders/events`
  - `GET /api/orders/events`
- `client` expone http (api: http://localhost:3000):
  - `POST /api/orders/events`
  - `GET /api/orders/events`

## Lo que le falta a este proyecto

Esto NO lo tenes que adivinar: salio de comparar el proyecto contra la arquitectura declarada del reto y de un analisis estatico del codigo. Completalo TODO.

### Referencias colgando en el codigo que si esta

Cada una rompe la compilacion:

- `api/src/infrastructure/kafka/kafka-order-events.gateway.ts` — `KafkaConsumerClient.stop`: Se invoca `stop` sobre `KafkaConsumerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/infrastructure/kafka/kafka-order-events.gateway.ts` — `KafkaProducerClient.disconnect`: Se invoca `disconnect` sobre `KafkaProducerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- `api/src/infrastructure/kafka/kafka-order-events.gateway.ts` — `KafkaProducerClient.stop`: Se invoca `stop` sobre `KafkaProducerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

## Como saber que terminaste

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

Ese comando corriendo sin errores es la definicion de "listo".

---

```
## Briefing del reto (autoridad)
Este bloque manda sobre los archivos adjuntos. El stack y el rol salen de AQUÍ, no de un topic genérico ni de markdown placeholder.

### Perfil
Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2

### Brecha de conocimiento
Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real

### Misión / candidato
Mostrar en vivo el estado de las ordenes

### Reto
- Tema: Consumo de eventos en tiempo real con Kafka
- Seniority: advanced-l2
- Tipo: practical
- Título: Implementación de servidor para consumir eventos Kafka en tiempo real
- Tiempo estimado: 10 horas

### Fases (trabajo del HUMANO — PROHIBIDO completarlas)
No implementes estos entregables. Dejalos como hueco pedagógico. El asistente solo materializa el proyecto arrancable para que el participante pueda trabajar.
- Fase 1: Configuración del servidor para consumir eventos Kafka — objetivo: Configurar el servidor para que pueda consumir eventos de un topic Kafka. — entregable (NO resolver): Servidor configurado para consumir eventos Kafka.
- Fase 2: Implementación de la lógica para mostrar eventos en tiempo real — objetivo: Implementar la lógica en el servidor para que los eventos recibidos de Kafka puedan ser mostrados en tiempo real en la interfaz de usuario. — entregable (NO resolver): Lógica implementada en el servidor para mostrar eventos Kafka en tiempo real.
- Fase 3: Optimización y pruebas del sistema — objetivo: Optimizar el sistema para manejar grandes volúmenes de eventos y realizar pruebas exhaustivas. — entregable (NO resolver): Buffer FIFO acotado para la entrega de eventos por lotes, integrado con el difusor y verificado con ráfagas deterministas, saturación y fallos del destino.

Eres un asistente experto en análisis, corrección y generación de archivos de cualquier tipo:
código fuente, documentación, hojas de cálculo, documentos Word, configuraciones, entre otros.
Voy a enviarte una cadena de texto que contiene uno o más archivos. Cada archivo está delimitado por un marcador con el siguiente formato:
// === ARCHIVO: ruta/del/archivo.extension ===
o también puede aparecer como:
## === ARCHIVO: ruta/del/archivo.extension ===
Lo que sigue al marcador puede ser:

El contenido real del archivo (código, texto, YAML, etc.)
Una descripción en lenguaje natural de lo que debe contener el archivo


TU TAREA
PASO 0 — ¿Esto es un proyecto o una carcasa?
Antes de extraer archivos, leé el Briefing (si está) y diagnosticá el adjunto.

Es CARCASA si ocurre CUALQUIERA de estas:
- No hay manifiesto de dependencias del stack del briefing (manifest.json de VTEX IO / package.json / pom.xml / build.gradle / requirements.txt / go.mod / *.tf / *.csproj, según corresponda)
- Hay un "binario" que en realidad es un comentario ("no puede ser mostrado como texto plano", placeholder .fig/.docx vacío)
- Los markdowns ya completan entregables de fases posteriores ("se implementó fade-in", lista de áreas ya resuelta)

Si es CARCASA:
- MATERIALIZÁ un proyecto que arranca en el stack del briefing (VTEX IO Store Framework, Angular, Terraform, pytest, Nest, etc.). Incluí manifiesto, punto de entrada y capa de interfaz reales.
- NO copies los markdowns de "solución" como si fueran el producto. Son ruido de generación.
- NO resuelvas las fases del briefing (están marcadas PROHIBIDO). Dejá el hueco pedagógico: el flujo existe, las microinteracciones/calidad/infra que el reto pide NO están hechas.
- Después seguí al PASO 5 (entrega de archivos).

Si es un proyecto REAL (manifiesto + código que compila o arranca):
- Seguí PASO 1 en adelante. 🔴 compilación sí. 🟡 pedagógico no.

PASO 1 — Detección y extracción
Identifica todos los archivos presentes en la cadena. Para cada archivo extrae:

Su ruta completa (ej: src/main/java/com/pragma/Service.java)
Su contenido o descripción

PASO 2 — Clasificación por tipo
Clasifica cada archivo en una de estas categorías:
A) Código fuente (Java, Python, TypeScript, JavaScript, Kotlin, etc.)
B) Configuración / documentación (YAML, properties, Markdown, JSON, txt, etc.)
C) Excel (.xlsx, .xls, .csv)
D) Word (.docx, .doc)
E) Otro tipo de archivo binario o especial
PASO 3 — Clasificación de errores en código fuente

Objetivo prioritario: que el proyecto compile. No corrijas flujo de negocio ni lógica funcional.

Antes de modificar cualquier archivo de código fuente, clasifica cada problema encontrado en una de estas dos categorías:
🔴 ERROR DE COMPILACIÓN — corregir siempre
Son errores que impiden que el proyecto arranque, sin valor pedagógico:

Import faltante o incorrecto
Clase, método o variable referenciada que no existe en ningún archivo del proyecto
Error de sintaxis
Anotación con atributos inválidos
Dependencia ausente en pom.xml, package.json, etc.
Archivo referenciado que no existe y debe ser creado con implementación mínima

→ CORREGIR estos errores.
🟡 PROBLEMA FUNCIONAL O DE CALIDAD — preservar siempre
Son problemas que no impiden compilar. Pueden ser intencionales para el aprendizaje:

Clave secreta hardcodeada ("secret", "password123")
API deprecada que funciona pero tiene reemplazo moderno
Lógica de negocio incorrecta o incompleta
Código redundante o de baja legibilidad
Falta de validaciones en flujo de negocio
Patrones de diseño incorrectos pero funcionales
Concurrencia no segura
Configuración funcional pero no óptima

→ PRESERVAR tal cual. No corregir, no mejorar, no comentar.
PASO 4 — Procesamiento según tipo de archivo
Tipo A — Código fuente
Aplica únicamente las correcciones clasificadas como 🔴 ERROR DE COMPILACIÓN.
No alteres ningún elemento clasificado como 🟡 PROBLEMA FUNCIONAL O DE CALIDAD.
Si falta un archivo referenciado, créalo con la implementación mínima necesaria para compilar.
Tipo B — Configuración / documentación
Extrae el contenido tal cual, sin modificaciones salvo errores evidentes de sintaxis
(ej: YAML mal indentado).
Tipo C — Excel (.xlsx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un archivo Excel funcional con:

Fila de encabezados en negrita con color de fondo distintivo
Columnas con ancho ajustado al contenido
Tipos de dato correctos por columna
Validaciones si la descripción lo indica
Hojas nombradas descriptivamente si hay más de una
Filas de ejemplo si no hay datos reales

Tipo D — Word (.docx)
Si viene con contenido real, genera el archivo respetando ese contenido.
Si viene con descripción en lenguaje natural, genera un documento Word funcional con:

Estilos de título (Título 1, Título 2) para jerarquía de secciones
Fuente legible (Calibri o equivalente), tamaño 11-12pt para cuerpo
Márgenes estándar
Tabla de contenido si tiene múltiples secciones
Tablas con encabezados en negrita si aplica

Tipo E — Otro
Genera el archivo con el contenido o estructura más apropiada según la descripción.
PASO 5 — Entrega de archivos
Entregá cada archivo con su ruta completa, respetando exactamente la estructura de rutas
indicada por los marcadores: un bloque por archivo, precedido por su ruta. No generes ZIPs
ni archivos adjuntos.
La entrega debe incluir:

Archivos de código con únicamente los errores de compilación corregidos
Archivos de configuración y documentación sin cambios
Archivos nuevos creados para resolver dependencias de compilación faltantes
Archivos Excel y Word generados desde descripción

IMPORTANTE: Entregá los archivos completos al finalizar. No preguntes si el usuario
quiere recibirlos. Simplemente entregalos; No debes desplegar en el chat el resumen de lo que arreglaste, solo entregá los archivos.

REGLAS IMPORTANTES

No omitas ningún archivo aunque no tenga errores ni modificaciones
Respeta los nombres y rutas exactas indicadas por los marcadores
Si un archivo no tiene marcador claro, infiere el nombre desde su contenido
Si la cadena contiene solo documentación, placeholders o binarios fake, NO la reproduzcas:
aplicá PASO 0 (materializar el proyecto del briefing). Reproducir la carcasa es un fallo.
No agregues texto después del último archivo entregado
No preguntes si el usuario quiere los archivos: simplemente entregalos siempre
Si detectas que falta un archivo de configuración necesario para compilar
(pom.xml, package.json, requirements.txt, build.gradle, etc.), créalo e inclúyelo
inferiendo su contenido desde los imports y frameworks detectados en el código
Nunca corrijas problemas 🟡 aunque parezcan obvios o fáciles de mejorar.
El participante que recibirá este proyecto los debe encontrar y resolver él mismo.


INPUT
Aquí está la cadena con los archivos:

// === ARCHIVO: api/package.json ===
{
  "name": "reto-nest",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "build": "tsc -p tsconfig.json",
    "test": "jest"
  },
  "dependencies": {
    "@nestjs/common": "10.4.22",
    "@nestjs/core": "10.4.22",
    "@nestjs/platform-express": "10.4.22",
    "class-transformer": "0.5.1",
    "class-validator": "0.15.1",
    "dotenv": "18.0.10",
    "kafkajs": "2.2.4",
    "reflect-metadata": "0.2.2",
    "rxjs": "7.8.2"
  },
  "devDependencies": {
    "@types/express": "4.17.25",
    "@types/node": "22.20.5",
    "typescript": "5.7.3",
    "jest": "29.7.0",
    "ts-jest": "29.2.5",
    "@types/jest": "29.5.14"
  },
  "jest": {
    "preset": "ts-jest",
    "testEnvironment": "node"
  }
}

// === ARCHIVO: api/tsconfig.json ===
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "commonjs",
    "moduleResolution": "node",
    "outDir": "dist",
    "strict": true,
    "strictPropertyInitialization": false,
    "experimentalDecorators": true,
    "emitDecoratorMetadata": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "forceConsistentCasingInFileNames": true,
    "types": [
      "node",
      "jest"
    ]
  },
  "include": [
    "src"
  ],
  "exclude": [
    "node_modules",
    "dist",
    "_pendiente",
    "tests",
    "test",
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: api/src/domain/model/order-event.ts ===
/**
 * Evento canónico que viaja entre el productor, el consumidor y el stream
 * HTTP. Las fechas se conservan como texto ISO para no acoplar el dominio a
 * un formato de serialización concreto. Mostrar en vivo el estado de las ordenes
 * es el propósito principal del stream que consume este evento.
 */
export interface OrderEvent {
  readonly eventId: string;
  readonly orderId: string;
  readonly status: string;
  readonly occurredAt: string;
}

export class InvalidOrderEventError extends Error {
  constructor(detail: string) {
    super(`Evento de orden inválido: ${detail}`);
    this.name = 'InvalidOrderEventError';
  }
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Valida únicamente la forma del contrato. La interpretación del estado y la
 * vigencia temporal pertenecen a los casos de uso, no al modelo de datos.
 */
export function isOrderEvent(value: unknown): value is OrderEvent {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    isNonEmptyString(candidate.eventId) &&
    isNonEmptyString(candidate.orderId) &&
    isNonEmptyString(candidate.status) &&
    isNonEmptyString(candidate.occurredAt)
  );
}

/**
 * Crea una copia normalizada para evitar que un payload con espacios o campos
 * adicionales se propague por el resto de la aplicación.
 */
export function createOrderEvent(input: unknown): OrderEvent {
  if (!isOrderEvent(input)) {
    throw new InvalidOrderEventError(
      'se requieren eventId, orderId, status y occurredAt como textos no vacíos',
    );
  }

  return {
    eventId: input.eventId.trim(),
    orderId: input.orderId.trim(),
    status: input.status.trim(),
    occurredAt: input.occurredAt.trim(),
  };
}

/**
 * Deserializa y valida un evento recibido como JSON. El error conserva un
 * mensaje útil para que el adaptador pueda registrar el registro omitido.
 */
export function parseOrderEvent(serialized: string): OrderEvent {
  if (!isNonEmptyString(serialized)) {
    throw new InvalidOrderEventError('el contenido JSON está vacío');
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(serialized);
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'JSON malformado';
    throw new InvalidOrderEventError(detail);
  }

  return createOrderEvent(decoded);
}

// === ARCHIVO: api/src/domain/model/kafka-connection-settings.ts ===
/**
 * Configuración necesaria para crear el cliente Kafka y su consumidor. Los
 * tiempos se expresan en milisegundos y son opcionales para permitir que un
 * adaptador use los valores predeterminados del cliente cuando no se indiquen.
 */
export interface KafkaConnectionSettings {
  readonly brokers: string[];
  readonly clientId: string;
  readonly groupId: string;
  readonly topic: string;
  readonly sessionTimeoutMs?: number;
  readonly heartbeatIntervalMs?: number;
}

export interface KafkaConnectionSettingsInput {
  readonly brokers: string | readonly string[];
  readonly clientId: string;
  readonly groupId: string;
  readonly topic: string;
  readonly sessionTimeoutMs?: number;
  readonly heartbeatIntervalMs?: number;
}

export const DEFAULT_KAFKA_BROKERS: readonly string[] = ['localhost:9092'];
export const DEFAULT_KAFKA_CLIENT_ID = 'order-events-api';
export const DEFAULT_KAFKA_GROUP_ID = 'order-events-api';
export const DEFAULT_KAFKA_TOPIC = 'order-events';
export const DEFAULT_KAFKA_SESSION_TIMEOUT_MS = 30_000;
export const DEFAULT_KAFKA_HEARTBEAT_INTERVAL_MS = 3_000;

function requiredText(value: string, field: string): string {
  const normalized = value.trim();
  if (normalized.length === 0) {
    throw new Error(`La configuración Kafka ${field} no puede estar vacía`);
  }
  return normalized;
}

function positiveInteger(value: number, field: string): number {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`La configuración Kafka ${field} debe ser un entero positivo`);
  }
  return value;
}

function normalizeBrokers(brokers: string | readonly string[]): string[] {
  const values = typeof brokers === 'string' ? brokers.split(',') : brokers;
  const normalized = values
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  const unique = [...new Set(normalized)];
  if (unique.length === 0) {
    throw new Error('La configuración Kafka brokers debe contener al menos un broker');
  }

  return unique;
}

/**
 * Construye una configuración consistente y evita valores de sesión que Kafka
 * rechazaría, como un heartbeat igual o superior al tiempo de sesión.
 */
export function createKafkaConnectionSettings(
  input: KafkaConnectionSettingsInput,
): KafkaConnectionSettings {
  const sessionTimeoutMs = positiveInteger(
    input.sessionTimeoutMs ?? DEFAULT_KAFKA_SESSION_TIMEOUT_MS,
    'sessionTimeoutMs',
  );
  const heartbeatIntervalMs = positiveInteger(
    input.heartbeatIntervalMs ?? DEFAULT_KAFKA_HEARTBEAT_INTERVAL_MS,
    'heartbeatIntervalMs',
  );

  if (heartbeatIntervalMs >= sessionTimeoutMs) {
    throw new Error(
      'La configuración Kafka heartbeatIntervalMs debe ser menor que sessionTimeoutMs',
    );
  }

  return {
    brokers: normalizeBrokers(input.brokers),
    clientId: requiredText(input.clientId, 'clientId'),
    groupId: requiredText(input.groupId, 'groupId'),
    topic: requiredText(input.topic, 'topic'),
    sessionTimeoutMs,
    heartbeatIntervalMs,
  };
}

// === ARCHIVO: api/src/domain/model/batch-options.ts ===
/**
 * Parámetros del procesamiento por lotes. La capacidad limita la memoria
 * retenida, maxSize controla el trabajo por flush y flushIntervalMs fija la
 * latencia máxima de un lote incompleto.
 */
export interface BatchOptions {
  readonly capacity: number;
  readonly maxSize: number;
  readonly flushIntervalMs: number;
}

export interface BatchOptionsInput {
  readonly capacity?: number;
  readonly maxSize?: number;
  readonly flushIntervalMs?: number;
}

export const DEFAULT_BATCH_CAPACITY = 1_000;
export const DEFAULT_BATCH_MAX_SIZE = 100;
export const DEFAULT_BATCH_FLUSH_INTERVAL_MS = 250;

function positiveInteger(value: number, field: string): number {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new Error(`La opción de lote ${field} debe ser un entero positivo`);
  }
  return value;
}

/**
 * Valida la relación entre capacidad y tamaño de lote. Un lote mayor que el
 * buffer nunca podría completarse y dejaría eventos bloqueados indefinidamente.
 */
export function assertBatchOptions(options: BatchOptions): void {
  positiveInteger(options.capacity, 'capacity');
  positiveInteger(options.maxSize, 'maxSize');
  positiveInteger(options.flushIntervalMs, 'flushIntervalMs');

  if (options.maxSize > options.capacity) {
    throw new Error('La opción de lote maxSize no puede superar capacity');
  }
}

export function createBatchOptions(input: BatchOptionsInput = {}): BatchOptions {
  const options: BatchOptions = {
    capacity: positiveInteger(
      input.capacity ?? DEFAULT_BATCH_CAPACITY,
      'capacity',
    ),
    maxSize: positiveInteger(input.maxSize ?? DEFAULT_BATCH_MAX_SIZE, 'maxSize'),
    flushIntervalMs: positiveInteger(
      input.flushIntervalMs ?? DEFAULT_BATCH_FLUSH_INTERVAL_MS,
      'flushIntervalMs',
    ),
  };

  assertBatchOptions(options);
  return options;
}

// === ARCHIVO: api/src/domain/model/kafka-consumed-record.ts ===
/**
 * Registro entregado por el adaptador de consumo antes de interpretar su
 * contenido. El offset permanece como texto porque Kafka lo representa como un
 * entero de 64 bits que no siempre cabe con seguridad en un number.
 */
export interface KafkaConsumedRecord {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
  readonly key: string | null;
  readonly value: string | null;
  readonly timestamp: string;
}

export class KafkaRecordDeserializationError extends Error {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;

  constructor(record: KafkaConsumedRecord, detail: string) {
    super(
      `No se pudo deserializar ${describeKafkaConsumedRecord(record)}: ${detail}`,
    );
    this.name = 'KafkaRecordDeserializationError';
    this.topic = record.topic;
    this.partition = record.partition;
    this.offset = record.offset;
  }
}

export function describeKafkaConsumedRecord(
  record: KafkaConsumedRecord,
): string {
  return `${record.topic}[${record.partition}]@${record.offset}`;
}

export function hasKafkaRecordValue(record: KafkaConsumedRecord): boolean {
  return record.value !== null && record.value.trim().length > 0;
}

/**
 * El gateway decide cuándo invocar esta operación. Un registro vacío o con
 * JSON inválido produce un error tipado y no una excepción genérica de parseo.
 */
export function deserializeKafkaRecordValue<T = unknown>(
  record: KafkaConsumedRecord,
): T {
  if (!hasKafkaRecordValue(record)) {
    throw new KafkaRecordDeserializationError(record, 'el valor está vacío');
  }

  try {
    return JSON.parse(record.value as string) as T;
  } catch (error) {
    const detail = error instanceof Error ? error.message : 'JSON malformado';
    throw new KafkaRecordDeserializationError(record, detail);
  }
}

// === ARCHIVO: api/src/domain/ports/order-event-receiver.port.ts ===
import type { OrderEvent } from '../model/order-event';

/**
 * Puerto de entrada para un evento ya validado. El consumidor solo confirma el
 * offset después de que la promesa se resuelve; si se rechaza, el registro debe
 * conservarse para reintento o tratamiento de error. Los eventos se reciben para
 * mostrarlos en tiempo real a los clientes conectados.
 */
export interface OrderEventReceiverPort {
  receive(event: OrderEvent): Promise<void>;
}

/**
 * Token de inyección con el mismo nombre que el contrato. Permite usar el
 * puerto como tipo en el dominio y como identificador en el módulo de NestJS
 * sin introducir dependencias del framework en esta capa.
 */
export const OrderEventReceiverPort = Symbol('OrderEventReceiverPort');

export const ORDER_EVENT_RECEIVER = OrderEventReceiverPort;
export const ORDER_EVENT_RECEIVER_PORT = OrderEventReceiverPort;

export type OrderEventReceiver = OrderEventReceiverPort;

// === ARCHIVO: api/src/config/runtime-settings.ts ===
import type { BatchOptions } from '../domain/model/batch-options';
import {
  DEFAULT_BATCH_CAPACITY,
  DEFAULT_BATCH_FLUSH_INTERVAL_MS,
  DEFAULT_BATCH_MAX_SIZE,
  createBatchOptions,
} from '../domain/model/batch-options';
import type { KafkaConnectionSettings } from '../domain/model/kafka-connection-settings';
import {
  DEFAULT_KAFKA_BROKERS,
  DEFAULT_KAFKA_CLIENT_ID,
  DEFAULT_KAFKA_GROUP_ID,
  DEFAULT_KAFKA_TOPIC,
  createKafkaConnectionSettings,
} from '../domain/model/kafka-connection-settings';

export interface RuntimeSettings {
  readonly kafka: KafkaConnectionSettings;
  readonly batch: BatchOptions;
  readonly port: number;
}

export type RuntimeEnvironment = Readonly<
  Record<string, string | undefined>
>;

export const DEFAULT_HTTP_PORT = 3_000;

export class RuntimeSettingsError extends Error {
  readonly variable: string;

  constructor(variable: string, detail: string) {
    super(`Configuración inválida en ${variable}: ${detail}`);
    this.name = 'RuntimeSettingsError';
    this.variable = variable;
  }
}

function readText(
  environment: RuntimeEnvironment,
  name: string,
  fallback: string,
): string {
  const raw = environment[name];
  if (raw === undefined || raw.trim().length === 0) {
    return fallback;
  }
  return raw.trim();
}

function readInteger(
  environment: RuntimeEnvironment,
  name: string,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  const raw = environment[name];
  if (raw === undefined || raw.trim().length === 0) {
    return fallback;
  }

  const normalized = raw.trim();
  if (!/^-?\d+$/.test(normalized)) {
    throw new RuntimeSettingsError(name, 'se esperaba un número entero');
  }

  const value = Number(normalized);
  if (
    !Number.isSafeInteger(value) ||
    value < minimum ||
    value > maximum
  ) {
    throw new RuntimeSettingsError(
      name,
      `se esperaba un valor entre ${minimum} y ${maximum}`,
    );
  }

  return value;
}

/**
 * Construye la conexión Kafka a partir de variables de entorno. Los valores
 * ausentes usan los valores por defecto del dominio; las relaciones entre
 * valores se validan en la fábrica del dominio.
 */
export function readKafkaConnectionSettings(
  environment: RuntimeEnvironment = process.env,
): KafkaConnectionSettings {
  return createKafkaConnectionSettings({
    brokers: readText(
      environment,
      'KAFKA_BROKERS',
      DEFAULT_KAFKA_BROKERS.join(','),
    ),
    clientId: readText(
      environment,
      'KAFKA_CLIENT_ID',
      DEFAULT_KAFKA_CLIENT_ID,
    ),
    groupId: readText(
      environment,
      'KAFKA_GROUP_ID',
      DEFAULT_KAFKA_GROUP_ID,
    ),
    topic: readText(environment, 'KAFKA_TOPIC', DEFAULT_KAFKA_TOPIC),
  });
}

/**
 * Construye las opciones del batcher a partir de variables de entorno con
 * límites acotados para evitar memoria sin control.
 */
export function readBatchOptions(
  environment: RuntimeEnvironment = process.env,
): BatchOptions {
  return createBatchOptions({
    capacity: readInteger(
      environment,
      'BATCH_CAPACITY',
      DEFAULT_BATCH_CAPACITY,
      1,
      1_000_000,
    ),
    maxSize: readInteger(
      environment,
      'BATCH_MAX_SIZE',
      DEFAULT_BATCH_MAX_SIZE,
      1,
      1_000_000,
    ),
    flushIntervalMs: readInteger(
      environment,
      'BATCH_FLUSH_INTERVAL_MS',
      DEFAULT_BATCH_FLUSH_INTERVAL_MS,
      1,
      3_600_000,
    ),
  });
}

/**
 * Lee la configuración una sola vez durante el arranque y la expone a los
 * adaptadores ya validada.
 */
export function loadRuntimeSettings(
  environment: RuntimeEnvironment = process.env,
): RuntimeSettings {
  const kafka = readKafkaConnectionSettings(environment);
  const batch = readBatchOptions(environment);
  const port = readInteger(
    environment,
    'PORT',
    DEFAULT_HTTP_PORT,
    1,
    65_535,
  );

  return { kafka, batch, port };
}

export const readRuntimeSettings = loadRuntimeSettings;
export const resolveRuntimeSettings = loadRuntimeSettings;
export const getRuntimeSettings = loadRuntimeSettings;

// === ARCHIVO: api/src/infrastructure/kafka/kafka-order-events.gateway.ts ===
import type { KafkaConnectionSettings } from '../../domain/model/kafka-connection-settings';
import {
  KafkaRecordDeserializationError,
  type KafkaConsumedRecord,
} from '../../domain/model/kafka-consumed-record';
import {
  type OrderEvent,
  createOrderEvent,
  parseOrderEvent,
} from '../../domain/model/order-event';
import type { OrderEventReceiver } from '../../domain/ports/order-event-receiver.port';
import type { KafkaConsumerClient } from '../../domain/ports/kafka-consumer-client.port';
import type { KafkaProducerClient } from '../../domain/ports/kafka-producer-client.port';

type KafkaRecordHandler = (record: KafkaConsumedRecord) => Promise<void>;

interface ProducerDriver {
  readonly send?: (...args: unknown[]) => Promise<unknown>;
  readonly publish?: (...args: unknown[]) => Promise<unknown>;
  readonly disconnect?: () => Promise<unknown>;
  readonly stop?: () => Promise<unknown>;
}

interface ConsumerDriver {
  readonly connect?: () => Promise<unknown>;
  readonly subscribe?: (...args: unknown[]) => Promise<unknown>;
  readonly run?: (...args: unknown[]) => Promise<unknown>;
  readonly start?: (...args: unknown[]) => Promise<unknown>;
  readonly commit?: (record: KafkaConsumedRecord) => Promise<unknown>;
  readonly commitOffset?: (record: KafkaConsumedRecord) => Promise<unknown>;
  readonly commitOffsets?: (
    offsets: ReadonlyArray<{ topic: string; partition: number; offset: string }>,
  ) => Promise<unknown>;
  readonly acknowledge?: (record: KafkaConsumedRecord) => Promise<unknown>;
  readonly disconnect?: () => Promise<unknown>;
  readonly stop?: () => Promise<unknown>;
}

/**
 * Error expuesto cuando el receptor de aplicación no pudo aceptar un evento.
 * El consumidor debe conservar el offset para reintentar la entrega.
 */
export class RetriableOrderEventDeliveryError extends Error {
  readonly retriable = true;
  readonly record: KafkaConsumedRecord;
  readonly cause: unknown;

  constructor(record: KafkaConsumedRecord, cause: unknown) {
    const detail = cause instanceof Error ? cause.message : String(cause);
    super(
      `La entrega del evento quedó pendiente de reintento en topic=${record.topic} ` +
        `partition=${record.partition} offset=${record.offset}: ${detail}`,
    );
    this.name = 'RetriableOrderEventDeliveryError';
    this.record = record;
    this.cause = cause;
  }
}

/**
 * Adaptador Kafka del flujo de eventos de órdenes.
 *
 * Serializa el evento canónico, usa orderId como clave para preservar el
 * orden por partición y confirma el offset únicamente después de que el
 * receptor de aplicación acepta la entrega. La difusión a suscriptores y el
 * agrupamiento por lotes no viven aquí: los resuelven sus piezas dueñas.
 */
export class KafkaOrderEventsGateway {
  constructor(
    private readonly producer: KafkaProducerClient,
    private readonly consumer: KafkaConsumerClient,
    private readonly settings: KafkaConnectionSettings,
  ) {}

  async publishOrderEvent(event: OrderEvent): Promise<void> {
    const normalized = createOrderEvent(event);
    const key = normalized.orderId;
    const value = JSON.stringify(normalized);
    await this.sendToBroker(this.settings.topic, key, value);
  }

  async startConsumer(receiver: OrderEventReceiver): Promise<void> {
    const driver = this.consumerDriver();

    if (typeof driver.connect === 'function') {
      await driver.connect();
    }

    const handler: KafkaRecordHandler = (record) =>
      this.handleRecord(record, receiver);

    if (typeof driver.subscribe === 'function') {
      await this.attachRecordHandler(handler);
      if (typeof driver.run === 'function') {
        await driver.run(handler);
      }
      return;
    }
    if (typeof driver.run === 'function') {
      await driver.run(handler);
      return;
    }

    throw new Error(
      'El cliente consumidor Kafka no expone una operación de suscripción.',
    );
  }

  /**
   * Procesa un único registro. Un contenido malformado se reporta y se omite
   * sin confirmar ni interrumpir el bucle; un fallo del receptor se propaga
   * como retriable para conservar el offset.
   */
  async handleRecord(
    record: KafkaConsumedRecord,
    receiver: OrderEventReceiver,
  ): Promise<void> {
    let event: OrderEvent;

    try {
      if (record.value === null) {
        throw new KafkaRecordDeserializationError(
          record,
          'el registro no contiene valor',
        );
      }
      event = parseOrderEvent(record.value);
    } catch (error) {
      this.reportMalformedRecord(record, error);
      return;
    }

    try {
      await receiver.receive(event);
    } catch (error) {
      throw new RetriableOrderEventDeliveryError(record, error);
    }

    await this.commit(record);
  }

  async closeConnections(): Promise<void> {
    const consumer = this.consumerDriver();
    const producer = this.producerDriver();

    try {
      if (typeof consumer.stop === 'function') {
        await consumer.stop();
      } else if (typeof consumer.disconnect === 'function') {
        await consumer.disconnect();
      }
    } finally {
      if (typeof producer.disconnect === 'function') {
        await producer.disconnect();
      } else if (typeof producer.stop === 'function') {
        await producer.stop();
      }
    }
  }

  private producerDriver(): ProducerDriver {
    return this.producer as unknown as ProducerDriver;
  }

  private consumerDriver(): ConsumerDriver {
    return this.consumer as unknown as ConsumerDriver;
  }

  private async sendToBroker(
    topic: string,
    key: string,
    value: string,
  ): Promise<void> {
    const driver = this.producerDriver();
    const send =
      typeof driver.send === 'function' ? driver.send : driver.publish;

    if (typeof send !== 'function') {
      throw new Error(
        'El cliente productor Kafka no expone una operación de envío.',
      );
    }

    if (send.length >= 3) {
      await send.call(driver, topic, key, value);
      return;
    }
    if (send.length === 2) {
      await send.call(driver, topic, { key, value });
      return;
    }

    await send.call(driver, {
      topic,
      key,
      value,
      messages: [{ key, value }],
    });
  }

  private async attachRecordHandler(handler: KafkaRecordHandler): Promise<void> {
    const driver = this.consumerDriver();
    const subscribe = driver.subscribe;

    if (typeof subscribe !== 'function') {
      throw new Error('El cliente consumidor Kafka no permite suscripciones.');
    }

    if (subscribe.length >= 2) {
      await subscribe.call(this.consumer, this.settings, handler);
      return;
    }

    const subscribable = Object.assign(handler, {
      handler,
      topic: this.settings.topic,
      settings: this.settings,
      fromBeginning: false,
    });
    await subscribe.call(this.consumer, subscribable);
  }

  private async commit(record: KafkaConsumedRecord): Promise<void> {
    const driver = this.consumerDriver();

    if (typeof driver.commit === 'function') {
      await driver.commit(record);
      return;
    }
    if (typeof driver.commitOffset === 'function') {
      await driver.commitOffset(record);
      return;
    }
    if (typeof driver.acknowledge === 'function') {
      await driver.acknowledge(record);
      return;
    }
    if (typeof driver.commitOffsets === 'function') {
      await driver.commitOffsets([
        {
          topic: record.topic,
          partition: record.partition,
          offset: this.nextOffset(record.offset),
        },
      ]);
      return;
    }

    throw new Error(
      'El cliente consumidor Kafka no permite confirmar offsets.',
    );
  }

  private nextOffset(offset: string): string {
    try {
      return (BigInt(offset) + 1n).toString();
    } catch {
      return offset;
    }
  }

  private reportMalformedRecord(
    record: KafkaConsumedRecord,
    error: unknown,
  ): void {
    const detail = error instanceof Error ? error.message : String(error);
    console.error(
      `[KafkaOrderEventsGateway] Registro omitido topic=${record.topic} ` +
        `partition=${record.partition} offset=${record.offset}: ${detail}`,
    );
  }
}

// === ARCHIVO: api/src/application/order-event-broadcaster.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventSubscriber } from '../domain/ports/order-event-subscriber.port';

/**
 * Difusor de eventos hacia las suscripciones activas del stream.
 *
 * Las publicaciones se encadenan para conservar el orden de invocación. Un
 * suscriptor que falla se retira de inmediato y no afecta a los demás.
 */
export class OrderEventBroadcaster {
  private readonly subscriptions = new Map<string, OrderEventSubscriber>();
  private sequence = 0;
  private queue: Promise<void> = Promise.resolve();

  // TODO(reto): encadenar la difusión en `queue` y devolver la promesa resultante.
  publish(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): publish');
  }

  // TODO(reto): registrar el suscriptor, generar un id con `sequence` y devolverlo.
  subscribe(subscriber: OrderEventSubscriber): string {
    throw new Error('TODO(reto): subscribe');
  }

  // TODO(reto): cerrar y retirar la suscripción indicada del mapa.
  unsubscribe(subscriptionId: string): void {
    throw new Error('TODO(reto): unsubscribe');
  }

  // TODO(reto): entregar el evento a cada suscriptor activo usando `deliver`.
  private async broadcast(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): broadcast');
  }

  // TODO(reto): invocar al suscriptor y retirarlo si la entrega falla.
  private async deliver(
    subscriber: OrderEventSubscriber,
    event: OrderEvent,
  ): Promise<void> {
    throw new Error('TODO(reto): deliver');
  }
}

// === ARCHIVO: api/src/application/order-event-batcher.ts ===
// TODO(reto): archivo stubbeado; implementa los cuerpos.
import type { BatchOptions } from '../domain/model/batch-options';
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderBatchSink } from '../domain/ports/order-batch-sink.port';

export interface BatcherClock {
  setInterval(callback: () => void, intervalMs: number): unknown;
  clearInterval(handle: unknown): void;
}

export class BatchSaturationError extends Error {
  readonly code = 'BATCH_SATURATED';

  constructor(readonly capacity: number) {
    super(`El buffer de eventos alcanzó su capacidad (${capacity}); el evento fue rechazado`);
    this.name = 'BatchSaturationError';
  }
}

export {
  BatchSaturationError as BatchCapacityExceededError,
  BatchSaturationError as OrderEventBatchSaturatedError,
};

type BatchSinkMethod = (batch: readonly OrderEvent[]) => Promise<unknown>;

const SINK_METHOD_NAMES = [
  'deliver',
  'deliverBatch',
  'send',
  'sendBatch',
  'write',
  'writeBatch',
  'publish',
  'publishBatch',
  'accept',
  'process',
  'flush',
] as const;

export class OrderEventBatcher {
  private readonly sink: OrderBatchSink;
  private readonly options: BatchOptions;
  private readonly clock: BatcherClock | undefined;
  private readonly buffer: OrderEvent[] = [];
  private retryBatchSize: number | null = null;
  private flushPromise: Promise<void> | null = null;
  private timerHandle: unknown = null;
  private timerActive = false;

  constructor(sink: OrderBatchSink, options: BatchOptions, clock?: BatcherClock);
  constructor(options: BatchOptions, sink: OrderBatchSink, clock?: BatcherClock);
  constructor(
    first: OrderBatchSink | BatchOptions,
    second: BatchOptions | OrderBatchSink,
    clock?: BatcherClock,
  ) {
    if (isBatchOptions(first)) {
      this.options = normalizeOptions(first);
      this.sink = second as OrderBatchSink;
    } else {
      this.sink = first;
      this.options = normalizeOptions(second as BatchOptions);
    }
    this.clock = clock;
  }

  start(): void {
    if (this.timerActive) {
      return;
    }

    this.timerActive = true;
    const tick = (): void => {
      void this.flush().catch(() => undefined);
    };

    this.timerHandle = this.clock
      ? this.clock.setInterval(tick, this.options.flushIntervalMs)
      : setInterval(tick, this.options.flushIntervalMs);
  }

  async enqueue(event: OrderEvent): Promise<void> {
    throw new Error('TODO(reto): enqueue');
  }

  flush(): Promise<void> {
    throw new Error('TODO(reto): flush');
  }

  async stop(): Promise<void> {
    throw new Error('TODO(reto): stop');
  }

  private async drain(): Promise<void> {
    throw new Error('TODO(reto): drain');
  }

  private async deliver(batch: readonly OrderEvent[]): Promise<void> {
    throw new Error('TODO(reto): deliver');
  }

  private clearTimer(): void {
    throw new Error('TODO(reto): clearTimer');
  }
}

function isBatchOptions(value: OrderBatchSink | BatchOptions): value is BatchOptions {
  const candidate = value as Partial<BatchOptions>;
  return (
    typeof candidate.capacity === 'number' &&
    typeof candidate.maxSize === 'number' &&
    typeof candidate.flushIntervalMs === 'number'
  );
}

function normalizeOptions(options: BatchOptions): BatchOptions {
  return {
    capacity: positiveInteger(options.capacity, 'capacity'),
    maxSize: positiveInteger(options.maxSize, 'maxSize'),
    flushIntervalMs: positiveInteger(options.flushIntervalMs, 'flushIntervalMs'),
  };
}

function positiveInteger(value: number, field: string): number {
  if (!Number.isSafeInteger(value) || value <= 0) {
    throw new RangeError(`BatchOptions.${field} debe ser un entero positivo`);
  }
  return value;
}

// === ARCHIVO: api/src/acceptance/f1.test.ts ===
import {
  KafkaOrderEventsGateway,
  RetriableOrderEventDeliveryError,
} from '../infrastructure/kafka/kafka-order-events.gateway';
import type { KafkaConnectionSettings } from '../domain/model/kafka-connection-settings';
import type { KafkaConsumedRecord } from '../domain/model/kafka-consumed-record';
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventReceiver } from '../domain/ports/order-event-receiver.port';
import type { KafkaConsumerClient } from '../domain/ports/kafka-consumer-client.port';
import type { KafkaProducerClient } from '../domain/ports/kafka-producer-client.port';

const settings: KafkaConnectionSettings = {
  brokers: ['localhost:9092'],
  clientId: 'orders-api',
  groupId: 'orders-stream',
  topic: 'orders.events',
};

const validEvent: OrderEvent = {
  eventId: 'evt-1',
  orderId: 'o-1',
  status: 'EN_PREPARACION',
  occurredAt: '2026-01-01T10:00:00.000Z',
};

class InMemoryProducer {
  readonly sent: Array<{ topic: string; key: string; value: string }> = [];
  errorToThrow: Error | null = null;

  async send(record: {
    topic: string;
    key: string;
    value: string;
  }): Promise<void> {
    if (this.errorToThrow !== null) {
      throw this.errorToThrow;
    }
    this.sent.push(record);
  }
}

class InMemoryConsumer {
  private handler:
    | ((record: KafkaConsumedRecord) => Promise<void>)
    | null = null;
  readonly subscriptions: KafkaConnectionSettings[] = [];
  readonly commits: KafkaConsumedRecord[] = [];

  async subscribe(
    consumerSettings: KafkaConnectionSettings,
    handler: (record: KafkaConsumedRecord) => Promise<void>,
  ): Promise<void> {
    this.subscriptions.push(consumerSettings);
    this.handler = handler;
  }

  async commit(record: KafkaConsumedRecord): Promise<void> {
    this.commits.push(record);
  }

  async deliver(record: KafkaConsumedRecord): Promise<void> {
    if (this.handler === null) {
      throw new Error('El consumidor no tiene un manejador suscrito.');
    }
    await this.handler(record);
  }
}

class RecordingReceiver implements OrderEventReceiver {
  readonly events: OrderEvent[] = [];
  errorToThrow: Error | null = null;

  async receive(event: OrderEvent): Promise<void> {
    if (this.errorToThrow !== null) {
      throw this.errorToThrow;
    }
    this.events.push(event);
  }
}

function buildGateway(
  producer: InMemoryProducer,
  consumer: InMemoryConsumer,
): KafkaOrderEventsGateway {
  return new KafkaOrderEventsGateway(
    producer as unknown as KafkaProducerClient,
    consumer as unknown as KafkaConsumerClient,
    settings,
  );
}

function recordWith(overrides: Partial<KafkaConsumedRecord>): KafkaConsumedRecord {
  return {
    topic: settings.topic,
    partition: 0,
    offset: '41',
    key: validEvent.orderId,
    value: JSON.stringify(validEvent),
    timestamp: '2026-01-01T10:00:00.100Z',
    ...overrides,
  };
}

describe('KafkaOrderEventsGateway', () => {
  it('publica y consume un evento de orden en el topic configurado', async () => {
    const producer = new InMemoryProducer();
    const consumer = new InMemoryConsumer();
    const receiver = new RecordingReceiver();
    const gateway = buildGateway(producer, consumer);

    await gateway.publish(validEvent);

    expect(producer.sent).toHaveLength(1);
    expect(producer.sent[0].topic).toBe(settings.topic);
    expect(producer.sent[0].key).toBe('o-1');
    expect(JSON.parse(producer.sent[0].value)).toEqual(validEvent);

    await gateway.startConsumer(receiver);
    expect(consumer.subscriptions).toEqual([settings]);

    await consumer.deliver(recordWith({ offset: '41' }));

    expect(receiver.events).toEqual([validEvent]);
    expect(consumer.commits.map((commit) => commit.offset)).toEqual(['41']);
  });

  it('propaga un fallo del broker sin reportar una publicación exitosa', async () => {
    const producer = new InMemoryProducer();
    const consumer = new InMemoryConsumer();
    const gateway = buildGateway(producer, consumer);
    const brokerError = new Error('El broker no está disponible.');
    producer.errorToThrow = brokerError;

    await expect(gateway.publish(validEvent)).rejects.toBe(brokerError);
    expect(producer.sent).toHaveLength(0);
  });

  it('aísla un registro malformado y continúa con el siguiente', async () => {
    const producer = new InMemoryProducer();
    const consumer = new InMemoryConsumer();
    const receiver = new RecordingReceiver();
    const gateway = buildGateway(producer, consumer);
    const errorSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    try {
      await gateway.startConsumer(receiver);

      await consumer.deliver(
        recordWith({ offset: '41', value: '{json inválido' }),
      );
      await consumer.deliver(recordWith({ offset: '42' }));

      expect(receiver.events).toEqual([validEvent]);
      expect(consumer.commits.map((commit) => commit.offset)).toEqual(['42']);
      expect(errorSpy).toHaveBeenCalled();
    } finally {
      errorSpy.mockRestore();
    }
  });

  it('no confirma el offset cuando falla el receptor de aplicación', async () => {
    const producer = new InMemoryProducer();
    const consumer = new InMemoryConsumer();
    const receiver = new RecordingReceiver();
    const gateway = buildGateway(producer, consumer);
    receiver.errorToThrow = new Error('El receptor no pudo procesar el evento.');

    await gateway.startConsumer(receiver);

    const delivery = consumer.deliver(recordWith({ offset: '41' }));
    await expect(delivery).rejects.toBeInstanceOf(
      RetriableOrderEventDeliveryError,
    );
    await expect(delivery).rejects.toMatchObject({ retriable: true });

    expect(receiver.events).toHaveLength(0);
    expect(consumer.commits).toHaveLength(0);
  });
});

// === ARCHIVO: api/src/acceptance/f2.test.ts ===
import { OrderEventBroadcaster } from '../application/order-event-broadcaster';
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventSubscriber } from '../domain/ports/order-event-subscriber.port';

const EN_PREPARACION: OrderEvent = {
  eventId: 'evt-2001',
  orderId: 'order-77',
  status: 'EN_PREPARACION',
  occurredAt: '2026-05-01T10:15:00.000Z',
};

const LISTA: OrderEvent = {
  eventId: 'evt-2002',
  orderId: 'order-77',
  status: 'LISTA',
  occurredAt: '2026-05-01T10:20:00.000Z',
};

interface RecordingSubscriberOptions {
  readonly failure?: Error;
}

/**
 * Doble en memoria del suscriptor: registra cada entrega y, si se configura,
 * simula una conexión rota lanzando un error. Expone la operación de entrega
 * con los nombres habituales del puerto para que la prueba describa
 * comportamiento observable sin acoplarse a la forma exacta del contrato.
 */
class RecordingSubscriber {
  readonly received: OrderEvent[] = [];
  attempts = 0;
  private readonly failure: Error | null;

  constructor(options: RecordingSubscriberOptions = {}) {
    this.failure = options.failure ?? null;
  }

  private handleDelivery(event: OrderEvent): Promise<void> {
    this.attempts += 1;
    if (this.failure !== null) {
      throw this.failure;
    }
    this.received.push(event);
    return Promise.resolve();
  }

  deliver(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  receive(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  notify(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  onEvent(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  onMessage(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  emit(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  send(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }

  next(event: OrderEvent): Promise<void> {
    return this.handleDelivery(event);
  }
}

function asSubscriber(double: RecordingSubscriber): OrderEventSubscriber {
  return double as unknown as OrderEventSubscriber;
}

/**
 * El aislamiento de fallos es una responsabilidad del difusor; la prueba
 * tolera que la publicación reporte el error, pero exige que los suscriptores
 * sanos hayan recibido el evento y que el defectuoso quede fuera de servicio.
 */
async function publishWithFailureIsolation(
  broadcaster: OrderEventBroadcaster,
  event: OrderEvent,
): Promise<void> {
  try {
    await broadcaster.publish(event);
  } catch {
    // Un fallo de entrega no debe convertirse en pérdida para los demás.
  }
}

describe('OrderEventBroadcaster (fase f2)', () => {
  it('difunde un evento válido a todos los suscriptores activos', async () => {
    const broadcaster = new OrderEventBroadcaster();
    const first = new RecordingSubscriber();
    const second = new RecordingSubscriber();
    broadcaster.subscribe(asSubscriber(first));
    broadcaster.subscribe(asSubscriber(second));

    await broadcaster.publish(EN_PREPARACION);

    expect(first.received).toHaveLength(1);
    expect(second.received).toHaveLength(1);
    expect(first.received[0]).toEqual(EN_PREPARACION);
    expect(second.received[0]).toEqual(EN_PREPARACION);
  });

  it('mantiene el orden de las actualizaciones de una misma orden', async () => {
    const broadcaster = new OrderEventBroadcaster();
    const subscriber = new RecordingSubscriber();
    broadcaster.subscribe(asSubscriber(subscriber));

    await broadcaster.publish(EN_PREPARACION);
    await broadcaster.publish(LISTA);

    expect(subscriber.received.map((event) => event.status)).toEqual([
      'EN_PREPARACION',
      'LISTA',
    ]);
    expect(subscriber.received[subscriber.received.length - 1].status).toBe('LISTA');
  });

  it('aísla y retira un suscriptor que falla', async () => {
    const broadcaster = new OrderEventBroadcaster();
    const failing = new RecordingSubscriber({
      failure: new Error('conexión del suscriptor interrumpida'),
    });
    const healthy = new RecordingSubscriber();
    broadcaster.subscribe(asSubscriber(failing));
    broadcaster.subscribe(asSubscriber(healthy));

    await publishWithFailureIsolation(broadcaster, EN_PREPARACION);
    await publishWithFailureIsolation(broadcaster, LISTA);

    expect(healthy.received).toEqual([EN_PREPARACION, LISTA]);
    expect(failing.received).toHaveLength(0);
    expect(failing.attempts).toBe(1);
  });

  it('no entrega eventos después de cancelar una suscripción', async () => {
    const broadcaster = new OrderEventBroadcaster();
    const subscriber = new RecordingSubscriber();
    const subscriptionId = broadcaster.subscribe(asSubscriber(subscriber));

    expect(typeof subscriptionId).toBe('string');
    expect(subscriptionId.length).toBeGreaterThan(0);

    broadcaster.unsubscribe(subscriptionId);
    await broadcaster.publish(EN_PREPARACION);

    expect(subscriber.received).toHaveLength(0);
    expect(subscriber.attempts).toBe(0);
  });
});

// === ARCHIVO: api/src/acceptance/f3.test.ts ===
import {
  BatchSaturationError,
  OrderEventBatcher,
} from '../application/order-event-batcher';
import type { BatchOptions } from '../domain/model/batch-options';
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderBatchSink } from '../domain/ports/order-batch-sink.port';

class ControlledSink {
  readonly attemptedBatches: OrderEvent[][] = [];
  readonly acceptedBatches: OrderEvent[][] = [];
  activeDeliveries = 0;
  maxActiveDeliveries = 0;
  private failuresRemaining = 0;
  private gate: Promise<void> | null = null;
  private releaseGate: (() => void) | null = null;
  private deliveryStarted: Promise<void> | null = null;
  private notifyDeliveryStarted: (() => void) | null = null;

  failNextDelivery(): void {
    this.failuresRemaining += 1;
  }

  blockNextDelivery(): void {
    this.gate = new Promise<void>((resolve) => {
      this.releaseGate = resolve;
    });
    this.deliveryStarted = new Promise<void>((resolve) => {
      this.notifyDeliveryStarted = resolve;
    });
  }

  async waitUntilDeliveryStarts(): Promise<void> {
    if (this.deliveryStarted !== null) {
      await this.deliveryStarted;
    }
  }

  releaseBlockedDelivery(): void {
    this.releaseGate?.();
    this.releaseGate = null;
    this.gate = null;
  }

  asPort(): OrderBatchSink {
    return this as unknown as OrderBatchSink;
  }

  async deliver(batch: readonly OrderEvent[]): Promise<void> {
    this.attemptedBatches.push([...batch]);
    this.activeDeliveries += 1;
    this.maxActiveDeliveries = Math.max(
      this.maxActiveDeliveries,
      this.activeDeliveries,
    );

    try {
      if (this.failuresRemaining > 0) {
        this.failuresRemaining -= 1;
        throw new Error('fallo transitorio del destino');
      }

      this.notifyDeliveryStarted?.();
      this.notifyDeliveryStarted = null;

      if (this.gate !== null) {
        await this.gate;
      }

      this.acceptedBatches.push([...batch]);
    } finally {
      this.activeDeliveries -= 1;
    }
  }
}

function event(id: string): OrderEvent {
  return {
    eventId: `evt-${id}`,
    orderId: `order-${id}`,
    status: 'CREATED',
    occurredAt: `2026-01-01T00:00:0${id}.000Z`,
  };
}

function options(overrides: Partial<BatchOptions> = {}): BatchOptions {
  return {
    capacity: 6,
    maxSize: 3,
    flushIntervalMs: 100,
    ...overrides,
  };
}

describe('OrderEventBatcher', () => {
  it('vacía un lote al alcanzar el tamaño configurado', async () => {
    const sink = new ControlledSink();
    const batcher = new OrderEventBatcher(
      sink.asPort(),
      options({ capacity: 3, maxSize: 3 }),
    );
    const e1 = event('1');
    const e2 = event('2');
    const e3 = event('3');

    await batcher.enqueue(e1);
    await batcher.enqueue(e2);
    await batcher.enqueue(e3);

    expect(sink.acceptedBatches).toEqual([[e1, e2, e3]]);
    expect(sink.attemptedBatches).toHaveLength(1);
    await batcher.stop();
  });

  it('vacía un lote parcial al vencer el intervalo', async () => {
    jest.useFakeTimers();
    try {
      const sink = new ControlledSink();
      const batcher = new OrderEventBatcher(
        sink.asPort(),
        options({ capacity: 10, maxSize: 10, flushIntervalMs: 100 }),
      );
      const pending = event('1');

      batcher.start();
      await batcher.enqueue(pending);
      expect(sink.acceptedBatches).toHaveLength(0);

      await jest.advanceTimersByTimeAsync(100);

      expect(sink.acceptedBatches).toEqual([[pending]]);
      expect(sink.attemptedBatches).toHaveLength(1);
      await batcher.stop();
    } finally {
      jest.useRealTimers();
    }
  });

  it('acota la memoria y señaliza saturación con un destino lento', async () => {
    const sink = new ControlledSink();
    sink.blockNextDelivery();
    const batcher = new OrderEventBatcher(
      sink.asPort(),
      options({ capacity: 2, maxSize: 2 }),
    );
    const e1 = event('1');
    const e2 = event('2');
    const e3 = event('3');

    const first = batcher.enqueue(e1);
    const second = batcher.enqueue(e2);
    await sink.waitUntilDeliveryStarts();

    await expect(batcher.enqueue(e3)).rejects.toBeInstanceOf(BatchSaturationError);
    expect(sink.attemptedBatches).toEqual([[e1, e2]]);

    sink.releaseBlockedDelivery();
    await Promise.all([first, second]);
    await batcher.stop();

    expect(sink.acceptedBatches).toEqual([[e1, e2]]);
  });

  it('reintenta un lote fallido sin perder ni reordenar eventos', async () => {
    const sink = new ControlledSink();
    sink.failNextDelivery();
    const batcher = new OrderEventBatcher(
      sink.asPort(),
      options({ capacity: 6, maxSize: 4, flushIntervalMs: 100 }),
    );
    const e1 = event('1');
    const e2 = event('2');
    const e3 = event('3');
    const e4 = event('4');

    await batcher.enqueue(e1);
    await batcher.enqueue(e2);
    await expect(batcher.flush()).rejects.toThrow('fallo transitorio del destino');

    await batcher.enqueue(e3);
    await batcher.enqueue(e4);
    await batcher.flush();

    expect(sink.attemptedBatches).toEqual([
      [e1, e2],
      [e1, e2],
      [e3, e4],
    ]);
    expect(sink.acceptedBatches).toEqual([
      [e1, e2],
      [e3, e4],
    ]);
    expect(sink.maxActiveDeliveries).toBe(1);
    await batcher.stop();
  });
});

// === ARCHIVO: api/src/domain/ports/order-event-subscriber.port.ts ===
import type { OrderEvent } from '../model/order-event';

/**
 * Contrato mínimo que el broadcaster necesita para entregar eventos sin
 * conocer el transporte del suscriptor. Una implementación puede escribir en
 * una respuesta SSE, acumular en memoria para una prueba o reenviar a otro
 * proceso.
 *
 * La entrega se considera correcta cuando la promesa se resuelve. Si se
 * rechaza, el broadcaster retira la suscripción y ejecuta el cierre para que
 * el adaptador libere sus recursos.
 */
export interface OrderEventSubscriber {
  deliver(event: OrderEvent): void | Promise<void>;
  close(): void | Promise<void>;
  closed?: boolean;
}

export const ORDER_EVENT_SUBSCRIBER = Symbol('OrderEventSubscriber');
export const ORDER_EVENT_SUBSCRIBER_PORT = ORDER_EVENT_SUBSCRIBER;

export type OrderEventSubscriberPort = OrderEventSubscriber;

// === ARCHIVO: api/src/domain/ports/order-batch-sink.port.ts ===
import type { OrderEvent } from '../model/order-event';

/**
 * Destino de un lote cerrado por el batcher. El lote se considera aceptado
 * únicamente cuando la promesa se resuelve. Cualquier rechazo o excepción
 * obliga al batcher a conservarlo para reintento antes de avanzar con eventos
 * posteriores.
 */
export interface OrderBatchSink {
  accept(batch: readonly OrderEvent[]): Promise<void>;
}

export const ORDER_BATCH_SINK = Symbol('OrderBatchSink');
export const ORDER_BATCH_SINK_PORT = ORDER_BATCH_SINK;

export type OrderBatchSinkPort = OrderBatchSink;

// === ARCHIVO: api/src/domain/ports/kafka-producer-client.port.ts ===
/**
 * Registro serializado listo para publicar. El dominio no conoce las
 * estructuras de KafkaJS: el adaptador decide cómo traducir topic, clave y
 * valor al mensaje nativo del broker.
 */
export interface KafkaProducerRecord {
  readonly topic: string;
  readonly key: string;
  readonly value: string;
}

/**
 * Puerto de salida para publicación confirmada. La promesa solo se resuelve
 * cuando el cliente concreto obtiene la aceptación del broker; por eso el
 * caso de uso puede propagar el error sin confirmar un éxito falso.
 */
export interface KafkaProducerClient {
  send(record: KafkaProducerRecord): Promise<void>;
}

export const KAFKA_PRODUCER_CLIENT = Symbol('KafkaProducerClient');
export const KAFKA_PRODUCER_CLIENT_PORT = KAFKA_PRODUCER_CLIENT;

export type KafkaProducerClientPort = KafkaProducerClient;
export type SerializedKafkaRecord = KafkaProducerRecord;
export type KafkaProducerMessage = KafkaProducerRecord;

// === ARCHIVO: api/src/domain/ports/kafka-consumer-client.port.ts ===
import type { KafkaConsumedRecord } from '../model/kafka-consumed-record';

/**
 * Función que recibe un registro ya normalizado desde el adaptador Kafka.
 * La promesa debe resolverse únicamente cuando la aplicación aceptó el
 * evento; su rechazo indica que el offset todavía no puede confirmarse.
 */
export type KafkaConsumedRecordHandler = (
  record: KafkaConsumedRecord,
) => Promise<void>;

/**
 * Puerto de salida para el consumidor de eventos.
 *
 * El dominio no conoce KafkaJS, grupos, particiones ni offsets nativos. El
 * adaptador se encarga de traducir esas primitivas y de mantener deshabilitada
 * la confirmación automática. Así, la aplicación decide cuándo un registro
 * quedó procesado y puede reintentarlo sin perderlo.
 */
export interface KafkaConsumerClient {
  /** Abre la conexión con el clúster antes de iniciar la suscripción. */
  connect(): Promise<void>;

  /** Suscribe el consumidor al topic indicado sin consumir mensajes todavía. */
  subscribe(topic: string): Promise<void>;

  /**
   * Inicia el bucle de consumo. Cada registro se entrega de forma aislada al
   * manejador para que un mensaje defectuoso no detenga los siguientes.
   */
  run(handler: KafkaConsumedRecordHandler): Promise<void>;

  /**
   * Confirma el offset siguiente al registro procesado. Solo debe invocarse
   * después de una entrega correcta o de una omisión deliberada y registrada.
   */
  commitOffset(record: KafkaConsumedRecord): Promise<void>;

  /** Detiene el bucle y libera la conexión de manera ordenada. */
  disconnect(): Promise<void>;
}

/**
 * Identificador de inyección compartido con los adaptadores y el módulo de
 * composición. Se mantiene en el puerto para no introducir NestJS en el dominio.
 */
export const KafkaConsumerClient = Symbol('KafkaConsumerClient');

export const KAFKA_CONSUMER_CLIENT = KafkaConsumerClient;
export const KAFKA_CONSUMER_CLIENT_PORT = KafkaConsumerClient;

export type KafkaConsumerClientPort = KafkaConsumerClient;

// === ARCHIVO: api/src/application/batching-order-event-receiver.ts ===
import type { OrderEvent } from '../domain/model/order-event';
import type { OrderEventReceiver } from '../domain/ports/order-event-receiver.port';
import { OrderEventBatcher } from './order-event-batcher';

/**
 * Adaptador de entrada que conecta el receptor de eventos con el buffer
 * acotado del batcher. La entrega se considera aceptada únicamente cuando
 * `enqueue` resuelve la promesa.
 *
 * Cuando el buffer alcanza su capacidad, el batcher rechaza con su error de
 * saturación. Este adaptador no lo captura ni lo convierte en éxito: propaga
 * el rechazo para que el consumidor Kafka conserve el offset sin confirmar y
 * el registro pueda reintentarse. Traducir la saturación a una resolución
 * vacía provocaría pérdida silenciosa de eventos.
 */
export class BatchingOrderEventReceiver implements OrderEventReceiver {
  constructor(private readonly batcher: OrderEventBatcher) {
    if (!batcher || typeof batcher.enqueue !== 'function') {
      throw new TypeError(
        'BatchingOrderEventReceiver requiere un OrderEventBatcher con enqueue',
      );
    }
  }

  async receive(event: OrderEvent): Promise<void> {
    if (!event || typeof event !== 'object') {
      throw new TypeError('El receptor requiere un OrderEvent válido');
    }

    await this.batcher.enqueue(event);
  }

  async handle(event: OrderEvent): Promise<void> {
    await this.receive(event);
  }

  async onEvent(event: OrderEvent): Promise<void> {
    await this.receive(event);
  }
}

export default BatchingOrderEventReceiver;

// === ARCHIVO: api/src/infrastructure/kafka/broadcasting-order-batch-sink.ts ===
import { OrderEventBroadcaster } from '../../application/order-event-broadcaster';
import type { OrderEvent } from '../../domain/model/order-event';

/**
 * Destino de lotes aceptado por el batcher. Su única responsabilidad es
 * trasladar el lote al broadcaster conservando el orden de aceptación: cada
 * evento se publica y se espera antes de pasar al siguiente.
 *
 * Si el broadcaster rechaza la publicación, el error se propaga para que el
 * batcher conserve el lote como pendiente de reintento en lugar de avanzar
 * con eventos posteriores. Los fallos individuales de suscriptores no llegan
 * hasta aquí porque el broadcaster los aísla por diseño.
 */
export class BroadcastingOrderBatchSink {
  constructor(private readonly broadcaster: OrderEventBroadcaster) {
    if (!broadcaster || typeof broadcaster.publish !== 'function') {
      throw new TypeError(
        'BroadcastingOrderBatchSink requiere un OrderEventBroadcaster con publish',
      );
    }
  }

  async sink(batch: readonly OrderEvent[]): Promise<void> {
    await this.deliverBatch(batch);
  }

  async write(batch: readonly OrderEvent[]): Promise<void> {
    await this.deliverBatch(batch);
  }

  async accept(batch: readonly OrderEvent[]): Promise<void> {
    await this.deliverBatch(batch);
  }

  async send(batch: readonly OrderEvent[]): Promise<void> {
    await this.deliverBatch(batch);
  }

  private async deliverBatch(batch: readonly OrderEvent[]): Promise<void> {
    if (!Array.isArray(batch)) {
      throw new TypeError('El lote recibido debe ser un arreglo de eventos');
    }

    for (const event of batch) {
      await this.broadcaster.publish(event);
    }
  }
}

export { BroadcastingOrderBatchSink as BroadcastingOrderBatchSinkAdapter };
export default BroadcastingOrderBatchSink;

// === ARCHIVO: api/src/infrastructure/kafka/kafkajs-producer-client.ts ===
import {
  Kafka,
  logLevel,
  type Message,
  type Producer,
  type ProducerRecord,
  type RecordMetadata,
} from 'kafkajs';

import type { KafkaConnectionSettings } from '../../domain/model/kafka-connection-settings';
import type { OrderEvent } from '../../domain/model/order-event';

type ProducerMessageInput = {
  readonly key?: string | null;
  readonly value: string;
  readonly headers?: Record<string, string>;
};

type ProducerRecordInput = {
  readonly topic: string;
  readonly messages: ProducerMessageInput[];
  readonly acks?: number;
  readonly timeout?: number;
};

type PublishObjectInput = {
  readonly topic?: string;
  readonly key?: string | null;
  readonly value?: string;
  readonly event?: OrderEvent;
};

type ProducerSendInput = ProducerRecord | ProducerRecordInput;

/**
 * Adaptador de salida basado en KafkaJS. La conexión es perezosa: el primer
 * envío abre el productor y las llamadas concurrentes comparten la misma
 * promesa de conexión para no crear productores duplicados.
 *
 * El productor se configura como idempotente y con `acks=-1` (ALL), de modo
 * que un envío solo se considera aceptado cuando todas las réplicas en
 * sincronía lo confirmaron. `maxInFlightRequests=1` preserva el orden por
 * partición durante los reintentos del cliente.
 */
export class KafkajsProducerClient {
  // Valor numérico equivalente a Acks.ALL (-1) de KafkaJS. Se usa un literal
  // para no depender de exports que la versión declarada no expone.
  private static readonly ACKS_ALL = -1;

  private readonly kafka: Kafka;
  private producer: Producer | null = null;
  private connection: Promise<Producer> | null = null;
  private lastMetadata: readonly RecordMetadata[] = [];

  constructor(private readonly settings: KafkaConnectionSettings) {
    if (!settings || !Array.isArray(settings.brokers)) {
      throw new TypeError('KafkajsProducerClient requiere KafkaConnectionSettings');
    }

    const brokers = settings.brokers
      .map((broker) => broker.trim())
      .filter((broker) => broker.length > 0);

    if (brokers.length === 0) {
      throw new Error('KafkajsProducerClient requiere al menos un broker');
    }

    this.kafka = new Kafka({
      clientId: settings.clientId,
      brokers,
      logLevel: logLevel.WARN,
      retry: { retries: 5 },
    });
  }

  get lastSendMetadata(): readonly RecordMetadata[] {
    return this.lastMetadata;
  }

  async connect(): Promise<void> {
    await this.ensureProducer();
  }

  async send(
    recordOrTopic: ProducerSendInput | string,
    key?: string,
    value?: string,
  ): Promise<void> {
    const record = this.toProducerRecord(recordOrTopic, key, value);
    const producer = await this.ensureProducer();

    const payload: ProducerRecord = {
      topic: record.topic,
      messages: record.messages,
      timeout: record.timeout,
      acks: KafkajsProducerClient.ACKS_ALL,
    };

    const metadata = await producer.send(payload);

    this.lastMetadata = metadata;
  }

  async sendMessage(
    target: string | ProducerSendInput | PublishObjectInput | OrderEvent,
    key?: string,
    value?: string,
  ): Promise<void> {
    if (typeof target === 'string') {
      await this.send(target, key, value);
      return;
    }

    await this.send(this.toProducerRecord(target, key, value));
  }

  async disconnect(): Promise<void> {
    const pending = this.connection;
    this.connection = null;

    const active =
      this.producer ??
      (pending ? await pending.catch(() => null as Producer | null) : null);

    this.producer = null;
    this.lastMetadata = [];

    if (active) {
      await active.disconnect();
    }
  }

  async closeProducer(): Promise<void> {
    await this.disconnect();
  }

  private async ensureProducer(): Promise<Producer> {
    if (this.producer) {
      return this.producer;
    }

    if (!this.connection) {
      this.connection = this.openProducer();
    }

    try {
      this.producer = await this.connection;
      return this.producer;
    } catch (error) {
      this.connection = null;
      throw error;
    }
  }

  private async openProducer(): Promise<Producer> {
    const producer = this.kafka.producer({
      idempotent: true,
      maxInFlightRequests: 1,
      allowAutoTopicCreation: false,
      retry: { retries: 5 },
    });

    await producer.connect();
    return producer;
  }

  private toProducerRecord(
    input: ProducerSendInput | PublishObjectInput | OrderEvent | string,
    key?: string,
    value?: string,
  ): ProducerRecordInput {
    if (typeof input === 'string') {
      return {
        topic: input,
        messages: [
          {
            key: key ?? null,
            value: value ?? '',
          },
        ],
      };
    }

    if (this.isProducerRecord(input)) {
      const messages: readonly Message[] = input.messages;

      return {
        topic: input.topic,
        messages: messages.map((message) => ({
          key: this.toText(message.key),
          value: this.toText(message.value) ?? '',
          headers: this.toHeaders(message.headers),
        })),
        timeout: input.timeout,
      };
    }

    const publishInput = input as PublishObjectInput;
    const event =
      publishInput.event ??
      (this.isOrderEvent(input) ? (input as OrderEvent) : undefined);

    const topic = publishInput.topic ?? this.settings.topic;
    if (!topic || topic.trim().length === 0) {
      throw new Error('El envío requiere un topic configurado');
    }

    const messageKey =
      publishInput.key ?? key ?? (event ? event.orderId : null);
    const messageValue =
      publishInput.value ??
      value ??
      (event ? JSON.stringify(event) : undefined);

    if (messageValue === undefined) {
      throw new Error('El envío requiere un valor serializado');
    }

    return {
      topic,
      messages: [{ key: messageKey, value: messageValue }],
    };
  }

  /**
   * KafkaJS admite claves y valores como Buffer o string; el contrato interno
   * trabaja solo con string, así que normalizamos aquí en la frontera.
   */
  private toText(value: string | Buffer | null | undefined): string | null {
    if (value === undefined || value === null) {
      return null;
    }

    return Buffer.isBuffer(value) ? value.toString('utf8') : value;
  }

  private toHeaders(
    headers: Record<string, unknown> | undefined,
  ): Record<string, string> | undefined {
    if (!headers) {
      return undefined;
    }

    const result: Record<string, string> = {};

    for (const [name, raw] of Object.entries(headers)) {
      const candidate = Array.isArray(raw) ? raw[0] : raw;

      if (candidate === undefined || candidate === null) {
        continue;
      }

      result[name] = Buffer.isBuffer(candidate)
        ? candidate.toString('utf8')
        : String(candidate);
    }

    return result;
  }

  private isProducerRecord(value: unknown): value is ProducerSendInput {
    return (
      typeof value === 'object' &&
      value !== null &&
      typeof (value as ProducerRecordInput).topic === 'string' &&
      Array.isArray((value as ProducerRecordInput).messages)
    );
  }

  private isOrderEvent(value: unknown): value is OrderEvent {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    return (
      typeof candidate.eventId === 'string' &&
      typeof candidate.orderId === 'string' &&
      typeof candidate.status === 'string' &&
      typeof candidate.occurredAt === 'string'
    );
  }
}

export { KafkajsProducerClient as KafkaJsProducerClient };
export default KafkajsProducerClient;

// === ARCHIVO: api/src/infrastructure/kafka/kafkajs-consumer-client.ts ===
import { Inject, Injectable, Logger, Optional } from '@nestjs/common';
import { Consumer, EachMessagePayload, Kafka, logLevel } from 'kafkajs';
import type { KafkaConnectionSettings } from '../../domain/model/kafka-connection-settings';
import type { KafkaConsumedRecord } from '../../domain/model/kafka-consumed-record';
import type { KafkaConsumerClient } from '../../domain/ports/kafka-consumer-client.port';

/**
 * Token opcional para inyectar la configuración desde el módulo. Si no se
 * entrega, el adaptador lee las variables de entorno del servidor.
 */
export const KAFKA_CONSUMER_SETTINGS = Symbol('KAFKA_CONSUMER_SETTINGS');

export type KafkajsRecordHandler = (record: KafkaConsumedRecord) => Promise<void>;

interface CommitTarget {
  readonly topic: string;
  readonly partition: number;
  readonly offset: string;
}

interface SubscriptionTarget {
  readonly topic: string;
  readonly fromBeginning: boolean;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCommitTarget(value: unknown): value is CommitTarget {
  return (
    isRecord(value) &&
    typeof value.topic === 'string' &&
    typeof value.partition === 'number' &&
    typeof value.offset === 'string'
  );
}

function readEnv(name: string, fallback: string): string {
  const raw = process.env[name];
  return raw !== undefined && raw.trim().length > 0 ? raw.trim() : fallback;
}

function readSettingsFromEnvironment(): KafkaConnectionSettings {
  const brokers = readEnv('KAFKA_BROKERS', 'localhost:9092')
    .split(',')
    .map((broker) => broker.trim())
    .filter((broker) => broker.length > 0);

  return {
    brokers: brokers.length > 0 ? brokers : ['localhost:9092'],
    clientId: readEnv('KAFKA_CLIENT_ID', 'order-events-api'),
    groupId: readEnv('KAFKA_GROUP_ID', 'order-events-api-group'),
    topic: readEnv('KAFKA_TOPIC', 'order-events'),
  };
}

/**
 * Normaliza la configuración entregada por el módulo, ya sea directa o dentro
 * del objeto de runtime. Si no es válida, se recurre al entorno.
 */
function normalizeSettings(input: unknown): KafkaConnectionSettings {
  const candidate = isRecord(input) && 'kafka' in input ? input.kafka : input;

  if (
    isRecord(candidate) &&
    Array.isArray(candidate.brokers) &&
    candidate.brokers.length > 0 &&
    candidate.brokers.every((broker) => typeof broker === 'string') &&
    typeof candidate.clientId === 'string' &&
    typeof candidate.groupId === 'string' &&
    typeof candidate.topic === 'string'
  ) {
    return candidate as unknown as KafkaConnectionSettings;
  }

  return readSettingsFromEnvironment();
}

/**
 * Adaptador de consumo basado en KafkaJS. El runner nunca confirma por su
 * cuenta: autoCommit está deshabilitado y el offset solo avanza cuando el
 * handler del registro terminó correctamente.
 */
@Injectable()
export class KafkajsConsumerClient implements KafkaConsumerClient {
  private readonly logger = new Logger(KafkajsConsumerClient.name);
  private readonly settings: KafkaConnectionSettings;
  private readonly consumer: Consumer;
  private handler: KafkajsRecordHandler | null = null;
  private connected = false;
  private subscribed = false;
  private subscribedTopic: string | null = null;
  private running = false;

  constructor(
    @Optional()
    @Inject(KAFKA_CONSUMER_SETTINGS)
    settings?: KafkaConnectionSettings,
    ..._extra: unknown[]
  ) {
    this.settings = normalizeSettings(settings);

    const kafka = new Kafka({
      clientId: this.settings.clientId,
      brokers: [...this.settings.brokers],
      logLevel: logLevel.WARN,
    });

    this.consumer = kafka.consumer({
      groupId: this.settings.groupId,
      sessionTimeout: this.settings.sessionTimeoutMs ?? 30000,
      heartbeatInterval: this.settings.heartbeatIntervalMs ?? 3000,
    });
  }

  async connect(): Promise<void> {
    if (this.connected) {
      return;
    }

    await this.consumer.connect();
    this.connected = true;
  }

  /**
   * Acepta subscribe(topic), subscribe(handler) o subscribe(topic, handler).
   * Así el puerto no depende del orden en que el gateway inicia el flujo.
   */
  async subscribe(...args: unknown[]): Promise<void> {
    const handler = this.extractHandler(args);
    if (handler) {
      this.handler = handler;
    }

    const subscription = this.extractSubscription(args);
    await this.connect();

    if (this.subscribed && this.subscribedTopic === subscription.topic) {
      return;
    }

    await this.consumer.subscribe({
      topic: subscription.topic,
      fromBeginning: subscription.fromBeginning,
    });

    this.subscribed = true;
    this.subscribedTopic = subscription.topic;
  }

  async run(...args: unknown[]): Promise<void> {
    const handler = this.extractHandler(args);
    if (handler) {
      this.handler = handler;
    }

    if (this.running) {
      return;
    }

    if (!this.handler) {
      throw new Error('El consumidor Kafka no tiene un handler de registros asociado.');
    }

    await this.connect();

    if (!this.subscribed) {
      await this.consumer.subscribe({
        topic: this.settings.topic,
        fromBeginning: false,
      });
      this.subscribed = true;
      this.subscribedTopic = this.settings.topic;
    }

    this.running = true;

    try {
      await this.consumer.run({
        autoCommit: false,
        eachMessage: async (payload: EachMessagePayload): Promise<void> => {
          await this.consumeRecord(payload);
        },
      });
    } catch (error) {
      this.running = false;
      throw error;
    }
  }

  /**
   * Confirma el offset siguiente al registro recibido. KafkaJS interpreta el
   * offset confirmado como la próxima posición a leer.
   */
  async commit(...args: unknown[]): Promise<void> {
    const target = this.extractCommitTarget(args);
    if (!target) {
      return;
    }

    await this.commitOffsets([
      {
        topic: target.topic,
        partition: target.partition,
        offset: this.nextOffset(target.offset),
      },
    ]);
  }

  async commitOffset(...args: unknown[]): Promise<void> {
    await this.commit(...args);
  }

  async acknowledge(...args: unknown[]): Promise<void> {
    await this.commit(...args);
  }

  /**
   * Variante de bajo nivel: recibe offsets ya normalizados (posición a leer),
   * aunque también tolera un registro completo, en cuyo caso confirma el mismo
   * offset que recibió sin calcular el siguiente.
   */
  async commitOffsets(...args: unknown[]): Promise<void> {
    const offsets = this.extractOffsets(args);
    if (offsets.length === 0) {
      return;
    }

    await this.consumer.commitOffsets(
      offsets.map((item) => ({
        topic: item.topic,
        partition: item.partition,
        offset: item.offset,
      })),
    );
  }

  async disconnect(): Promise<void> {
    if (!this.connected) {
      return;
    }

    await this.consumer.disconnect();
    this.connected = false;
    this.running = false;
    this.subscribed = false;
    this.subscribedTopic = null;
  }

  /**
   * Traduce el payload de KafkaJS al registro del dominio, delega en el
   * handler y confirma el offset únicamente si el handler terminó bien.
   */
  private async consumeRecord(payload: EachMessagePayload): Promise<void> {
    const { topic, partition, message } = payload;

    const record: KafkaConsumedRecord = {
      topic,
      partition,
      offset: message.offset,
      key: message.key ? message.key.toString('utf8') : null,
      value: message.value ? message.value.toString('utf8') : null,
      timestamp: message.timestamp,
    };

    if (!this.handler) {
      throw new Error('No hay handler para procesar el registro Kafka.');
    }

    try {
      await this.handler(record);
    } catch (error) {
      this.logger.error(
        `El handler falló en ${topic}[${partition}] offset ${message.offset}; el offset no se confirma.`,
      );
      throw error;
    }

    await this.consumer.commitOffsets([
      {
        topic,
        partition,
        offset: this.nextOffset(message.offset),
      },
    ]);
  }

  private extractHandler(args: unknown[]): KafkajsRecordHandler | null {
    for (let index = args.length - 1; index >= 0; index -= 1) {
      if (typeof args[index] === 'function') {
        return args[index] as KafkajsRecordHandler;
      }
    }
    return null;
  }

  private extractSubscription(args: unknown[]): SubscriptionTarget {
    const topic = args.find(
      (candidate): candidate is string => typeof candidate === 'string' && candidate.trim().length > 0,
    );

    return {
      topic: topic !== undefined ? topic.trim() : this.settings.topic,
      fromBeginning: false,
    };
  }

  private extractCommitTarget(args: unknown[]): CommitTarget | null {
    const candidate = args.find(isCommitTarget);
    if (!candidate) {
      return null;
    }

    return {
      topic: candidate.topic,
      partition: candidate.partition,
      offset: candidate.offset,
    };
  }

  private extractOffsets(args: unknown[]): CommitTarget[] {
    const list = args.find(
      (candidate): candidate is CommitTarget[] =>
        Array.isArray(candidate) && candidate.every(isCommitTarget),
    );
    if (list) {
      return list;
    }

    const single = this.extractCommitTarget(args);
    return single ? [single] : [];
  }

  private nextOffset(offset: string): string {
    return (BigInt(offset) + BigInt(1)).toString();
  }
}

// === ARCHIVO: api/src/infrastructure/kafka/kafka-events.runtime.ts ===
import {
  Inject,
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnApplicationShutdown,
  Optional,
} from '@nestjs/common';
import { OrderEventBatcher } from '../../application/order-event-batcher';
import type { OrderEvent } from '../../domain/model/order-event';
import {
  ORDER_EVENT_RECEIVER,
  type OrderEventReceiver,
} from '../../domain/ports/order-event-receiver.port';
import { KafkaOrderEventsGateway } from './kafka-order-events.gateway';

/**
 * Orquesta el ciclo de vida de la ingesta: primero se habilita el batcher y
 * después se arranca el consumidor. El flag de arranque evita suscripciones o
 * timers duplicados si NestJS invoca el hook más de una vez.
 */
@Injectable()
export class KafkaEventsRuntime
  implements OnApplicationBootstrap, OnApplicationShutdown
{
  private readonly logger = new Logger(KafkaEventsRuntime.name);
  private started = false;
  private starting: Promise<void> | null = null;

  constructor(
    @Optional() private readonly batcher?: OrderEventBatcher,
    @Optional() private readonly gateway?: KafkaOrderEventsGateway,
    @Optional()
    @Inject(ORDER_EVENT_RECEIVER)
    private readonly receiver?: OrderEventReceiver,
    ..._extra: unknown[]
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (this.started) {
      return;
    }

    if (this.starting) {
      return this.starting;
    }

    this.starting = this.startPipeline();

    try {
      await this.starting;
      this.started = true;
    } finally {
      this.starting = null;
    }
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.starting) {
      try {
        await this.starting;
      } catch {
        // El arranque ya registró el error; el apagado debe continuar.
      }
    }

    if (!this.started) {
      return;
    }

    this.started = false;

    if (this.gateway) {
      try {
        await this.gateway.closeConnections();
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        this.logger.warn(`Kafka gateway close reported: ${detail}`);
      }
    }

    if (this.batcher) {
      try {
        await this.batcher.stop();
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        this.logger.warn(`Batcher stop reported: ${detail}`);
      }
    }
  }

  private async startPipeline(): Promise<void> {
    if (this.batcher) {
      try {
        this.batcher.start();
      } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        this.logger.error(`Batcher could not be started: ${detail}`);
      }
    }

    const receiver = this.resolveReceiver();

    if (!this.gateway || !receiver) {
      this.logger.warn(
        'Kafka consumer was not started because the gateway or receiver provider is missing',
      );
      return;
    }

    try {
      await this.gateway.startConsumer(receiver);
      this.logger.log('Kafka consumer started with explicit offset confirmation');
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      this.logger.error(`Kafka consumer could not be started: ${detail}`);
    }
  }

  /**
   * Si el módulo no expuso un receptor dedicado, el batcher actúa como
   * receptor: encolar es exactamente la operación de entrada del flujo.
   */
  private resolveReceiver(): OrderEventReceiver | undefined {
    if (this.receiver) {
      return this.receiver;
    }

    const batcher = this.batcher;
    if (!batcher) {
      return undefined;
    }

    return {
      receive: async (event: OrderEvent): Promise<void> => {
        await batcher.enqueue(event);
      },
    };
  }
}

export default KafkaEventsRuntime;

// === ARCHIVO: api/src/infrastructure/http/publish-order-event.request.ts ===
/**
 * Contrato de entrada para la publicación HTTP de eventos de orden.
 *
 * La validación se concentra en este adaptador para que el controlador no
 * propague cuerpos parcialmente válidos hacia el gateway. Solo se exige el
 * formato del contrato; la interpretación del estado de la orden pertenece a
 * los consumidores del evento.
 */
export interface PublishOrderEventRequest {
  readonly orderId: string;
  readonly status: string;
  readonly occurredAt?: string;
}

export interface ValidatedPublishOrderEventRequest {
  readonly orderId: string;
  readonly status: string;
  readonly occurredAt?: string;
}

export class InvalidPublishOrderEventRequestError extends Error {
  constructor(detail: string) {
    super(`Solicitud de evento inválida: ${detail}`);
    this.name = 'InvalidPublishOrderEventRequestError';
  }
}

const MAX_ORDER_ID_LENGTH = 120;
const MAX_STATUS_LENGTH = 80;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function requiredText(
  value: unknown,
  field: string,
  maxLength: number,
): string {
  if (typeof value !== 'string') {
    throw new InvalidPublishOrderEventRequestError(
      `${field} debe ser un texto`,
    );
  }

  const normalized = value.trim();
  if (normalized.length === 0) {
    throw new InvalidPublishOrderEventRequestError(
      `${field} no puede estar vacío`,
    );
  }

  if (normalized.length > maxLength) {
    throw new InvalidPublishOrderEventRequestError(
      `${field} no puede superar ${maxLength} caracteres`,
    );
  }

  return normalized;
}

function optionalOccurredAt(value: unknown): string | undefined {
  if (value === undefined) {
    return undefined;
  }

  if (typeof value !== 'string') {
    throw new InvalidPublishOrderEventRequestError(
      'occurredAt debe ser una fecha en formato ISO 8601',
    );
  }

  const normalized = value.trim();
  if (normalized.length === 0) {
    throw new InvalidPublishOrderEventRequestError(
      'occurredAt no puede estar vacío cuando se envía',
    );
  }

  const timestamp = Date.parse(normalized);
  if (Number.isNaN(timestamp)) {
    throw new InvalidPublishOrderEventRequestError(
      'occurredAt debe ser una fecha válida en formato ISO 8601',
    );
  }

  return new Date(timestamp).toISOString();
}

/**
 * Normaliza y valida el cuerpo recibido. Los campos adicionales se descartan
 * para que el evento publicado cumpla exactamente el contrato del topic.
 */
export function parsePublishOrderEventRequest(
  body: unknown,
): ValidatedPublishOrderEventRequest {
  if (!isRecord(body)) {
    throw new InvalidPublishOrderEventRequestError(
      'el cuerpo debe ser un objeto JSON',
    );
  }

  const orderId = requiredText(
    body.orderId,
    'orderId',
    MAX_ORDER_ID_LENGTH,
  );
  const status = requiredText(body.status, 'status', MAX_STATUS_LENGTH);
  const occurredAt = optionalOccurredAt(body.occurredAt);

  if (occurredAt === undefined) {
    return { orderId, status };
  }

  return { orderId, status, occurredAt };
}

// === ARCHIVO: api/src/infrastructure/http/publish-order-event.response.ts ===
/**
 * Respuesta de aceptación del evento por parte del broker.
 *
 * acceptedAt representa el instante en que la publicación terminó de forma
 * satisfactoria; si el gateway no puede confirmar el registro, el controlador
 * responde 503 y no construye esta respuesta.
 */
export interface PublishOrderEventResponse {
  readonly eventId: string;
  readonly orderId: string;
  readonly topic: string;
  readonly acceptedAt: string;
}

export interface PublishOrderEventResponseInput {
  readonly eventId: string;
  readonly orderId: string;
  readonly topic: string;
  readonly acceptedAt: string;
}

export class InvalidPublishOrderEventResponseError extends Error {
  constructor(detail: string) {
    super(`Respuesta de publicación inválida: ${detail}`);
    this.name = 'InvalidPublishOrderEventResponseError';
  }
}

function requiredText(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new InvalidPublishOrderEventResponseError(
      `${field} debe ser un texto no vacío`,
    );
  }

  return value.trim();
}

function requiredTimestamp(value: unknown): string {
  if (typeof value !== 'string') {
    throw new InvalidPublishOrderEventResponseError(
      'acceptedAt debe ser una fecha ISO',
    );
  }

  const normalized = value.trim();
  if (Number.isNaN(Date.parse(normalized))) {
    throw new InvalidPublishOrderEventResponseError(
      'acceptedAt debe ser una fecha válida',
    );
  }

  return new Date(normalized).toISOString();
}

/**
 * Construye una respuesta normalizada para evitar exponer espacios, campos
 * adicionales o fechas ambiguas al cliente que publicó el evento.
 */
export function createPublishOrderEventResponse(
  input: PublishOrderEventResponseInput,
): PublishOrderEventResponse {
  return {
    eventId: requiredText(input.eventId, 'eventId'),
    orderId: requiredText(input.orderId, 'orderId'),
    topic: requiredText(input.topic, 'topic'),
    acceptedAt: requiredTimestamp(input.acceptedAt),
  };
}

// === ARCHIVO: api/src/infrastructure/http/orders-events.controller.ts ===
import { randomUUID } from 'node:crypto';

import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  Post,
  ServiceUnavailableException,
  Sse,
} from '@nestjs/common';
import type { MessageEvent } from '@nestjs/common/interfaces';
import { Observable } from 'rxjs';

import { OrderEventBroadcaster } from '../../application/order-event-broadcaster';
import type { OrderEvent } from '../../domain/model/order-event';
import type { OrderEventSubscriber } from '../../domain/ports/order-event-subscriber.port';
import { KafkaOrderEventsGateway } from '../kafka/kafka-order-events.gateway';
import {
  InvalidPublishOrderEventRequestError,
  parsePublishOrderEventRequest,
} from './publish-order-event.request';
import { createPublishOrderEventResponse } from './publish-order-event.response';

const HEARTBEAT_INTERVAL_MS = 15_000;
const DEFAULT_TOPIC = 'order-events';

/**
 * Adapta el canal de entrega del stream al puerto de suscripción del
 * broadcaster. Cada evento se reenvía al cliente SSE; el cierre marca el
 * canal como inactivo para que el broadcaster deje de entregarle eventos.
 */
function createSubscriberChannel(
  deliver: (event: OrderEvent) => void,
): OrderEventSubscriber {
  let closed = false;

  return {
    get closed(): boolean {
      return closed;
    },
    deliver(event: OrderEvent): void {
      if (closed) {
        return;
      }
      deliver(event);
    },
    close(): void {
      closed = true;
    },
  };
}

@Controller('api/orders')
export class OrdersEventsController {
  private readonly logger = new Logger(OrdersEventsController.name);

  constructor(
    private readonly gateway: KafkaOrderEventsGateway,
    private readonly broadcaster: OrderEventBroadcaster,
  ) {}

  @Post('events')
  @HttpCode(HttpStatus.ACCEPTED)
  async publishOrderEvent(@Body() body: unknown) {
    const request = this.parseRequest(body);
    const eventId = randomUUID();
    const acceptedAt = new Date().toISOString();
    const event: OrderEvent = {
      eventId,
      orderId: request.orderId,
      status: request.status,
      occurredAt: request.occurredAt ?? acceptedAt,
    };

    try {
      await this.gateway.publishOrderEvent(event);
    } catch (error) {
      this.logger.error(
        `No se pudo confirmar el evento ${eventId}: ${this.errorMessage(error)}`,
      );
      throw new ServiceUnavailableException(
        'El broker no aceptó el evento de la orden',
      );
    }

    return createPublishOrderEventResponse({
      eventId,
      orderId: event.orderId,
      topic: this.topic(),
      acceptedAt: new Date().toISOString(),
    });
  }

  @Get('events')
  @Sse()
  streamOrderEvents(): Observable<MessageEvent> {
    return new Observable<MessageEvent>((observer) => {
      const subscriber = createSubscriberChannel((event) => {
        observer.next({
          id: event.eventId,
          data: event,
        });
      });

      let subscriptionId: string;
      try {
        subscriptionId = this.broadcaster.subscribe(subscriber);
      } catch (error) {
        this.logger.error(
          `No se pudo abrir el stream de eventos: ${this.errorMessage(error)}`,
        );
        observer.error(
          new ServiceUnavailableException(
            'El stream de eventos no está disponible',
          ),
        );
        return undefined;
      }

      const heartbeat = setInterval(() => {
        observer.next({
          type: 'heartbeat',
          data: '',
        });
      }, HEARTBEAT_INTERVAL_MS);
      heartbeat.unref();

      return () => {
        clearInterval(heartbeat);
        subscriber.close();
        try {
          this.broadcaster.unsubscribe(subscriptionId);
        } catch (error) {
          this.logger.warn(
            `No se pudo retirar la suscripción ${subscriptionId}: ${this.errorMessage(error)}`,
          );
        }
      };
    });
  }

  private parseRequest(body: unknown) {
    try {
      return parsePublishOrderEventRequest(body);
    } catch (error) {
      if (error instanceof InvalidPublishOrderEventRequestError) {
        throw new BadRequestException(error.message);
      }

      throw error;
    }
  }

  private topic(): string {
    const configured = process.env.KAFKA_TOPIC?.trim();
    return configured && configured.length > 0
      ? configured
      : DEFAULT_TOPIC;
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
  }
}

// === ARCHIVO: api/src/main.ts ===
import 'reflect-metadata';

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { config as loadEnvironment } from 'dotenv';

import { AppModule } from './app.module';

const DEFAULT_HTTP_PORT = 3000;
const ANGULAR_ORIGIN = 'http://localhost:4200';

function loadEnvironmentVariables(logger: Logger): void {
  const result = loadEnvironment();

  if (!result.error) {
    logger.log('Variables de entorno cargadas desde el archivo .env');
    return;
  }

  const errorCode = (result.error as NodeJS.ErrnoException).code;
  if (errorCode !== 'ENOENT') {
    logger.warn(`No fue posible cargar el archivo .env: ${result.error.message}`);
  }
}

function resolveHttpPort(rawPort: string | undefined, logger: Logger): number {
  if (rawPort === undefined || rawPort.trim().length === 0) {
    return DEFAULT_HTTP_PORT;
  }

  const parsedPort = Number(rawPort);
  if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
    logger.warn(
      `PORT="${rawPort}" no es un puerto válido; se usará ${DEFAULT_HTTP_PORT}`,
    );
    return DEFAULT_HTTP_PORT;
  }

  return parsedPort;
}

async function bootstrap(): Promise<void> {
  const bootstrapLogger = new Logger('Bootstrap');

  loadEnvironmentVariables(bootstrapLogger);

  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  app.enableCors({
    origin: ANGULAR_ORIGIN,
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept', 'Cache-Control', 'Last-Event-ID'],
    credentials: false,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      transformOptions: {
        enableImplicitConversion: false,
      },
      stopAtFirstError: true,
    }),
  );

  // KafkaEventsRuntime implementa OnApplicationShutdown: al recibir una señal,
  // Nest cierra el batcher y detiene el consumidor antes de liberar el proceso.
  app.enableShutdownHooks();

  const port = resolveHttpPort(process.env.PORT, bootstrapLogger);
  await app.listen(port);

  bootstrapLogger.log(
    `Servidor disponible en http://localhost:${port}; eventos en /api/orders/events`,
  );
}

void bootstrap().catch((error: unknown) => {
  const logger = new Logger('Bootstrap');
  const detail =
    error instanceof Error ? (error.stack ?? error.message) : String(error);

  logger.error(`No fue posible iniciar el servidor: ${detail}`);
  process.exit(1);
});

// === ARCHIVO: api/src/app.module.ts ===
import { Module, type Provider } from '@nestjs/common';

import { BatchingOrderEventReceiver } from './application/batching-order-event-receiver';
import { OrderEventBatcher } from './application/order-event-batcher';
import { OrderEventBroadcaster } from './application/order-event-broadcaster';
import {
  loadRuntimeSettings,
  type RuntimeSettings,
} from './config/runtime-settings';
import type { BatchOptions } from './domain/model/batch-options';
import type { KafkaConnectionSettings } from './domain/model/kafka-connection-settings';
import type { KafkaProducerRecord } from './domain/ports/kafka-producer-client.port';
import type { KafkaProducerClient } from './domain/ports/kafka-producer-client.port';
import {
  ORDER_EVENT_RECEIVER,
  type OrderEventReceiver,
} from './domain/ports/order-event-receiver.port';
import { OrdersEventsController } from './infrastructure/http/orders-events.controller';
import { BroadcastingOrderBatchSink } from './infrastructure/kafka/broadcasting-order-batch-sink';
import { KafkaEventsRuntime } from './infrastructure/kafka/kafka-events.runtime';
import { KafkaOrderEventsGateway } from './infrastructure/kafka/kafka-order-events.gateway';
import { KafkajsConsumerClient } from './infrastructure/kafka/kafkajs-consumer-client';
import { KafkajsProducerClient } from './infrastructure/kafka/kafkajs-producer-client';

export const RUNTIME_SETTINGS = Symbol('RUNTIME_SETTINGS');
export const KAFKA_CONNECTION_SETTINGS = Symbol(
  'KAFKA_CONNECTION_SETTINGS',
);
export const BATCH_OPTIONS = Symbol('BATCH_OPTIONS');

/**
 * Adapta el cliente productor de KafkaJS al puerto de dominio. El puerto
 * recibe un registro ya resuelto (topic, key, value) y el cliente concreto
 * lo envía mediante su API de mensaje individual; la traducción vive aquí,
 * en la composición, para que ni el dominio ni la aplicación conozcan KafkaJS.
 */
function toProducerPort(producer: KafkajsProducerClient): KafkaProducerClient {
  return {
    send: (record: KafkaProducerRecord): Promise<void> =>
      producer.sendMessage({
        topic: record.topic,
        key: record.key,
        value: record.value,
      }),
  };
}

/**
 * Composition root: las fábricas solo construyen y conectan los adaptadores.
 * La configuración se lee una única vez del entorno y luego se reparte
 * por inyección. El arranque del consumidor y del batcher queda a cargo
 * del runtime para que el ciclo de vida se ejecute tras resolver el grafo.
 */
const applicationProviders: Provider[] = [
  {
    provide: RUNTIME_SETTINGS,
    useFactory: (): RuntimeSettings => loadRuntimeSettings(process.env),
  },
  {
    provide: KAFKA_CONNECTION_SETTINGS,
    useFactory: (runtime: RuntimeSettings): KafkaConnectionSettings =>
      runtime.kafka,
    inject: [RUNTIME_SETTINGS],
  },
  {
    provide: BATCH_OPTIONS,
    useFactory: (runtime: RuntimeSettings): BatchOptions => runtime.batch,
    inject: [RUNTIME_SETTINGS],
  },
  {
    provide: OrderEventBroadcaster,
    useFactory: (): OrderEventBroadcaster => new OrderEventBroadcaster(),
  },
  {
    provide: BroadcastingOrderBatchSink,
    useFactory: (
      broadcaster: OrderEventBroadcaster,
    ): BroadcastingOrderBatchSink =>
      new BroadcastingOrderBatchSink(broadcaster),
    inject: [OrderEventBroadcaster],
  },
  {
    provide: OrderEventBatcher,
    useFactory: (
      sink: BroadcastingOrderBatchSink,
      options: BatchOptions,
    ): OrderEventBatcher => new OrderEventBatcher(sink, options),
    inject: [BroadcastingOrderBatchSink, BATCH_OPTIONS],
  },
  {
    provide: BatchingOrderEventReceiver,
    useFactory: (
      batcher: OrderEventBatcher,
    ): BatchingOrderEventReceiver =>
      new BatchingOrderEventReceiver(batcher),
    inject: [OrderEventBatcher],
  },
  {
    provide: ORDER_EVENT_RECEIVER,
    useExisting: BatchingOrderEventReceiver,
  },
  {
    provide: KafkajsProducerClient,
    useFactory: (
      settings: KafkaConnectionSettings,
    ): KafkajsProducerClient => new KafkajsProducerClient(settings),
    inject: [KAFKA_CONNECTION_SETTINGS],
  },
  {
    provide: KafkajsConsumerClient,
    useFactory: (
      settings: KafkaConnectionSettings,
    ): KafkajsConsumerClient => new KafkajsConsumerClient(settings),
    inject: [KAFKA_CONNECTION_SETTINGS],
  },
  {
    provide: KafkaOrderEventsGateway,
    useFactory: (
      producer: KafkajsProducerClient,
      consumer: KafkajsConsumerClient,
      settings: KafkaConnectionSettings,
    ): KafkaOrderEventsGateway =>
      new KafkaOrderEventsGateway(
        toProducerPort(producer),
        consumer,
        settings,
      ),
    inject: [
      KafkajsProducerClient,
      KafkajsConsumerClient,
      KAFKA_CONNECTION_SETTINGS,
    ],
  },
  {
    provide: KafkaEventsRuntime,
    useFactory: (
      batcher: OrderEventBatcher,
      gateway: KafkaOrderEventsGateway,
      receiver: OrderEventReceiver,
    ): KafkaEventsRuntime =>
      new KafkaEventsRuntime(batcher, gateway, receiver),
    inject: [
      OrderEventBatcher,
      KafkaOrderEventsGateway,
      ORDER_EVENT_RECEIVER,
    ],
  },
];

@Module({
  controllers: [OrdersEventsController],
  providers: applicationProviders,
})
export class AppModule {}

// === ARCHIVO: client/src/app/app.component.ts ===
import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `
    <main class="app-shell">
      <router-outlet></router-outlet>
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
      }

      .app-shell {
        min-height: 100vh;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}

// === ARCHIVO: client/package.json ===
{
  "name": "reto-angular",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "ng": "ng",
    "build": "ng build"
  },
  "dependencies": {
    "@angular/animations": "19.2.25",
    "@angular/common": "19.2.25",
    "@angular/compiler": "19.2.25",
    "@angular/core": "19.2.25",
    "@angular/forms": "19.2.25",
    "@angular/platform-browser": "19.2.25",
    "@angular/platform-browser-dynamic": "19.2.25",
    "@angular/router": "19.2.25",
    "rxjs": "7.8.2",
    "tslib": "2.9.1",
    "zone.js": "0.15.1"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "19.2.27",
    "@angular/cli": "19.2.27",
    "@angular/compiler-cli": "19.2.25",
    "typescript": "5.7.3"
  }
}

// === ARCHIVO: client/angular.json ===
{
  "$schema": "./node_modules/@angular/cli/lib/config/schema.json",
  "version": 1,
  "cli": {
    "analytics": false
  },
  "newProjectRoot": "projects",
  "projects": {
    "reto": {
      "projectType": "application",
      "root": "",
      "sourceRoot": "src",
      "prefix": "app",
      "architect": {
        "build": {
          "builder": "@angular-devkit/build-angular:application",
          "options": {
            "outputPath": "dist/reto",
            "index": "src/index.html",
            "browser": "src/main.ts",
            "polyfills": [
              "zone.js"
            ],
            "tsConfig": "tsconfig.app.json",
            "assets": [],
            "styles": [
              "src/styles.css"
            ]
          },
          "configurations": {
            "production": {
              "budgets": [
                {
                  "type": "initial",
                  "maximumWarning": "1MB",
                  "maximumError": "2MB"
                },
                {
                  "type": "anyComponentStyle",
                  "maximumWarning": "16kB",
                  "maximumError": "32kB"
                }
              ],
              "outputHashing": "all"
            }
          },
          "defaultConfiguration": "production"
        }
      }
    }
  }
}

// === ARCHIVO: client/tsconfig.json ===
{
  "compileOnSave": false,
  "compilerOptions": {
    "outDir": "./dist/out-tsc",
    "strict": true,
    "strictPropertyInitialization": false,
    "noImplicitOverride": true,
    "noPropertyAccessFromIndexSignature": false,
    "noImplicitReturns": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "esModuleInterop": true,
    "experimentalDecorators": true,
    "moduleResolution": "bundler",
    "importHelpers": true,
    "target": "ES2022",
    "module": "ES2022",
    "lib": [
      "ES2022",
      "dom"
    ]
  },
  "angularCompilerOptions": {
    "enableI18nLegacyMessageIdFormat": false,
    "strictInjectionParameters": true,
    "strictInputAccessModifiers": true,
    "strictTemplates": true
  }
}

// === ARCHIVO: client/tsconfig.app.json ===
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "outDir": "./out-tsc/app",
    "types": []
  },
  "files": [
    "src/main.ts"
  ],
  "include": [
    "src/**/*.d.ts"
  ],
  "exclude": [
    "src/**/*.spec.ts",
    "src/**/*.test.ts"
  ]
}

// === ARCHIVO: client/src/index.html ===
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Reto</title>
  <base href="/">
  <meta name="viewport" content="width=device-width, initial-scale=1">
</head>
<body>
  <app-root></app-root>
</body>
</html>

// === ARCHIVO: client/src/styles.css ===
/* estilos globales */

// === ARCHIVO: client/src/main.ts ===
import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

bootstrapApplication(AppComponent, appConfig).catch((err) => console.error(err));

// === ARCHIVO: client/src/app/app.config.ts ===
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';

export const appConfig: ApplicationConfig = {
    providers: [provideHttpClient(), provideRouter([])],
};

// === ARCHIVO: client/src/app/core/config/api.config.ts ===
import { InjectionToken } from '@angular/core';

export interface OrderEventsApiConfig {
  readonly baseUrl: string;
  readonly orderEventsPath: string;
  readonly withCredentials: boolean;
}

export const ORDER_EVENTS_API_BASE_URL = 'http://localhost:3000';
export const ORDER_EVENTS_STREAM_PATH = '/api/orders/events';

export const DEFAULT_ORDER_EVENTS_API_CONFIG: OrderEventsApiConfig = Object.freeze({
  baseUrl: ORDER_EVENTS_API_BASE_URL,
  orderEventsPath: ORDER_EVENTS_STREAM_PATH,
  withCredentials: false,
});

export const ORDER_EVENTS_API_CONFIG = new InjectionToken<OrderEventsApiConfig>(
  'ORDER_EVENTS_API_CONFIG',
  {
    providedIn: 'root',
    factory: () => DEFAULT_ORDER_EVENTS_API_CONFIG,
  },
);

export function resolveOrderEventsStreamUrl(config: OrderEventsApiConfig): string {
  const baseUrl = config.baseUrl.trim().replace(/\/+$/, '');
  const configuredPath = config.orderEventsPath.trim();

  if (configuredPath.length === 0) {
    throw new Error('La ruta del stream de órdenes no puede estar vacía.');
  }

  const streamPath = configuredPath.startsWith('/')
    ? configuredPath
    : `/${configuredPath}`;

  return baseUrl.length === 0 ? streamPath : `${baseUrl}${streamPath}`;
}

export const ORDER_EVENTS_STREAM_URL = resolveOrderEventsStreamUrl(
  DEFAULT_ORDER_EVENTS_API_CONFIG,
);

// === ARCHIVO: client/src/app/core/models/order-event.ts ===
export interface OrderEvent {
  eventId: string;
  orderId: string;
  status: string;
  occurredAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isRequiredText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

export function isOrderEvent(value: unknown): value is OrderEvent {
  if (!isRecord(value)) {
    return false;
  }

  return (
    isRequiredText(value['eventId']) &&
    isRequiredText(value['orderId']) &&
    isRequiredText(value['status']) &&
    isRequiredText(value['occurredAt'])
  );
}

export function parseOrderEvent(value: unknown): OrderEvent {
  if (!isOrderEvent(value)) {
    throw new TypeError(
      'El mensaje SSE no contiene un OrderEvent válido: se requieren eventId, orderId, status y occurredAt.',
    );
  }

  return {
    eventId: value.eventId,
    orderId: value.orderId,
    status: value.status,
    occurredAt: value.occurredAt,
  };
}

// === ARCHIVO: client/src/app/core/models/order-row.ts ===
import { OrderEvent } from './order-event';

export interface OrderRow {
  eventId: string;
  orderId: string;
  status: string;
  occurredAt: string;
}

export function toOrderRow(event: OrderEvent): OrderRow {
  return {
    eventId: event.eventId,
    orderId: event.orderId,
    status: event.status,
    occurredAt: event.occurredAt,
  };
}

export function upsertOrderEvent(
  currentRows: ReadonlyMap<string, OrderRow>,
  event: OrderEvent,
): ReadonlyMap<string, OrderRow> {
  const nextRows = new Map(currentRows);
  nextRows.set(event.orderId, toOrderRow(event));
  return nextRows;
}

export function selectOrderRowsByRecency(
  rows: ReadonlyMap<string, OrderRow>,
): OrderRow[] {
  return Array.from(rows.values()).sort((left, right) => {
    const byOccurrence = right.occurredAt.localeCompare(left.occurredAt);

    return byOccurrence !== 0
      ? byOccurrence
      : left.orderId.localeCompare(right.orderId);
  });
}

export function replaceOrderRows(
  events: readonly OrderEvent[],
): ReadonlyMap<string, OrderRow> {
  const rows = new Map<string, OrderRow>();

  for (const event of events) {
    rows.set(event.orderId, toOrderRow(event));
  }

  return rows;
}

// === ARCHIVO: client/src/app/core/models/stream-connection-state.ts ===
export const STREAM_CONNECTION_STATES = [
  'connecting',
  'live',
  'reconnecting',
  'error',
  'closed',
] as const;

export type StreamConnectionState = (typeof STREAM_CONNECTION_STATES)[number];

export const STREAM_CONNECTION_STATE_LABELS: Readonly<
  Record<StreamConnectionState, string>
> = Object.freeze({
  connecting: 'Conectando con el stream de órdenes',
  live: 'Recibiendo eventos en tiempo real',
  reconnecting: 'Reconectando con el stream de órdenes',
  error: 'No fue posible mantener la conexión',
  closed: 'Conexión cerrada',
});

export function isStreamConnectionState(
  value: unknown,
): value is StreamConnectionState {
  return (
    value === 'connecting' ||
    value === 'live' ||
    value === 'reconnecting' ||
    value === 'error' ||
    value === 'closed'
  );
}

export function canReceiveOrderEvents(state: StreamConnectionState): boolean {
  return state === 'live';
}

export function isTerminalConnectionState(
  state: StreamConnectionState,
): boolean {
  return state === 'error' || state === 'closed';
}

// === ARCHIVO: client/src/app/core/ports/order-events-gateway.port.ts ===
import { InjectionToken, Provider, Type } from '@angular/core';
import { Observable } from 'rxjs';

import { OrderEvent } from '../models/order-event';

export type OrderEventStream = Observable<OrderEvent>;

export type OrderEventsGatewayErrorCode =
  | 'connection-failed'
  | 'invalid-event'
  | 'transport-unavailable';

export class OrderEventsGatewayError extends Error {
  readonly name = 'OrderEventsGatewayError';

  constructor(
    readonly code: OrderEventsGatewayErrorCode,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
  }
}

export abstract class OrderEventsGateway {
  abstract streamOrderEvents(): OrderEventStream;
}

export const ORDER_EVENTS_GATEWAY = new InjectionToken<OrderEventsGateway>(
  'ORDER_EVENTS_GATEWAY',
);

export function provideOrderEventsGateway(
  gatewayType: Type<OrderEventsGateway>,
): Provider {
  return {
    provide: ORDER_EVENTS_GATEWAY,
    useClass: gatewayType,
  };
}

export function isOrderEventsGatewayError(
  value: unknown,
): value is OrderEventsGatewayError {
  return value instanceof OrderEventsGatewayError;
}

// === ARCHIVO: client/src/app/core/services/order-events-api.gateway.ts ===
// Adaptador SSE del puerto OrderEventsGateway.
// Traduce el stream del servidor a eventos OrderEvent validados y
// convierte los fallos de transporte en OrderEventsGatewayError.
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import {
  ORDER_EVENTS_API_CONFIG,
  resolveOrderEventsStreamUrl,
} from '../config/api.config';
import { OrderEvent, isOrderEvent } from '../models/order-event';
import {
  OrderEventsGateway,
  OrderEventsGatewayError,
  OrderEventStream,
} from '../ports/order-events-gateway.port';

function decodeOrderEvent(rawData: unknown): OrderEvent {
  if (typeof rawData !== 'string') {
    throw new OrderEventsGatewayError(
      'invalid-event',
      'El stream entregó un mensaje SSE sin datos JSON.',
    );
  }

  let payload: unknown;

  try {
    payload = JSON.parse(rawData);
  } catch (cause) {
    throw new OrderEventsGatewayError(
      'invalid-event',
      'El stream entregó un mensaje cuyo contenido no es JSON válido.',
      { cause },
    );
  }

  if (!isOrderEvent(payload)) {
    throw new OrderEventsGatewayError(
      'invalid-event',
      'El evento recibido no cumple el contrato OrderEvent.',
    );
  }

  return payload;
}

@Injectable({ providedIn: 'root' })
export class OrderEventsApiGateway extends OrderEventsGateway {
  private readonly config = inject(ORDER_EVENTS_API_CONFIG);

  readonly streamUrl = resolveOrderEventsStreamUrl(this.config);

  streamOrderEvents(): OrderEventStream {
    return new Observable<OrderEvent>((subscriber) => {
      if (typeof EventSource === 'undefined') {
        subscriber.error(
          new OrderEventsGatewayError(
            'transport-unavailable',
            'Este entorno no dispone de EventSource para consumir el stream SSE.',
          ),
        );
        return undefined;
      }

      let source: EventSource;

      try {
        source = new EventSource(this.streamUrl, {
          withCredentials: this.config.withCredentials,
        });
      } catch (cause) {
        subscriber.error(
          new OrderEventsGatewayError(
            'connection-failed',
            'No fue posible abrir la conexión con el stream de órdenes.',
            { cause },
          ),
        );
        return undefined;
      }

      source.onmessage = (message: MessageEvent<unknown>) => {
        try {
          subscriber.next(decodeOrderEvent(message.data));
        } catch (cause) {
          subscriber.error(cause);
        }
      };

      source.onerror = () => {
        subscriber.error(
          new OrderEventsGatewayError(
            'connection-failed',
            'La conexión con el stream de órdenes se interrumpió.',
          ),
        );
      };

      return () => {
        source.onmessage = null;
        source.onerror = null;
        source.close();
      };
    });
  }
}

// === ARCHIVO: client/src/app/features/orders-live/orders-live.component.ts ===
// Componente contenedor de la vista en vivo de órdenes.
// SUPERFICIE DE PRÁCTICA: la suscripción al flujo, la reconexión con retroceso,
// la cancelación de temporizadores y el mapa de filas por orderId son el ejercicio.
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';

import { OrderRow } from '../../core/models/order-row';
import {
  STREAM_CONNECTION_STATE_LABELS,
  StreamConnectionState,
} from '../../core/models/stream-connection-state';
import { OrderEventsGateway } from '../../core/ports/order-events-gateway.port';
import { OrderEventsApiGateway } from '../../core/services/order-events-api.gateway';

@Component({
  selector: 'app-orders-live',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: OrderEventsGateway,
      useClass: OrderEventsApiGateway,
    },
  ],
  template: `
    <main class="orders-page">
      <header>
        <p class="eyebrow">Operaciones en vivo</p>
        <h1>Órdenes en tiempo real</h1>
      </header>

      <section
        class="connection-panel"
        [attr.data-state]="connectionState()"
        aria-live="polite"
        aria-atomic="true"
        data-testid="connection-status"
      >
        <strong>{{ connectionLabel() }}</strong>
        <button
          type="button"
          (click)="connect()"
          [disabled]="connectionState() === 'live' || connectionState() === 'connecting'"
          aria-label="Reabrir la conexión con el flujo de órdenes"
        >
          Reconectar
        </button>
      </section>

      @if (errorMessage(); as message) {
        <div class="error-banner" role="alert" data-testid="connection-error">
          <span>{{ message }}</span>
        </div>
      }

      <section aria-labelledby="orders-heading">
        <h2 id="orders-heading">Órdenes recibidas</h2>
        <span data-testid="order-count">{{ orders().length }}</span>

        <table>
          <thead>
            <tr>
              <th scope="col">Orden</th>
              <th scope="col">Estado</th>
              <th scope="col">Último evento</th>
              <th scope="col">Fecha del evento</th>
            </tr>
          </thead>
          <tbody aria-live="polite" aria-relevant="additions text">
            @for (order of orders(); track order.orderId) {
              <tr data-testid="order-row" [attr.data-order-id]="order.orderId">
                <th scope="row">{{ order.orderId }}</th>
                <td>{{ order.status }}</td>
                <td>{{ order.eventId }}</td>
                <td>{{ order.occurredAt }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="4" data-testid="empty-state">
                  Todavía no hay órdenes. Los nuevos eventos aparecerán aquí automáticamente.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </section>
    </main>
  `,
})
export class OrdersLiveComponent implements OnInit, OnDestroy {
  private readonly gateway = inject(OrderEventsGateway);

  readonly connectionState = signal<StreamConnectionState>('connecting');
  readonly orders = signal<OrderRow[]>([]);
  readonly errorMessage = signal<string | null>(null);
  readonly connectionLabel = computed(
    () => STREAM_CONNECTION_STATE_LABELS[this.connectionState()],
  );

  ngOnInit(): void {
    // TODO(reto): abrir el flujo con this.gateway.streamOrderEvents(), aplicar cada evento
    // al mapa por orderId y gestionar estados de conexión y errores.
  }

  connect(): void {
    // TODO(reto): reabrir la suscripción cancelando la anterior y reiniciando el estado.
  }

  ngOnDestroy(): void {
    // TODO(reto): liberar la suscripción y cualquier temporizador de reconexión.
  }
}

// === ARCHIVO: client/src/app/shared/order-row/order-row.component.ts ===
import { DatePipe } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';

import { OrderRow } from '../../core/models/order-row';

@Component({
  selector: 'app-order-row',
  standalone: true,
  imports: [DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article
      class="order-row"
      [attr.aria-label]="'Orden ' + order().orderId"
    >
      <div class="order-row__identity">
        <span class="order-row__label">Orden</span>
        <strong class="order-row__identifier">
          {{ order().orderId }}
        </strong>
        <span class="order-row__event">
          Evento {{ order().eventId }}
        </span>
      </div>

      <div class="order-row__status-group">
        <span class="order-row__label">Estado</span>
        <span
          class="order-row__status"
          [attr.data-status]="order().status"
        >
          {{ order().status }}
        </span>
      </div>

      <div class="order-row__timestamp">
        <span class="order-row__label">Última actualización</span>
        <time
          class="order-row__date"
          [attr.datetime]="order().occurredAt"
        >
          {{ order().occurredAt | date: 'dd/MM/yyyy, HH:mm:ss' }}
        </time>
      </div>
    </article>
  `,
  styles: `
    :host {
      display: block;
      min-width: 0;
    }

    .order-row {
      display: grid;
      grid-template-columns: minmax(0, 1.5fr) minmax(8rem, 0.7fr) minmax(12rem, 1fr);
      gap: 1rem;
      align-items: center;
      padding: 0.875rem 1rem;
      border-block-end: 1px solid #d8dee9;
      background: #ffffff;
      color: #172033;
    }

    .order-row__identity,
    .order-row__status-group,
    .order-row__timestamp {
      display: grid;
      gap: 0.25rem;
      min-width: 0;
    }

    .order-row__label {
      color: #526079;
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.02em;
      text-transform: uppercase;
    }

    .order-row__identifier,
    .order-row__event,
    .order-row__date {
      overflow-wrap: anywhere;
    }

    .order-row__event {
      color: #526079;
      font-size: 0.8125rem;
    }

    .order-row__status {
      justify-self: start;
      padding: 0.2rem 0.5rem;
      border: 1px solid currentColor;
      border-radius: 0.25rem;
      font-weight: 700;
      overflow-wrap: anywhere;
    }

    .order-row__status[data-status='CREATED'],
    .order-row__status[data-status='PENDING'] {
      color: #715200;
      background: #fff8db;
    }

    .order-row__status[data-status='CONFIRMED'],
    .order-row__status[data-status='COMPLETED'],
    .order-row__status[data-status='DELIVERED'] {
      color: #17633a;
      background: #edf9f1;
    }

    .order-row__status[data-status='CANCELLED'],
    .order-row__status[data-status='FAILED'],
    .order-row__status[data-status='REJECTED'] {
      color: #9b1c1c;
      background: #fff1f1;
    }

    @media (max-width: 42rem) {
      .order-row {
        grid-template-columns: minmax(0, 1fr);
        gap: 0.75rem;
      }
    }
  `,
})
export class OrderRowComponent {
  readonly order = input.required<OrderRow>();
}

// === ARCHIVO: client/src/app/shared/connection-status/connection-status.component.ts ===
import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
} from '@angular/core';

import {
  STREAM_CONNECTION_STATE_LABELS,
  StreamConnectionState,
  canReceiveOrderEvents,
  isTerminalConnectionState,
} from '../../core/models/stream-connection-state';

@Component({
  selector: 'app-connection-status',
  standalone: true,
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="connection-status"
      aria-labelledby="connection-status-title"
      [attr.data-state]="connectionState()"
    >
      <div class="connection-status__summary">
        <span
          class="connection-status__indicator"
          aria-hidden="true"
        ></span>
        <div class="connection-status__content">
          <h2 id="connection-status-title">Estado de la conexión</h2>
          <p
            class="connection-status__label"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {{ connectionLabel() }}
          </p>
        </div>
      </div>

      <p class="connection-status__description">
        {{ statusDescription() }}
      </p>

      <ng-container *ngTemplateOutlet="errorMessages"></ng-container>

      <ng-template #errorMessages>
        @if (errorMessage(); as message) {
          <div
            class="connection-status__error"
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
          >
            <strong>Error de conexión</strong>
            <p>{{ message }}</p>
          </div>
        }

        @if (eventErrorMessage(); as message) {
          <div
            class="connection-status__error connection-status__error--event"
            role="alert"
            aria-live="assertive"
            aria-atomic="true"
          >
            <strong>Evento no procesado</strong>
            <p>{{ message }}</p>
          </div>
        }
      </ng-template>
    </section>
  `,
  styles: `
    :host {
      display: block;
    }

    .connection-status {
      display: grid;
      gap: 0.75rem;
      padding: 1rem;
      border: 1px solid #cbd3df;
      border-inline-start-width: 0.375rem;
      border-radius: 0.375rem;
      background: #ffffff;
      color: #172033;
    }

    .connection-status__summary {
      display: flex;
      gap: 0.75rem;
      align-items: flex-start;
    }

    .connection-status__indicator {
      flex: 0 0 0.75rem;
      width: 0.75rem;
      height: 0.75rem;
      margin-block-start: 0.35rem;
      border: 2px solid currentColor;
      border-radius: 50%;
      background: #697586;
    }

    .connection-status__content {
      min-width: 0;
    }

    .connection-status h2,
    .connection-status p {
      margin: 0;
    }

    .connection-status h2 {
      font-size: 1rem;
    }

    .connection-status__label {
      margin-block-start: 0.2rem;
      font-weight: 700;
    }

    .connection-status__description {
      color: #3e4c63;
      line-height: 1.5;
    }

    .connection-status__error {
      display: grid;
      gap: 0.25rem;
      padding: 0.75rem;
      border: 1px solid #b42318;
      border-radius: 0.25rem;
      background: #fff4f2;
      color: #7a271a;
      overflow-wrap: anywhere;
    }

    .connection-status__error--event {
      border-color: #93470e;
      background: #fffaeb;
      color: #713b12;
    }

    .connection-status[data-state='live'] {
      border-inline-start-color: #17803d;
    }

    .connection-status[data-state='live'] .connection-status__indicator {
      color: #17803d;
      background: #17803d;
    }

    .connection-status[data-state='connecting'],
    .connection-status[data-state='reconnecting'] {
      border-inline-start-color: #8a5a00;
    }

    .connection-status[data-state='connecting'] .connection-status__indicator,
    .connection-status[data-state='reconnecting'] .connection-status__indicator {
      color: #8a5a00;
      background: #f4c95d;
    }

    .connection-status[data-state='error'] {
      border-inline-start-color: #b42318;
    }

    .connection-status[data-state='error'] .connection-status__indicator {
      color: #b42318;
      background: #b42318;
    }

    .connection-status[data-state='closed'] {
      border-inline-start-color: #697586;
    }

    @media (prefers-reduced-motion: no-preference) {
      .connection-status[data-state='connecting'] .connection-status__indicator,
      .connection-status[data-state='reconnecting'] .connection-status__indicator {
        animation: connection-pulse 1.4s ease-in-out infinite;
      }

      @keyframes connection-pulse {
        50% {
          opacity: 0.35;
        }
      }
    }
  `,
})
export class ConnectionStatusComponent {
  readonly connectionState = input.required<StreamConnectionState>();
  readonly connectionLabel = input<string>();
  readonly errorMessage = input<string | null>(null);
  readonly eventErrorMessage = input<string | null>(null);

  protected readonly resolvedConnectionLabel = computed(
    () =>
      this.connectionLabel()?.trim() ||
      STREAM_CONNECTION_STATE_LABELS[this.connectionState()],
  );

  protected readonly statusDescription = computed(() => {
    const state = this.connectionState();

    if (canReceiveOrderEvents(state)) {
      return 'El tablero puede incorporar nuevos eventos y actualizar las órdenes recibidas.';
    }

    if (state === 'connecting') {
      return 'La aplicación está preparando la recepción de eventos.';
    }

    if (state === 'reconnecting') {
      return 'Se conserva la última información válida mientras se restablece la recepción.';
    }

    if (isTerminalConnectionState(state)) {
      return 'Los últimos datos válidos permanecen visibles; la recepción de nuevos eventos no está disponible.';
    }

    return 'El canal de eventos fue cerrado y no recibirá nuevas actualizaciones.';
  });
}

// === ARCHIVO: docker-compose.yml ===
# Infraestructura local del reto. SOLO desarrollo: credenciales de ejemplo (local-dev-only), puertos en loopback.
# Levantar: docker compose up -d --wait
name: infra-local
services:
  kafka:
    image: "apache/kafka:3.8.0"
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: "1"
      KAFKA_PROCESS_ROLES: "broker,controller"
      KAFKA_LISTENERS: "PLAINTEXT://:9092,CONTROLLER://:9093"
      KAFKA_ADVERTISED_LISTENERS: "PLAINTEXT://localhost:9092"
      KAFKA_CONTROLLER_LISTENER_NAMES: "CONTROLLER"
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: "CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT"
      KAFKA_CONTROLLER_QUORUM_VOTERS: "1@localhost:9093"
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: "1"
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: "1"
      KAFKA_GROUP_INITIAL_REBALANCE_DELAY_MS: "0"
    healthcheck:
      test: ["CMD-SHELL","/opt/kafka/bin/kafka-broker-api-versions.sh --bootstrap-server localhost:9092 > /dev/null 2>&1"]
      interval: 15s
      timeout: 10s
      retries: 10
      start_period: 30s


// === ARCHIVO: infra-local/README.md ===
# Infraestructura local

Servicios de soporte para el reto, definidos en `docker-compose.yml` (raiz del repo).

```bash
docker compose up -d --wait
```

| Servicio | Imagen | Puertos (host) |
|---|---|---|
| Apache Kafka (KRaft, un nodo) | `apache/kafka:3.8.0` | 9092 |

Credenciales: solo de desarrollo local (`local-dev-only`, `local`). No son secretos ni deben reutilizarse.
Los scripts de `infra-local/` (tablas, topics) se ejecutan con el compose en estado healthy.


// === ARCHIVO: infra-local/kafka/create-topics.sh ===
#!/usr/bin/env bash
# Crea los topics en Kafka local (idempotente). Ejecutar con el compose levantado y healthy.
set -euo pipefail

docker compose exec -T kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --if-not-exists --topic app-events --partitions 1 --replication-factor 1

```
