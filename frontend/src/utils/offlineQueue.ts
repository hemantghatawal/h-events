const KEY = "offline_scans";

export const getQueue = () => {
  const data = localStorage.getItem(KEY);
  return data ? JSON.parse(data) : [];
};

export const saveQueue = (queue: any[]) => {
  localStorage.setItem(KEY, JSON.stringify(queue));
};

export const addToQueue = (scan: any) => {
  const queue = getQueue();
  queue.push(scan);
  saveQueue(queue);
};

export const clearQueue = () => {
  localStorage.removeItem(KEY);
};