// Digits stay raw and LTR so the caret never jumps; the YER-formatted preview
// is rendered below with its own testID (real formatting, no cursor bugs).
import { useTranslation } from 'react-i18next';
import { Text, TextInput } from '@/components/ui';
import { useHomeFormatters } from '@/features/home/hooks/use-home-formatters';

export interface MoneyInputProps {
  readonly testID: string;
  readonly label: string;
  readonly value: number | null;
  readonly onChange: (value: number | null) => void;
  readonly required?: boolean;
  readonly helpText?: string;
  readonly errorText?: string;
  readonly maxDigits?: number;
}

export function MoneyInput({
  testID,
  label,
  value,
  onChange,
  required = false,
  helpText,
  errorText,
  maxDigits = 9,
}: MoneyInputProps) {
  const { t } = useTranslation();
  const format = useHomeFormatters();

  return (
    <>
      <TextInput
        testID={testID}
        label={label}
        required={required}
        keyboardType="number-pad"
        helpText={helpText}
        errorText={errorText}
        value={value === null ? '' : String(value)}
        onChangeText={(text) => {
          const digits = text.replace(/\D/g, '').slice(0, maxDigits);
          onChange(digits.length === 0 ? null : Number.parseInt(digits, 10));
        }}
      />
      <Text variant="caption" color="secondary" testID={`${testID}-preview`}>
        {t('tools:budget.money.preview', {
          amount: format.number(value ?? 0),
        })}
      </Text>
    </>
  );
}
