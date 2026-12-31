// PDF open parameters: `pagemode=none` asks for neither the outline nor the
// thumbnail panel; `navpanes=0` is Adobe's equivalent. Viewers that don't
// recognise them ignore the fragment, so this degrades harmlessly.
export const pdfHref = (src: string) => `${src.split('#')[0]}#pagemode=none&navpanes=0`
