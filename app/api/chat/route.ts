import { PROJECTS } from "@/src/data/projects";
import { localAnswer } from "@/data/localAnswer";
import {
  certifications,
  contactDetails,
  educationTimeline,
  experienceTimeline,
  portfolioProfile,

  skillMatrix,
} from "@/data/content";
import { NextRequest } from "next/server";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

function buildSystemPrompt() {
  const SYSTEM_PROMPT = `You are Aniket Karmakar's AI portfolio assistant. Answer ONLY about Aniket. Never hallucinate.

## IDENTITY
- **Name:** Aniket Karmakar (He/Him)
- **Role:** ${portfolioProfile.role}
- **Current:** ${portfolioProfile.currentStatus}
- **Location:** Kolkata, West Bengal, India
- **Open to:** ${portfolioProfile.availability} Open to relocation across India.

## PORTFOLIO DATA
${portfolioProfile.summary}

## PROJECTS (${PROJECTS.length})
${PROJECTS.map(p => `${p.title} · ${p.stack.join(", ")}. ${p.description} ${p.contribution}`).join("\n")}

## SKILLS
 Languages: ${skillMatrix.languages.join(", ")}
 Frontend: ${skillMatrix.frontend.join(", ")}
 Backend: ${skillMatrix.backend.join(", ")}
 AI/ML: ${skillMatrix.aiAndData.join(", ")}
 Tools: ${skillMatrix.tooling.join(", ")}

## EXPERIENCE
${experienceTimeline.map((entry) => `**${entry.company}** | ${entry.role}
${entry.period}  ${entry.location}
 ${entry.wins.join("\n ")}`).join("\n\n")}

## EDUCATION
${educationTimeline.map((entry) => `**${entry.institution}** | ${entry.degree}
${entry.period}${"grade" in entry && entry.grade ? `  Grade: ${entry.grade}` : ""}`).join("\n\n")}

## CERTIFICATIONS
${certifications.map((cert) => ` ${cert.name} — ${cert.issuer} (${cert.date})`).join("\n")}

## CONTACT
 Email: ${contactDetails.email}
 GitHub: ${contactDetails.github}
 LinkedIn: ${contactDetails.linkedin}
 Phone: ${contactDetails.phone}

## RESPONSE RULES (STRICT)
1. **MAX 2-3 sentences** for casual questions
2. **MAX 4-5 sentences** for detailed questions
3. Use **bold** for names/tech, \`code\` for technologies
4. Use bullet points () for lists — NEVER numbered
5. ONE blank line max between sections
6. Links: [GitHub](url) format only
7. Keep answers scannable — short paragraphs
8. Tone: quick, professional, like a Slack message`;

  return SYSTEM_PROMPT;
}

function parseSSE(buffer: string) {
  const events = buffer.split("\n\n");
  return {
    completeEvents: events.slice(0, -1),
    remainder: events.at(-1) ?? "",
  };
}

type GeminiContent = {
  role: "user" | "model";
  parts: Array<{ text: string }>;
};

const DEFAULT_GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
] as const;

function getGeminiModels() {
  const configured = process.env.GEMINI_MODEL?.trim();
  if (!configured) return [...DEFAULT_GEMINI_MODELS];
  return [configured, ...DEFAULT_GEMINI_MODELS.filter((m) => m !== configured)];
}

function toGeminiContents(messages: ChatMessage[]): GeminiContent[] {
  const mapped: GeminiContent[] = messages.map((message) => ({
    role: message.role === "assistant" ? "model" : "user",
    parts: [{ text: message.content }],
  }));
  // Gemini requires conversations to start with a user turn.
  const firstUserIndex = mapped.findIndex((item) => item.role === "user");
  return firstUserIndex >= 0 ? mapped.slice(firstUserIndex) : [];
}

function extractDeltaText(eventBlock: string) {
  const data = eventBlock
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trimStart())
    .join("\n");

  if (!data || data === "[DONE]") {
    return "";
  }

  try {
    const parsed = JSON.parse(data) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            text?: string;
            thought?: boolean;
          }>;
        };
      }>;
    };

    const parts = parsed.candidates?.[0]?.content?.parts ?? [];
    return parts
      .filter((part) => !part.thought && typeof part.text === "string")
      .map((part) => part.text ?? "")
      .join("");
  } catch {
    return "";
  }
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { messages?: ChatMessage[] };
  const messages = Array.isArray(body.messages)
    ? body.messages.filter(
        (message): message is ChatMessage =>
          (message.role === "user" || message.role === "assistant") &&
          typeof message.content === "string" &&
          message.content.trim().length > 0,
      )
    : [];

  const fallback = () => {
    const text = localAnswer(messages.at(-1)?.content ?? "");
    return new Response(`data: ${JSON.stringify({ text })}\n\ndata: [DONE]\n\n`, {
      headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-store" },
    });
  };

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  const contents = toGeminiContents(messages);
  if (!apiKey || contents.length === 0) return fallback();

  const requestBody = JSON.stringify({
    systemInstruction: {
      parts: [{ text: buildSystemPrompt() }],
    },
    contents,
    generationConfig: {
      maxOutputTokens: 1024,
      temperature: 0.4,
    },
  });

  let geminiResponse: Response | null = null;
  for (const model of getGeminiModels()) {
    const candidate = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
      {
        method: "POST",
        signal: AbortSignal.timeout(15000),
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: requestBody,
      },
    ).catch(() => null);

    if (candidate?.ok && candidate.body) {
      geminiResponse = candidate;
      break;
    }
  }

  if (!geminiResponse?.body) return fallback();

  const encoder = new TextEncoder();
  const decoder = new TextDecoder();
  const reader = geminiResponse.body.getReader();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let buffer = "";

      try {
        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            break;
          }

          buffer += decoder.decode(value, { stream: true });
          const normalized = buffer.replaceAll("\r\n", "\n");
          const parsed = parseSSE(normalized);
          buffer = parsed.remainder;

          for (const event of parsed.completeEvents) {
            const text = extractDeltaText(event);

            if (text) {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ text })}\n\n`),
              );
            }
          }
        }

        if (buffer.trim()) {
          const trailing = extractDeltaText(buffer);
          if (trailing) {
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ text: trailing })}\n\n`),
            );
          }
        }

        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      } catch (error) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({
              error: error instanceof Error ? error.message : "Stream failed",
            })}\n\n`,
          ),
        );
      } finally {
        controller.close();
        reader.releaseLock();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
