import { createHash } from "node:crypto";

export type OperatorWorkspaceRole = "SELLER" | "OPERATOR";

export function operatorWorkspaceSlug(userId: string, role: OperatorWorkspaceRole) {
  const prefix = role.toLowerCase();
  return `${prefix}-${createHash("sha256").update(userId).digest("hex").slice(0, 32)}`;
}

export function operatorWorkspaceSlugs(userId: string, role: OperatorWorkspaceRole) {
  const prefix = role.toLowerCase();
  return [operatorWorkspaceSlug(userId, role), `${prefix}-${userId}`];
}
