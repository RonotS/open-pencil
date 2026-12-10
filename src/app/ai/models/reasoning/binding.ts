import { anthropicModelCapabilities } from '@ai-sdk/anthropic'

import type { AIProviderOptions, ReasoningCallSettings } from '@/app/ai/models/reasoning/settings'

const DROP_MISMATCHED_BLOCKS = { prefixMismatchBehavior: 'drop_block' }

/**
 * Claude ties each thinking block to the conversation before it, and from Claude Sonnet 5.5 and
 * Opus 5.5 on, a request whose earlier messages changed since can be refused, which leaves the
 * chat unable to go on. `drop_block` has Anthropic drop such blocks and answer instead.
 *
 * The field is taken only beside adaptive thinking, so it goes only where a request runs that
 * already: at a chosen level, which the AI SDK sends as adaptive thinking with summarized display,
 * or on a model whose thinking cannot be turned off. Off is `between_tools` on models that offer
 * it, which takes no other field, and a model that may run without thinking is left as it is.
 */
export function anthropicThinkingBinding(
  modelID: string,
  reasoning: ReasoningCallSettings['reasoning']
): AIProviderOptions | undefined {
  const capabilities =
    anthropicModelCapabilities(modelID)?.endpoints.messages.capabilities.reasoning
  if (!capabilities?.adaptive) return undefined
  if (reasoning !== undefined && reasoning !== 'none' && reasoning !== 'provider-default') {
    return {
      anthropic: {
        thinking: { type: 'adaptive', display: 'summarized', blockBinding: DROP_MISMATCHED_BLOCKS }
      }
    }
  }
  if (capabilities.canDisable || (reasoning === 'none' && capabilities.betweenTools)) {
    return undefined
  }
  return { anthropic: { thinking: { type: 'adaptive', blockBinding: DROP_MISMATCHED_BLOCKS } } }
}
