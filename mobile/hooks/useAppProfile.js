import { useCallback, useEffect, useState } from "react";
import { API_URL } from "../constants/api";

export const useAppProfile = (userId) => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(Boolean(userId));

  const loadProfile = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      setLoading(false);
      return null;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/users/${userId}`);

      if (!response.ok) {
        throw new Error("Failed to load profile");
      }

      const data = await response.json();
      setProfile(data);
      return data;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadProfile().catch(() => {});
  }, [loadProfile]);

  return {
    profile,
    setProfile,
    loading,
    reloadProfile: loadProfile,
  };
};
