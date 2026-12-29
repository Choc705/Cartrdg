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

  function loadLibrary() {
    fetch("/api/library")
      .then((res) => res.json())
      .then((data: Entry[]) => setEntries(data)); //.then waits for a promise
  }

  function removeGame(entryId: number) {
    fetch(`/api/library/${entryId}`, {method: "DELETE",})
    .then((res) => {
      if (!res.ok) alert("Could not remove game");
      else { loadLibrary(); }
    })
  }

  useEffect(() => {
    loadLibrary();
  }, []); // [] = Run when the component first appears

  return (
    <main>
      <h1>Cartrdg</h1>
      <SearchBox onGameAdded={loadLibrary} />
      <br></br>
      <h2><b>My Library:</b></h2>
      <ul className="library">
        {entries?.map((entry) => (
          <li key={entry.id} className="card">
            {entry.game.coverUrl && (
              <img src={`https:${entry.game.coverUrl.replace("t_thumb", "t_cover_big")}`} alt={entry.game.title} />
            )}
          <h3>{entry.game.title} </h3>
          <p>{entry.status}</p>
          <button onClick={() => removeGame(entry.id)}>Remove</button>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App
