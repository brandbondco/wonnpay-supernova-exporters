import { Token, TokenType } from "@supernovaio/sdk-exporters"
import { TokenOutputSchema } from "../../config"

const dimensionTypes = new Set<TokenType>([
  TokenType.radius,
  TokenType.borderWidth,
  TokenType.dimension,
  TokenType.fontSize,
  TokenType.letterSpacing,
  TokenType.lineHeight,
  TokenType.paragraphSpacing,
  TokenType.size,
  TokenType.space,
])

const isReference = (value: string): boolean => /^\{[^}]+\}$/.test(value)

const isWeightToken = (token: Token, value?: string): boolean => {
  if (token.tokenType === TokenType.fontWeight) return true

  const tokenParts = [...(token.tokenPath || []), token.name]
  const referencePath = value?.match(/^\{([^}]+)\}$/)?.[1]
  if (referencePath) tokenParts.push(...referencePath.split("."))

  return tokenParts.some((part) => {
    const normalized = part.toLowerCase().replace(/[^a-z]/g, "")
    return normalized === "weight" || normalized === "fontweight"
  })
}

export function normalizedTokenType(
  token: Token,
  sourceType: string,
  value: string,
): string {
  if (isWeightToken(token, value)) return "fontWeight"
  if (dimensionTypes.has(token.tokenType)) return "dimension"
  return sourceType
}

export function normalizedTokenValue(
  value: string,
  token: Token,
  reactNativeValues: boolean,
): string | number {
  if (!reactNativeValues || isReference(value)) return value

  const pixelValue = value.match(/^(-?\d+(?:\.\d+)?)px$/)
  if (!pixelValue) return value

  if (isWeightToken(token)) return pixelValue[1]
  if (dimensionTypes.has(token.tokenType)) return Number(pixelValue[1])

  return value
}

export function tokenLeaf(
  value: string,
  token: Token,
  sourceType: string,
  schema: TokenOutputSchema,
  reactNativeValues: boolean,
  description?: string,
): Record<string, unknown> {
  const normalizedValue = normalizedTokenValue(value, token, reactNativeValues)
  const normalizedType = normalizedTokenType(token, sourceType, value)

  if (schema === TokenOutputSchema.Dtcg) {
    return {
      $value: normalizedValue,
      $type: normalizedType,
      ...(description ? { $description: description } : {}),
    }
  }

  return {
    value: normalizedValue,
    type: normalizedType,
    ...(description ? { description } : {}),
  }
}
