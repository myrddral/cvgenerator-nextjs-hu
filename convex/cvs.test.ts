/// <reference types="vite/client" />
import { convexTest } from "convex-test"
import { registerCore, sessionIdentity } from "@convex-dev/auth/test"
import { registerPassword } from "@convex-dev/auth/components/password/test"
import { registerUsername } from "@convex-dev/auth/components/username/test"
import { expect, test } from "vitest"
import { api } from "./_generated/api"
import schema from "./schema"
import { MAX_PICTURE_BYTES } from "./lib/imageLimits"

const modules = import.meta.glob("./**/*.ts")

function setup() {
  const t = convexTest(schema, modules)
  registerCore(t)
  registerPassword(t)
  registerUsername(t)
  return t
}

let userCount = 0

async function signedInUser(t: ReturnType<typeof setup>) {
  const result = await t.mutation(api.auth.signUpWithUsernamePassword, {
    username: `user${++userCount}@example.com`,
    password: "correct horse battery staple",
  })
  if (result.status !== "complete") throw new Error(`sign-up failed: ${JSON.stringify(result)}`)
  return { asUser: t.withIdentity(sessionIdentity(result.tokens)) }
}

test("create requires auth", async () => {
  const t = setup()
  await expect(t.mutation(api.cvs.create, {})).rejects.toThrow()
})

test("create + list roundtrip for the owning user only", async () => {
  const t = setup()
  const { asUser: asOwner } = await signedInUser(t)
  const { asUser: asOther } = await signedInUser(t)

  const cvId = await asOwner.mutation(api.cvs.create, { title: "My Resume" })

  const ownerList = await asOwner.query(api.cvs.list, {})
  expect(ownerList).toMatchObject([{ _id: cvId, title: "My Resume", completedSections: [] }])

  const otherList = await asOther.query(api.cvs.list, {})
  expect(otherList).toEqual([])
})

test("get returns the full doc for the owner and null pictureUrl by default", async () => {
  const t = setup()
  const { asUser } = await signedInUser(t)
  const cvId = await asUser.mutation(api.cvs.create, { title: "My Resume" })

  const cv = await asUser.query(api.cvs.get, { cvId })
  expect(cv).toMatchObject({ _id: cvId, title: "My Resume", pictureUrl: null })
})

test("get throws for a non-owner", async () => {
  const t = setup()
  const { asUser: asOwner } = await signedInUser(t)
  const { asUser: asOther } = await signedInUser(t)
  const cvId = await asOwner.mutation(api.cvs.create, { title: "My Resume" })

  await expect(asOther.query(api.cvs.get, { cvId })).rejects.toThrow()
})

test("setPersonal patches the section and marks it completed", async () => {
  const t = setup()
  const { asUser } = await signedInUser(t)
  const cvId = await asUser.mutation(api.cvs.create, {})

  await asUser.mutation(api.cvs.setPersonal, {
    cvId,
    data: {
      firstName: "Ada",
      middleName: "",
      lastName: "Lovelace",
      phone: "123",
      location: "London",
    },
  })

  const cv = await asUser.query(api.cvs.get, { cvId })
  expect(cv?.personal).toMatchObject({ firstName: "Ada", lastName: "Lovelace" })
  expect(cv?.completedSections).toEqual(["personal"])
})

test("setExperience overwrites the whole array", async () => {
  const t = setup()
  const { asUser } = await signedInUser(t)
  const cvId = await asUser.mutation(api.cvs.create, {})

  await asUser.mutation(api.cvs.setExperience, {
    cvId,
    data: [{ jobTitle: "Engineer", employer: "Acme", description: "Built things", location: "Remote" }],
  })
  await asUser.mutation(api.cvs.setExperience, { cvId, data: [] })

  const cv = await asUser.query(api.cvs.get, { cvId })
  expect(cv?.experience).toEqual([])
})

test("section mutations reject a non-owner", async () => {
  const t = setup()
  const { asUser: asOwner } = await signedInUser(t)
  const { asUser: asOther } = await signedInUser(t)
  const cvId = await asOwner.mutation(api.cvs.create, {})

  await expect(
    asOther.mutation(api.cvs.setSkills, { cvId, data: { occupation: "x", skillsList: "y" } })
  ).rejects.toThrow()
})

test("remove deletes the cv", async () => {
  const t = setup()
  const { asUser } = await signedInUser(t)
  const cvId = await asUser.mutation(api.cvs.create, {})

  await asUser.mutation(api.cvs.remove, { cvId })

  await expect(asUser.query(api.cvs.get, { cvId })).rejects.toThrow()
})

test("setPicture stores the file id and resolves a url", async () => {
  const t = setup()
  const { asUser } = await signedInUser(t)
  const cvId = await asUser.mutation(api.cvs.create, {})

  const uploadUrl = await asUser.mutation(api.cvs.generateUploadUrl, {})
  expect(typeof uploadUrl).toBe("string")

  const storageId = await t.run((ctx) =>
    ctx.storage.store(new Blob(["fake-image-bytes"], { type: "image/png" }))
  )

  const result = await asUser.mutation(api.cvs.setPicture, { cvId, storageId })
  if (!result.ok) throw new Error(`unexpected rejection: ${result.reason}`)
  expect(result.pictureUrl).not.toBeNull()

  const cv = await asUser.query(api.cvs.get, { cvId })
  expect(cv?.pictureUrl).toEqual(result.pictureUrl)
})

