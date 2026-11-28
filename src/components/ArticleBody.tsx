// Renders blog content (lightweight markdown: "###" headings, "*"/"1." lists, paragraphs).
// No hooks, so it works in both server and client components.
export default function ArticleBody({ content }: { content: string }) {
  return (
    <article className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-350 text-sm sm:text-base leading-relaxed space-y-5 font-medium">
      {content.split("\n\n").map((para, i) => {
        if (para.startsWith("###")) {
          return (
            <h3 key={i} className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white pt-4 tracking-tight">
              {para.replace("###", "").trim()}
            </h3>
          );
        }
        if (para.startsWith("1.") || para.startsWith("*")) {
          const lines = para.split("\n");
          return (
            <ul key={i} className="list-disc pl-6 space-y-2">
              {lines.map((line, li) => {
                const cleanLine = line.replace(/^\d+\.\s+\*\*/, "").replace(/^\*\s+\*\*/, "").replace(/^\*/, "").replace(/^\d+\./, "").trim();
                // split by first "**" check to highlight bold sub-headings
                if (line.includes("**")) {
                  const parts = cleanLine.split("**");
                  return (
                    <li key={li}>
                      <strong className="text-gray-900 dark:text-white">{parts[0]}</strong>
                      {parts[1]}
                    </li>
                  );
                }
                return <li key={li}>{cleanLine}</li>;
              })}
            </ul>
          );
        }
        return <p key={i}>{para}</p>;
      })}
    </article>
  );
}
