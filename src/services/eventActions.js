"use client";

// Event Actions
import api, { API_ENDPOINTS } from "@/lib/api";

export async function createEvent(eventData) {
  try {
    const response = await api.post(API_ENDPOINTS.EVENTS, eventData);
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Network error: " + error.message
    );
  }
}

export async function updateEvent(eventData) {
  try {
    const response = await api.put(
      `${API_ENDPOINTS.EVENTS}&id=${eventData.id}`,
      eventData
    );
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Network error: " + error.message
    );
  }
}

export async function deleteEvent(eventId) {
  try {
    const response = await api.delete(`${API_ENDPOINTS.EVENTS}&id=${eventId}`);
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Network error: " + error.message
    );
  }
}
