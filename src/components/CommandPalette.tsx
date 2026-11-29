type Action = { label: string; hint: string; run: () => void }

type Props = {
  actions: Action[]
  onClose: () => void
}

export function CommandPalette({ actions, onClose }: Props) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="palette" onClick={(e) => e.stopPropagation()}>
        <div className="palette-head">
          <span>// COMMANDS</span>
          <kbd>esc</kbd>
        </div>
        {actions.map((a) => (
          <button key={a.label} className="palette-item" onClick={() => { a.run(); onClose() }}>
            <span>{a.label}</span>
            <kbd>{a.hint}</kbd>
          </button>
        ))}
      </div>
    </div>
  )
}
