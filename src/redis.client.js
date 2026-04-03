import { createClient } from 'redis';

const client = createClient({
    socket: { host: 'localhost', port: 6379 }
});

client.on('error', (err) => console.error('Error de Redis:', err));
await client.connect();
console.log('Conectado a Redis');

export default client;