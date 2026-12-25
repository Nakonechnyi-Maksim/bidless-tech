import { create } from "zustand";

interface PresenceStore {
  online: number;
  sockets: number;
  setOnline: (data: { users: number; sockets?: number }) => void;
}

export const usePresenceStore = create<PresenceStore>((set) => ({
  online: 0,
  sockets: 0,
  setOnline: (data) => set({ online: data.users, sockets: data.sockets }),
}));

export const usePresence = () => {
  const { online, sockets, setOnline } = usePresenceStore();

  return {
    online,
    sockets,
    setOnline,
  };
};
