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

export const vault = {
  addDocument: async (docId: string, keywords: string[]) => {
    const v = await getVault();
    const cleanKeywords = keywords.map(k => k.trim().toLowerCase());
    await v.add_document(cleanKeywords, docId);
    return true;
  },

  search: async (keyword: string) => {
    const v = await getVault();
    const cleanKeyword = keyword.trim().toLowerCase();
    const results = await v.search(cleanKeyword);
    return results as string[];
  },

  deleteDocument: async (docId: string, keyword: string) => {
    const v = await getVault();
    const cleanKeyword = keyword.trim().toLowerCase();
    await v.delete_document(cleanKeyword, docId);
    return true;
  }
};
