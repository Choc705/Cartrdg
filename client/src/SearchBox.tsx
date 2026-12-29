import { useState } from "react";

interface SearchResult {
    id: number;
    name: string;
}

function SearchBox() {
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
            else alert("Game added!");
        });
    }

    return (
        <section>
            <form onSubmit={(e) => {e.preventDefault(); search(); }}>
                <input value={query} onChange={(e) => setQuery(e.target.value)} />
                <button type="submit">Search</button>
            </form>

            <ul>
                {results.map((game) => (
                    <li key={game.id} className="searchResult">
                        <h3>{game.name}</h3>
                        <button onClick={() => addGame(game.id)}>Add</button>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default SearchBox;