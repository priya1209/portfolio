import Contact from "./Contact";
import Dock from "./Dock";
import Nav from "./Nav";
import EdgeWashes from "./EdgeWashes";

// Everything both pages share: edge washes, progress bar + dock, the top
// bar and the footer, around a centred column.
export default function PageShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen overflow-x-clip">
      <EdgeWashes />
      <Dock />
      <div data-column className="relative z-10 mx-auto w-full max-w-[42rem] px-5 sm:px-6">
        <Nav />
        <main>{children}</main>
        <Contact />
      </div>
    </div>
  );
}
