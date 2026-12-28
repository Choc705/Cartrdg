import express from "express";
import "dotenv/config";
import { PrismaClient } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import { searchGames } from "./igdb.js";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const app = express();
const PORT = 3000;

app.use(express.json());

//Logger
app.use((req, res, next) => {
    console.log(req.method, req.url);
    next();   // pass the request along
});


//Check health
app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

//GET all games
app.get("/games", async (req, res) => {
    const games = await prisma.game.findMany();
    res.json(games);
});

//GET game by ID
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

//Search for games
app.get("/search", async (req, res) => {
    const q = req.query.q; //Value of URL's query ?q=
    if (typeof q !== "string" || !q.trim()) {
        res.status(400).json({ error: "Invalid search query" });
        return;
    }
    const clean = q.replaceAll('"', "");

    const result = await searchGames(clean);
    return res.json(result);
});


//DELETE game by ID
app.delete("/games/:id", async (req, res) => {
    const gameId = Number(req.params.id);
    if (!Number.isInteger(gameId)) {
        res.status(400).json({ error: "Invalid game ID" });
        return;
    }

    const existing = await prisma.game.findUnique({ where: { id: gameId } });
    if (!existing) {
        res.status(404).json({ error: "Game not found" });
        return;
    }

    await prisma.game.delete({ where: { id: gameId } });
    res.status(204).send();
})


app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
})