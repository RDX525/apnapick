import { BackLink } from "@/components/navigation/back-link";

type InfoSection = {
  title: string;
  body: string;
};

export function InfoPage({
  title,
  description,
  sections,
}: {
  eyebrow: string;
  title: string;
  description: string;
  sections: InfoSection[];
}) {
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 pb-20 sm:px-6">
      <BackLink href="/" />
      <header className="mt-6 max-w-3xl">
        <h1 className="font-display text-ink text-4xl leading-[1.05] text-balance sm:text-6xl">
          {title}
        </h1>
        <p className="text-muted-foreground mt-5 text-lg leading-relaxed">
          {description}
        </p>
      </header>
      <div className="border-border mt-12 border-t">
        {sections.map((section) => (
          <section
            key={section.title}
            className="border-border grid gap-2 border-b py-8 sm:grid-cols-[14rem_1fr] sm:gap-8"
          >
            <h2 className="font-display text-ink text-xl">{section.title}</h2>
            <p className="text-muted-foreground leading-relaxed">{section.body}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
