import axios from 'axios';

type CacheEntry = { value: string; expiresAt: number };
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const icdDisplayCache: Map<string, CacheEntry> = new Map();

function cacheGet(icdCode: string): string | undefined {
  const key = icdCode.toUpperCase();
  const entry = icdDisplayCache.get(key);
  if (!entry) return undefined;
  if (Date.now() > entry.expiresAt) {
    icdDisplayCache.delete(key);
    return undefined;
  }
  return entry.value;
}

function cacheSet(icdCode: string, display: string) {
  const key = icdCode.toUpperCase();
  icdDisplayCache.set(key, { value: display, expiresAt: Date.now() + CACHE_TTL_MS });
}

export const MOCK_MAPPINGS: Array<{ namaste_term: string; icd_code: string; icd_display: string }> = [
  { namaste_term: 'Prameha', icd_code: '5A11', icd_display: 'Type 2 Diabetes Mellitus' },
  { namaste_term: 'Amlapitta', icd_code: 'DD11.0', icd_display: 'Gastro-esophageal reflux disease' },
  { namaste_term: 'Sandhivata', icd_code: 'FA01', icd_display: 'Osteoarthritis of knee' },
  { namaste_term: 'Tamaka Shwasa', icd_code: 'CA23', icd_display: 'Asthma' },
  { namaste_term: 'Arsha', icd_code: 'DB61', icd_display: 'Hemorrhoids' }
];

async function getAccessToken(): Promise<string> {
  const tokenUrl = 'https://icdaccessmanagement.who.int/connect/token';

  const clientId = process.env.ICD_CLIENT_ID || 'de98ebac-56ba-40af-8000-a9131c2a381f_361579c7-a63b-4388-b564-09900ff58fe2';
  const clientSecret = process.env.ICD_CLIENT_SECRET || '0CrT2eYwxnULcWMsu1FfX0pv4YxGvmbAGciw52Zpt9M=';

  const params = new URLSearchParams();
  params.append('client_id', clientId);
  params.append('client_secret', clientSecret);
  params.append('scope', 'icdapi_access');
  params.append('grant_type', 'client_credentials');

  const response = await axios.post(tokenUrl, params, {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    timeout: 8000
  });
  console.log('[icd] token fetched successfully');
  return response.data?.access_token as string;
}

async function getIcdEntityDisplay(icdCode: string, accessToken: string): Promise<string | undefined> {
  const url = `https://id.who.int/icd/entity/${encodeURIComponent(icdCode)}`;
  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Accept-Language': 'en'
    },
    timeout: 8000
  });
  console.log(`[icd] WHO entity fetched for ${icdCode}`);
  // The entity JSON is complex; try common fields for title/display
  const title: string | undefined = response.data?.title?.value || response.data?.title || response.data?.browserUrl || undefined;
  return title;
}

export async function fetchIcdEntityRaw(icdCode: string): Promise<any> {
  const token = await getAccessToken();
  const url = `https://id.who.int/icd/entity/${encodeURIComponent(icdCode)}`;
  const response = await axios.get(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Accept-Language': 'en'
    },
    timeout: 8000
  });
  console.log(`[icd] WHO raw entity fetched for ${icdCode}`);
  return response.data;
}

export async function fetchIcdEntityDisplayWithFallback(icdCode: string, namasteTermForFallback: string): Promise<string> {
  try {
    const cached = cacheGet(icdCode);
    if (cached) {
      console.log(`[icd] cache hit for ${icdCode}`);
      return cached;
    }
    const token = await getAccessToken();
    const display = await getIcdEntityDisplay(icdCode, token);
    if (display) return display;
    // If API returns but no title, fall back to mock mapping display
    const mock = MOCK_MAPPINGS.find((m) => m.icd_code.toUpperCase() === icdCode.toUpperCase())
      || MOCK_MAPPINGS.find((m) => m.namaste_term.toLowerCase() === namasteTermForFallback.toLowerCase());
    const val = mock?.icd_display || icdCode;
    console.warn(`[icd] WHO returned no title, using fallback for ${icdCode}: ${val}`);
    cacheSet(icdCode, val);
    return val;
  } catch (err) {
    // Network/auth failure: use mock mapping
    const mock = MOCK_MAPPINGS.find((m) => m.icd_code.toUpperCase() === icdCode.toUpperCase())
      || MOCK_MAPPINGS.find((m) => m.namaste_term.toLowerCase() === namasteTermForFallback.toLowerCase());
    const val = mock?.icd_display || icdCode;
    console.warn(`[icd] WHO fetch failed, using fallback for ${icdCode}: ${val}`);
    cacheSet(icdCode, val);
    return val;
  }
}

export async function debugFetchIcd(icdCode: string) {
  const result: any = { icdCode };
  try {
    const cached = cacheGet(icdCode);
    if (cached) {
      result.cache = true;
      result.display = cached;
      return result;
    }
    const token = await getAccessToken();
    result.token = token ? 'ok' : 'missing';
    const display = await getIcdEntityDisplay(icdCode, token);
    if (display) {
      result.source = 'who';
      result.display = display;
      cacheSet(icdCode, display);
      return result;
    }
    const mock = MOCK_MAPPINGS.find((m) => m.icd_code.toUpperCase() === icdCode.toUpperCase());
    result.source = 'fallback';
    result.display = mock?.icd_display || icdCode;
    cacheSet(icdCode, result.display);
    return result;
  } catch (e: any) {
    const mock = MOCK_MAPPINGS.find((m) => m.icd_code.toUpperCase() === icdCode.toUpperCase());
    result.source = 'fallback';
    result.error = e?.message || 'unknown error';
    result.display = mock?.icd_display || icdCode;
    cacheSet(icdCode, result.display);
    return result;
  }
}


