/**
 * A button label that rolls up on hover while the same words come in from below (the move is in
 * buttons.css). The words are in the page once; the copy that rolls in is drawn from data-label.
 * Put it inside an element with the btn-slide class.
 */
export function SlideLabel({ children }: { children: string }) {
  return (
    <span className="btn-label" data-label={children}>
      <span>{children}</span>
    </span>
  );
}
