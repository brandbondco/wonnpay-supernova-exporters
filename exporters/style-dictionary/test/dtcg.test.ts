import assert from "node:assert/strict"
import test from "node:test"
import { Token, TokenType } from "@supernovaio/sdk-exporters"
import { TokenOutputSchema } from "../config"
import { tokenLeaf } from "../src/utils/dtcg"

const token = (overrides: Partial<Token>): Token => ({
  id: "token-id",
  idInVersion: "token-version-id",
  brandId: "brand-id",
  designSystemVersionId: "version-id",
  name: "md",
  description: "",
  tokenType: TokenType.dimension,
  tokenPath: ["spacing"],
  origin: null,
  parentGroupId: null,
  collectionId: null,
  createdAt: null,
  updatedAt: null,
  ...overrides,
} as Token)

test("emits DTCG token keys and descriptions", () => {
  const result = tokenLeaf(
    "#84ba43",
    token({ tokenType: TokenType.color, name: "brand" }),
    "color",
    TokenOutputSchema.Dtcg,
    true,
    "Wonn Pay brand green",
  )

  assert.deepEqual(result, {
    $value: "#84ba43",
    $type: "color",
    $description: "Wonn Pay brand green",
  })
})

test("converts React Native pixel dimensions to numbers", () => {
  const result = tokenLeaf(
    "12px",
    token({ tokenType: TokenType.space }),
    "space",
    TokenOutputSchema.Dtcg,
    true,
  )

  assert.deepEqual(result, { $value: 12, $type: "dimension" })
})

test("converts weight paths to unitless fontWeight strings", () => {
  const result = tokenLeaf(
    "400px",
    token({ tokenPath: ["primitive", "type", "weight"], name: "regular" }),
    "dimension",
    TokenOutputSchema.Dtcg,
    true,
  )

  assert.deepEqual(result, { $value: "400", $type: "fontWeight" })
})

test("preserves references for Style Dictionary resolution", () => {
  const result = tokenLeaf(
    "{primitive.spacing.md}",
    token({ tokenType: TokenType.space }),
    "space",
    TokenOutputSchema.Dtcg,
    true,
  )

  assert.deepEqual(result, {
    $value: "{primitive.spacing.md}",
    $type: "dimension",
  })
})

test("types references to weight tokens as fontWeight", () => {
  const result = tokenLeaf(
    "{dimension.weight.regular}",
    token({ tokenPath: ["semantic", "body"], name: "regular" }),
    "dimension",
    TokenOutputSchema.Dtcg,
    true,
  )

  assert.deepEqual(result, {
    $value: "{dimension.weight.regular}",
    $type: "fontWeight",
  })
})

test("can still emit legacy keys when explicitly selected", () => {
  const result = tokenLeaf(
    "16px",
    token({ tokenType: TokenType.fontSize }),
    "fontSize",
    TokenOutputSchema.Legacy,
    false,
  )

  assert.deepEqual(result, { value: "16px", type: "dimension" })
})
