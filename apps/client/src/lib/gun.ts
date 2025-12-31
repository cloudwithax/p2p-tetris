import Gun from "gun";

const RELAY_URL = `http://${window.location.hostname}:3001/gun`;

export const gun = Gun({
  peers: [RELAY_URL],
});

export const getGameRoom = (roomId: string) =>
  gun.get("p2p-tetris").get("rooms").get(roomId);
