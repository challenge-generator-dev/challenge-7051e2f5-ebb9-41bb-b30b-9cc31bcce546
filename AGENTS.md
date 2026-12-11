# AGENTS.md

Instrucciones para el agente de IA que abra este repositorio (Claude Code, Cursor, Codex, Copilot, Gemini). Se cargan solas: no hay que pegar nada en ningun chat.

## Que es este repositorio

Es el codigo base de un reto de aprendizaje de Pragma: **Implementación de servidor para consumir eventos Kafka en tiempo real**.

| | |
|---|---|
| Tema | Consumo de eventos en tiempo real con Kafka |
| Nivel | advanced-l2 |
| Chapter | Frontend |
| Especialidad | Node |
| Stack | TypeScript / NestJS 10 con KafkaJS |
| Patron arquitectonico | arquitectura hexagonal con núcleo de aplicación, puertos de dominio y adaptadores Kafka y HTTP/SSE, compuesta mediante módulos y proveedores de NestJS |
| Tiempo estimado | 10 horas |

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

## Receta del stack

Esqueleto obligatorio:

- `package.json y tsconfig.json en la raiz`
- `src/main.ts como bootstrap`
- `modulo raiz de Nest`
- `src/domain con entidades y puertos`
- `src/application con casos de uso`
- `src/infrastructure con repositorios y controller`

Trampas conocidas:

- No inventes versiones de npm. Usa rango con caret (`^5.7.2`) sobre una version que exista, o deja que el paquete la resuelva. Una version inexistente (ej. `@types/react-router-dom@6.19.0`) hace fallar `npm install` con ETARGET y el proyecto no instala.
- Los paquetes `@types/*` solo hacen falta para librerias que no traen sus propios tipos. React Router, NestJS y Prisma ya los traen: agregar `@types/` de esos rompe o sobra.
- El `tsconfig.json` es obligatorio: sin el, `tsc` no sabe que compilar.

Dependencias:

- @nestjs/common 10.4.22
- @nestjs/core 10.4.22
- @nestjs/platform-express 10.4.22
- class-transformer 0.5.1
- class-validator 0.15.1
- dotenv 18.0.10
- kafkajs 2.2.4
- reflect-metadata 0.2.2
- rxjs 7.8.2
- @types/express 4.17.25
- @types/node 22.20.5
- typescript 5.7.3
- jest 29.7.0
- ts-jest 29.2.5
- @types/jest 29.5.14

## Tu tarea

Dejar este proyecto en estado **verificable**: que el comando de verificacion corra sin errores. Escribi los archivos en disco, en este repositorio. No generes ZIPs ni archivos adjuntos.

En orden:

1. Segui el orden de arranque del mapa de componentes (infraestructura local primero) y corre `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` desde la raiz: mira que falla.
2. Completa lo que falte de la lista de abajo: manifiesto de dependencias, punto de entrada, capa de interfaz y las capas del patron declarado.
3. Arregla SOLO los errores que impiden compilar o arrancar.
4. Volve a correr `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` hasta que pase.
5. Pará ahí.

## Regla dura: las fases son trabajo del humano

**PROHIBIDO implementar los entregables de las fases.** El valor del reto esta en que la persona los resuelva. Tu trabajo es que tenga un proyecto que arranca; el hueco pedagogico se queda como esta.

No resuelvas nada de esto:

- **Fase 1 — Configuración del servidor para consumir eventos Kafka**: Servidor configurado para consumir eventos Kafka.
- **Fase 2 — Implementación de la lógica para mostrar eventos en tiempo real**: Lógica implementada en el servidor para mostrar eventos Kafka en tiempo real.
- **Fase 3 — Optimización y pruebas del sistema**: Buffer FIFO acotado para la entrega de eventos por lotes, integrado con el difusor y verificado con ráfagas deterministas, saturación y fallos del destino.

Distincion operativa:

- **Arreglar** (si): import faltante, tipo que no existe, dependencia sin declarar, error de sintaxis, archivo referenciado que no existe.
- **No tocar** (no): logica de negocio incompleta, validaciones ausentes, secretos hardcodeados, APIs deprecadas que funcionan, concurrencia insegura, patrones mejorables. Eso es lo que la persona tiene que encontrar.

## Superficie de practica (NO completes)

Estos archivos SON el ejercicio de la persona. No los implementes; deja stubs. No toques la logica que el reto pide completar.

