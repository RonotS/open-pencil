import { anthropic } from '@ai-sdk/anthropic'
import type { ToolSet } from 'ai'

import type { AIProviderID } from '@open-pencil/core/constants'

/** The name Anthropic's own search takes in a request. */
export const ANTHROPIC_WEB_SEARCH = 'web_search'
/** OpenPencil's own search tool, which Anthropic's stands in for. */
export const OPENPENCIL_WEB_SEARCH = 'search_web'

/** The most searches Anthropic runs for one request, so one step cannot run up the bill. */
const MAX_SEARCHES_PER_REQUEST = 5

/**
 * Anthropic's own web search, which Anthropic runs while Claude answers and bills to the key the
 * chat calls Claude with. Only Anthropic's API has it; its basic version takes every Claude model.
 */
export function anthropicWebSearchTools(providerID: AIProviderID): ToolSet {
  if (providerID !== 'anthropic') return {}
  return {
    [ANTHROPIC_WEB_SEARCH]: anthropic.tools.webSearch_20250305({
      maxUses: MAX_SEARCHES_PER_REQUEST
    })
  }
}
