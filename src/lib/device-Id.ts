import { v4 as uuidv4 } from "uuid";

export function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "";

  const key = "martpos_device_id";
  let deviceId = localStorage.getItem(key);

  if (!deviceId) {
    deviceId = uuidv4();
    localStorage.setItem(key, deviceId);
  }

  return deviceId;
}
