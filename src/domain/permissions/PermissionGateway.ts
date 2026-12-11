import { PermissionKey, PermissionState } from "./Permission";

export interface PermissionGateway {
  get(key: PermissionKey): Promise<PermissionState>;
  request(key: PermissionKey): Promise<PermissionState>;
}
