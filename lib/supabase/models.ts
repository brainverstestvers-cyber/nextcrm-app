import Decimal from "decimal.js";
import { SQL } from "./sql";
export { SQL };
export type { Store as CrmStore } from "./store";
export const crm_Enrichment_Status = { PENDING: "PENDING", RUNNING: "RUNNING", COMPLETED: "COMPLETED", FAILED: "FAILED", SKIPPED: "SKIPPED" } as const;
export type crm_Enrichment_Status = keyof typeof crm_Enrichment_Status;
export const crm_AuditLog_Action = { created: "created", updated: "updated", deleted: "deleted", restored: "restored", relation_added: "relation_added", relation_removed: "relation_removed", installed: "installed", uninstalled: "uninstalled", enabled: "enabled", disabled: "disabled", settings_changed: "settings_changed", upgraded: "upgraded", imported: "imported", cancelled: "cancelled" } as const;
export type crm_AuditLog_Action = keyof typeof crm_AuditLog_Action;
export const crm_Approval_Status = { NONE: "NONE", PENDING: "PENDING", APPROVED: "APPROVED", REJECTED: "REJECTED" } as const;
export type crm_Approval_Status = keyof typeof crm_Approval_Status;
export const crm_Opportunity_Status = { ACTIVE: "ACTIVE", INACTIVE: "INACTIVE", PENDING: "PENDING", CLOSED: "CLOSED" } as const;
export type crm_Opportunity_Status = keyof typeof crm_Opportunity_Status;
export const crm_Product_Type = { PRODUCT: "PRODUCT", SERVICE: "SERVICE" } as const;
export type crm_Product_Type = keyof typeof crm_Product_Type;
export const crm_Product_Status = { DRAFT: "DRAFT", ACTIVE: "ACTIVE", ARCHIVED: "ARCHIVED" } as const;
export type crm_Product_Status = keyof typeof crm_Product_Status;
export const crm_Product_Source = { CRM: "CRM", EXTERNAL: "EXTERNAL" } as const;
export type crm_Product_Source = keyof typeof crm_Product_Source;
export const crm_Billing_Period = { MONTHLY: "MONTHLY", QUARTERLY: "QUARTERLY", ANNUALLY: "ANNUALLY", ONE_TIME: "ONE_TIME" } as const;
export type crm_Billing_Period = keyof typeof crm_Billing_Period;
export const crm_AccountProduct_Status = { ACTIVE: "ACTIVE", EXPIRED: "EXPIRED", CANCELLED: "CANCELLED", PENDING: "PENDING" } as const;
export type crm_AccountProduct_Status = keyof typeof crm_AccountProduct_Status;
export const crm_Discount_Type = { PERCENTAGE: "PERCENTAGE", FIXED: "FIXED" } as const;
export type crm_Discount_Type = keyof typeof crm_Discount_Type;
export const crm_Contracts_Status = { NOTSTARTED: "NOTSTARTED", INPROGRESS: "INPROGRESS", SIGNED: "SIGNED" } as const;
export type crm_Contracts_Status = keyof typeof crm_Contracts_Status;
export const ExchangeRateSource = { MANUAL: "MANUAL", ECB: "ECB" } as const;
export type ExchangeRateSource = keyof typeof ExchangeRateSource;
export const crm_Activity_Type = { call: "call", meeting: "meeting", note: "note", email: "email", visit: "visit" } as const;
export type crm_Activity_Type = keyof typeof crm_Activity_Type;
export const crm_Activity_Status = { scheduled: "scheduled", completed: "completed", cancelled: "cancelled" } as const;
export type crm_Activity_Status = keyof typeof crm_Activity_Status;
export const DocumentSystemType = { RECEIPT: "RECEIPT", CONTRACT: "CONTRACT", OFFER: "OFFER", OTHER: "OTHER" } as const;
export type DocumentSystemType = keyof typeof DocumentSystemType;
export const DocumentProcessingStatus = { PENDING: "PENDING", PROCESSING: "PROCESSING", READY: "READY", FAILED: "FAILED" } as const;
export type DocumentProcessingStatus = keyof typeof DocumentProcessingStatus;
export const taskStatus = { ACTIVE: "ACTIVE", PENDING: "PENDING", COMPLETE: "COMPLETE" } as const;
export type taskStatus = keyof typeof taskStatus;
export const ActiveStatus = { ACTIVE: "ACTIVE", INACTIVE: "INACTIVE", PENDING: "PENDING" } as const;
export type ActiveStatus = keyof typeof ActiveStatus;
export const AppRole = { user: "user", manager: "manager", admin: "admin", partner: "partner" } as const;
export type AppRole = keyof typeof AppRole;
export const Language = { cz: "cz", en: "en", de: "de", uk: "uk", nb: "nb", ar: "ar", sv: "sv" } as const;
export type Language = keyof typeof Language;
export const ApiKeyScope = { SYSTEM: "SYSTEM", USER: "USER" } as const;
export type ApiKeyScope = keyof typeof ApiKeyScope;
export const ApiKeyProvider = { OPENAI: "OPENAI", FIRECRAWL: "FIRECRAWL", ANTHROPIC: "ANTHROPIC", GROQ: "GROQ" } as const;
export type ApiKeyProvider = keyof typeof ApiKeyProvider;
export const EmailFolder = { INBOX: "INBOX", SENT: "SENT" } as const;
export type EmailFolder = keyof typeof EmailFolder;
export const CalendarProvider = { google: "google" } as const;
export type CalendarProvider = keyof typeof CalendarProvider;
export const Invoice_Status = { DRAFT: "DRAFT", ISSUED: "ISSUED", SENT: "SENT", PARTIALLY_PAID: "PARTIALLY_PAID", PAID: "PAID", OVERDUE: "OVERDUE", CANCELLED: "CANCELLED", DISPUTED: "DISPUTED", REFUNDED: "REFUNDED", WRITTEN_OFF: "WRITTEN_OFF" } as const;
export type Invoice_Status = keyof typeof Invoice_Status;
export const Invoice_Type = { INVOICE: "INVOICE", CREDIT_NOTE: "CREDIT_NOTE", PROFORMA: "PROFORMA" } as const;
export type Invoice_Type = keyof typeof Invoice_Type;
export const PluginStatus = { ENABLED: "ENABLED", DISABLED: "DISABLED" } as const;
export type PluginStatus = keyof typeof PluginStatus;
export const crm_PriceList_Source = { CRM: "CRM", EXTERNAL: "EXTERNAL" } as const;
export type crm_PriceList_Source = keyof typeof crm_PriceList_Source;
export const crm_PriceRule_Target = { ALL: "ALL", CATEGORY: "CATEGORY", PRODUCT: "PRODUCT" } as const;
export type crm_PriceRule_Target = keyof typeof crm_PriceRule_Target;
export const crm_PriceRule_Compute = { FIXED: "FIXED", PERCENTAGE: "PERCENTAGE", FORMULA: "FORMULA" } as const;
export type crm_PriceRule_Compute = keyof typeof crm_PriceRule_Compute;
export const crm_PriceRule_Base = { LIST_PRICE: "LIST_PRICE", COST: "COST", PRICE_LIST: "PRICE_LIST" } as const;
export type crm_PriceRule_Base = keyof typeof crm_PriceRule_Base;
export const crm_Order_Status = { DRAFT: "DRAFT", PENDING_APPROVAL: "PENDING_APPROVAL", READY: "READY", SENT: "SENT", CONFIRMED: "CONFIRMED", DELIVERED: "DELIVERED", INVOICED: "INVOICED", PAID: "PAID", CANCELLED: "CANCELLED", SYNC_FAILED: "SYNC_FAILED" } as const;
export type crm_Order_Status = keyof typeof crm_Order_Status;
export const crm_Order_Source = { CRM: "CRM", EXTERNAL: "EXTERNAL" } as const;
export type crm_Order_Source = keyof typeof crm_Order_Source;
export const NumberSeries_Reset = { YEARLY: "YEARLY", NEVER: "NEVER" } as const;
export type NumberSeries_Reset = keyof typeof NumberSeries_Reset;
export type crm_Accounts = { id: string; v: number; createdAt: Date; createdBy: string | null; updatedAt: Date | null; updatedBy: string | null; annual_revenue: string | null; assigned_to: string | null; billing_city: string | null; billing_country: string | null; billing_postal_code: string | null; billing_state: string | null; billing_street: string | null; company_id: string | null; description: string | null; email: string | null; employees: string | null; fax: string | null; industry: string | null; member_of: string | null; name: string; office_phone: string | null; shipping_city: string | null; shipping_country: string | null; shipping_postal_code: string | null; shipping_state: string | null; shipping_street: string | null; status: string | null; case_study_candidate: boolean; case_study_approved: boolean; type: string | null; vat: string | null; website: string | null; external_ref: string | null; deletedAt: Date | null; deletedBy: string | null; partnerUserId: string | null; pricelist_id: string | null }
export type crm_Leads = { id: string; v: number; createdAt: Date | null; createdBy: string | null; updatedAt: Date | null; updatedBy: string | null; firstName: string | null; lastName: string; company: string | null; jobTitle: string | null; email: string | null; phone: string | null; description: string | null; lead_source_id: string | null; lead_status_id: string | null; lead_type_id: string | null; refered_by: string | null; campaign: string | null; assigned_to: string | null; accountsIDs: string | null; deletedAt: Date | null; deletedBy: string | null }
export type crm_Contact_Enrichment = { id: string; contactId: string; status: crm_Enrichment_Status; fields: string[]; result: SQL.JsonValue | null; error: string | null; triggeredBy: string | null; createdAt: Date; updatedAt: Date }
export type crm_Target_Enrichment = { id: string; targetId: string; status: crm_Enrichment_Status; fields: string[]; result: SQL.JsonValue | null; error: string | null; triggeredBy: string | null; createdAt: Date; updatedAt: Date }
export type crm_Target_Contact = { id: string; targetId: string; contactId: string | null; name: string | null; email: string | null; title: string | null; phone: string | null; linkedinUrl: string | null; source: string; enrichStatus: crm_Enrichment_Status; enrichedAt: Date | null; createdAt: Date; updatedAt: Date }
export type crm_Opportunities = { id: string; v: number; account: string | null; assigned_to: string | null; budget: Decimal; campaign: string | null; close_date: Date | null; delivery_deadline: Date | null; stage_entered_at: Date | null; approval_status: crm_Approval_Status; approval_requested_at: Date | null; approval_note: string | null; approved_by: string | null; approved_at: Date | null; contact: string | null; createdBy: string | null; created_on: Date | null; createdAt: Date; last_activity: Date | null; updatedAt: Date | null; updatedBy: string | null; last_activity_by: string | null; currency: string | null; snapshot_rate: Decimal | null; description: string | null; expected_revenue: Decimal; name: string | null; next_step: string | null; sales_stage: string | null; type: string | null; status: crm_Opportunity_Status | null; deletedAt: Date | null; deletedBy: string | null }
export type crm_campaigns = { id: string; v: number; name: string; description: string | null; status: string | null; template_id: string | null; from_name: string | null; reply_to: string | null; scheduled_at: Date | null; sent_at: Date | null; created_by: string | null; created_on: Date | null; updatedAt: Date | null; deletedAt: Date | null; deletedBy: string | null }
export type crm_campaign_templates = { id: string; name: string; description: string | null; subject_default: string | null; content_html: string; content_json: SQL.JsonValue; created_by: string | null; created_on: Date | null; updatedAt: Date | null; deletedAt: Date | null; deletedBy: string | null }
export type crm_campaign_steps = { id: string; campaign_id: string; order: number; template_id: string; subject: string; delay_days: number; send_to: string; scheduled_at: Date | null; sent_at: Date | null }
export type CampaignToTargetLists = { campaign_id: string; target_list_id: string }
export type crm_campaign_sends = { id: string; campaign_id: string; step_id: string; target_id: string; email: string; status: string; resend_message_id: string | null; unsubscribe_token: string; opened_at: Date | null; clicked_at: Date | null; unsubscribed_at: Date | null; error_message: string | null; sent_at: Date | null }
export type crm_Opportunities_Sales_Stages = { id: string; v: number; name: string; probability: number | null; order: number | null; stage_kind: string | null }
export type crm_FunnelSettings = { id: string; kill_after_days: number; recycle_after_days: number; cadence_touch1_business_days: number; cadence_touch2_offset_days: number; cadence_touch3_offset_days: number; cadence_touch4_offset_days: number; cadence_touch5_offset_days: number; care_checkin_days: number; care_referral_days: number; care_quarter_interval_days: number; care_quarter_count: number; renewal_window_days: number; updatedAt: Date | null; updatedBy: string | null }
export type crm_Opportunities_Type = { id: string; v: number; name: string; order: number | null }
export type crm_Contact_Types = { id: string; v: number; name: string }
export type crm_Lead_Sources = { id: string; v: number; name: string }
export type crm_Lead_Statuses = { id: string; v: number; name: string }
export type crm_Lead_Types = { id: string; v: number; name: string }
export type crm_Contacts = { id: string; v: number; account: string | null; assigned_to: string | null; birthday: string | null; createdBy: string | null; created_on: Date | null; cratedAt: Date | null; last_activity: Date | null; updatedAt: Date | null; updatedBy: string | null; last_activity_by: string | null; description: string | null; email: string | null; personal_email: string | null; first_name: string | null; last_name: string; office_phone: string | null; mobile_phone: string | null; website: string | null; position: string | null; status: boolean; social_twitter: string | null; social_facebook: string | null; social_linkedin: string | null; social_skype: string | null; social_instagram: string | null; social_youtube: string | null; social_tiktok: string | null; contact_type_id: string | null; tags: string[]; notes: string[]; accountsIDs: string | null; deletedAt: Date | null; deletedBy: string | null }
export type crm_Contracts = { id: string; v: number; title: string; value: Decimal; startDate: Date | null; endDate: Date | null; renewalReminderDate: Date | null; customerSignedDate: Date | null; companySignedDate: Date | null; description: string | null; account: string | null; assigned_to: string | null; createdAt: Date | null; createdBy: string | null; updatedAt: Date | null; updatedBy: string | null; status: crm_Contracts_Status; type: string | null; currency: string | null; snapshot_rate: Decimal | null; deletedAt: Date | null; deletedBy: string | null }
export type Currency = { code: string; name: string; symbol: string; isEnabled: boolean; isDefault: boolean; createdAt: Date; updatedAt: Date }
export type ExchangeRate = { id: string; fromCurrency: string; toCurrency: string; rate: Decimal; source: ExchangeRateSource; effectiveDate: Date; createdAt: Date; updatedAt: Date }
export type crm_SystemSettings = { key: string; value: string; updatedAt: Date }
export type crm_Activities = { id: string; type: crm_Activity_Type; title: string; description: string | null; date: Date; duration: number | null; outcome: string | null; status: crm_Activity_Status; metadata: SQL.JsonValue | null; createdBy: string | null; updatedBy: string | null; createdAt: Date; updatedAt: Date | null; deletedAt: Date | null; deletedBy: string | null }
export type crm_ActivityLinks = { id: string; activityId: string; entityType: string; entityId: string }
export type Boards = { id: string; v: number; description: string; favourite: boolean | null; favouritePosition: bigint | null; icon: string | null; position: bigint | null; title: string; user: string; visibility: string | null; sharedWith: string[]; createdAt: Date | null; createdBy: string | null; updatedAt: Date | null; updatedBy: string | null; deletedAt: Date | null; deletedBy: string | null }
export type Employees = { id: string; v: number; avatar: string; email: string | null; name: string; salary: bigint; status: string }
export type ImageUpload = { id: string }
export type Documents = { id: string; v: number | null; date_created: Date | null; createdAt: Date | null; last_updated: Date | null; updatedAt: Date | null; document_name: string; created_by_user: string | null; createdBy: string | null; description: string | null; document_type: string | null; favourite: boolean | null; document_file_mimeType: string; document_file_url: string; status: string | null; visibility: string | null; tags: SQL.JsonValue | null; key: string | null; size: number | null; assigned_user: string | null; connected_documents: string[]; content_text: string | null; summary: string | null; content_hash: string | null; thumbnail_url: string | null; processing_status: DocumentProcessingStatus; processing_error: string | null; version: number; parent_document_id: string | null; deletedAt: Date | null; deletedBy: string | null; document_system_type: DocumentSystemType | null }
export type Documents_Types = { id: string; v: number; name: string }
export type Sections = { id: string; v: number; board: string; title: string; position: bigint | null }
export type crm_Industry_Type = { id: string; v: number; name: string }
export type Tasks = { id: string; v: number; content: string | null; createdAt: Date | null; createdBy: string | null; updatedAt: Date | null; updatedBy: string | null; dueDateAt: Date | null; lastEditedAt: Date | null; position: bigint; priority: string; section: string | null; tags: SQL.JsonValue | null; title: string; likes: bigint | null; user: string | null; taskStatus: taskStatus | null }
export type crm_Accounts_Tasks = { id: string; v: number; content: string | null; createdAt: Date | null; createdBy: string | null; updatedAt: Date | null; updatedBy: string | null; dueDateAt: Date | null; priority: string; tags: SQL.JsonValue | null; title: string; likes: bigint | null; user: string | null; taskStatus: taskStatus | null; account: string | null; opportunity_id: string | null }
export type tasksComments = { id: string; v: number; comment: string; createdAt: Date; task: string | null; user: string; assigned_crm_account_task: string | null }
export type TodoList = { id: string; createdAt: string; description: string; title: string; url: string; user: string }
export type Users = { id: string; v: number; account_name: string | null; avatar: string | null; email: string; emailVerified: boolean; image: string | null; role: AppRole; created_on: Date; updated_at: Date | null; lastLoginAt: Date | null; name: string | null; password: string | null; username: string | null; userStatus: ActiveStatus; userLanguage: Language; banned: boolean; banReason: string | null; banExpires: Date | null; partnerAccountId: string | null }
export type crm_AuditLog = { id: string; entityType: string; entityId: string; action: crm_AuditLog_Action; changes: SQL.JsonValue | null; userId: string | null; createdAt: Date }
export type crm_Report_Config = { id: string; name: string; category: string; filters: SQL.JsonValue; isShared: boolean; createdBy: string; createdAt: Date; updatedAt: Date }
export type crm_Report_Schedule = { id: string; reportConfigId: string; cronExpression: string; recipients: SQL.JsonValue; format: string; isActive: boolean; lastSentAt: Date | null; createdBy: string; createdAt: Date; updatedAt: Date }
export type ApiKeys = { id: string; scope: ApiKeyScope; userId: string | null; provider: ApiKeyProvider; encryptedKey: string; createdAt: Date; updatedAt: Date }
export type systemServices = { id: string; v: number; name: string; serviceUrl: string | null; serviceId: string | null; serviceKey: string | null; servicePassword: string | null; servicePort: string | null; description: string | null }
export type DocumentsToOpportunities = { document_id: string; opportunity_id: string }
export type DocumentsToContacts = { document_id: string; contact_id: string }
export type DocumentsToTasks = { document_id: string; task_id: string }
export type DocumentsToCrmAccountsTasks = { document_id: string; crm_accounts_task_id: string }
export type DocumentsToLeads = { document_id: string; lead_id: string }
export type DocumentsToAccounts = { document_id: string; account_id: string }
export type AccountWatchers = { account_id: string; user_id: string }
export type BoardWatchers = { board_id: string; user_id: string }
export type ContactsToOpportunities = { contact_id: string; opportunity_id: string }
export type crm_Targets = { id: string; first_name: string | null; last_name: string; email: string | null; mobile_phone: string | null; office_phone: string | null; company: string | null; company_website: string | null; personal_website: string | null; position: string | null; social_x: string | null; social_linkedin: string | null; social_instagram: string | null; social_facebook: string | null; status: boolean; do_not_email: boolean; do_not_email_at: Date | null; tags: string[]; notes: string[]; created_by: string | null; created_on: Date | null; updatedAt: Date | null; updatedBy: string | null; personal_email: string | null; company_email: string | null; company_phone: string | null; city: string | null; country: string | null; industry: string | null; employees: string | null; description: string | null; converted_at: Date | null; converted_account_id: string | null; converted_contact_id: string | null; deletedAt: Date | null; deletedBy: string | null }
export type crm_TargetLists = { id: string; name: string; description: string | null; status: boolean; created_by: string | null; created_on: Date | null; updatedAt: Date | null; deletedAt: Date | null; deletedBy: string | null }
export type TargetsToTargetLists = { target_id: string; target_list_id: string }
export type crm_Embeddings_Accounts = { id: string; account_id: string; content_hash: string; embedded_at: Date }
export type crm_Embeddings_Contacts = { id: string; contact_id: string; content_hash: string; embedded_at: Date }
export type crm_Embeddings_Leads = { id: string; lead_id: string; content_hash: string; embedded_at: Date }
export type crm_Embeddings_Opportunities = { id: string; opportunity_id: string; content_hash: string; embedded_at: Date }
export type crm_Embeddings_Documents = { id: string; document_id: string; content_hash: string; embedded_at: Date }
export type crm_Document_Chunks = { id: string; document_id: string; chunk_index: number; chunk_text: string; embedded_at: Date }
export type ApiToken = { id: string; name: string; tokenHash: string; tokenPrefix: string; userId: string; expiresAt: Date | null; revokedAt: Date | null; lastUsedAt: Date | null; createdAt: Date }
export type EmailAccount = { id: string; userId: string; label: string; imapHost: string; imapPort: number; imapSsl: boolean; smtpHost: string; smtpPort: number; smtpSsl: boolean; allowSelfSignedTls: boolean; username: string; passwordEncrypted: string; isActive: boolean; sentFolderName: string; lastSyncedAt: Date | null; inboxLastUid: number | null; sentLastUid: number | null; createdAt: Date; updatedAt: Date }
export type Email = { id: string; emailAccountId: string; userId: string; rfcMessageId: string; imapUid: number | null; folder: EmailFolder; subject: string | null; fromName: string | null; fromEmail: string | null; toRecipients: SQL.JsonValue; ccRecipients: SQL.JsonValue; bccRecipients: SQL.JsonValue; bodyText: string | null; bodyHtml: string | null; sentAt: Date | null; isRead: boolean; isDeleted: boolean; updatedAt: Date; createdAt: Date }
export type EmailEmbedding = { id: string; emailId: string; contentHash: string; embeddedAt: Date }
export type CalendarConnection = { id: string; userId: string; provider: CalendarProvider; accountEmail: string; accessTokenEncrypted: string | null; refreshTokenEncrypted: string; tokenExpiresAt: Date | null; syncToken: string | null; scopeLevel: string; isActive: boolean; lastSyncedAt: Date | null; lastSyncError: string | null; createdAt: Date; updatedAt: Date }
export type crm_CalendarEvents = { id: string; source: string; externalId: string; iCalUID: string | null; connectionId: string | null; activityId: string; startAt: Date; endAt: Date | null; attendeeEmails: SQL.JsonValue; status: string; rawPayload: SQL.JsonValue | null; createdAt: Date; updatedAt: Date }
export type EmailsToContacts = { emailId: string; contactId: string }
export type EmailsToAccounts = { emailId: string; accountId: string }
export type Session = { id: string; expiresAt: Date; token: string; createdAt: Date; updatedAt: Date; ipAddress: string | null; userAgent: string | null; userId: string; impersonatedBy: string | null }
export type Account = { id: string; accountId: string; providerId: string; userId: string; accessToken: string | null; refreshToken: string | null; idToken: string | null; accessTokenExpiresAt: Date | null; refreshTokenExpiresAt: Date | null; scope: string | null; password: string | null; createdAt: Date; updatedAt: Date }
export type Verification = { id: string; identifier: string; value: string; expiresAt: Date; createdAt: Date | null; updatedAt: Date | null }
export type crm_ProductCategories = { id: string; name: string; description: string | null; order: number; isActive: boolean; source: crm_Product_Source; externalRef: string | null; createdAt: Date; updatedAt: Date; createdBy: string | null; updatedBy: string | null; parentId: string | null }
export type crm_Products = { id: string; name: string; description: string | null; sku: string | null; type: crm_Product_Type; status: crm_Product_Status; unit_price: Decimal; unit_cost: Decimal | null; currency: string; tax_rate: Decimal | null; unit: string | null; is_recurring: boolean; billing_period: crm_Billing_Period | null; categoryId: string | null; source: crm_Product_Source; externalRef: string | null; v: number; createdAt: Date; updatedAt: Date; createdBy: string | null; updatedBy: string | null; deletedAt: Date | null; deletedBy: string | null }
export type crm_AccountProducts = { id: string; accountId: string; productId: string; quantity: number; custom_price: Decimal | null; currency: string; snapshot_rate: Decimal | null; status: crm_AccountProduct_Status; start_date: Date; end_date: Date | null; renewal_date: Date | null; notes: string | null; v: number; createdAt: Date; updatedAt: Date; createdBy: string; updatedBy: string | null }
export type crm_OpportunityLineItems = { id: string; opportunityId: string; productId: string | null; name: string; sku: string | null; description: string | null; quantity: number; unit_price: Decimal; discount_type: crm_Discount_Type; discount_value: Decimal; line_total: Decimal; currency: string; sort_order: number; v: number; createdAt: Date; updatedAt: Date; createdBy: string; updatedBy: string | null }
export type crm_ContractLineItems = { id: string; contractId: string; productId: string | null; name: string; sku: string | null; description: string | null; quantity: number; unit_price: Decimal; discount_type: crm_Discount_Type; discount_value: Decimal; line_total: Decimal; currency: string; sort_order: number; v: number; createdAt: Date; updatedAt: Date; createdBy: string; updatedBy: string | null }
export type Invoices = { id: string; createdAt: Date; updatedAt: Date; createdBy: string; type: Invoice_Type; status: Invoice_Status; number: string | null; numberOverridden: boolean; seriesId: string | null; accountId: string; billingSnapshot: SQL.JsonValue | null; issueDate: Date | null; taxableSupplyDate: Date | null; dueDate: Date | null; currency: string; baseCurrency: string | null; fxRateToBase: Decimal | null; subtotal: Decimal; discountTotal: Decimal; vatTotal: Decimal; grandTotal: Decimal; paidTotal: Decimal; balanceDue: Decimal; bankName: string | null; bankAccount: string | null; iban: string | null; swift: string | null; variableSymbol: string | null; publicNotes: string | null; internalNotes: string | null; originalInvoiceId: string | null; pdfLanguage: Language | null; pdfStorageKey: string | null; pdfGeneratedAt: Date | null; reminderCount: number; lastReminderAt: Date | null; lastReminderDay: number | null; remindersPaused: boolean }
export type Invoice_LineItems = { id: string; invoiceId: string; position: number; productId: string | null; description: string; quantity: Decimal; unitPrice: Decimal; discountPercent: Decimal; taxRateId: string | null; taxRateSnapshot: Decimal | null; lineSubtotal: Decimal; lineVat: Decimal; lineTotal: Decimal }
export type Invoice_Payments = { id: string; invoiceId: string; paidAt: Date; amount: Decimal; method: string | null; reference: string | null; note: string | null; createdBy: string; createdAt: Date }
export type Invoice_Attachments = { id: string; invoiceId: string; storageKey: string; filename: string; mimeType: string; size: number; uploadedBy: string; uploadedAt: Date; isPrimaryPdf: boolean }
export type Invoice_Activity = { id: string; invoiceId: string; actorId: string | null; action: string; meta: SQL.JsonValue | null; createdAt: Date }
export type Invoice_TaxRates = { id: string; name: string; rate: Decimal; isDefault: boolean; active: boolean; createdAt: Date; updatedAt: Date }
export type Invoice_Series = { id: string; name: string; prefixTemplate: string; resetPolicy: string; currentYear: number | null; currentMonth: number | null; counter: number; isDefault: boolean; active: boolean; createdAt: Date; updatedAt: Date }
export type Invoice_Settings = { id: string; baseCurrency: string; defaultSeriesId: string | null; defaultTaxRateId: string | null; defaultDueDays: number; reminderDays: number[]; bankName: string | null; bankAccount: string | null; iban: string | null; swift: string | null; footerText: string | null; companyName: string | null; companyAddress: string | null; companyCity: string | null; companyZip: string | null; companyCountry: string | null; companyVatId: string | null; companyTaxId: string | null; companyRegNo: string | null; companyEmail: string | null; companyPhone: string | null; companyWebsite: string | null; updatedAt: Date }
export type InstalledPlugin = { id: string; version: string; status: PluginStatus; settings: SQL.JsonValue }
export type PluginData = { id: string; pluginId: string; entityType: string; entityId: string; key: string; value: SQL.JsonValue; updatedAt: Date }
export type PluginLog = { id: string; pluginId: string; level: string; message: string; context: SQL.JsonValue | null; createdAt: Date }
export type crm_PriceLists = { id: string; name: string; currency: string; isActive: boolean; source: crm_PriceList_Source; externalRef: string | null; createdBy: string | null; updatedBy: string | null; createdAt: Date; updatedAt: Date }
export type crm_PriceListRules = { id: string; priceListId: string; appliesTo: crm_PriceRule_Target; categoryId: string | null; productId: string | null; minQuantity: Decimal; dateStart: Date | null; dateEnd: Date | null; computePrice: crm_PriceRule_Compute; fixedPrice: Decimal | null; percentPrice: Decimal | null; base: crm_PriceRule_Base; basePriceListId: string | null; priceDiscount: Decimal; priceSurcharge: Decimal; priceRound: Decimal | null; priceMinMargin: Decimal | null; priceMaxMargin: Decimal | null; externalRef: string | null; createdAt: Date; updatedAt: Date }
export type NumberSeries = { id: string; scope: string; name: string; template: string; resetPolicy: NumberSeries_Reset; currentYear: number | null; counter: number; isDefault: boolean; active: boolean; createdAt: Date; updatedAt: Date }
export type crm_Orders = { id: string; number: string; seriesId: string; status: crm_Order_Status; source: crm_Order_Source; externalRef: string | null; accountId: string; contactId: string | null; ownerId: string | null; priceListId: string | null; currency: string; orderDate: Date; shipping_street: string | null; shipping_city: string | null; shipping_state: string | null; shipping_postal_code: string | null; shipping_country: string | null; requestedDeliveryDate: Date | null; note: string | null; subtotal: Decimal; vatTotal: Decimal; grandTotal: Decimal; approvalRequestedAt: Date | null; approvedAt: Date | null; approvedBy: string | null; approvalNote: string | null; createdBy: string | null; updatedBy: string | null; createdAt: Date; updatedAt: Date }
export type crm_OrderLines = { id: string; orderId: string; position: number; productId: string; productName: string; sku: string | null; unit: string | null; quantity: Decimal; listPrice: Decimal; priceRuleId: string | null; unitPrice: Decimal; unitPriceOverridden: boolean; vatRate: Decimal; lineSubtotal: Decimal; lineVat: Decimal; lineTotal: Decimal }
export interface Rows {
  crm_Accounts: crm_Accounts
  crm_Leads: crm_Leads
  crm_Contact_Enrichment: crm_Contact_Enrichment
  crm_Target_Enrichment: crm_Target_Enrichment
  crm_Target_Contact: crm_Target_Contact
  crm_Opportunities: crm_Opportunities
  crm_campaigns: crm_campaigns
  crm_campaign_templates: crm_campaign_templates
  crm_campaign_steps: crm_campaign_steps
  CampaignToTargetLists: CampaignToTargetLists
  crm_campaign_sends: crm_campaign_sends
  crm_Opportunities_Sales_Stages: crm_Opportunities_Sales_Stages
  crm_FunnelSettings: crm_FunnelSettings
  crm_Opportunities_Type: crm_Opportunities_Type
  crm_Contact_Types: crm_Contact_Types
  crm_Lead_Sources: crm_Lead_Sources
  crm_Lead_Statuses: crm_Lead_Statuses
  crm_Lead_Types: crm_Lead_Types
  crm_Contacts: crm_Contacts
  crm_Contracts: crm_Contracts
  Currency: Currency
  ExchangeRate: ExchangeRate
  crm_SystemSettings: crm_SystemSettings
  crm_Activities: crm_Activities
  crm_ActivityLinks: crm_ActivityLinks
  Boards: Boards
  Employees: Employees
  ImageUpload: ImageUpload
  Documents: Documents
  Documents_Types: Documents_Types
  Sections: Sections
  crm_Industry_Type: crm_Industry_Type
  Tasks: Tasks
  crm_Accounts_Tasks: crm_Accounts_Tasks
  tasksComments: tasksComments
  TodoList: TodoList
  Users: Users
  crm_AuditLog: crm_AuditLog
  crm_Report_Config: crm_Report_Config
  crm_Report_Schedule: crm_Report_Schedule
  ApiKeys: ApiKeys
  systemServices: systemServices
  DocumentsToOpportunities: DocumentsToOpportunities
  DocumentsToContacts: DocumentsToContacts
  DocumentsToTasks: DocumentsToTasks
  DocumentsToCrmAccountsTasks: DocumentsToCrmAccountsTasks
  DocumentsToLeads: DocumentsToLeads
  DocumentsToAccounts: DocumentsToAccounts
  AccountWatchers: AccountWatchers
  BoardWatchers: BoardWatchers
  ContactsToOpportunities: ContactsToOpportunities
  crm_Targets: crm_Targets
  crm_TargetLists: crm_TargetLists
  TargetsToTargetLists: TargetsToTargetLists
  crm_Embeddings_Accounts: crm_Embeddings_Accounts
  crm_Embeddings_Contacts: crm_Embeddings_Contacts
  crm_Embeddings_Leads: crm_Embeddings_Leads
  crm_Embeddings_Opportunities: crm_Embeddings_Opportunities
  crm_Embeddings_Documents: crm_Embeddings_Documents
  crm_Document_Chunks: crm_Document_Chunks
  ApiToken: ApiToken
  EmailAccount: EmailAccount
  Email: Email
  EmailEmbedding: EmailEmbedding
  CalendarConnection: CalendarConnection
  crm_CalendarEvents: crm_CalendarEvents
  EmailsToContacts: EmailsToContacts
  EmailsToAccounts: EmailsToAccounts
  Session: Session
  Account: Account
  Verification: Verification
  crm_ProductCategories: crm_ProductCategories
  crm_Products: crm_Products
  crm_AccountProducts: crm_AccountProducts
  crm_OpportunityLineItems: crm_OpportunityLineItems
  crm_ContractLineItems: crm_ContractLineItems
  Invoices: Invoices
  Invoice_LineItems: Invoice_LineItems
  Invoice_Payments: Invoice_Payments
  Invoice_Attachments: Invoice_Attachments
  Invoice_Activity: Invoice_Activity
  Invoice_TaxRates: Invoice_TaxRates
  Invoice_Series: Invoice_Series
  Invoice_Settings: Invoice_Settings
  InstalledPlugin: InstalledPlugin
  PluginData: PluginData
  PluginLog: PluginLog
  crm_PriceLists: crm_PriceLists
  crm_PriceListRules: crm_PriceListRules
  NumberSeries: NumberSeries
  crm_Orders: crm_Orders
  crm_OrderLines: crm_OrderLines
}
export interface Relations {
  crm_Accounts: { contacts: ["crm_Contacts", true, false]; leads: ["crm_Leads", true, false]; converted_targets: ["crm_Targets", true, false]; industry_type: ["crm_Industry_Type", false, true]; opportunities: ["crm_Opportunities", true, false]; assigned_to_user: ["Users", false, true]; partner_user: ["Users", false, true]; partner_own_users: ["Users", true, false]; crm_accounts_tasks: ["crm_Accounts_Tasks", true, false]; contracts: ["crm_Contracts", true, false]; documents: ["DocumentsToAccounts", true, false]; watchers: ["AccountWatchers", true, false]; embedding: ["crm_Embeddings_Accounts", false, true]; emails: ["EmailsToAccounts", true, false]; accountProducts: ["crm_AccountProducts", true, false]; invoices: ["Invoices", true, false]; orders: ["crm_Orders", true, false]; pricelist: ["crm_PriceLists", false, true] }
  crm_Leads: { lead_source: ["crm_Lead_Sources", false, true]; lead_status: ["crm_Lead_Statuses", false, true]; lead_type: ["crm_Lead_Types", false, true]; assigned_to_user: ["Users", false, true]; assigned_accounts: ["crm_Accounts", false, true]; documents: ["DocumentsToLeads", true, false]; embedding: ["crm_Embeddings_Leads", false, true] }
  crm_Contact_Enrichment: { contact: ["crm_Contacts", false, false]; triggered_by_user: ["Users", false, true] }
  crm_Target_Enrichment: { target: ["crm_Targets", false, false]; triggered_by_user: ["Users", false, true] }
  crm_Target_Contact: { target: ["crm_Targets", false, false]; contact: ["crm_Contacts", false, true] }
  crm_Opportunities: { assigned_type: ["crm_Opportunities_Type", false, true]; assigned_sales_stage: ["crm_Opportunities_Sales_Stages", false, true]; assigned_to_user: ["Users", false, true]; created_by_user: ["Users", false, true]; assigned_account: ["crm_Accounts", false, true]; assigned_campaings: ["crm_campaigns", false, true]; assigned_currency: ["Currency", false, true]; documents: ["DocumentsToOpportunities", true, false]; contacts: ["ContactsToOpportunities", true, false]; embedding: ["crm_Embeddings_Opportunities", false, true]; lineItems: ["crm_OpportunityLineItems", true, false]; tasks: ["crm_Accounts_Tasks", true, false] }
  crm_campaigns: { template: ["crm_campaign_templates", false, true]; created_by_user: ["Users", false, true]; steps: ["crm_campaign_steps", true, false]; target_lists: ["CampaignToTargetLists", true, false]; sends: ["crm_campaign_sends", true, false]; opportunities: ["crm_Opportunities", true, false] }
  crm_campaign_templates: { created_by_user: ["Users", false, true]; campaigns: ["crm_campaigns", true, false]; steps: ["crm_campaign_steps", true, false] }
  crm_campaign_steps: { campaign: ["crm_campaigns", false, false]; template: ["crm_campaign_templates", false, false]; sends: ["crm_campaign_sends", true, false] }
  CampaignToTargetLists: { campaign: ["crm_campaigns", false, false]; target_list: ["crm_TargetLists", false, false] }
  crm_campaign_sends: { campaign: ["crm_campaigns", false, false]; step: ["crm_campaign_steps", false, false]; target: ["crm_Targets", false, false] }
  crm_Opportunities_Sales_Stages: { assigned_opportunities_sales_stage: ["crm_Opportunities", true, false] }
  crm_FunnelSettings: {  }
  crm_Opportunities_Type: { assigned_opportunities: ["crm_Opportunities", true, false] }
  crm_Contact_Types: { contacts: ["crm_Contacts", true, false] }
  crm_Lead_Sources: { leads: ["crm_Leads", true, false] }
  crm_Lead_Statuses: { leads: ["crm_Leads", true, false] }
  crm_Lead_Types: { leads: ["crm_Leads", true, false] }
  crm_Contacts: { contact_type: ["crm_Contact_Types", false, true]; assigned_to_user: ["Users", false, true]; crate_by_user: ["Users", false, true]; assigned_accounts: ["crm_Accounts", false, true]; opportunities: ["ContactsToOpportunities", true, false]; documents: ["DocumentsToContacts", true, false]; embedding: ["crm_Embeddings_Contacts", false, true]; emails: ["EmailsToContacts", true, false]; enrichments: ["crm_Contact_Enrichment", true, false]; converted_targets: ["crm_Targets", true, false]; target_contact_links: ["crm_Target_Contact", true, false]; orders: ["crm_Orders", true, false] }
  crm_Contracts: { assigned_account: ["crm_Accounts", false, true]; assigned_to_user: ["Users", false, true]; assigned_currency: ["Currency", false, true]; lineItems: ["crm_ContractLineItems", true, false] }
  Currency: { ratesFrom: ["ExchangeRate", true, false]; ratesTo: ["ExchangeRate", true, false]; opportunities: ["crm_Opportunities", true, false]; contracts: ["crm_Contracts", true, false]; products: ["crm_Products", true, false]; accountProducts: ["crm_AccountProducts", true, false]; invoices: ["Invoices", true, false]; priceLists: ["crm_PriceLists", true, false]; orders: ["crm_Orders", true, false] }
  ExchangeRate: { from: ["Currency", false, false]; to: ["Currency", false, false] }
  crm_SystemSettings: {  }
  crm_Activities: { created_by_user: ["Users", false, true]; updated_by_user: ["Users", false, true]; links: ["crm_ActivityLinks", true, false]; calendar_events: ["crm_CalendarEvents", true, false] }
  crm_ActivityLinks: { activity: ["crm_Activities", false, false] }
  Boards: { assigned_user: ["Users", false, true]; sections: ["Sections", true, false]; watchers: ["BoardWatchers", true, false] }
  Employees: {  }
  ImageUpload: {  }
  Documents: { created_by: ["Users", false, true]; assigned_to_user: ["Users", false, true]; documents_type: ["Documents_Types", false, true]; opportunities: ["DocumentsToOpportunities", true, false]; contacts: ["DocumentsToContacts", true, false]; tasks: ["DocumentsToTasks", true, false]; crm_accounts_tasks: ["DocumentsToCrmAccountsTasks", true, false]; leads: ["DocumentsToLeads", true, false]; accounts: ["DocumentsToAccounts", true, false]; parent_document: ["Documents", false, true]; child_versions: ["Documents", true, false]; chunks: ["crm_Document_Chunks", true, false]; embedding_record: ["crm_Embeddings_Documents", false, true] }
  Documents_Types: { assigned_documents: ["Documents", true, false] }
  Sections: { tasks: ["Tasks", true, false]; board_relation: ["Boards", false, true] }
  crm_Industry_Type: { accounts: ["crm_Accounts", true, false] }
  Tasks: { comments: ["tasksComments", true, false]; assigned_user: ["Users", false, true]; assigned_section: ["Sections", false, true]; documents: ["DocumentsToTasks", true, false] }
  crm_Accounts_Tasks: { comments: ["tasksComments", true, false]; assigned_user: ["Users", false, true]; crm_accounts: ["crm_Accounts", false, true]; opportunity: ["crm_Opportunities", false, true]; documents: ["DocumentsToCrmAccountsTasks", true, false] }
  tasksComments: { assigned_crm_account_task_task: ["crm_Accounts_Tasks", false, true]; assigned_task: ["Tasks", false, true]; assigned_user: ["Users", false, true] }
  TodoList: {  }
  Users: { partnerAccount: ["crm_Accounts", false, true]; tasksComment: ["tasksComments", true, false]; created_by_documents: ["Documents", true, false]; assigned_documents: ["Documents", true, false]; tasks: ["Tasks", true, false]; crm_accounts_tasks: ["crm_Accounts_Tasks", true, false]; accounts: ["crm_Accounts", true, false]; partner_accounts: ["crm_Accounts", true, false]; leads: ["crm_Leads", true, false]; created_by_user: ["crm_Opportunities", true, false]; assigned_opportunity: ["crm_Opportunities", true, false]; assigned_contacts: ["crm_Contacts", true, false]; crated_contacts: ["crm_Contacts", true, false]; apiKeys: ["ApiKeys", true, false]; assigned_contracts: ["crm_Contracts", true, false]; boards: ["Boards", true, false]; watching_boards: ["BoardWatchers", true, false]; watching_accounts: ["AccountWatchers", true, false]; created_targets: ["crm_Targets", true, false]; created_target_lists: ["crm_TargetLists", true, false]; apiTokens: ["ApiToken", true, false]; emailAccounts: ["EmailAccount", true, false]; calendarConnections: ["CalendarConnection", true, false]; emails: ["Email", true, false]; enrichments_triggered: ["crm_Contact_Enrichment", true, false]; target_enrichments_triggered: ["crm_Target_Enrichment", true, false]; created_campaigns: ["crm_campaigns", true, false]; created_campaign_templates: ["crm_campaign_templates", true, false]; auditLogs: ["crm_AuditLog", true, false]; created_products: ["crm_Products", true, false]; activities_created: ["crm_Activities", true, false]; activities_updated: ["crm_Activities", true, false]; report_configs: ["crm_Report_Config", true, false]; report_schedules: ["crm_Report_Schedule", true, false]; sessions: ["Session", true, false]; authAccounts: ["Account", true, false]; createdInvoices: ["Invoices", true, false]; invoicePayments: ["Invoice_Payments", true, false]; invoiceAttachments: ["Invoice_Attachments", true, false]; invoiceActivity: ["Invoice_Activity", true, false]; ordersOwned: ["crm_Orders", true, false] }
  crm_AuditLog: { user: ["Users", false, true] }
  crm_Report_Config: { user: ["Users", false, false]; schedules: ["crm_Report_Schedule", true, false] }
  crm_Report_Schedule: { reportConfig: ["crm_Report_Config", false, false]; user: ["Users", false, false] }
  ApiKeys: { user: ["Users", false, true] }
  systemServices: {  }
  DocumentsToOpportunities: { document: ["Documents", false, false]; opportunity: ["crm_Opportunities", false, false] }
  DocumentsToContacts: { document: ["Documents", false, false]; contact: ["crm_Contacts", false, false] }
  DocumentsToTasks: { document: ["Documents", false, false]; task: ["Tasks", false, false] }
  DocumentsToCrmAccountsTasks: { document: ["Documents", false, false]; crm_accounts_task: ["crm_Accounts_Tasks", false, false] }
  DocumentsToLeads: { document: ["Documents", false, false]; lead: ["crm_Leads", false, false] }
  DocumentsToAccounts: { document: ["Documents", false, false]; account: ["crm_Accounts", false, false] }
  AccountWatchers: { account: ["crm_Accounts", false, false]; user: ["Users", false, false] }
  BoardWatchers: { board: ["Boards", false, false]; user: ["Users", false, false] }
  ContactsToOpportunities: { contact: ["crm_Contacts", false, false]; opportunity: ["crm_Opportunities", false, false] }
  crm_Targets: { crate_by_user: ["Users", false, true]; target_lists: ["TargetsToTargetLists", true, false]; enrichments: ["crm_Target_Enrichment", true, false]; target_contacts: ["crm_Target_Contact", true, false]; campaign_sends: ["crm_campaign_sends", true, false]; converted_account: ["crm_Accounts", false, true]; converted_contact: ["crm_Contacts", false, true] }
  crm_TargetLists: { crate_by_user: ["Users", false, true]; targets: ["TargetsToTargetLists", true, false]; campaign_lists: ["CampaignToTargetLists", true, false] }
  TargetsToTargetLists: { target: ["crm_Targets", false, false]; target_list: ["crm_TargetLists", false, false] }
  crm_Embeddings_Accounts: { account: ["crm_Accounts", false, false] }
  crm_Embeddings_Contacts: { contact: ["crm_Contacts", false, false] }
  crm_Embeddings_Leads: { lead: ["crm_Leads", false, false] }
  crm_Embeddings_Opportunities: { opportunity: ["crm_Opportunities", false, false] }
  crm_Embeddings_Documents: { document: ["Documents", false, false] }
  crm_Document_Chunks: { document: ["Documents", false, false] }
  ApiToken: { user: ["Users", false, false] }
  EmailAccount: { user: ["Users", false, false]; emails: ["Email", true, false] }
  Email: { account: ["EmailAccount", false, false]; user: ["Users", false, false]; embedding: ["EmailEmbedding", false, true]; contacts: ["EmailsToContacts", true, false]; accounts: ["EmailsToAccounts", true, false] }
  EmailEmbedding: { email: ["Email", false, false] }
  CalendarConnection: { user: ["Users", false, false]; calendarEvents: ["crm_CalendarEvents", true, false] }
  crm_CalendarEvents: { connection: ["CalendarConnection", false, true]; activity: ["crm_Activities", false, false] }
  EmailsToContacts: { email: ["Email", false, false]; contact: ["crm_Contacts", false, false] }
  EmailsToAccounts: { email: ["Email", false, false]; account: ["crm_Accounts", false, false] }
  Session: { user: ["Users", false, false] }
  Account: { user: ["Users", false, false] }
  Verification: {  }
  crm_ProductCategories: { products: ["crm_Products", true, false]; parent: ["crm_ProductCategories", false, true]; children: ["crm_ProductCategories", true, false]; priceRules: ["crm_PriceListRules", true, false] }
  crm_Products: { category: ["crm_ProductCategories", false, true]; assigned_currency: ["Currency", false, true]; created_by_user: ["Users", false, true]; accountProducts: ["crm_AccountProducts", true, false]; opportunityLineItems: ["crm_OpportunityLineItems", true, false]; contractLineItems: ["crm_ContractLineItems", true, false]; invoiceLineItems: ["Invoice_LineItems", true, false]; orderLines: ["crm_OrderLines", true, false]; priceRules: ["crm_PriceListRules", true, false] }
  crm_AccountProducts: { account: ["crm_Accounts", false, false]; product: ["crm_Products", false, false]; assigned_currency: ["Currency", false, true] }
  crm_OpportunityLineItems: { opportunity: ["crm_Opportunities", false, false]; product: ["crm_Products", false, true] }
  crm_ContractLineItems: { contract: ["crm_Contracts", false, false]; product: ["crm_Products", false, true] }
  Invoices: { createdByUser: ["Users", false, false]; series: ["Invoice_Series", false, true]; account: ["crm_Accounts", false, false]; currencyRef: ["Currency", false, false]; originalInvoice: ["Invoices", false, true]; creditNotes: ["Invoices", true, false]; lineItems: ["Invoice_LineItems", true, false]; payments: ["Invoice_Payments", true, false]; activity: ["Invoice_Activity", true, false]; attachments: ["Invoice_Attachments", true, false] }
  Invoice_LineItems: { invoice: ["Invoices", false, false]; product: ["crm_Products", false, true]; taxRate: ["Invoice_TaxRates", false, true] }
  Invoice_Payments: { invoice: ["Invoices", false, false]; createdByUser: ["Users", false, false] }
  Invoice_Attachments: { invoice: ["Invoices", false, false]; uploadedByUser: ["Users", false, false] }
  Invoice_Activity: { invoice: ["Invoices", false, false]; actor: ["Users", false, true] }
  Invoice_TaxRates: { lineItems: ["Invoice_LineItems", true, false]; defaultForSettings: ["Invoice_Settings", true, false] }
  Invoice_Series: { invoices: ["Invoices", true, false]; defaultForSettings: ["Invoice_Settings", true, false] }
  Invoice_Settings: { defaultSeries: ["Invoice_Series", false, true]; defaultTaxRate: ["Invoice_TaxRates", false, true] }
  InstalledPlugin: {  }
  PluginData: {  }
  PluginLog: {  }
  crm_PriceLists: { assigned_currency: ["Currency", false, false]; rules: ["crm_PriceListRules", true, false]; baseFor: ["crm_PriceListRules", true, false]; accounts: ["crm_Accounts", true, false]; orders: ["crm_Orders", true, false] }
  crm_PriceListRules: { priceList: ["crm_PriceLists", false, false]; basePriceList: ["crm_PriceLists", false, true]; category: ["crm_ProductCategories", false, true]; product: ["crm_Products", false, true] }
  NumberSeries: { orders: ["crm_Orders", true, false] }
  crm_Orders: { series: ["NumberSeries", false, false]; account: ["crm_Accounts", false, false]; contact: ["crm_Contacts", false, true]; owner: ["Users", false, true]; priceList: ["crm_PriceLists", false, true]; assigned_currency: ["Currency", false, false]; lines: ["crm_OrderLines", true, false] }
  crm_OrderLines: { order: ["crm_Orders", false, false]; product: ["crm_Products", false, false] }
}
