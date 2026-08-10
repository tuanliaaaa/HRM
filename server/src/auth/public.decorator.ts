import { SetMetadata } from '@nestjs/common'

export const IS_PUBLIC_KEY = 'isPublic'

// Marks a route as reachable without a Bearer token (e.g. the login endpoint).
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true)
