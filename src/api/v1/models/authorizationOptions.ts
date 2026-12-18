export interface AuthorizationOptions {
    hasRole: Array<"admin" | "organizer" | "student">;
    allowSameUser?: boolean;
}
