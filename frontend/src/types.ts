export type Category = 'low' | 'medium' | 'high' | 'critical';

export interface Hashes {
  size: number;
  md5: string;
  sha1: string;
  sha256: string;
}

export interface YaraHit {
  rule: string;
  severity: string;
  description: string;
}

export interface Indicators {
  urls: string[];
  ips: string[];
  emails: string[];
}

export interface PeSection {
  name: string;
  virtual_size: number;
  raw_size: number;
  entropy: number;
}

export interface PeInfo {
  machine: string;
  sections: PeSection[];
  imports: { dll: string; name: string }[];
  dlls: string[];
  compile_time: number;
}

export interface ArchiveInfo {
  type: string;
  entries: { name: string; size: number; compressed?: number; ratio?: number }[];
  count: number;
}

export interface VtInfo {
  malicious: number;
  suspicious: number;
  undetected: number;
  total: number;
}

export interface Risk {
  score: number;
  category: Category;
  verdict: string;
  reasons: string[];
}

export interface Analysis {
  filename: string;
  hashes: Hashes;
  entropy: number;
  strings_sample: string[];
  indicators: Indicators;
  pe: PeInfo | null;
  archive: ArchiveInfo | null;
  yara_hits: YaraHit[];
  virustotal: VtInfo | { error: string } | null;
  malwarebazaar: any;
  risk: Risk;
}

export interface ScanSummary {
  sha256: string;
  filename: string;
  score: number;
  category: Category;
  created_at: string;
}
