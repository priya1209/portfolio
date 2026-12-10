// Tags an element for the margin inspector: what it's called in code and the
// props that matter. Spread it onto any element: <div {...inspect("Card", { accent: "blue" })}>.
export function inspect(name: string, props: Record<string, string | number | boolean> = {}) {
  return { "data-inspect": name, "data-props": JSON.stringify(props) };
}
