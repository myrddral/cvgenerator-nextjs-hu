import { api } from "@/convex/_generated/api"
import type { Id } from "@/convex/_generated/dataModel"
import type { FunctionArgs, FunctionReference } from "convex/server"
import type { CvDataState, Employment, Personal, School, SectionName } from "@/lib/stores/cv-data-store.types"

export function toEpoch(date: Date | undefined): number | undefined {
  return date ? date.getTime() : undefined
}

export function fromEpoch(epoch: number | undefined): Date | undefined {
  return epoch !== undefined ? new Date(epoch) : undefined
}

type ServerPersonal = Omit<Personal, "picture" | "birthDate"> & { birthDate?: number }

export function serializePersonal(personal: Personal): ServerPersonal {
  const { picture: _picture, birthDate, ...rest } = personal
  return { ...rest, birthDate: toEpoch(birthDate) }
}

export function deserializePersonal(data: ServerPersonal | undefined, pictureUrl: string | null): Personal {
  return {
    firstName: data?.firstName ?? "",
    middleName: data?.middleName ?? "",
    lastName: data?.lastName ?? "",
    email: data?.email ?? "",
    phone: data?.phone ?? "",
    location: data?.location ?? "",
    birthDate: fromEpoch(data?.birthDate) as Date,
    picture: pictureUrl ?? "",
  }
}

type ServerExperience = Omit<Employment, "startDate" | "endDate"> & {
  startDate?: number
  endDate?: number
}

export function serializeExperienceList(list: Employment[]): ServerExperience[] {
  return list.map(({ startDate, endDate, ...rest }) => ({
    ...rest,
    startDate: toEpoch(startDate),
    endDate: toEpoch(endDate),
  }))
}

export function deserializeExperienceList(list: ServerExperience[] | undefined): Employment[] {
  return (list ?? []).map((item) => ({
    ...item,
    startDate: fromEpoch(item.startDate) as Date,
    endDate: fromEpoch(item.endDate) as Date,
  }))
}

type ServerEducation = Omit<School, "startDate" | "endDate"> & { startDate?: number; endDate?: number }

export function serializeEducationList(list: School[]): ServerEducation[] {
  return list.map(({ startDate, endDate, ...rest }) => ({
    ...rest,
    startDate: toEpoch(startDate),
    endDate: toEpoch(endDate),
  }))
}

export function deserializeEducationList(list: ServerEducation[] | undefined): School[] {
  return (list ?? []).map((item) => ({
    ...item,
    startDate: fromEpoch(item.startDate) as Date,
    endDate: fromEpoch(item.endDate) as Date,
  }))
}

const sectionMutations = {
  personal: api.cvs.setPersonal,
  links: api.cvs.setLinks,
  skills: api.cvs.setSkills,
  experience: api.cvs.setExperience,
  education: api.cvs.setEducation,
  languages: api.cvs.setLanguages,
  interests: api.cvs.setInterests,
} as const satisfies Record<SectionName, FunctionReference<"mutation">>

export type SectionMutationRef<S extends SectionName> = (typeof sectionMutations)[S]

/** Server-side payload (`data` argument) accepted by a section's autosave mutation. */
export type SectionPayload<S extends SectionName> = FunctionArgs<SectionMutationRef<S>>["data"]

/** Autosave callable for any section; the per-section mutation types collapse to this union-wide shape. */
export type SaveSection = (args: { cvId: Id<"cvs">; data: SectionPayload<SectionName> }) => Promise<null>

/** Maps a wizard section to its autosave mutation reference. */
export function getSectionMutationRef<S extends SectionName>(section: S): SectionMutationRef<S> {
  return sectionMutations[section]
}

/** Converts a section's client state (Dates, picture) into the payload its mutation expects. */
export function serializeForSection<S extends SectionName>(
  section: S,
  value: CvDataState[S]
): SectionPayload<S> {
  // TS cannot correlate the generic `S` with the narrowed branches, hence the casts.
  if (section === "personal") return serializePersonal(value as Personal) as SectionPayload<S>
  if (section === "experience") return serializeExperienceList(value as Employment[]) as SectionPayload<S>
  if (section === "education") return serializeEducationList(value as School[]) as SectionPayload<S>
  return value as SectionPayload<S>
}
