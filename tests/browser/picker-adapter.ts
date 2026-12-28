// Exercise Android selection callbacks with a real date/time input in the browser harness.
import type { AndroidNativeProps } from '@react-native-community/datetimepicker';
import { localDate } from '../../src/ui/utils';
export const DateTimePickerAndroid = {
  open({ mode = 'date', value, onValueChange }: AndroidNativeProps) {
    const dialog = document.createElement('dialog');
    const input = document.createElement('input');
    input.type = mode;
    input.value = mode === 'date' ? localDate(value) : value.toTimeString().slice(0, 5);
    input.onchange = () => {
      const date = new Date(
        mode === 'date' ? input.value + 'T12:00:00' : localDate(value) + 'T' + input.value,
      );
      onValueChange?.(
        { nativeEvent: { timestamp: date.getTime(), utcOffset: -date.getTimezoneOffset() } },
        date,
      );
      dialog.close();
    };
    dialog.onclose = () => dialog.remove();
    dialog.append(input);
    document.body.append(dialog);
    dialog.showModal();
  },
};
