//Get access token for the IGDB from Twitch API
export async function getToken(): Promise<string> {
    const params = new URLSearchParams({
        client_id: process.env.TWITCH_CLIENT_ID!,
        client_secret: process.env.TWITCH_CLIENT_SECRET!,
        grant_type: "client_credentials",
    });

    const response = await fetch(`https://id.twitch.tv/oauth2/token?${params}`, {
        method: "POST", //POST creates a new token
    });
    if (!response.ok) throw new Error(`Token Request failed: ${response.status}`);

    const data = (await response.json()) as { access_token: string };
    return data.access_token;

}

export async function searchGames(query: string) {
    //Get token
    const token = await getToken();

    //Send request to IGDB API
    const response = await fetch("https://api.igdb.com/v4/games", {
        method: "POST",
        headers: {
            "Client-ID": process.env.TWITCH_CLIENT_ID!,
            "Authorization": `Bearer ${token}`,
        },
        body: `search "${query}"; fields name, cover.url, platforms.name; limit 10;`,
    });

    if (!response.ok) throw new Error(`Search Request failed: ${response.status}`);

    const data = await response.json();
    return data;
}

export async function getGameById(id: number) {
    const token = await getToken();
    const response = await fetch(`https://api.igdb.com/v4/games`, {
        method: "POST",
        headers: {
            "Client-ID": process.env.TWITCH_CLIENT_ID!,
            "Authorization": `Bearer ${token}`,
        },
        body: `fields name, cover.url; where id = ${id};`,
    });

    if (!response.ok) throw new Error(`Search Request failed: ${response.status}`);
    const data = await response.json();
    return data[0];
}