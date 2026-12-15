export type Category = 'low' | 'medium' | 'high' | 'critical';

export interface Hashes {
  size: number; md5: string; sha1: string; sha256: string;
}

export interface YaraHit {
  rule: string; severity: string; description: string;
  offset?: string | null; matched_hex?: string | null;
}

export interface Indicators {
  urls: string[]; ips: string[]; emails: string[];
}

export interface PeSection {
  name: string; virtual_size: number; raw_size: number; entropy: number;
}

export interface PeInfo {
  machine: string; sections: PeSection[];
  imports: { dll: string; name: string }[];
  dlls: string[]; compile_time: number;
}

export interface ArchiveInfo {
  type: string;
  entries: { name: string; size: number; compressed?: number; ratio?: number }[];
  count: number;
}

export interface VtInfo {
  malicious: number; suspicious: number; undetected: number; total: number;
}

export interface Risk {
  score: number; category: Category; verdict: string; reasons: string[];
}

export interface Analysis {
  filename: string; hashes: Hashes; entropy: number;
  tlsh?: string | null;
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
  sha256: string; filename: string; score: number;
  category: Category; created_at: string;
}

export interface UrlRedirect {
  url: string; status: number;
}

export interface UrlTls {
  valid: boolean; issuer?: string; not_after?: string; days_left?: number; error?: string;
}

export interface UrlWhois {
  created: string; age_days: number;
}

export interface UrlResult {
  url: string; final_url: string; status: number; host: string;
  redirect_chain: UrlRedirect[];
  tls: UrlTls | null;
  whois: UrlWhois | null;
  risk: Risk;
}

export interface BatchFile {
  filename: string; score: number; category: Category; verdict: string;
  size: number; sha256: string; yara_rules: string[];
}

export interface BatchResult {
  summary: { count: number; critical: number; high: number; medium: number; low: number };
  files: BatchFile[];
}


export interface HashLookupResult {
  found: boolean;
  source: string;
  result?: Analysis;
  virustotal?: any;
}
