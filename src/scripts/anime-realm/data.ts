const DATA_URL = "https://raw.githubusercontent.com/PintooMali/react-test/main/data.json";
const FAV_KEY = "isekai_favs";

export interface Anime {
  title: string;
  genres: string[];
  rating: number;
  status?: string;
  watched?: number;
  total?: number | string;
  featured?: boolean;
  cover?: string;
  description?: string;
  myReview?: string;
  images?: string[];
  quotes?: string[];
}

export async function fetchAnime(): Promise<Anime[]> {
  const response = await fetch(DATA_URL);
  if (!response.ok) throw new Error(`Anime data returned ${response.status}`);
  return response.json();
}

export function getFavs(): string[] {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export const isFav = (title: string) => getFavs().includes(title);

export function toggleFav(title: string): boolean {
  const favs = getFavs();
  const active = !favs.includes(title);
  const next = active ? [...favs, title] : favs.filter((t) => t !== title);
  try {
    localStorage.setItem(FAV_KEY, JSON.stringify(next));
  } catch {
    return !active;
  }
  return active;
}

// Statuses can carry a season prefix, for example "S4 Completed".
export const isCompleted = (anime: Anime) => /\bcompleted$/i.test(anime.status ?? "");

export function statusClass(status: string): string {
  const known = ["Watching", "Completed", "On Hold", "Dropped"];
  const match = status === "Not Watched" ? undefined : known.find((s) => status.endsWith(s));
  return match ? match.toLowerCase().replace(" ", "-") : "other";
}
