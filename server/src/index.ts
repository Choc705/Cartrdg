import express from "express";
import "dotenv/config";
import { PrismaClient, Status } from "../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import { searchGames, getGameById } from "./igdb.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import cookieParser from "cookie-parser";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());

//***********Need to make helper functions for all the error checks***********

function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
    try {
        const payload = jwt.verify(req.cookies.token, process.env.JWT_SECRET!) as { userId: number }; //Throws if token is missing/altered/expired
        res.locals.userId = payload.userId; //Store who this is for this request
        next(); //Let the request continue
    } catch {
        res.status(401).json({error: "Please log in"});
    }
}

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

//GET library
app.get("/library", async (req, res) => {
    const library = await prisma.libraryEntry.findMany({ include: { game: true } });
    res.json(library);
});

//Create a library entry
app.post("/library", async (req, res) => {
    const gameId = req.body?.gameId;
    if (!Number.isInteger(gameId) || gameId <= 0) {
        res.status(400).json({ error: "Invalid game ID" });
        return;
    }

    const found = await getGameById(gameId); //From IGDB
    if (!found) {
        res.status(404).json({ error: "Game not found"});
        return;
    }

    await prisma.game.upsert({
        where: { id: gameId },
        update: {}, //Already there, change nothing
        create: {
            id: gameId,
            title: found.name,
            coverUrl: found.cover?.url ?? null,
        },
    });

    //Check if its already in the library
    const existing = await prisma.libraryEntry.findUnique({ where: { gameId: gameId } });
    if (existing) {
        res.status(409).json({ error: "Game already in library"});
        return;
    }

    //Create entry in library
    const entry = await prisma.libraryEntry.create({ data: { gameId: gameId } });
    res.status(201).json(entry);
    return;
});

//DELETE library entry
app.delete("/library/:id", async (req, res) => {
    const libEntryId = Number(req.params.id);
    if (!Number.isInteger(libEntryId)) {
        res.status(400).json({ error: "Invalid library entry ID"});
        return;
    }

    const existing = await prisma.libraryEntry.findUnique({ where: { id: libEntryId } });
    if (!existing) {
        res.status(404).json({ error: "Library entry not found"});
        return;
    }

    await prisma.libraryEntry.delete({ where: { id: libEntryId } });
    res.status(204).send();
});

//Change status or rating
app.patch("/library/:id", async (req, res) => {
    const libEntryId = Number(req.params.id);
    if (!Number.isInteger(libEntryId)) {
        res.status(400).json({ error: "Invalid library entry ID"});
        return;
    }
    
    const existing = await prisma.libraryEntry.findUnique({ where: { id: libEntryId } });
    if (!existing) {
        res.status(404).json({ error: "Library entry not found"});
        return;
    }

    const { status, rating, isBig5 } = req.body ?? {};

    const allowed: string[] = Object.values(Status);
    if (status !== undefined && !allowed.includes(status)) {
        res.status(400).json({ error: "Invalid status"});
        return;
    }

    if (rating !== undefined && rating !== null) {
        if (!Number.isInteger(rating) || rating <= 0 || rating > 10) {
            res.status(400).json({ error: "Invalid rating"});
            return;
        }
    }

    if (isBig5 !== undefined && typeof isBig5 !== "boolean") {
        res.status(400).json({ error: "Invalid isBig5 value"});
        return;
    }

    if (isBig5 === true && !existing.isBig5) {
        const count = await prisma.libraryEntry.count({ where: { isBig5: true } });
        if (count >= 5) {
            res.status(409).json({ error: "Big 5 already full"});
            return;
        }
    }

    const updated = await prisma.libraryEntry.update({
        where: {id: libEntryId},
        data: { status, rating, isBig5 },
    });
    res.json(updated);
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

//Register user
app.post("/register", async (req, res) => {
    const { username, password } = req.body ?? {};
    if (typeof username !== "string" || !username.trim() || 
        typeof password !== "string" || password.length < 8 || password.length > 72) {
            res.status(400).json({ error: "Invalid username or password"});
            return;
    }

    const existing = await prisma.user.findUnique({ where: { username } });
    if (existing) {
        res.status(409).json({ error: "Username already exists"});
        return;
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({ data: { username, passwordHash } });

    res.status(201).json({ id: user.id, username: user.username });
})

//Login user
app.post("/login", async (req, res) => {
    const {username, password } = req.body ?? {};
    if (typeof username !== "string" || typeof password !== "string") {
        res.status(400).json({ error: "Invalid username or password"});
        return;
    }

    const user = await prisma.user.findUnique({ where: { username } });

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
        res.status(401).json({ error: "Incorrect username or password"});
        return;
    }

    //Make token and send it as a cookie
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET!, {expiresIn: "7d" });
    res.cookie("token", token, {
        httpOnly: true, //Not accessible via JavaScript
        sameSite: "lax", //Limits other sites from using the cookie
        maxAge: 7 * 24 * 60 * 60 * 1000, //7 days in ms
    });
    res.json({ id: user.id, username: user.username });
});

app.get("/me", requireAuth, async (req, res) => {
    const user = await prisma.user.findUnique({ where: {id: res.locals.userId } });
    if (!user) {
        res.status(404).json({ error: "User not found"});
        return;
    }

    res.json({ id: user.id, username: user.username });
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
})