export type Attributes = Record<
  string,
  string | number | boolean | null | undefined | Date
>;

export interface Id {
  id: number;
}
