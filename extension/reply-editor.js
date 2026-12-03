// Chrome serializes each injected function without the surrounding module.
export function checkEditorBeforeDraft(expectedProjectId) {
  const allowedOrigin = location.origin === "https://www.overleaf.com" ||
    location.origin === "https://overleaf.com";
  const projectId = /^\/project\/([0-9a-f]{24})\/?$/i.exec(location.pathname)?.[1];
  if (!allowedOrigin || !projectId || projectId.toLowerCase() !== expectedProjectId) {
    return { ok: false, reason: "wrong-project" };
  }

  for (const composer of document.querySelectorAll(".review-panel-add-comment-editor, .review-panel-comment-input")) {
    if (composer.matches(".review-panel-comment-edit, .review-panel-add-comment-editor:not(.review-panel-comment-input)")) {
      return { ok: false, reason: "existing-draft" };
    }
    const root = composer.shadowRoot ?? composer;
    const textArea = composer.matches("textarea") ? composer : root.querySelector("textarea");
    const content = root.querySelector(".cm-content");
    const view = content?.cmTile?.root?.view ?? content?.cmView?.view;
    const contentLength = view?.state?.doc?.length ??
      (content?.querySelector(".cm-placeholder") ? 0 : content?.textContent.length ?? 0);
    if (textArea?.value || contentLength) return { ok: false, reason: "existing-draft" };
  }

  return { ok: true };
}

// Chrome runs this function in the original tab's main world, where
// CodeMirror attaches its editor view to the reply field's DOM node.
export async function prefillReply(expectedProjectId, firstMessageId, body) {
  const projectMatches = () => {
    const allowedOrigin = location.origin === "https://www.overleaf.com" ||
      location.origin === "https://overleaf.com";
    const projectId = /^\/project\/([0-9a-f]{24})\/?$/i.exec(location.pathname)?.[1];
    return allowedOrigin && projectId !== undefined && projectId.toLowerCase() === expectedProjectId;
  };
  if (!projectMatches()) return { ok: false, reason: "wrong-project" };
  if (typeof firstMessageId !== "string" || !firstMessageId ||
      typeof body !== "string" || !body.trim()) {
    return { ok: false, reason: "input-unavailable" };
  }

  const draft = body.replace(/\r\n?/g, "\n");
  const messageSelector = `#${CSS.escape(`review-panel-comment-options-btn-${firstMessageId}`)}`;
  const selectedComment = ".review-panel-entry-comment.review-panel-entry-selected";
  const replyComposer = ".review-panel-comment-input:not(.review-panel-comment-edit)";
  const deadline = performance.now() + 8000;
  let matchedEntry = false;

  do {
    if (!projectMatches()) return { ok: false, reason: "wrong-project" };
    const entries = Array.from(document.querySelectorAll(selectedComment)).filter((entry) =>
      entry.querySelector(".review-panel-comment-wrapper")?.querySelector(messageSelector)
    );
    if (entries.length > 1) return { ok: false, reason: "not-found" };

    const [entry] = entries;
    if (entry) {
      matchedEntry = true;
      const composers = entry.querySelectorAll(replyComposer);
      if (composers.length > 1) return { ok: false, reason: "input-unavailable" };

      const composer = composers[0];
      const content = (composer?.shadowRoot ?? composer)?.querySelector(".cm-content[contenteditable='true']");
      const view = content?.cmTile?.root?.view ?? content?.cmView?.view;
      if (view && view.contentDOM === content && typeof view.dispatch === "function" && view.state?.doc) {
        if (view.state.doc.length !== 0) return { ok: false, reason: "existing-draft" };

        try {
          view.dispatch({ changes: { from: 0, insert: draft } });
          if (content.isConnected && view.state.doc.toString() === draft) return { ok: true };
        } catch {
          // An unavailable or replaced composer must be reported to the reader.
        }
        return { ok: false, reason: "input-unavailable" };
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  } while (performance.now() < deadline);

  return { ok: false, reason: matchedEntry ? "input-unavailable" : "not-found" };
}
