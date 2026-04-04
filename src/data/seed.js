import { createClient } from "redis";

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

const client = createClient({
    url: REDIS_URL
});

const episodes = [
    // Temporada 1
    { id: 1, season: 1, title: "El mandaloriano (The Mandalorian)" },
    { id: 2, season: 1, title: "El niño (The Child)" },
    { id: 3, season: 1, title: "El pecado (The Sin)" },
    { id: 4, season: 1, title: "Santuario (Sanctuary)" },
    { id: 5, season: 1, title: "El pistolero (The Gunslinger)" },
    { id: 6, season: 1, title: "El prisionero (The Prisoner)" },
    { id: 7, season: 1, title: "El ajuste de cuentas (The Reckoning)" },
    { id: 8, season: 1, title: "Redención (Redemption)" },
    // Temporada 2
    { id: 9, season: 2, title: "El mariscal (The Marshal)" },
    { id: 10, season: 2, title: "La pasajera (The Passenger)" },
    { id: 11, season: 2, title: "La heredera (The Heiress)" },
    { id: 12, season: 2, title: "El asedio (The Siege)" },
    { id: 13, season: 2, title: "La Jedi (The Jedi)" },
    { id: 14, season: 2, title: "La tragedia (The Tragedy)" },
    { id: 15, season: 2, title: "El creyente (The Believer)" },
    { id: 16, season: 2, title: "El rescate (The Rescue)" },
    // Temporada 3
    { id: 17, season: 3, title: "El apóstata (The Apostate)" },
    { id: 18, season: 3, title: "Las minas de Mandalore (The Mines of Mandalore)" },
    { id: 19, season: 3, title: "El converso (The Convert)" },
    { id: 20, season: 3, title: "El huérfano (The Foundling)" },
    { id: 21, season: 3, title: "El pirata (The Pirate)" },
    { id: 22, season: 3, title: "Pistoleros a sueldo (Guns for Hire)" },
    { id: 23, season: 3, title: "Los espías (The Spies)" },
    { id: 24, season: 3, title: "El regreso (The Return)" }
];

async function seed() {
    try {
        await client.connect();
        console.log("Conectado a Redis para la carga de datos...");

        // Limpia datos anteriores para no duplicar si se re-ejecuta el script
        const existingKeys = await client.keys('episode:*');
        if (existingKeys.length > 0) {
            await client.del(existingKeys);
        }

        for (const ep of episodes) {
            await client.hSet(`episode:${ep.id}`, {
                id: ep.id.toString(),
                season: ep.season.toString(),
                title: ep.title
            });
        }

        console.log(`✅ ¡Éxito! Se han cargado ${episodes.length} capítulos.`);
    } catch (err) {
        console.error("❌ Error en el seed:", err);
    } finally {
        await client.quit();
    }
}

seed();