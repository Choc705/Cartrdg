import express from "express";
import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const app = express();
const PORT = 3000;

app.use(express.json());


app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/games", async (req, res) => {
    const games = await prisma.game.findMany();
    res.json(games);
});

app.get("/games/:id", async (req, res) => {
    const gameId = Number(req.params.id);
    if (!Number.isInteger(gameId)) {
        res.status(400).json({ error: "Invalid game ID" });
        return;
    }

    const game = await prisma.game.findUnique({ where: { id: gameId } });
    if (!game) {
        res.status(404).json({ error: "Game not found" });
        return;
    }
    res.json(game);
});

app.post("/games", async (req, res) => {
    const { title, hours } = req.body ?? {};

    if (typeof title !== "string" || !title.trim() || !Number.isInteger(hours) || hours <= 0) {
        res.status(400).json({ error: "Invalid game data" });
        return;
    }
    const newGame = await prisma.game.create({ data: {title, hours} });
    res.status(201).json(newGame);
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
})