import express from 'express'
import { createClient } from 'redis';
import cors from 'cors'

const app = express();
app.use(express.static('public'));
app.use(express.json());
app.use(cors());

// Conexión a Redis
const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

const client = createClient({
    url: redisUrl
});

client.on('error', err => console.log('Error en Cliente Redis:', err));

async function startServer() {
    await client.connect();
    console.log('✅ Conectado a Redis');

    // --- RUTA 1: Listar capítulos ---
    app.get('/api/capitulos', async (req, res) => {
        try {
            const keys = await client.keys('episode:*');
            const chapters = [];

            for (const key of keys) {
                const id = key.split(':')[1];
                const info = await client.hGetAll(key);

                // Verifica si existen llaves de alquiler o reserva
                const isRented = await client.exists(`rental:${id}`);
                const isReserved = await client.exists(`reservation:${id}`);

                let estado = 'Disponible';
                let timeLeft = null;
                if (isRented) {
                    estado = 'Alquilado';
                    timeLeft = await client.ttl(`rental:${id}`);
                } else if (isReserved) {
                    estado = 'Reservado';
                    timeLeft = await client.ttl(`reservation:${id}`);
                }

                chapters.push({ ...info, estado, timeLeft });
            }

            // Ordenar por ID numérico
            chapters.sort((a, b) => parseInt(a.id) - parseInt(b.id));
            res.json(chapters);
        } catch (error) {
            res.status(500).json({ error: 'Error al obtener capítulos' });
        }
    });

    // --- RUTA 2: Reservar capítulo (4 minutos) ---
    app.post('/api/reservar/:id', async (req, res) => {
        const { id } = req.params;
        try {
            const exists = await client.exists(`episode:${id}`);
            if (!exists) return res.status(404).json({ error: 'Capítulo no encontrado' });

            const isBusy = (await client.exists(`rental:${id}`)) || (await client.exists(`reservation:${id}`));
            if (isBusy) return res.status(400).json({ error: 'No disponible actualmente' });

            // SETEX: Crea la llave con un TTL de 240 segundos (4 min)
            await client.setEx(`reservation:${id}`, 240, 'pending');
            res.json({ message: 'Reservado por 4 minutos' });
        } catch (error) {
            res.status(500).json({ error: 'Error al reservar' });
        }
    });

    // --- RUTA 3: Confirmar pago (24 horas) ---
    app.post('/api/pagar', async (req, res) => {
        const { id, precio } = req.body;
        try {
            // Elimina la reserva para convertirla en alquiler
            await client.del(`reservation:${id}`);

            // SETEX: Crea el alquiler por 86400 segundos (24 hs)
            await client.setEx(`rental:${id}`, 86400, precio.toString());
            res.json({ message: 'Pago exitoso. Alquiler activo por 24hs' });
        } catch (error) {
            res.status(500).json({ error: 'Error al procesar pago' });
        }
    });

    const PORT = 3000;
    app.listen(PORT, () => {
        console.log(`🚀 Servidor API corriendo en http://localhost:${PORT}`);
    });
}

startServer();