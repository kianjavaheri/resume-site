// How much larger than usual the page is drawn: 1 up to a 1920px window, then
// in step with it (`html` in App.css). For the few sizes that live in script.
export const rootScale = () =>
  parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1
