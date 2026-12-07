export type Chakra = {
  /** Etapa 0 a 4: Rasenshuriken, inestable, Ōdama, Rasengan, incompleto. */
  stage: number
  /** Porcentaje de la ventana de contexto usado; null antes de la primera respuesta. */
  percent: number | null
}

/** Una ventana de límite de uso, como la da `$.session.usage().rateLimits`. */
export type Limit = {
  /** `five_hour`, `seven_day` o `spend_limit`. */
  kind: string
  /** Porcentaje usado de la ventana, 0 a 100. */
  percentUsed: number
  /** Instante ISO en que la ventana se renueva; null si no se conoce. */
  resetsAt: string | null
}

declare module 'claude-code' {
  interface PluginState {
    rasenshuriken: { chakra: Chakra; isBandHidden: boolean; limits: Limit[] }
  }
}
