export const useUi = () => {
  const dialog = useState('ui-dialog', () => ({
    show: false,
    title: '',
    message: '',
    type: 'alert' as 'alert' | 'confirm',
    resolve: null as ((val: boolean) => void) | null,
    confirmText: 'Ya',
    cancelText: 'Batal'
  }));

  const showAlert = (title: string, message: string) => {
    return new Promise<boolean>((resolve) => {
      dialog.value = {
        show: true,
        title,
        message,
        type: 'alert',
        resolve,
        confirmText: 'OK',
        cancelText: ''
      };
    });
  };

  const showConfirm = (title: string, message: string, options?: { confirmText?: string; cancelText?: string }) => {
    return new Promise<boolean>((resolve) => {
      dialog.value = {
        show: true,
        title,
        message,
        type: 'confirm',
        resolve,
        confirmText: options?.confirmText || 'Ya, Lanjutkan',
        cancelText: options?.cancelText || 'Batal'
      };
    });
  };

  const closeDialog = (result: boolean) => {
    if (dialog.value.resolve) {
      dialog.value.resolve(result);
    }
    dialog.value.show = false;
  };

  return {
    dialog,
    showAlert,
    showConfirm,
    closeDialog
  };
};
