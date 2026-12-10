import BeyondTeaser from "@/components/BeyondTeaser";
import Experiance from "@/components/Experiance";
import Hero from "@/components/Hero";
import PageShell from "@/components/PageShell";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";

export default function Home() {
  return (
    <PageShell>
      <Hero />
      <Projects />
      <Skills />
      <Experiance />
      <BeyondTeaser />
    </PageShell>
  );
}
