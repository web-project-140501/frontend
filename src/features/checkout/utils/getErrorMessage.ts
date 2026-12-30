import { ApiError } from '@/shared/utils/ApiError'

export function getErrorMessage(error: Error) {
  return error instanceof ApiError ? error.message : 'مشکلی پیش آمد. دوباره تلاش کنید.'
}
