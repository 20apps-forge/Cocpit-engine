import { defineCollection } from "astro:content";
import { docsSchema } from "@astrojs/starlight/schema";

export const collections = {
  docs: defineCollection({ schema: docsSchema() }),
};

// Starlight 0.28.6's generic i18n schema loses its literal keys in this
// TypeScript/Zod combination. Restore only its actual built-in translation
// keys through Starlight's public ambient extension; no runtime config change.
declare global {
  namespace StarlightApp {
    interface I18n {
      "404.text": string;
      "aside.caution": string;
      "aside.danger": string;
      "aside.note": string;
      "aside.tip": string;
      "builtWithStarlight.label": string;
      "customUi.heading": string;
      "customUi.text": string;
      "expressiveCode.copyButtonCopied": string;
      "expressiveCode.copyButtonTooltip": string;
      "expressiveCode.terminalWindowFallbackTitle": string;
      "fileTree.directory": string;
      "i18n.untranslatedContent": string;
      "languageSelect.accessibleLabel": string;
      "menuButton.accessibleLabel": string;
      "page.draft": string;
      "page.editLink": string;
      "page.lastUpdated": string;
      "page.nextLink": string;
      "page.previousLink": string;
      "pagefind.alt_search": string;
      "pagefind.clear_search": string;
      "pagefind.filters_label": string;
      "pagefind.load_more": string;
      "pagefind.many_results": string;
      "pagefind.one_result": string;
      "pagefind.search_label": string;
      "pagefind.search_suggestion": string;
      "pagefind.searching": string;
      "pagefind.zero_results": string;
      "search.cancelLabel": string;
      "search.ctrlKey": string;
      "search.devWarning": string;
      "search.label": string;
      "sidebarNav.accessibleLabel": string;
      "skipLink.label": string;
      "tableOfContents.onThisPage": string;
      "tableOfContents.overview": string;
      "themeSelect.accessibleLabel": string;
      "themeSelect.auto": string;
      "themeSelect.dark": string;
      "themeSelect.light": string;
    }
  }
}
