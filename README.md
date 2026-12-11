# Implementación de servidor para consumir eventos Kafka en tiempo real

El sistema debe publicar y consumir eventos en un topic Kafka y mostrarlos en tiempo real. El objetivo es reflejar los mensajes recibidos en la interfaz de usuario.

## Informacion General

| Campo | Valor |
|-------|-------|
| **Tema** | Consumo de eventos en tiempo real con Kafka |
| **Nivel** | advanced-l2 |
| **Tipo** | practical |
| **Tiempo estimado** | 10 horas |

## Fases del Reto

### Fase 0: Configuración del Proyecto

**Objetivo:** Tener el proyecto base del reto funcionando en tu máquina: clonar el repositorio, instalar las herramientas y verificar que compila y arranca antes de empezar a practicar.

**Tiempo estimado:** 15-30 minutos

**Instrucciones:**

- Instala las herramientas para ejecutar el proyecto: Node.js 18+ y npm.
- Clona el repositorio del reto (el enlace viene en la entrega del reto y en la sección "Repositorio del Proyecto" del PDF) y ábrelo en tu IDE.
- Instala las dependencias y compila ejecutando `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q` en la raíz del repositorio.
- Confirma que el comando termina sin errores: el proyecto arranca y sus pruebas corren.
- Ubica los archivos de práctica: son los que contienen `TODO(reto)` (búscalos en el repositorio). Lee el README.md y el AGENTS.md antes de empezar.

**Entregable:** El proyecto compila/arranca sin errores con `(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q`.

<details>
<summary>Pistas de conocimiento</summary>

- Los archivos con `TODO(reto)` son el ejercicio: el resto del repositorio ya está resuelto y no hace falta tocarlo.
- Si el comando de verificación falla, revisa la versión de las herramientas instaladas antes de modificar código.
- AGENTS.md describe el reto, el comando de verificación y las reglas del repositorio.

</details>

### Fase 1: Configuración del servidor para consumir eventos Kafka

**Objetivo:** Configurar el servidor para que pueda consumir eventos de un topic Kafka.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Configura el servidor para que pueda conectarse y consumir eventos de un topic Kafka.
- Verifica que el servidor pueda recibir y procesar eventos en tiempo real.

**Entregable:** Servidor configurado para consumir eventos Kafka.

<details>
<summary>Pistas de conocimiento</summary>

- Revisa la documentación de Kafka para entender cómo configurar un consumidor.
- Considera cómo manejar los eventos recibidos para que puedan ser mostrados en la interfaz de usuario.

</details>

### Fase 2: Implementación de la lógica para mostrar eventos en tiempo real

**Objetivo:** Implementar la lógica en el servidor para que los eventos recibidos de Kafka puedan ser mostrados en tiempo real en la interfaz de usuario.

**Tiempo estimado:** 4 horas

**Instrucciones:**

- Implementa la lógica en el servidor para que los eventos recibidos de Kafka puedan ser procesados y enviados a la interfaz de usuario en tiempo real.
- Verifica que los eventos se muestren correctamente en la interfaz de usuario.

**Entregable:** Lógica implementada en el servidor para mostrar eventos Kafka en tiempo real.

<details>
<summary>Pistas de conocimiento</summary>

- Considera cómo enviar los eventos recibidos a la interfaz de usuario de manera eficiente.
- Piensa en posibles optimizaciones para manejar grandes volúmenes de eventos.

</details>

### Fase 3: Optimización y pruebas del sistema

**Objetivo:** Optimizar el sistema para manejar grandes volúmenes de eventos y realizar pruebas exhaustivas.

**Tiempo estimado:** 3 horas

**Instrucciones:**

- Sustituye la optimización genérica por la implementación de p4, sin cambiar el contrato de OrderEvent ni la semántica de publicación y consumo de f1.
- Integra el buffer en la entrega de eventos de p2 hacia destinos lentos, conservando el orden de aceptación y evitando flushes concurrentes.
- Configura límites explícitos de capacidad, tamaño de lote e intervalo; la saturación debe producir contrapresión observable, nunca crecimiento ilimitado de memoria.
- Ejecuta los casos de aceptación con un reloj manual y un OrderBatchSink falso, sin sleeps, broker ni red, y registra los límites y políticas verificados.

**Entregable:** Buffer FIFO acotado para la entrega de eventos por lotes, integrado con el difusor y verificado con ráfagas deterministas, saturación y fallos del destino.

<details>
<summary>Pistas de conocimiento</summary>

- Considera técnicas de optimización para mejorar el rendimiento del sistema.
- Realiza pruebas de carga y estres para asegurar la robustez del sistema.

</details>

## Dimensiones Evaluadas

