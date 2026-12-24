(() => {
    "use strict";

    const diagrams = Array.from(document.querySelectorAll("pre.mermaid"), node => ({
        node, source: node.textContent,
    }));
    if (!diagrams.length || document.getElementById("gcca-mermaid")) return;

    const script = document.createElement("script");
    script.id = "gcca-mermaid";
    script.src = "https://cdn.jsdelivr.net/npm/mermaid@12.3.0/dist/mermaid.min.js";
    script.onload = () => {
        const root = document.documentElement;
        const system = matchMedia("(prefers-color-scheme: light)");
        const theme = () => root.dataset.theme || (system.matches ? "light" : "dark");
        let current;
        let rendering = false;

        async function render() {
            if (rendering || current === theme()) return;
            rendering = true;
            current = theme();
            const dark = current === "dark";
            mermaid.initialize({
                startOnLoad: false, securityLevel: "strict", suppressErrorRendering: true,
                theme: dark ? "dark" : "default",
            });
            for (const [index, {node, source}] of diagrams.entries()) {
                try {
                    const {svg} = await mermaid.render(`diagram-${current}-${index}`, source);
                    node.innerHTML = svg;
                    node.dataset.palette = current;
                } catch (error) {
                    node.textContent = source;
                    console.warn("Mermaid diagram failed", error);
                }
            }
            rendering = false;
            // A theme change may have arrived during an asynchronous render.
            if (current !== theme()) render();
        }

        new MutationObserver(render).observe(root, {attributeFilter: ["data-theme"]});
        system.addEventListener("change", render);
        render();
    };
    document.head.appendChild(script);
})();
