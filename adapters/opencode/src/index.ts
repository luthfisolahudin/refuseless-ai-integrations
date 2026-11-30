import { createOpenCodePlugin } from "@luthfisolahudin/ai-integrations-opencode";
import { provider } from "@luthfisolahudin/refuseless-integrations-provider";

export default createOpenCodePlugin(provider.packs[0]!, provider.effort);
