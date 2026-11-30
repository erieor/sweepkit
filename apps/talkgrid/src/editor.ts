import type { BoardCell } from './board';

/**
 * editor.ts — cell edit dialog.
 *
 * Opens a <dialog> modal to edit a cell's label and symbol.
 * Pauses the scanner while open; resumes on close.
 * All controls are reachable by Tab; focus is trapped within the dialog.
 */

export interface EditorCallbacks {
  onSave: (patch: Partial<Pick<BoardCell, 'label' | 'symbol'>>) => void;
  onCancel: () => void;
}

let _dialog: HTMLDialogElement | null = null;

export function open(
  cell: BoardCell,
  callbacks: EditorCallbacks,
): void {
  // Remove any existing dialog before opening a new one
  _dialog?.remove();

  const dialog = document.createElement('dialog');
  dialog.className = 'tg-editor';
  dialog.setAttribute('aria-label', `Edit cell: ${cell.label}`);
  _dialog = dialog;

  dialog.innerHTML = `
    <form method="dialog" class="tg-editor__form" novalidate>
      <h2 class="tg-editor__title">Edit cell</h2>

      <div class="tg-editor__field">
        <label class="tg-editor__label" for="tg-edit-label">Label (spoken text)</label>
        <input
          id="tg-edit-label"
          class="tg-editor__input"
          type="text"
          name="label"
          value=""
          required
          aria-required="true"
          autocomplete="off"
        />
      </div>

      <div class="tg-editor__field">
        <label class="tg-editor__label" for="tg-edit-symbol">Symbol or emoji</label>
        <input
          id="tg-edit-symbol"
          class="tg-editor__input"
          type="text"
          name="symbol"
          value=""
          autocomplete="off"
        />
      </div>

      <div class="tg-editor__actions">
        <button
          type="button"
          class="tg-editor__btn tg-editor__btn--cancel"
          id="tg-edit-cancel"
          aria-label="Cancel editing"
        >Cancel</button>
        <button
          type="submit"
          class="tg-editor__btn tg-editor__btn--save"
          id="tg-edit-save"
          aria-label="Save cell"
        >Save</button>
      </div>
    </form>
  `;

  document.body.appendChild(dialog);

  // Populate current values after inserting into DOM
  const labelInput = dialog.querySelector<HTMLInputElement>('#tg-edit-label')!;
  const symbolInput = dialog.querySelector<HTMLInputElement>('#tg-edit-symbol')!;
  labelInput.value = cell.label;
  symbolInput.value = cell.symbol;

  // Trap focus within the dialog
  _trapFocus(dialog);

  dialog.showModal();
  labelInput.focus();

  // Save
  const form = dialog.querySelector('form')!;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const label = labelInput.value.trim();
    if (!label) {
      labelInput.setCustomValidity('Label cannot be empty.');
      labelInput.reportValidity();
      return;
    }
    labelInput.setCustomValidity('');
    _close(dialog);
    callbacks.onSave({ label, symbol: symbolInput.value.trim() });
  });

  // Cancel button
  dialog.querySelector('#tg-edit-cancel')!.addEventListener('click', () => {
    _close(dialog);
    callbacks.onCancel();
  });

  // Also handle native dialog close (Escape key)
  dialog.addEventListener('close', () => {
    // If closed by Escape rather than our buttons, treat as cancel
    if (document.body.contains(dialog)) {
      _close(dialog);
      callbacks.onCancel();
    }
  });
}

function _close(dialog: HTMLDialogElement): void {
  dialog.close();
  dialog.remove();
  _dialog = null;
}

/** Trap Tab/Shift+Tab focus cycling within the dialog. */
function _trapFocus(dialog: HTMLDialogElement): void {
  dialog.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.key !== 'Tab') return;

    const focusable = Array.from(
      dialog.querySelectorAll<HTMLElement>(
        'button, input, [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => !el.hasAttribute('disabled'));

    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}
