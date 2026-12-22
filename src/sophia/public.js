export const publicSophia = {
  name: "ask_sophia",
  description: "Delegate a goal to Sophia for source-linked matches, workflow steps and a PAIRS verification check. Pass location separately for events. Use event_id from find_hackathons for an application brief. Public, no account memory, no AI drafting, no submissions. Use the OAuth connector at https://sophia.fhilo.io/api/mcp/sophia for private tasks.",
  inputSchema: {
    type: "object", additionalProperties: false, required: ["objective"],
    properties: {
      objective: {type:"string",minLength:1,maxLength:600},
      location: {type:"string",maxLength:100},
      region: {type:"string",pattern:"^([A-Z]{2}|GLOBAL|INTERNATIONAL)$"},
      event_id: {type:"string",pattern:"^[a-fA-F0-9-]{36}$"},
    },
  },
  outputSchema: {type:"object",properties:{},additionalProperties:true},
  annotations: {readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false},
};
export function publicHandoff({objective, location, region, event_id}) {
  return {objective, location, region, eventId:event_id, allowAI:false};
}
