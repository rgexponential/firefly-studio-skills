// Parses `copilot -p --output-format json` JSONL into the facts the evals score.

/**
 * @param {string} jsonl
 * @returns {{ finalText: string, skillsInvoked: string[], toolCalls: { name: string, arguments: unknown }[], models: string[], premiumRequests: number | null, errors: string[] }}
 */
export function parseCopilotJsonl(jsonl) {
  const skillsInvoked = [];
  const toolCalls = [];
  const models = new Set();
  const errors = [];
  const messages = [];
  let finalText = null;
  let premiumRequests = null;

  for (const line of jsonl.split(/\r?\n/)) {
    if (!line.trim()) continue;
    let event;
    try {
      event = JSON.parse(line);
    } catch {
      continue;
    }
    const data = event.data ?? {};
    switch (event.type) {
      case 'tool.execution_start': {
        toolCalls.push({ name: data.toolName, arguments: data.arguments ?? null });
        if (data.toolName === 'skill' && typeof data.arguments?.skill === 'string') {
          const name = data.arguments.skill.trim();
          if (!skillsInvoked.includes(name)) skillsInvoked.push(name);
        }
        break;
      }
      case 'assistant.message': {
        if (data.model) models.add(data.model);
        if (typeof data.content === 'string' && data.content.trim()) {
          messages.push(data.content);
          if (data.phase === 'final_answer') finalText = data.content;
        }
        break;
      }
      case 'session.usage_checkpoint': {
        if (typeof data.totalPremiumRequests === 'number') premiumRequests = data.totalPremiumRequests;
        break;
      }
      case 'session.error': {
        errors.push(data.message ?? JSON.stringify(data));
        break;
      }
      default:
        break;
    }
  }

  return {
    finalText: finalText ?? messages.at(-1) ?? '',
    skillsInvoked,
    toolCalls,
    models: [...models],
    premiumRequests,
    errors,
  };
}
