import { PermissionKey, PermissionState } from "./Permission";

// Port : lecture / demande des permissions auprès du système d'exploitation.
export interface PermissionGateway {
  get(key: PermissionKey): Promise<PermissionState>;
  request(key: PermissionKey): Promise<PermissionState>;
}
