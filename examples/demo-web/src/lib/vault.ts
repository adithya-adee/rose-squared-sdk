import init, { WasmVault } from "rose-squared-sdk";

let vaultInstance: WasmVault | null = null;

const VITE_VAULT_PASSWORD = "demo-password-123"; 
const VITE_VAULT_SALT = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);

export const getVault = async (): Promise<WasmVault> => {
  if (!vaultInstance) {
    await init();
    vaultInstance = await WasmVault.new(VITE_VAULT_PASSWORD, VITE_VAULT_SALT);
  }
  return vaultInstance;
};

export interface AddStats {
  real_added: number;
  dummies_added: number;
  time_ms: number;
}

export interface SearchStats {
  results: string[];
  real_evaluated: number;
  dummies_discarded: number;
  time_ms: number;
}

export interface DeleteStats {
  tags_removed: number;
  tags_added: number;
  time_ms: number;
}

export const vault = {
  addDocument: async (docId: string, keywords: string[]): Promise<AddStats> => {
    const v = await getVault();
    const cleanKeywords = keywords.map(k => k.trim().toLowerCase());
    const t0 = performance.now();
    const result: any = await v.add_document(cleanKeywords, docId);
    const time_ms = performance.now() - t0;
    return { ...result, time_ms };
  },

  search: async (keyword: string): Promise<SearchStats> => {
    const v = await getVault();
    const cleanKeyword = keyword.trim().toLowerCase();
    const t0 = performance.now();
    const result: any = await v.search(cleanKeyword);
    const time_ms = performance.now() - t0;
    return { ...result, time_ms };
  },

  deleteDocument: async (docId: string, keyword: string): Promise<DeleteStats> => {
    const v = await getVault();
    const cleanKeyword = keyword.trim().toLowerCase();
    const t0 = performance.now();
    const result: any = await v.delete_document(cleanKeyword, docId);
    const time_ms = performance.now() - t0;
    return { ...result, time_ms };
  }
};
