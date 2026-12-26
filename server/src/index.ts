import express from "express";

const app = express();
const PORT = 3000;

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
    console.log(games);
    res.json(games);
});

app.get("/games/:id", (req, res) => {
    const gameId = parseInt(req.params.id);
    const game = games.find(g => g.id === gameId);
    if (!game) {
        res.status(404).json({ error: "Game not found" });
        return;
    }
    res.json(game);
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
})