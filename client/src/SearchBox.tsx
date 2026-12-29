import { useState } from "react";
import './App.css'

interface SearchResult {
    id: number;
    name: string;
    cover?: { url: string};
}

function SearchBox({ onGameAdded }: { onGameAdded: () => void}) {
    const [query, setQuery] = useState(""); //What's typed in the search box
    const [results, setResults] = useState<SearchResult[]>([]); //Search results

    function search() {
        fetch(`/api/search?q=${encodeURIComponent(query)}`)
        .then((res) => res.json())
        .then((data: SearchResult[]) => setResults(data));
    }

    function addGame(gameId: number) {
        fetch("/api/library", {
            method: "POST",
            headers: { "Content-Type": "application/json" }, //Tells that I'm sending a JSON
            body: JSON.stringify({ gameId }), //Convert object to string
        }).then((res) => {
            if (res.status === 409) alert("Already in your library");
            else if (!res.ok) alert("Could not add game");
            else { alert("Game added!"); onGameAdded(); }
        });
    }

    return (
        <section>
            <form onSubmit={(e) => {e.preventDefault(); search(); }}>
                <input value={query} onChange={(e) => setQuery(e.target.value)} />
                <button type="submit">Search</button>
            </form>

            <ul className="searchResults">
                {results.map((game) => (
                    <li key={game.id} className="result">
                        {game.cover?.url && (
                            <img src={`https:${game.cover?.url.replace("t_thumb", "t_cover_big")}`} alt={game.name} />
                        )}
                        <h3>{game.name}</h3>
                        <button onClick={() => addGame(game.id)}>Add</button>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default SearchBox;