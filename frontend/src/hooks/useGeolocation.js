import { useCallback, useState } from "react";

export function useGeolocation() {
  const [coords, setCoords] = useState(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState("");

  const requestLocation = useCallback(() => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        const message = "Geolocation is not supported by your browser.";
        setGeoError(message);
        resolve(null);
        return;
      }

      setLocating(true);
      setGeoError("");

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const nextCoords = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          };
          setCoords(nextCoords);
          setLocating(false);
          resolve(nextCoords);
        },
        (error) => {
          let message = "Unable to detect your location.";
          if (error.code === error.PERMISSION_DENIED) {
            message = "Location permission was denied. Showing search results instead.";
          }
          setGeoError(message);
          setLocating(false);
          resolve(null);
        },
        {
          enableHighAccuracy: false,
          timeout: 8000,
          maximumAge: 300000,
        }
      );
    });
  }, []);

  return { coords, locating, geoError, requestLocation, setGeoError };
}

export default useGeolocation;
