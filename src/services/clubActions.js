"use client";

import api, { API_ENDPOINTS } from "@/lib/api";

export async function createClub(clubData) {
  try {
    const response = await api.post(API_ENDPOINTS.CLUBS, clubData);
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Network error: " + error.message
    );
  }
}

export async function updateClub(clubData) {
  try {
    const response = await api.put(
      `${API_ENDPOINTS.CLUBS}&id=${clubData.id}`,
      clubData
    );
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Network error: " + error.message
    );
  }
}

export async function deleteClub(clubId) {
  try {
    const response = await api.delete(`${API_ENDPOINTS.CLUBS}&id=${clubId}`);
    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message || "Network error: " + error.message
    );
  }
}
