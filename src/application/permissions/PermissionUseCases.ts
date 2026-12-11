import {
  AppPermissions,
  canRequest,
  PERMISSION_ORDER,
  PermissionKey,
  PermissionState,
} from "@/domain/permissions/Permission";
import { PermissionGateway } from "@/domain/permissions/PermissionGateway";

export class GetPermissions {
  constructor(private readonly permissions: PermissionGateway) {}

  async execute(): Promise<AppPermissions> {
    const [location, background, notifications] = await Promise.all(
      PERMISSION_ORDER.map((key) => this.permissions.get(key)),
    );
    return { location, background, notifications };
  }
}

export class RequestMissingPermissions {
  constructor(
    private readonly permissions: PermissionGateway,
    private readonly getPermissions: GetPermissions,
  ) {}

  async execute(): Promise<AppPermissions> {
    const current: Record<PermissionKey, PermissionState> = {
      ...(await this.getPermissions.execute()),
    };
    for (const key of PERMISSION_ORDER) {
      if (canRequest(key, current)) {
        current[key] = await this.permissions.request(key);
      }
    }
    return current;
  }
}

export class GetPermission {
  constructor(private readonly permissions: PermissionGateway) {}

  execute(key: PermissionKey): Promise<PermissionState> {
    return this.permissions.get(key);
  }
}

export class RequestPermission {
  constructor(private readonly permissions: PermissionGateway) {}

  execute(key: PermissionKey): Promise<PermissionState> {
    return this.permissions.request(key);
  }
}
