
export interface GeneratedImage {
  id: string;
  status: 'pending' | 'success' | 'failed';
  imageUrl: string | null;
}

export interface TemplatePrompt {
  id: string;
  base: string;
}

export interface Template {
  name: string;
  description: string;
  icon: string;
  isPolaroid: boolean;
  prompts: TemplatePrompt[];
  styles?: string[];
}

export interface Templates {
  [key: string]: Template;
}
