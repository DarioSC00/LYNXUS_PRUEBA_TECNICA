/**
 * Storage abstraction (DIP & ISP) decoupling session persistence from window.localStorage.
 */
export interface IStorageService {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  getJson<T>(key: string): T | null;
  setJson<T>(key: string, value: T): void;
}
