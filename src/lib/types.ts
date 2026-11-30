export interface SiteSettings {
  id: number;
  brand_ar: string;
  founder: string;
  headline: string;
  subheadline: string;
  about: string;
  email: string;
  github: string;
  location: string;
  hero_image_url: string;
}

export interface PostItem {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  content: string;
  tags: string[];
  image_url: string;
  status: "published" | "draft";
  pinned: boolean;
  created_at: string;
}

export interface WorkItem {
  id: string;
  title: string;
  category: string;
  year: string;
  client: string;
  summary: string;
  details: string;
  stack: string[];
  image_url: string;
  live_url: string;
  sort_order: number;
  created_at: string;
}
