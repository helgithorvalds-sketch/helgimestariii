import { supabase } from "@/integrations/supabase/client";
import { Company, CompanyStage, ChecklistItem, ContactPerson, PreviewSubStatus, FinishedSubStatus, PaidSubStatus } from "@/types";

// Convert DB row to Company type
function rowToCompany(row: any): Company {
  return {
    id: row.id,
    name: row.name,
    owner: row.owner,
    companyId: row.company_id,
    logoUrl: row.logo_url,
    websiteUrl: row.website_url,
    finnaUrl: row.finna_url,
    phone: row.phone,
    email: row.email,
    address: row.address || undefined,
    industry: row.industry || undefined,
    leadSource: row.lead_source || undefined,
    facebookUrl: row.facebook_url || undefined,
    jaUrl: row.ja_url || undefined,
    googleUrl: row.google_url || undefined,
    category: row.category || undefined,
    registeredDate: row.registered_date || undefined,
    pitch: row.pitch || undefined,
    rejected: row.rejected ?? false,
    rejectedAt: row.rejected_at || undefined,
    lastCallOutcome: row.last_call_outcome || undefined,
    stage: row.stage as CompanyStage,
    previewSubStatus: row.preview_sub_status,
    finishedSubStatus: row.finished_sub_status,
    paidSubStatus: row.paid_sub_status,
    estimatedPrice: row.estimated_price,
    customPrice: row.custom_price,
    checklist: (row.checklist || []) as ChecklistItem[],
    contacts: (row.contacts || []) as ContactPerson[],
    notes: row.notes,
    personalityDescription: row.personality_description,
    previewSent: row.preview_sent,
    projectedEarnings: row.projected_earnings,
    amountPaid: row.amount_paid,
    paidDate: row.paid_date,
    monthlyPaymentAmount: row.monthly_payment_amount,
    monthlyPaymentStartDate: row.monthly_payment_start_date,
    monthlyPaymentActive: row.monthly_payment_active ?? false,
    nextCallAt: row.next_call_at,
    specialOffer: row.special_offer ?? false,
    isDone: row.is_done ?? false,
    chosenV2: row.chosen_v2 ?? false,
    registeredInSvif: row.registered_in_svif ?? false,
    createdAt: row.created_at,
  };
}

// Convert Company to DB row format
function companyToRow(company: Omit<Company, "id" | "createdAt">) {
  return {
    name: company.name,
    owner: company.owner,
    company_id: company.companyId,
    logo_url: company.logoUrl || null,
    website_url: company.websiteUrl || null,
    finna_url: company.finnaUrl || null,
    phone: company.phone || null,
    email: company.email || null,
    address: company.address || null,
    industry: company.industry || null,
    lead_source: company.leadSource || null,
    facebook_url: company.facebookUrl || null,
    ja_url: company.jaUrl || null,
    google_url: company.googleUrl || null,
    category: company.category || null,
    registered_date: company.registeredDate || null,
    pitch: company.pitch || null,
    rejected: company.rejected ?? false,
    rejected_at: company.rejectedAt || null,
    last_call_outcome: company.lastCallOutcome || null,
    stage: company.stage,
    preview_sub_status: company.previewSubStatus || null,
    finished_sub_status: company.finishedSubStatus || null,
    paid_sub_status: company.paidSubStatus || null,
    estimated_price: company.estimatedPrice,
    custom_price: company.customPrice || null,
    checklist: company.checklist as any,
    contacts: company.contacts as any,
    notes: company.notes,
    personality_description: company.personalityDescription,
    preview_sent: company.previewSent,
    projected_earnings: company.projectedEarnings,
    amount_paid: company.amountPaid || null,
    paid_date: company.paidDate || null,
    monthly_payment_amount: company.monthlyPaymentAmount || null,
    monthly_payment_start_date: company.monthlyPaymentStartDate || null,
    monthly_payment_active: company.monthlyPaymentActive ?? false,
    next_call_at: company.nextCallAt || null,
    special_offer: company.specialOffer ?? false,
    is_done: company.isDone ?? false,
    chosen_v2: company.chosenV2 ?? false,
    registered_in_svif: company.registeredInSvif ?? false,
  };
}

