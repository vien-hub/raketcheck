// The value every Server Action in lib/data/*-actions.ts returns to its form (useActionState).
export type ActionState = { error: string | null; success: string | null }

export const IDLE: ActionState = { error: null, success: null }

export const fail = (error: string): ActionState => ({ error, success: null })
export const done = (success: string): ActionState => ({ error: null, success })
