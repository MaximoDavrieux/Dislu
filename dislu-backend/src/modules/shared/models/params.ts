type ExtractMethodNames<T> = {
  [K in keyof T]: T[K] extends (...args: any[]) => any ? K : never;
}[keyof T];

type Params<T> = Omit<T, ExtractMethodNames<T>>;

export default Params;
