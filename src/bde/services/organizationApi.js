/**
 * Organization API facade.
 * Lead Service owns organization data for this CRM flow.
 */

import {
  createOrganization as createLeadOrganization,
  getAllOrganizations as getLeadOrganizations,
  getOrganizationById as getLeadOrganizationById,
  searchOrganizations as searchLeadOrganizations,
  updateOrganization as updateLeadOrganization,
} from "./leadApi";

const unwrap = (res) => {
  if (Array.isArray(res)) return res;
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.organizations)) return res.organizations;
  return res?.data ?? res;
};

export const searchOrganizations = async (query) => unwrap(await searchLeadOrganizations(query));

export const getAllOrganizations = async () => unwrap(await getLeadOrganizations());

export const createOrganization = async (payload) => createLeadOrganization(payload);

export const getOrganizationById = async (id) => unwrap(await getLeadOrganizationById(id));

export const updateOrganization = async (id, payload) => updateLeadOrganization(id, payload);

export const checkOrgDuplicate = async (name, gst = "") => {
  const orgs = await searchOrganizations(name);
  const normalizedName = String(name || "").trim().toLowerCase();
  const normalizedGst = String(gst || "").trim().toLowerCase();
  const matches = (Array.isArray(orgs) ? orgs : []).filter((org) => {
    const orgName = String(org.organizationName || org.orgName || org.name || "").trim().toLowerCase();
    const orgGst = String(org.gst || "").trim().toLowerCase();
    return orgName === normalizedName || (normalizedGst && orgGst === normalizedGst);
  });
  return { status: "SUCCESS", data: matches, duplicate: matches.length > 0 };
};
