// The only error the *Api.ts files throw. `message` is shown above the form and
// `fieldErrors` next to the fields, such as { email: 'این ایمیل قبلاً ثبت شده است.' }.
export class ApiError extends Error {
  fieldErrors: Record<string, string>

  constructor(message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.fieldErrors = fieldErrors
  }
}
