import { useEffect, useState } from 'react'
import './App.css'
import SearchBox from "./SearchBox"

interface Entry {
  id: number;
  status: string;
  game: { title: string; coverUrl: string | null };
}

function App() {
  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    fetch("/api/library")
    .then((res) => res.json())
    .then((data: Entry[]) => setEntries(data)); //.then waits for a promise
  }, []); // [] = Run when the component first appears

  return (
    <main>
      <h1>Cartrdg</h1>
      <SearchBox />
      <ul className="library">
        {entries?.map((entry) => (
          <li key={entry.id} className="card">
            {entry.game.coverUrl && (
              <img src={`https:${entry.game.coverUrl.replace("t_thumb", "t_cover_big")}`} alt={entry.game.title} />
            )}
          <h3>{entry.game.title} </h3>
          <p>{entry.status}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App
