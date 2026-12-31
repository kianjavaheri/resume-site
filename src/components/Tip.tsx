import React from 'react'
import '../styling/components/Tip.css'

/* The tooltip on a control that has a key of its own: what it does, unless the
   control already says so, then the key. It goes inside the control, which places it (Tip.css). Decorative to a
   screen reader: the control's name and `aria-keyshortcuts` say the same. */
function Tip({ keys, children }: { keys: string; children?: React.ReactNode }) {
  return (
    <span className="tip" aria-hidden="true">
      {children ? <span className="tip-name">{children}</span> : null}
      <span className="tip-key">{keys}</span>
    </span>
  )
}

export default Tip
