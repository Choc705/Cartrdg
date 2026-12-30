import { useEffect, useState } from 'react'
import './App.css'
import SearchBox from "./SearchBox"

interface Entry {
  readonly id: number;
  readonly status: string;
  readonly game: { title: string; coverUrl: string | null };
  readonly rating: number | null;
}

const STATUSES = ["BACKLOG", "PLAYING", "COMPLETED", "DROPPED", "ON_HOLD", "WISHLIST"];
function formatStatus(status: string) {
  return status
    .split("_")
    .map((word) => word.charAt(0) + word.slice(1).toLowerCase())
    .join(" ");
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
    });
  }

  function changeStatus(entryId: number, status: string) {
    fetch(`/api/library/${entryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    }).then((res) => {
      if (!res.ok) alert("Could not change game status");
      else { loadLibrary(); }
    });
  }

  function changeRating(entryId: number, rating: number | null) {
    fetch(`/api/library/${entryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rating }),
    }).then((res) => {
      if (!res.ok) alert("Could not change game rating");
      else { loadLibrary(); }
    });
  }

  useEffect(() => {
    loadLibrary();
  }, []); // [] = Run when the component first appears

  const backlog = entries.filter((entry) => entry.status === "BACKLOG");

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
          <select value={entry.status} onChange={(e) => changeStatus(entry.id, e.target.value)}>
            {STATUSES.map((status) => (
              <option key ={status} value={status}>
                {formatStatus(status)}
              </option>
            ))}
          </select>
          <select
            value={entry.rating ?? ""}
            onChange={(e) => changeRating(entry.id, e.target.value === "" ? null : Number(e.target.value))}
            >
              <option value="">-</option>
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          <button onClick={() => removeGame(entry.id)}>Remove</button>
          </li>
        ))}
      </ul>
      <h2><b>My Backlog ({backlog.length}):</b></h2>
      <ul>
        {backlog.map((entry) => (
          <li key={entry.id}>
            {entry.game.coverUrl && (
              <img src={`https:${entry.game.coverUrl}`} alt={entry.game.title} />
            )}
            <h3>{entry.game.title}</h3>
          </li>
        ))}
      </ul>
    </main>
  );
}

export default App
