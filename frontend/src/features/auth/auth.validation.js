export const PASSWORD_RULES = [
    {
        id: 'length',
        label: 'At least 8 characters',
        test: (value) => value.length >= 8 && value.length <= 72,
    },
    {
        id: 'uppercase',
        label: 'At least 1 uppercase letter (A–Z)',
        test: (value) => /[A-Z]/.test(value),
    },
    {
        id: 'lowercase',
        label: 'At least 1 lowercase letter (a–z)',
        test: (value) => /[a-z]/.test(value),
    },
    {
        id: 'number',
        label: 'At least 1 number (0–9)',
        test: (value) => /\d/.test(value),
    },
    {
        id: 'special',
        label: 'At least 1 special character (@#$%&!)',
        test: (value) => /[^A-Za-z0-9\s]/.test(value),
    },
];

export function getPasswordValidationError(password) {
    const failed = PASSWORD_RULES.filter((rule) => !rule.test(password));
    if (failed.length === 0) return null;
    return `Password needs: ${failed.map((r) => r.label.toLowerCase()).join(', ')}.`;
}
