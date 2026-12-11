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