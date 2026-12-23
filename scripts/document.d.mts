export function must<T>(value: T, what: string): NonNullable<T>;
export function section(source: string, heading: string): string;
export interface Table {
  head: string[];
  rows: string[][];
}
export function tables(source: string, what: string): Table[];
export function table(source: string, what: string): Table;
export function tasks(source: string): boolean[];
export function slices(source: string): { number: string; done: boolean; features: string[] }[];