export async function fetchCompanies(): Promise<Company[]> {
  const PAGE = 1000;
  const rows: any[] = [];
  for (let from = 0; ; from += PAGE) {
    // Raðirnar í „Svif foreldrar“ (lead_source = foreldrabok, og svörin við foreldrabæklingnum með
    // lead_source = foreldrabok_svar) hafa sína eigin síðu og eru ekki hlaðnar hér,
    // svo aðrar síður verði ekki hægari og talningar (t.d. á Leads) breytist ekki.
    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .or("lead_source.is.null,lead_source.not.in.(foreldrabok,foreldrabok_svar)")
      .order("created_at", { ascending: true })
      .range(from, from + PAGE - 1);

    if (error) {
      console.error("Error fetching companies:", error);
      return rows.map(rowToCompany);
    }
    rows.push(...(data || []));
    if (!data || data.length < PAGE) break;
  }
  return rows.map(rowToCompany);
}

/** Sækir öll fyrirtæki með tiltekið lead_source (t.d. svörin við foreldrabæklingnum). */
export async function fetchCompaniesBySource(source: string): Promise<Company[]> {
  const PAGE = 1000;
  const rows: any[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .eq("lead_source", source)
      .order("created_at", { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) {
      console.error("Error fetching companies by source:", error);
      break;
    }
    rows.push(...(data || []));
    if (!data || data.length < PAGE) break;
  }
  return rows.map(rowToCompany);
}

export async function addCompany(company: Omit<Company, "id" | "createdAt">): Promise<Company | null> {
  const { data, error } = await supabase
    .from("companies")
    .insert(companyToRow(company))
    .select()
    .single();

  if (error) {
    console.error("Error adding company:", error);
    return null;
  }
  return rowToCompany(data);
}

/** Vistar mörg fyrirtæki í einu. Skilar þeim sem voru vistuð, eða null ef innsetningin brást. */
export async function addCompanies(companies: Omit<Company, "id" | "createdAt">[]): Promise<Company[] | null> {
  if (companies.length === 0) return [];
  const { data, error } = await supabase
    .from("companies")
    .insert(companies.map(companyToRow))
    .select();

  if (error) {
    console.error("Error adding companies:", error);
    return null;
  }
  return (data || []).map(rowToCompany);
}

export async function updateCompany(company: Company): Promise<Company | null> {
  const { data, error } = await supabase
    .from("companies")
    .update(companyToRow(company))
    .eq("id", company.id)
    .select()
    .single();

  if (error) {
    console.error("Error updating company:", error);
    return null;
  }
  return rowToCompany(data);
}

export async function deleteCompany(id: string): Promise<boolean> {
  const { error } = await supabase
    .from("companies")
    .delete()
    .eq("id", id);

  if (error) {
    console.error("Error deleting company:", error);
    return false;
  }
  return true;
}

export async function updateCompanyStage(
  id: string, 
  stage: CompanyStage, 
  previewSubStatus?: PreviewSubStatus | null,
  finishedSubStatus?: FinishedSubStatus | null,
  paidSubStatus?: PaidSubStatus | null,
  amountPaid?: number | null
): Promise<boolean> {
  const updateData: any = { stage };
  if (stage === "preview" && previewSubStatus) {
    updateData.preview_sub_status = previewSubStatus;
  } else if (stage !== "preview") {
    updateData.preview_sub_status = null;
  }
  if (stage === "finished" && finishedSubStatus) {
    updateData.finished_sub_status = finishedSubStatus;
  } else if (stage !== "finished") {
    updateData.finished_sub_status = null;
  }
  if (stage === "paid" && paidSubStatus) {
    updateData.paid_sub_status = paidSubStatus;
    if (amountPaid !== undefined && amountPaid !== null) {
      updateData.amount_paid = amountPaid;
    }
  } else if (stage !== "paid") {
    updateData.paid_sub_status = null;
  }
  const { error } = await supabase
    .from("companies")
    .update(updateData)
    .eq("id", id);

  if (error) {
    console.error("Error updating stage:", error);
    return false;
  }
  return true;
}
