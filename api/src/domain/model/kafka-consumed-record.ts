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