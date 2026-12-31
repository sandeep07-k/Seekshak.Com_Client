// Mirrors Seekshak Android app's high-accuracy GPS strategy:
// Watches position updates, keeps the most accurate fix, stops immediately once
// accuracy <= targetAccuracyMeters (default 30m), or resolves with the best fix after timeoutMs.
export const getBestGpsPosition = ({
  targetAccuracyMeters = 30,
  timeoutMs = 8000,
} = {}) =>
  new Promise((resolve, reject) => {
    if (!window.isSecureContext) {
      reject(new Error('Location requires a secure (HTTPS) connection. Please enter your area and city manually.'));
      return;
    }

    if (!navigator.geolocation) {
      reject(new Error('Location is not supported by this browser. Please enter your area and city manually.'));
      return;
    }

    let bestPosition = null;
    let settled = false;
    let watchId = null;
    let timerId = null;

    const cleanup = () => {
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      if (timerId !== null) clearTimeout(timerId);
    };

    const finishSuccess = (pos) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(pos);
    };

    const finishError = (message) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(message));
    };

    timerId = setTimeout(() => {
      if (bestPosition) {
        finishSuccess(bestPosition);
      } else {
        finishError('Location request timed out. Please try again or enter your area and city manually.');
      }
    }, timeoutMs);

    watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (!bestPosition || pos.coords.accuracy < bestPosition.coords.accuracy) {
          bestPosition = pos;
        }
        if (pos.coords.accuracy <= targetAccuracyMeters) {
          finishSuccess(pos);
        }
      },
      (geoErr) => {
        if (bestPosition) {
          finishSuccess(bestPosition);
          return;
        }
        if (geoErr.code === 1) {
          finishError(
            'Location permission is blocked in your browser. Allow Location in the address bar, or enter your area and city manually.'
          );
        } else if (geoErr.code === 3) {
          finishError('Location request timed out. Please try again or enter your area and city manually.');
        } else {
          finishError('Could not detect your location. Please enter your area and city manually.');
        }
      },
      { enableHighAccuracy: true, timeout: timeoutMs, maximumAge: 0 }
    );
  });
