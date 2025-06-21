"use client";

// Event Actions
import { API_ENDPOINTS } from "@/lib/api";

export async function createEvent(eventData) {
  try {
    const response = await fetch(API_ENDPOINTS.EVENTS, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventData),
    });
    return handleResponse(response);
  } catch (error) {
    throw new Error("Network error: " + error.message);
  }
}

export async function updateEvent(eventData) {
  try {
    const response = await fetch(`${API_ENDPOINTS.EVENTS}&id=${eventData.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventData),
    });
    return handleResponse(response);
  } catch (error) {
    throw new Error("Network error: " + error.message);
  }
}

export async function deleteEvent(eventId) {
  try {
    const response = await fetch(`${API_ENDPOINTS.EVENTS}&id=${eventId}`, {
      method: "DELETE",
    });
    return handleResponse(response);
  } catch (error) {
    throw new Error("Network error: " + error.message);
  }
}

async function handleResponse(response) {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || "Request failed");
  }
  return data;
}
