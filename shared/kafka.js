import { Kafka } from 'kafkajs';
import { env } from './env.js';

// Day 1: connect only. publish/createConsumer arrive on Day 6.
export const kafka = new Kafka({
  clientId: env.KAFKA_CLIENT_ID,
  brokers: env.KAFKA_BROKERS.split(','),
});
