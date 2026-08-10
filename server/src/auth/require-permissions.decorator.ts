import { SetMetadata } from '@nestjs/common'

export const PERMISSIONS_KEY = 'requiredPermissions'

// Any one of the listed permission keys is sufficient to pass.
export const RequirePermissions = (...keys: string[]) => SetMetadata(PERMISSIONS_KEY, keys)