- [ ] `api/src/application/order-event-broadcaster.ts` — La pieza p2 (Difusión de eventos, ciclo de vida de suscripciones y aislamiento de fallos, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `api/src/application/order-event-batcher.ts` — La pieza p4 (Procesamiento por lotes, buffers acotados, contrapresión y reintentos ordenados, fase f3) vive aqui: este archivo es su unico dueno (blueprint v2).
- [ ] `client/src/app/features/orders-live/orders-live.component.ts` — La pieza p3 (Estado reactivo en Angular, renderizado incremental y manejo del ciclo de vida de la suscripción, fase f2) vive aqui: este archivo es su unico dueno (blueprint v2).

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración del servidor para consumir eventos Kafka | Integración con Kafka, serialización y confirmación controlada de registros | — | El servidor publica un evento válido en el topic configurado y consume su registro con la clave de la orden, entregándolo una sola vez al receptor de aplicación.; Un fallo del broker se propaga al publicador; un registro malformado no detiene el consumo y un fallo del receptor no produce una confirmación falsa del offset. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Implementación de la lógica para mostrar eventos en tiempo real | Difusión de eventos, ciclo de vida de suscripciones y aislamiento de fallos | `api/src/application/order-event-broadcaster.ts:OrderEventBroadcaster` | Cada evento válido recibido del flujo Kafka se difunde a los suscriptores activos y la vista Angular agrega o actualiza la orden correspondiente sin recargar la página.; El fallo de un suscriptor no interrumpe a los demás; un evento inválido o una desconexión conservan el último estado válido de la interfaz y exponen el error o la reconexión.; La vista mantiene como máximo una suscripción activa y la libera al destruirse. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la lógica para mostrar eventos en tiempo real | Estado reactivo en Angular, renderizado incremental y manejo del ciclo de vida de la suscripción | — | Cada evento válido recibido del flujo Kafka se difunde a los suscriptores activos y la vista Angular agrega o actualiza la orden correspondiente sin recargar la página.; El fallo de un suscriptor no interrumpe a los demás; un evento inválido o una desconexión conservan el último estado válido de la interfaz y exponen el error o la reconexión.; La vista mantiene como máximo una suscripción activa y la libera al destruirse. | — | — |
| f3 — Optimización y pruebas del sistema | Procesamiento por lotes, buffers acotados, contrapresión y reintentos ordenados | `api/src/application/order-event-batcher.ts:OrderEventBatcher` | Los eventos se entregan por lotes al alcanzar el tamaño configurado o al vencer el intervalo, preservando su orden y sin flushes solapados.; Ante una ráfaga que supera la capacidad, el buffer nunca excede su límite, señaliza la saturación y conserva los eventos ya aceptados.; Un lote que el destino no aceptó se reintenta sin reordenarlo ni iniciar en paralelo el lote siguiente; las pruebas son deterministas y no dependen de tiempos reales. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |

## Pruebas de aceptacion y ubicacion de la logica

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

La logica de cada pieza va en su archivo; no la muevas a otro.

## Restricciones del pedido

| Restriccion | Donde se cumple | Estado |
|-------------|-----------------|--------|
| Publicar y consumir eventos en un topic Kafka | sin ubicar | Sin verificar |
| mostrarlos en tiempo real | sin ubicar | Restriccion no verificada en sin ubicar |

## Lo que falta y tenes que completar

### 1. Referencias colgando (3)

Salieron de un analisis estatico del codigo que SI esta en el repo. Cada una rompe la compilacion:

- [ ] `api/src/infrastructure/kafka/kafka-order-events.gateway.ts` — `KafkaConsumerClient.stop`
      Se invoca `stop` sobre `KafkaConsumerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/infrastructure/kafka/kafka-order-events.gateway.ts` — `KafkaProducerClient.disconnect`
      Se invoca `disconnect` sobre `KafkaProducerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.
- [ ] `api/src/infrastructure/kafka/kafka-order-events.gateway.ts` — `KafkaProducerClient.stop`
      Se invoca `stop` sobre `KafkaProducerClient`, pero esa clase no declara ese metodo. Agregalo con su implementacion real, o usa uno de los que si declara.

### Presentes (49)

- `api/package.json`
- `api/tsconfig.json`
- `api/src/domain/model/order-event.ts`
- `api/src/domain/model/kafka-connection-settings.ts`
- `api/src/domain/model/batch-options.ts`
- `api/src/domain/model/kafka-consumed-record.ts`
- `api/src/domain/ports/order-event-receiver.port.ts`
- `api/src/config/runtime-settings.ts`
- `api/src/infrastructure/kafka/kafka-order-events.gateway.ts`
- `api/src/application/order-event-broadcaster.ts`
- `api/src/application/order-event-batcher.ts`
- `api/src/acceptance/f1.test.ts`
- `api/src/acceptance/f2.test.ts`
- `api/src/acceptance/f3.test.ts`
- `api/src/domain/ports/order-event-subscriber.port.ts`
- `api/src/domain/ports/order-batch-sink.port.ts`
- `api/src/domain/ports/kafka-producer-client.port.ts`
- `api/src/domain/ports/kafka-consumer-client.port.ts`
- `api/src/application/batching-order-event-receiver.ts`
- `api/src/infrastructure/kafka/broadcasting-order-batch-sink.ts`
- `api/src/infrastructure/kafka/kafkajs-producer-client.ts`
- `api/src/infrastructure/kafka/kafkajs-consumer-client.ts`
- `api/src/infrastructure/kafka/kafka-events.runtime.ts`
- `api/src/infrastructure/http/publish-order-event.request.ts`
- `api/src/infrastructure/http/publish-order-event.response.ts`
- `api/src/infrastructure/http/orders-events.controller.ts`
- `api/src/main.ts`
- `api/src/app.module.ts`
- `client/src/app/app.component.ts`
- `client/package.json`
- `client/angular.json`
- `client/tsconfig.json`
- `client/tsconfig.app.json`
- `client/src/index.html`
- `client/src/styles.css`
- `client/src/main.ts`
- `client/src/app/app.config.ts`
- `client/src/app/core/config/api.config.ts`
- `client/src/app/core/models/order-event.ts`
- `client/src/app/core/models/order-row.ts`
- `client/src/app/core/models/stream-connection-state.ts`
- `client/src/app/core/ports/order-events-gateway.port.ts`
- `client/src/app/core/services/order-events-api.gateway.ts`
- `client/src/app/features/orders-live/orders-live.component.ts`
- `client/src/app/shared/order-row/order-row.component.ts`
- `client/src/app/shared/connection-status/connection-status.component.ts`
- `docker-compose.yml`
- `infra-local/README.md`
- `infra-local/kafka/create-topics.sh`

### Capas del patron declarado

Son las capas que la propuesta arquitectonica plantea, marcadas segun existan hoy en el repo. Orientan donde poner el codigo nuevo; no son una condicion para compilar.

- `api` (presente)
- `api/src` (presente)
- `api/src/config` (presente)
- `api/src/domain` (presente)
- `api/src/domain/model` (presente)
- `api/src/domain/ports` (presente)
- `api/src/application` (presente)
- `api/src/infrastructure` (presente)
- `api/src/infrastructure/kafka` (presente)
- `api/src/infrastructure/http` (presente)
- `client` (presente)
- `client/src/app` (presente)
- `client/src/app/core` (presente)
- `client/src/app/core/config` (presente)
- `client/src/app/core/models` (presente)
- `client/src/app/core/ports` (presente)
- `client/src/app/core/services` (presente)
- `client/src/app/features` (presente)
- `client/src/app/features/orders-live` (presente)
- `client/src/app/shared` (presente)
- `client/src/app/shared/order-row` (presente)
- `client/src/app/shared/connection-status` (presente)

## Verificacion

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

El comando tiene que pasar SIN implementar los archivos de la superficie de practica: solo andamiaje.

Ese comando pasando es la definicion de "terminado" para vos.

## Convenciones que tenes que respetar

- Un solo ecosistema: no declares librerias de otro lenguaje ni mezcles gestores de paquetes.
- Toda libreria que uses tiene que estar declarada en el manifiesto de dependencias.
- Todo import declarado tiene que usarse; todo tipo usado tiene que existir o venir de una dependencia declarada.
- Cada componente vive en su carpeta: instala y compila dentro de ella, y no muevas archivos entre componentes.
- Respeta los contratos entre componentes (endpoints, topics) tal como estan declarados en el mapa de componentes.
- El patron es **arquitectura hexagonal con núcleo de aplicación, puertos de dominio y adaptadores Kafka y HTTP/SSE, compuesta mediante módulos y proveedores de NestJS**: los contratos (interfaces, puertos) los define la capa interna y los implementa la externa, nunca al revés.
- Los archivos que crees llevan implementacion real, no stubs: sin `TODO`, sin cuerpos vacios, sin `// getters y setters`.

## Contexto del candidato

Sirve para calibrar el nivel del codigo, no para resolver las fases.

- Perfil: Chapter Frontend, Especialidad Desarrollador, Tecnología Angular, Advanced L2
- Brecha que el reto ataca: Publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real
- Mision: Mostrar en vivo el estado de las ordenes

---

*Generado por Challenge Generator — Pragma. `README.md` tiene el enunciado completo del reto para la persona. `PROMPT_MEJORA.md` es la variante para pegar en un chat, si se prefiere ese flujo.*
