import type { PromptInput } from "@/lib/contracts";
import { errorResponse, getOpenCode } from "@/lib/server/opencode";

const injectedProfiles = new Map<string, string>();

export async function POST(
  request: Request,
  context: RouteContext<"/api/opencode/sessions/[id]/prompt">,
) {
  try {
    const { id } = await context.params;
    const input = (await request.json()) as PromptInput;
    const text = typeof input.text === "string" ? input.text.trim() : "";
    if (!text) return Response.json({ error: "La instrucción no puede estar vacía." }, { status: 400 });
    if (text.length > 32_000) {
      return Response.json({ error: "La instrucción supera el límite de 32 000 caracteres." }, { status: 413 });
    }

    const profile = input.profile;
    const instructions = typeof profile?.instructions === "string"
      ? profile.instructions.trim().slice(0, 8000)
      : "";
    const skills = profile?.skills
      ?.filter((skill): skill is string => typeof skill === "string" && Boolean(skill.trim()))
      .slice(0, 24)
      .map((skill) => ({ id: skill.trim() }));
    const model = profile?.model &&
      typeof profile.model.id === "string" &&
      typeof profile.model.providerID === "string"
      ? profile.model
      : undefined;

    const { client } = await getOpenCode();

    if (profile) {
      const profileKey = `${profile.id}:${instructions}`;
      if (injectedProfiles.get(id) !== profileKey) {
        await client.session.update({
          sessionID: id,
          metadata: { workspaceProfile: profile.id },
        });
        if (instructions) {
          await client.session.synthetic({
            sessionID: id,
            text: instructions,
            description: `Modo ${profile.label}`,
            resume: false,
            metadata: { workspaceProfile: profile.id },
          });
        }
        injectedProfiles.set(id, profileKey);
      }
      if (model) await client.session.switchModel({ sessionID: id, model });
    }

    await client.session.prompt({
      sessionID: id,
      text,
      skills,
      metadata: profile ? { workspaceProfile: profile.id } : undefined,
    });
    return Response.json({ ok: true }, { status: 202 });
  } catch (error) {
    return errorResponse(error, "No se pudo enviar la instrucción.");
  }
}
