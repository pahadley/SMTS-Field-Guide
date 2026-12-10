import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, ChevronRight } from "lucide-react";
import { filterSkillCards, marchFilters, skillCards } from "@/data/skills";

export const Route = createFileRoute("/skills/")({
  head: () => ({
    meta: [
      { title: "Skill Cards | SMTS Field Guide" },
      { name: "description", content: "Visual TCCC-CMC skill card quick reference, filterable by MARCH-PAWS." },
      { property: "og:title", content: "Skill Cards | SMTS Field Guide" },
      { property: "og:description", content: "Visual TCCC-CMC skill card quick reference." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SkillCards,
});

function SkillCards() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const cards = filterSkillCards(category, search);
  return (
    <>
      <div className="page-heading">
        <div className="eyebrow mb-2">TCCC-CMC Visual Quick Reference</div>
        <h1 className="display-title">
          Skill Cards<span className="text-primary">.</span>
        </h1>
        <p className="mt-3 text-muted-foreground">{skillCards.length} card{skillCards.length === 1 ? "" : "s"} loaded</p>
      </div>
      <div className="search-sticky">
        <label className="search-field">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(event) => { setSearch(event.target.value); }}
            placeholder="Search skill cards"
            aria-label="Search skill cards"
          />
        </label>
        <div className="skill-pills" role="group" aria-label="MARCH-PAWS filter">
          {[{ id: "all", label: "All" }, ...marchFilters].map((filter) => (
            <button
              key={filter.id}
              type="button"
              className="skill-pill"
              title={filter.label}
              aria-pressed={category === filter.id}
              onClick={() => { setCategory(filter.id); }}
            >
              {filter.id === "all" ? "All" : filter.id === "Ab" ? "A" : filter.id}
              {filter.id === "Ab" ? <span className="sr-only"> (Antibiotics)</span> : null}
            </button>
          ))}
        </div>
      </div>
      <ul className="mx-auto mt-5 grid max-w-3xl gap-3">
        {cards.map((card) => (
          <li key={card.skillId}>
            <Link to="/skills/$skillId/" params={{ skillId: card.skillId }} className="skill-row">
              <span className="skill-badge">{card.marchCategory}</span>
              <span className="min-w-0">
                <span className="block font-semibold">{card.title}</span>
                <span className="block text-sm text-muted-foreground">{card.indication} · {card.skillId}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-muted-foreground" />
            </Link>
          </li>
        ))}
      </ul>
      {cards.length === 0 ? <p className="mt-6 text-center text-muted-foreground">No skill cards match. More cards appear here as they are added.</p> : null}
    </>
  );
}
