export interface Profile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  created_at: string;
  updated_at: string;
}

export interface ProfileFormData {
  name: string;
  email: string;
  phone?: string;
}
