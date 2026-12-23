import { contactDetails, portfolioProfile, experienceTimeline } from "./content";
import { PROJECTS } from "@/src/data/projects";

export function localAnswer(question: string) {
  const q = question.toLowerCase();
  const project = PROJECTS.find((p) => q.includes(p.title.toLowerCase()) || q.includes(`@${p.id}`));

  const contextMatches: string[] = [];
  if (q.includes("@parry")) {
    const parry = PROJECTS.find((p) => p.id === "parry");
    if (parry) contextMatches.push(`**Parry**: ${parry.description}`);
  }
  if (q.includes("@seple")) {
    contextMatches.push(`**SEPLE**: ${experienceTimeline[0].period} — ${experienceTimeline[0].wins.slice(0, 3).join(" ")}`);
  }
  if (q.includes("@skills")) {
    contextMatches.push("**Core stack**: TypeScript, React, Next.js, Python, Supabase, MCP. Go is AI-agent-assisted (Vahnly backend).");
  }
  if (q.includes("@experience")) {
    contextMatches.push(`**Experience**: ${experienceTimeline[0].role} at ${experienceTimeline[0].company} (${experienceTimeline[0].period}). ${experienceTimeline[0].wins[0]}`);
  }
  if (q.includes("@projects")) {
    contextMatches.push(
      PROJECTS.filter((item) => item.featured)
        .map((item) => `- **${item.title}** — ${item.tagline}`)
        .join("\n"),
    );
  }

  const answer = contextMatches.length
    ? contextMatches.join("\n\n")
    : /email|contact|reach|hire|phone/i.test(question)
      ? `Email ${contactDetails.email} or call ${contactDetails.phone}. ${contactDetails.status} Open to relocate anywhere in India.`
      : project
        ? `**${project.title}** — ${project.description}`
        : /skill|stack|technolog/i.test(question)
          ? "Core stack: TypeScript, React, Next.js, Python, Supabase, and MCP. Go is used on the AI-agent-assisted Vahnly backend."
          : /experience|work|job|role|location|seple/i.test(question)
            ? `${portfolioProfile.currentStatus}, Kolkata, India (${experienceTimeline[0].period}). ${experienceTimeline[0].wins[0]} Also built Dexter live and Tender Agent.`
            : /projects|built|featured/i.test(question)
              ? PROJECTS.filter((item) => item.featured).map((item) => `- **${item.title}** — ${item.tagline}`).join("\n")
              : "I can pull up Aniket’s projects, skills, experience, or contact details. Try `@parry`, `@seple`, or ask about featured work.";

  return "**Local portfolio guide**\n\n" + answer;
}
