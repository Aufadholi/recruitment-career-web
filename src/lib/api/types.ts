import type { components, paths } from "./schema";

export type ApplicantProfile =
  paths["/api/v1/portal/me"]["get"]["responses"][200]["content"]["application/json"];

export type ApplicantFileItem = components["schemas"]["ApplicantFileItem"];

export type RegisterPayload = NonNullable<
  paths["/api/v1/portal/auth/register"]["post"]["requestBody"]
>["content"]["application/json"];

export type LoginPayload = NonNullable<
  paths["/api/v1/portal/auth/login"]["post"]["requestBody"]
>["content"]["application/json"];

export type UpdateProfilePayload = NonNullable<
  paths["/api/v1/portal/profile"]["put"]["requestBody"]
>["content"]["application/json"];

export type FamilyMemberInput = components["schemas"]["FamilyMemberInput"];
export type ExperienceInput = components["schemas"]["ExperienceInput"];
export type EducationInput = components["schemas"]["EducationInput"];

export type PublicJobItem = components["schemas"]["PublicJobPostingItem"];
export type PublicJobDetail = components["schemas"]["PublicJobPostingDetail"];
export type PublicJobListResponse =
  components["schemas"]["PaginatedBodyPublicJobPostingItem"];
export type PublicJobsQuery = NonNullable<
  paths["/api/v1/public/jobs"]["get"]["parameters"]["query"]
>;

export type PublicEmploymentTypesResponse =
  paths["/api/v1/public/employment-types"]["get"]["responses"][200]["content"]["application/json"];

export type RegionItem = components["schemas"]["RegionItem"];
export type RegionListResponse = components["schemas"]["RegionListBody"];

export type PortalApplicationsQuery = NonNullable<
  paths["/api/v1/portal/applications"]["get"]["parameters"]["query"]
>;
export type PortalApplicationListResponse =
  paths["/api/v1/portal/applications"]["get"]["responses"][200]["content"]["application/json"];
export type PortalApplicationItem =
  components["schemas"]["PortalApplicationItem"];
export type PortalApplicationDetail =
  paths["/api/v1/portal/applications/{id}"]["get"]["responses"][200]["content"]["application/json"];
export type WithdrawApplicationPayload = NonNullable<
  paths["/api/v1/portal/applications/{id}/withdraw"]["post"]["requestBody"]
>["content"]["application/json"];