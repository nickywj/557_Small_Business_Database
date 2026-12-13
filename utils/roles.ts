import type { User } from "../types/auth";

// Managers and owners have the same access.
export function isManager(user: User | null | undefined): boolean {
    return user?.role === "manager" || user?.role === "owner";
}
