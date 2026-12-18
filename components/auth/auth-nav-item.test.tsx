import { describe, expect, test, mock } from "bun:test"
import userEvent from "@testing-library/user-event"
import { render, screen } from "../../test-utils"
import { useCvDataStore } from "@/providers/cv-data-store-provider"

const signOut = mock(() => Promise.resolve())
const push = mock()

void mock.module("@convex-dev/auth/react", () => ({ useAuthActions: () => ({ signOut }) }))
void mock.module("convex/react", () => ({
  useConvexAuth: () => ({ isLoading: false, isAuthenticated: true }),
}))
void mock.module("@/i18n/navigation", () => ({
  useRouter: () => ({ push }),
  Link: ({ children }: { children: React.ReactNode }) => children,
}))

import { AuthNavItem } from "./auth-nav-item"

function FirstNameProbe() {
  const firstName = useCvDataStore((state) => state.personal.firstName)
  return <span data-testid="first-name">{firstName}</span>
}

describe("AuthNavItem", () => {
  test("sign-out clears the previous user's CV from memory and sessionStorage", async () => {
    render(
      <>
        <AuthNavItem />
        <FirstNameProbe />
      </>,
      { initialState: { personal: { firstName: "Alice" } as never } }
    )
    expect(screen.getByTestId("first-name").textContent).toBe("Alice")
    expect(sessionStorage.getItem("cv-data-store")).toContain("Alice")

    await userEvent.click(screen.getByRole("button", { name: "Sign out" }))

    expect(signOut).toHaveBeenCalled()
    expect(screen.getByTestId("first-name").textContent).toBe("")
    expect(sessionStorage.getItem("cv-data-store")).toBeNull()
    expect(push).toHaveBeenCalledWith("/")
  })
})
