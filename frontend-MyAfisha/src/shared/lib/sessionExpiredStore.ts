type Listener = () => void;

let listeners: Listener[] = [];
let isExpired = false;

export const sessionExpiredStore = {
  getIsExpired: () => isExpired,
  setExpired: () => {
    isExpired = true;
    listeners.forEach((cb) => cb());
  },
  reset: () => {
    isExpired = false;
    listeners.forEach((cb) => cb());
  },
  subscribe: (cb: Listener) => {
    listeners.push(cb);
    return () => {
      listeners = listeners.filter((l) => l !== cb);
    };
  }
};
