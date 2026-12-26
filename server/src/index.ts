import express from "express";

const app = express();
const PORT = 3000;

app.use(express.json());

interface Game {
  id: number;
  title: string;
  hours: number;
}

const games: Game[] = [
  { id: 1, title: "Hades", hours: 40 },
  { id: 2, title: "Celeste", hours: 30 },
  { id: 3, title: "Stardew Valley", hours: 100 },
  { id: 4, title: "Hollow Knight", hours: 80 }
];


app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/games", (req, res) => {
    res.json(games);
});

app.get("/games/:id", (req, res) => {
    const gameId = Number(req.params.id);
    const game = games.find(g => g.id === gameId);
    if (!game) {
        res.status(404).json({ error: "Game not found" });
        return;
    }
    res.json(game);
});

app.post("/games", (req, res) => {
    const { title, hours } = req.body ?? {};

    if (!title || typeof title !== "string" || !hours || typeof hours !== "number") {
        res.status(400).json({ error: "Invalid game data" });
        return;
    }
    const newGame: Game = { id: games.length + 1, title, hours };
    games.push(newGame);
    res.status(201).json(newGame);
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
})