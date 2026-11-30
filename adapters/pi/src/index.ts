import { createPiExtension } from "@luthfisolahudin/ai-integrations-pi";
import { provider } from "@luthfisolahudin/refuseless-integrations-provider";

export default createPiExtension(provider.packs[0]!, provider.effort);