- **queEs**: ¿Qué es Kafka y cómo se utiliza en este sistema?
- **paraQueSirve**: ¿Para qué sirve consumir eventos de Kafka en tiempo real en este sistema?
- **comoSeUsa**: ¿Cómo se implementa la lógica para mostrar eventos Kafka en tiempo real?
- **erroresComunes**: ¿Qué errores comunes pueden ocurrir al consumir eventos de Kafka y cómo se manejan?
- **queDecisionesImplica**: ¿Qué decisiones implica optimizar el sistema para manejar grandes volúmenes de eventos?

## Criterios de Evaluacion

- Configuración correcta del servidor para consumir eventos Kafka.
- Implementación de la lógica para mostrar eventos Kafka en tiempo real.
- Optimización del sistema para manejar grandes volúmenes de eventos.
- Realización de pruebas exhaustivas para asegurar el funcionamiento correcto del sistema.

## Mapa de fases

La **Fase 0** es clonar el repositorio, instalar dependencias y correr las pruebas de aceptacion: todas fallan porque la logica de cada pieza esta pendiente.

| Fase | Pieza (skill) | Archivo:simbolo | Criterios | Prueba | Comando |
|------|---------------|-----------------|-----------|--------|---------|
| f1 — Configuración del servidor para consumir eventos Kafka | Integración con Kafka, serialización y confirmación controlada de registros | — | El servidor publica un evento válido en el topic configurado y consume su registro con la clave de la orden, entregándolo una sola vez al receptor de aplicación.; Un fallo del broker se propaga al publicador; un registro malformado no detiene el consumo y un fallo del receptor no produce una confirmación falsa del offset. | `api/src/acceptance/f1.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f1.test.ts` |
| f2 — Implementación de la lógica para mostrar eventos en tiempo real | Difusión de eventos, ciclo de vida de suscripciones y aislamiento de fallos | `api/src/application/order-event-broadcaster.ts:OrderEventBroadcaster` | Cada evento válido recibido del flujo Kafka se difunde a los suscriptores activos y la vista Angular agrega o actualiza la orden correspondiente sin recargar la página.; El fallo de un suscriptor no interrumpe a los demás; un evento inválido o una desconexión conservan el último estado válido de la interfaz y exponen el error o la reconexión.; La vista mantiene como máximo una suscripción activa y la libera al destruirse. | `api/src/acceptance/f2.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f2.test.ts` |
| f2 — Implementación de la lógica para mostrar eventos en tiempo real | Estado reactivo en Angular, renderizado incremental y manejo del ciclo de vida de la suscripción | — | Cada evento válido recibido del flujo Kafka se difunde a los suscriptores activos y la vista Angular agrega o actualiza la orden correspondiente sin recargar la página.; El fallo de un suscriptor no interrumpe a los demás; un evento inválido o una desconexión conservan el último estado válido de la interfaz y exponen el error o la reconexión.; La vista mantiene como máximo una suscripción activa y la libera al destruirse. | — | — |
| f3 — Optimización y pruebas del sistema | Procesamiento por lotes, buffers acotados, contrapresión y reintentos ordenados | `api/src/application/order-event-batcher.ts:OrderEventBatcher` | Los eventos se entregan por lotes al alcanzar el tamaño configurado o al vencer el intervalo, preservando su orden y sin flushes solapados.; Ante una ráfaga que supera la capacidad, el buffer nunca excede su límite, señaliza la saturación y conserva los eventos ya aceptados.; Un lote que el destino no aceptó se reintenta sin reordenarlo ni iniciar en paralelo el lote siguiente; las pruebas son deterministas y no dependen de tiempos reales. | `api/src/acceptance/f3.test.ts` | `cd api && npx jest --preset ts-jest --runInBand --forceExit src/acceptance/f3.test.ts` |

## Pruebas de aceptacion

Las pruebas de aceptacion (columna "Prueba" de la tabla) son de **solo lectura**: definen que significa "listo". No las edites, no las borres y no les agregues `skip`; lo que se resuelve es el codigo de cada pieza.

## Restricciones del pedido

| Restriccion | Donde se cumple | Estado |
|-------------|-----------------|--------|
| Publicar y consumir eventos en un topic Kafka | sin ubicar | Sin verificar |
| mostrarlos en tiempo real | sin ubicar | Restriccion no verificada en sin ubicar |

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

## Verificacion

El proyecto esta listo para trabajar cuando este comando corre sin errores:

```bash
(cd api && npm install --no-audit --no-fund && npm run build) && (cd client && npm install --no-audit --no-fund && npm run build) && docker compose config -q
```

---

*Reto generado automaticamente por Challenge Generator - Pragma*
