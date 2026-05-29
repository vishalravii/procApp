export const VALIDATION_MESSAGES = {
  TITLE_REQUIRED: '件名を入力してください',
  AMOUNT_MIN: '1円以上を入力してください',
  AMOUNT_MAX: '上限を超えています',
} as const;

const MAX_AMOUNT_EXCLUSIVE = 10_000_000;

export type CreateRequestInput = {
  title?: unknown;
  amount?: unknown;
};

export type ValidatedCreateRequest = {
  title: string;
  amount: number;
};

export type ValidationResult =
  | { ok: true; value: ValidatedCreateRequest }
  | { ok: false; message: string };

export function validateCreateRequest(input: CreateRequestInput): ValidationResult {
  const rawTitle = input.title;
  const title =
    typeof rawTitle === 'string'
      ? rawTitle
      : rawTitle === undefined || rawTitle === null
        ? ''
        : String(rawTitle);

  if (!title.trim()) {
    return { ok: false, message: VALIDATION_MESSAGES.TITLE_REQUIRED };
  }

  if (input.amount === undefined || input.amount === null || input.amount === '') {
    return { ok: false, message: VALIDATION_MESSAGES.AMOUNT_MIN };
  }

  const amount = Number(input.amount);

  if (Number.isNaN(amount) || amount < 1) {
    return { ok: false, message: VALIDATION_MESSAGES.AMOUNT_MIN };
  }

  if (amount >= MAX_AMOUNT_EXCLUSIVE) {
    return { ok: false, message: VALIDATION_MESSAGES.AMOUNT_MAX };
  }

  return { ok: true, value: { title: title.trim(), amount } };
}
