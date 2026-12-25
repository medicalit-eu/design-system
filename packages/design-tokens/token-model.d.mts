export type Override = 'none' | 'app' | 'tenant'
export type TokenValue =
  string | string[] | number | { value: number; unit: 'px' | 'rem' } | { color: string; position: number }[]

export function validate(
  core: unknown,
  app?: unknown,
  tenant?: unknown,
): {
  entries: Map<string, { type: string; token: Record<string, unknown> }>
  values: Map<string, TokenValue>
  permissions: Map<string, Override>
  checks: Array<{ foreground: string; background: string; ratio: number; minimum: number }>
}

export function meta(node: object): Record<string, unknown>
export function hex(value: unknown): string
