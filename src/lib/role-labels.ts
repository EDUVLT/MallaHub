import type { components } from "@/lib/api/schema";

type Role = components["schemas"]["MyProfile"]["role"];
export const ROLE_LABEL: Record<Role, string> = {
  user: "Usuario",
  editor: "Editor de mallas",
  moderator: "Moderación",
  admin: "Admin",
};