test("setPicture refuses a file another user's CV references and keeps the file", async () => {
  const t = setup()
  const { asUser: asOwner } = await signedInUser(t)
  const { asUser: asOther } = await signedInUser(t)
  const ownerCv = await asOwner.mutation(api.cvs.create, {})
  const otherCv = await asOther.mutation(api.cvs.create, {})

  const storageId = await t.run((ctx) => ctx.storage.store(new Blob(["mine"], { type: "image/png" })))
  await asOwner.mutation(api.cvs.setPicture, { cvId: ownerCv, storageId })

  await expect(asOther.mutation(api.cvs.setPicture, { cvId: otherCv, storageId })).rejects.toThrow(
    /already in use/
  )
  await asOther.mutation(api.cvs.remove, { cvId: otherCv })

  expect(await t.run((ctx) => ctx.storage.getUrl(storageId))).not.toBeNull()
  const ownerView = await asOwner.query(api.cvs.get, { cvId: ownerCv })
  expect(ownerView.pictureUrl).not.toBeNull()
})

test("setPicture refuses reusing one file on two of the caller's own CVs", async () => {
  const t = setup()
  const { asUser } = await signedInUser(t)
  const firstCv = await asUser.mutation(api.cvs.create, {})
  const secondCv = await asUser.mutation(api.cvs.create, {})

  const storageId = await t.run((ctx) => ctx.storage.store(new Blob(["pic"], { type: "image/png" })))
  await asUser.mutation(api.cvs.setPicture, { cvId: firstCv, storageId })

  await expect(asUser.mutation(api.cvs.setPicture, { cvId: secondCv, storageId })).rejects.toThrow(
    /already in use/
  )
})

test("setPicture is idempotent for the file the CV already has", async () => {
  const t = setup()
  const { asUser } = await signedInUser(t)
  const cvId = await asUser.mutation(api.cvs.create, {})

  const storageId = await t.run((ctx) => ctx.storage.store(new Blob(["pic"], { type: "image/png" })))
  await asUser.mutation(api.cvs.setPicture, { cvId, storageId })
  const again = await asUser.mutation(api.cvs.setPicture, { cvId, storageId })

  expect(again.ok).toBe(true)
  expect(await t.run((ctx) => ctx.storage.getUrl(storageId))).not.toBeNull()
})

test("setPicture rejects and deletes an oversized file, keeping the current picture", async () => {
  const t = setup()
  const { asUser } = await signedInUser(t)
  const cvId = await asUser.mutation(api.cvs.create, {})

  const currentId = await t.run((ctx) => ctx.storage.store(new Blob(["ok"], { type: "image/png" })))
  await asUser.mutation(api.cvs.setPicture, { cvId, storageId: currentId })

  const bigId = await t.run((ctx) =>
    ctx.storage.store(new Blob([new Uint8Array(MAX_PICTURE_BYTES + 1)], { type: "image/png" }))
  )
  const result = await asUser.mutation(api.cvs.setPicture, { cvId, storageId: bigId })

  expect(result).toEqual({ ok: false, reason: "TOO_LARGE" })
  expect(await t.run((ctx) => ctx.storage.getUrl(bigId))).toBeNull()
  expect(await t.run((ctx) => ctx.storage.getUrl(currentId))).not.toBeNull()
})

test("setPicture rejects and deletes a file with a disallowed content type", async () => {
  const t = setup()
  const { asUser } = await signedInUser(t)
  const cvId = await asUser.mutation(api.cvs.create, {})

  const webpId = await t.run((ctx) => ctx.storage.store(new Blob(["webp"], { type: "image/webp" })))
  const result = await asUser.mutation(api.cvs.setPicture, { cvId, storageId: webpId })

  expect(result).toEqual({ ok: false, reason: "INVALID_TYPE" })
  expect(await t.run((ctx) => ctx.storage.getUrl(webpId))).toBeNull()
  const cv = await asUser.query(api.cvs.get, { cvId })
  expect(cv.pictureUrl).toBeNull()
})

test("setPicture deletes the previous file when replaced", async () => {
  const t = setup()
  const { asUser } = await signedInUser(t)
  const cvId = await asUser.mutation(api.cvs.create, {})

  const firstId = await t.run((ctx) => ctx.storage.store(new Blob(["one"], { type: "image/png" })))
  await asUser.mutation(api.cvs.setPicture, { cvId, storageId: firstId })

  const secondId = await t.run((ctx) => ctx.storage.store(new Blob(["two"], { type: "image/png" })))
  await asUser.mutation(api.cvs.setPicture, { cvId, storageId: secondId })

  const firstStillThere = await t.run((ctx) => ctx.storage.getUrl(firstId))
  expect(firstStillThere).toBeNull()
})
