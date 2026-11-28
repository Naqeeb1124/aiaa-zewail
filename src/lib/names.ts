/**
 * Name helpers shared by sign-in, the application form and the admin views.
 * Kept free of Firebase imports so they can be unit tested on their own.
 */

/**
 * Normalises capitalisation word by word. A word typed entirely in lower or
 * upper case ("fahmy", "OMAR") becomes "Fahmy" / "Omar"; a word with
 * deliberate mixed case ("AbdelRahman") is left alone. Hyphenated parts are
 * handled separately ("el-sayed" → "El-Sayed"), and scripts without case, such
 * as Arabic, pass through unchanged.
 */
export const formatPersonName = (raw: string | null | undefined): string => {
    const fixPart = (part: string) => {
        if (part.length < 2) return part.toUpperCase();
        const lower = part.toLowerCase();
        const upper = part.toUpperCase();
        if (part !== lower && part !== upper) return part;
        return upper.charAt(0) + lower.slice(1);
    };

    return (raw || '')
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .map(word => word.split('-').map(fixPart).join('-'))
        .join(' ');
};

export interface ParsedName {
    firstName: string;
    lastName: string;
    fullName: string;
    studentId: string;
}

/**
 * Extracts the name and student ID from a Zewail City Google display name.
 * Handles "First Last 202200281" and "First Last-202200281". Batch 2026
 * onwards puts a three-part name before the ID ("Sara Karim Elmasry
 * 202619907"); the first word is the first name and the rest the last name.
 */
export const parseZewailName = (displayName: string | null | undefined): ParsedName => {
    let namePart = (displayName || '').trim();
    let studentId = '';

    const idMatch = namePart.match(/[\s-](20\d{7})$/);
    if (idMatch) {
        studentId = idMatch[1];
        namePart = namePart.substring(0, idMatch.index).trim();
    }

    const fullName = formatPersonName(namePart);
    const parts = fullName.split(' ').filter(Boolean);

    return {
        firstName: parts[0] || '',
        lastName: parts.slice(1).join(' '),
        fullName,
        studentId,
    };
};

/** Splits a display name with no student-ID convention (external accounts). */
export const splitDisplayName = (displayName: string | null | undefined): ParsedName => {
    const fullName = formatPersonName(displayName);
    const parts = fullName.split(' ').filter(Boolean);

    return {
        firstName: parts[0] || '',
        lastName: parts.slice(1).join(' '),
        fullName,
        studentId: '',
    };
};
