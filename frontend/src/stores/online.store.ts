import { create } from "zustand";

interface OnlineStore {
  online: number;
  sockets: number;
  setOnline: (data: { users: number; sockets?: number }) => void;
}

export const useOnlineStore = create<OnlineStore>((set) => ({
  online: 0,
  sockets: 0,
  setOnline: (data) => set({ online: data.users, sockets: data.sockets }),
}));

export const useOnline = () => {
  const { online, sockets, setOnline } = useOnlineStore();

  return {
    online,
    sockets,
    setOnline,
  };
};
