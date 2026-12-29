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
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default SearchBox;