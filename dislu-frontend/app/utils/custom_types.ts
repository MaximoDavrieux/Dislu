export type MessagesMap = Partial<Record<number, string>>;

export const defaultMessages: MessagesMap = {
  200: "Ok",
  201: "Created",
  202: "Inscripto con éxito",
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  500: "Internal Server Error",
};

export class ResponseCustom extends Response {
  ifOk<T>(fn: () => T): T | null {
    {
      if (this.ok) {
        return fn();
      }
      return null;
    }
  }
}
