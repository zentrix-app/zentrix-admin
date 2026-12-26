export interface EmailContent {
  subject: string;
  title: string;
  body: string;
  note: string;
}

export interface EmailVariable {
  name: string;
  label: string;
  sample: string;
}

export interface EmailTemplateRaw {
  key: string;
  name: string;
  description: string;
  source: string;
  required: boolean;
  enabled: boolean;
  customized: boolean;
  content: EmailContent;
  default_content: EmailContent;
  variables: EmailVariable[];
  updated_at: string | null;
  updated_by_email: string | null;
}

export interface EmailPreviewRaw {
  subject: string;
  html: string;
  text: string;
}

export interface EmailLogRaw {
  id: string;
  template: string;
  recipient: string;
  from_email: string;
  subject: string;
  status: string;
  error: string;
  is_test: boolean;
  resendable: boolean;
  resent_from: string | null;
  created_at: string;
}

export interface EmailLogParams {
  template?: string;
  status?: string;
  q?: string;
  page: number;
  page_size: number;
}

export interface EmailSettingsBody {
  from_name: string;
  from_email: string;
}

export interface EmailSettingsRaw extends EmailSettingsBody {
  default_from_name: string;
  default_from_email: string;
  provider: string;
  broker_linked: boolean;
  updated_at: string | null;
  updated_by_email: string | null;
}
