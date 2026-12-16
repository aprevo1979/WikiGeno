import Anthropic from "@anthropic-ai/sdk";

// Verbindung zu Claude (Anthropic). Der Schlüssel steht nur auf dem Server
// in der Umgebungsvariable ANTHROPIC_API_KEY.

export const claudeConfigured = Boolean(process.env.ANTHROPIC_API_KEY);

const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

let client: Anthropic | null = null;

function anthropic(): Anthropic {
  if (!client) client = new Anthropic();
  return client;
}

/** Fehler mit einer Meldung, die der Redaktion so angezeigt werden kann. */
export class ClaudeError extends Error {}

type Effort = "low" | "medium" | "high";

// Bei einer Recherche arbeitet Claude in mehreren Abschnitten; so oft wird höchstens fortgesetzt.
const MAX_RESUMES = 8;

/**
 * Stellt Claude eine Aufgabe und liefert den Antworttext.
 * Mit webSearch darf Claude im Internet suchen und Seiten abrufen.
 * Wirft ClaudeError, wenn keine vollständige Antwort zustande kommt.
 */
export async function askClaude(options: {
  system: string;
  content: Anthropic.Beta.BetaContentBlockParam[];
  effort?: Effort;
  webSearch?: boolean;
}): Promise<string> {
  if (!claudeConfigured) {
    throw new ClaudeError("Der KI-Assistent ist noch nicht eingerichtet (ANTHROPIC_API_KEY fehlt).");
  }

  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: options.content }];
  const texts: string[] = [];
  let container: string | undefined;
  let message: Anthropic.Beta.BetaMessage;

  try {
    for (let round = 0; ; round += 1) {
      // Gestreamt, weil lange Dokumente sonst in Zeitüberschreitungen laufen.
      message = await anthropic()
        .beta.messages.stream({
          model: MODEL,
          max_tokens: 64000,
          thinking: { type: "adaptive" },
          output_config: { effort: options.effort ?? "medium" },
          system: options.system,
          messages,
          ...(options.webSearch
            ? {
                // Suche und Seitenabruf laufen bei Anthropic, nicht auf unserem Server.
                tools: [
                  { type: "web_search_20260318" as const, name: "web_search" as const, max_uses: 15 },
                  { type: "web_fetch_20260318" as const, name: "web_fetch" as const, max_uses: 15 },
                ],
                ...(container ? { container } : {}),
              }
            : {
                // Lehnt das Modell eine Anfrage ab, versucht die API sie auf einem Ersatzmodell.
                betas: ["server-side-fallback-2026-07-01"],
                fallbacks: "default" as const,
              }),
        })
        .finalMessage();

      for (const block of message.content) {
        if (block.type === "text") texts.push(block.text);
      }
      if (message.container?.id) container = message.container.id;

      // "pause_turn": die Recherche ist noch nicht fertig. Die Antwort wird
      // unverändert angehängt, dann setzt die API an derselben Stelle fort.
      if (message.stop_reason !== "pause_turn") break;
      if (round >= MAX_RESUMES) {
        throw new ClaudeError("Die Recherche wurde nicht fertig. Bitte den Auftrag enger fassen.");
      }
      messages.push({ role: "assistant", content: message.content });
    }
  } catch (error) {
    if (error instanceof ClaudeError) throw error;
    if (error instanceof Anthropic.AuthenticationError) {
      throw new ClaudeError("Der Anthropic-Schlüssel wurde abgelehnt. Bitte ANTHROPIC_API_KEY prüfen.");
    }
    if (error instanceof Anthropic.PermissionDeniedError) {
      throw new ClaudeError("Der Anthropic-Schlüssel hat keine Berechtigung für diese Anfrage.");
    }
    if (error instanceof Anthropic.RateLimitError) {
      throw new ClaudeError("Zu viele Anfragen an Claude in kurzer Zeit. Bitte in einigen Minuten erneut versuchen.");
    }
    if (error instanceof Anthropic.BadRequestError) {
      throw new ClaudeError(`Claude konnte die Anfrage nicht verarbeiten: ${error.message}`);
    }
    if (error instanceof Anthropic.APIConnectionError) {
      throw new ClaudeError("Claude war nicht erreichbar. Bitte später erneut versuchen.");
    }
    if (error instanceof Anthropic.APIError) {
      throw new ClaudeError(`Fehler bei Claude (${error.status ?? "unbekannt"}): ${error.message}`);
    }
    throw error;
  }

  if (message.stop_reason === "refusal") {
    throw new ClaudeError("Claude hat diese Anfrage abgelehnt.");
  }

  const text = texts.join("").trim();

  if (message.stop_reason === "max_tokens") {
    throw new ClaudeError(
      "Das Dokument ist für einen Durchgang zu lang: die Antwort wurde abgeschnitten. Bitte in mehreren Teilen hochladen.",
    );
  }
  if (!text) throw new ClaudeError("Claude hat keinen Text zurückgegeben.");
  return text;
}
