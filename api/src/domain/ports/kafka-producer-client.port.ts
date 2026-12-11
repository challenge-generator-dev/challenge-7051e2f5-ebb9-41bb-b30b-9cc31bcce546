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