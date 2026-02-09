const BASE_URL = import.meta.env.VITE_API_URL

const handleResponse = async (response) => {
  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Erro na requisição");
  }
  return response.json();
};

export const getHealth = async () => {
  const response = await fetch(`${BASE_URL}/health`);
  return handleResponse(response);
};

export const listItems = async () => {
  const response = await fetch(`${BASE_URL}/items`);
  return handleResponse(response);
};

export const getItemById = async (id) => {
  const response = await fetch(`${BASE_URL}/items/${id}`);
  return handleResponse(response);
};

export const createItem = async (name) => {
  const response = await fetch(`${BASE_URL}/items`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name })
  });
  return handleResponse(response);
};
