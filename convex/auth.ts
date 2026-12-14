import { components, internal } from "./_generated/api"
import { setupConvexAuth } from "@convex-dev/auth/server"
import { setupUsernamePassword } from "@convex-dev/auth/methods/username-password/server"

const auth = setupConvexAuth({ component: components.auth })
export const { signOut, refreshSession, isAuthenticated } = auth

// The user's email address is used as the username.
export const { signUpWithUsernamePassword, signInWithUsernamePassword, changePassword } =
  setupUsernamePassword(auth, {
    component: components.authPassword,
    usernameComponent: components.authUsername,
  }).attachUserCallbacks({ createUser: internal.users.createUser })
