let sessionExpiredHandler = null;
let sessionExpired = false;

export function setSessionExpiredHandler(handler) {
  sessionExpiredHandler = handler;
}

export function resetSessionExpiry() {
  sessionExpired = false;
}

export function expireSession() {
  if (sessionExpired) {
    return false;
  }

  sessionExpired = true;
  sessionExpiredHandler?.();
  return true;
}

export function isSessionExpired() {
  return sessionExpired;
}
