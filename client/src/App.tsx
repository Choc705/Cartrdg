import { useEffect, useState } from 'react'
import './App.css'
import SearchBox from "./SearchBox"

interface Entry {
  readonly id: number;
  readonly status: string;
  readonly game: { title: string; coverUrl: string | null };
  readonly rating: number | null;
  readonly isBig5: boolean;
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

  function toggleBig5(entryId: number, isBig5: boolean) {
    fetch(`/api/library/${entryId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isBig5 }),
    }).then((res) => {
      if (res.status === 409) alert("Your Big 5 is full");
      else if (!res.ok) alert("Could not change Big 5 status");
      else { loadLibrary(); }
    });
  }

  useEffect(() => {
    loadLibrary();
  }, []); // [] = Run when the component first appears

  const backlog = entries.filter((entry) => entry.status === "BACKLOG");
  const big5 = entries.filter((entry) => entry.isBig5 === true);
  const [tab, setTab] = useState("library");

  return (
    <main>
      <h1>Cartrdg</h1>
      <nav>
        <button onClick={() => setTab("library")}>Library</button>
        <button onClick={() => setTab("backlog")}>Backlog</button>
        <button onClick={() => setTab("big5")}>Big 5</button>
        <button onClick={() => setTab("search")}>Search</button>
      </nav>
      {tab === "search" && (
       <SearchBox onGameAdded={loadLibrary} /> 
      )}
      
      <br></br>
      {tab === "library" && (
        <section>
          <h2><b>My Library</b></h2>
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
              <button onClick={() => toggleBig5(entry.id, !entry.isBig5)}>
                {entry.isBig5 ? "Remove from Big 5" : "Add to Big 5"}
              </button>
              </li>
            ))}
          </ul>
        </section>  
      )}
      

      {tab === "backlog" && ( //Need to add css
        <section>
          <h2><b>My Backlog ({backlog.length})</b></h2>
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
        </section>
      )}
        
      {tab === "big5" && ( //Need to add css
        <section>
          <h2><b>My Big 5</b></h2>
          <ul>
            {big5.map((entry) => (
              <li key={entry.id}>
                {entry.game.coverUrl && (
                  <img src={`https:${entry.game.coverUrl}`} alt={entry.game.title} />
                )}
                <h3>{entry.game.title}</h3>
              </li>
            ))}
          </ul>
        </section>
      )}

    </main>
  );
}

export default App
