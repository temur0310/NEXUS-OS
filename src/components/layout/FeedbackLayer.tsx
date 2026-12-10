import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { usePersonalOSStore } from '../../store/usePersonalOSStore';
import { Button, Modal } from '../ui/Primitives';

export function FeedbackLayer() {
  const toasts = usePersonalOSStore((s) => s.toasts);
  const dismissToast = usePersonalOSStore((s) => s.dismissToast);
  const confirmDialog = usePersonalOSStore((s) => s.confirmDialog);
  const closeConfirm = usePersonalOSStore((s) => s.closeConfirm);

  return (
    <>
      <div className="fixed bottom-24 right-5 z-[180] flex flex-col gap-2 w-[320px] max-w-[calc(100vw-2rem)] pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 24, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto flex items-start gap-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border-strong)] p-3.5 shadow-xl"
            >
              {toast.variant === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-[var(--accent-secondary)] mt-0.5 shrink-0" />
              ) : toast.variant === 'danger' || toast.variant === 'warning' ? (
                <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
              ) : (
                <Info className="w-4 h-4 text-[var(--accent)] mt-0.5 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[var(--text-primary)]">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-[var(--text-secondary)] truncate">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                aria-label="Dismiss notification"
                className="text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <Modal
        open={confirmDialog.open}
        onClose={closeConfirm}
        title={confirmDialog.title || 'Confirm action'}
        maxWidth="max-w-md"
      >
        <p className="text-sm text-[var(--text-secondary)]">{confirmDialog.message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={closeConfirm}>
            Cancel
          </Button>
          <Button
            variant={confirmDialog.danger ? 'danger' : 'primary'}
            onClick={() => {
              confirmDialog.onConfirm?.();
              closeConfirm();
            }}
          >
            {confirmDialog.confirmLabel || 'Confirm'}
          </Button>
        </div>
      </Modal>
    </>
  );
}
