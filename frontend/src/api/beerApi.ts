import type { Beer, BeerInput } from "../types/beer";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:5000/api";

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return response.json() as Promise<T>;
}

export const beerApi = {
  async getAll(): Promise<Beer[]> {
    const response = await fetch(`${API_BASE_URL}/beers`);
    return handleResponse<Beer[]>(response);
  },

  async getById(id: number): Promise<Beer> {
    const response = await fetch(`${API_BASE_URL}/beers/${id}`);
    return handleResponse<Beer>(response);
  },

  async create(beer: BeerInput): Promise<Beer> {
    const response = await fetch(`${API_BASE_URL}/beers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(beer),
    });
    return handleResponse<Beer>(response);
  },

  async update(id: number, beer: BeerInput): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/beers/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(beer),
    });
    return handleResponse<void>(response);
  },

  async remove(id: number): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/beers/${id}`, {
      method: "DELETE",
    });
    return handleResponse<void>(response);
  },
};
