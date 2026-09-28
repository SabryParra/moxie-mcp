export interface PaymentTerms {
  paymentDays?: number;
  latePaymentFee?: number;
  hourlyAmount?: number;
  whoPaysCardFees?: 'Client' | 'Freelancer' | 'Split';
}

export interface Contact {
  id?: string;
  accountId?: string;
  clientId?: string;
  clientPortalUserId?: number;
  first?: string;
  last?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  phone?: string;
  email?: string;
  mobile?: string;
  notes?: string;
  defaultContact?: boolean;
  invoiceContact?: boolean;
  portalAccess?: boolean;
}

export interface Client {
  id?: string;
  accountId?: string;
  name: string;
  clientType: 'Client' | 'Prospect';
  initials?: string;
  address1?: string;
  address2?: string;
  city?: string;
  locality?: string;
  postal?: string;
  country?: string;
  website?: string;
  phone?: string;
  color?: string;
  taxId?: string;
  leadSource?: string;
  archive?: boolean;
  paymentTerms?: PaymentTerms;
  payInstructions?: string;
  hourlyAmount?: number;
  roundingIncrement?: number;
  currency: string;
  stripeClientId?: string;
  notes?: string;
  contacts?: Contact[];
  logo?: string;
}

export interface CreateClientInput {
  name: string;
  clientType: 'Client' | 'Prospect';
  currency: string;
  initials?: string;
  address1?: string;
  address2?: string;
  city?: string;
  locality?: string;
  postal?: string;
  country?: string;
  website?: string;
  phone?: string;
  color?: string;
  taxId?: string;
  leadSource?: string;
  archive?: boolean;
  paymentTerms?: PaymentTerms;
  payInstructions?: string;
  hourlyAmount?: number;
  roundingIncrement?: number;
  stripeClientId?: string;
  notes?: string;
  contacts?: Omit<Contact, 'id' | 'accountId' | 'clientId'>[];
}

export interface FeeSchedule {
  feeType?: 'Hourly' | 'Fixed Price' | 'Retainer' | 'Per Item';
  amount?: number;
  retainerSchedule?: string;
  estimateMax?: number;
  estimateMin?: number;
  retainerStart?: string;
  retainerTiming?: string;
  retainerOverageRate?: number;
  taxable?: boolean;
  // Relevés sur pod01 le 2026-09-28 : update_project les renvoie tels quels (barème complet).
  retainerPeriods?: number;
  retainerActive?: boolean;
  fromProposalId?: string;
  fromProposalSignedDate?: string;
  updatedDate?: string;
  updatedBy?: string;
}

export interface Project {
  id?: string;
  accountId?: string;
  clientId?: string;
  name: string;
  description?: string;
  active?: boolean;
  startDate?: string;
  dueDate?: string;
  dateCreated?: string;
  client?: Client;
  feeSchedule?: FeeSchedule;
  proposalId?: string;
  proposalName?: string;
  hexColor?: string;
  portalAccess?: string;
  showTimeWorkedInPortal?: boolean;
}

export interface CreateProjectInput {
  clientName: string;
  name: string;
  description?: string;
  templateName?: string;
  startDate?: string;
  dueDate?: string;
  feeSchedule?: FeeSchedule;
  hexColor?: string;
  portalAccess?: string;
  showTimeWorkedInPortal?: boolean;
}

export interface UpdateProjectInput {
  id: string;
  name?: string;
  description?: string;
  startDate?: string;
  dueDate?: string;
  feeSchedule?: FeeSchedule;
  hexColor?: string;
  portalAccess?: string;
  active?: boolean;
}

export interface ProjectTaskStage {
  id?: string;
  name: string;
  order?: number;
}

export interface InvoiceItem {
  description?: string;
  quantity?: number;
  rate?: number;
  taxable?: boolean;
  projectName?: string;
}

export interface InvoiceSendTo {
  send?: boolean;
  contacts?: string[];
  emailTemplateName?: string;
}

export interface Invoice {
  id?: string;
  invoiceNumber?: string;
  clientName: string;
  templateName?: string;
  dueDate?: string;
  taxRate?: number;
  discountPercent?: number;
  paymentInstructions?: string;
  items: InvoiceItem[];
  sendTo?: InvoiceSendTo;
  status?: string;
  total?: number;
  amountDue?: number;
}

export interface CreateInvoiceInput {
  clientName: string;
  invoiceNumber?: string;
  templateName?: string;
  dueDate?: string;
  taxRate?: number;
  discountPercent?: number;
  paymentInstructions?: string;
  items: InvoiceItem[];
  sendTo?: InvoiceSendTo;
}

export interface Task {
  id?: string;
  name: string;
  description?: string;
  projectName?: string;
  clientName?: string;
  assignedTo?: string[];
  dueDate?: string;
  startDate?: string;
  status?: string;
  priority?: number;
  tasks?: string[];
  customValues?: Record<string, string>;
}

export interface CreateTaskInput {
  name: string;
  description?: string;
  projectName: string;
  clientName: string;
  assignedTo?: string[];
  dueDate?: string;
  startDate?: string;
  status?: string;
  priority?: number;
  tasks?: string[];
  customValues?: Record<string, string>;
}

export interface TimeEntry {
  id?: string;
  timerStart: string;
  timerEnd: string;
  clientName?: string;
  projectName?: string;
  deliverableName?: string;
  userEmail: string;
  notes?: string;
  duration?: number;
}

export interface CreateTimeEntryInput {
  timerStart: string;
  timerEnd: string;
  userEmail: string;
  clientName?: string;
  projectName?: string;
  deliverableName?: string;
  createClient?: boolean;
  createProject?: boolean;
  createDeliverable?: boolean;
  notes?: string;
}

export interface PipelineStage {
  id?: string;
  name: string;
  order?: number;
}

export interface TicketFormAnswer {
  fieldKey: string;
  question: string;
  answer: string;
}

export interface TicketFormData {
  answers: TicketFormAnswer[];
}

export interface Ticket {
  id?: string;
  userEmail: string;
  ticketType: string;
  subject?: string;
  comment: string;
  dueDate?: string;
  formData?: TicketFormData;
}

export interface CreateTicketInput {
  userEmail: string;
  ticketType: string;
  comment: string;
  subject?: string;
  dueDate?: string;
  formData?: TicketFormData;
}

export interface FormName {
  id?: string;
  name: string;
}

export interface FormAnswer {
  fieldKey: string;
  question: string;
  answer: string;
}

export interface FormSubmission {
  formName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  role?: string;
  businessName?: string;
  website?: string;
  address1?: string;
  address2?: string;
  city?: string;
  locality?: string;
  postal?: string;
  country?: string;
  sourceUrl?: string;
  leadSource?: string;
  notes?: string;
  pipelineStageName?: string;
  answers?: FormAnswer[];
}

export interface CreateFormSubmissionInput {
  formName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  role?: string;
  businessName?: string;
  website?: string;
  address1?: string;
  address2?: string;
  city?: string;
  locality?: string;
  postal?: string;
  country?: string;
  sourceUrl?: string;
  leadSource?: string;
  notes?: string;
  pipelineStageName?: string;
  answers?: FormAnswer[];
}

export interface EmailTemplate {
  id?: string;
  name: string;
  subject?: string;
  body?: string;
}

export interface InvoiceTemplate {
  id?: string;
  name: string;
}

export interface VendorName {
  id?: string;
  name: string;
}

export interface WorkspaceUser {
  id?: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}
