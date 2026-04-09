const { isValidEmail, isValidPassword, isValidAge } = require('../src/validators');

describe('Fonctions de validation', () => {

    // --- 7 TESTS POUR L'EMAIL ---
    describe('isValidEmail', () => {
        test('1. "user@example.com" -> true', () => {
            expect(isValidEmail("user@example.com")).toBe(true);
        });
        test('2. "user.name+tag@domain.co" -> true', () => {
            expect(isValidEmail("user.name+tag@domain.co")).toBe(true);
        });
        test('3. "invalid" -> false', () => {
            expect(isValidEmail("invalid")).toBe(false);
        });
        test('4. "@domain.com" -> false', () => {
            expect(isValidEmail("@domain.com")).toBe(false);
        });
        test('5. "user@" -> false', () => {
            expect(isValidEmail("user@")).toBe(false);
        });
        test('6. "" (vide) -> false', () => {
            expect(isValidEmail("")).toBe(false);
        });
        test('7. null -> false', () => {
            expect(isValidEmail(null)).toBe(false);
        });
    });

    // --- 7 TESTS POUR LE MOT DE PASSE ---
    describe('isValidPassword', () => {
        test('8. "Passw0rd!" -> valide', () => {
            const res = isValidPassword("Passw0rd!");
            expect(res.valid).toBe(true);
            expect(res.errors.length).toBe(0);
        });
        test('9. "short" -> invalide (erreurs multiples)', () => {
            const res = isValidPassword("short");
            expect(res.valid).toBe(false);
            expect(res.errors).toContain("Le mot de passe doit faire au moins 8 caractères.");
        });
        test('10. "alllowercase1!" -> erreur majuscule manquante', () => {
            const res = isValidPassword("alllowercase1!");
            expect(res.valid).toBe(false);
            expect(res.errors).toContain("Il manque au moins une majuscule.");
        });
        test('11. "ALLUPPERCASE1!" -> erreur minuscule manquante', () => {
            const res = isValidPassword("ALLUPPERCASE1!");
            expect(res.valid).toBe(false);
            expect(res.errors).toContain("Il manque au moins une minuscule.");
        });
        test('12. "NoDigits!here" -> erreur chiffre manquant', () => {
            const res = isValidPassword("NoDigits!here");
            expect(res.valid).toBe(false);
            expect(res.errors).toContain("Il manque au moins un chiffre.");
        });
        test('13. "NoSpecial1here" -> erreur spécial manquant', () => {
            const res = isValidPassword("NoSpecial1here");
            expect(res.valid).toBe(false);
            expect(res.errors).toContain("Il manque au moins un caractère spécial (!@#$%^&*).");
        });
        test('14. "" et null -> invalide', () => {
            expect(isValidPassword("").valid).toBe(false);
            expect(isValidPassword(null).valid).toBe(false);
        });
    });

    // --- 8 TESTS POUR L'ÂGE ---
    describe('isValidAge', () => {
        test('15. 25 -> true', () => {
            expect(isValidAge(25)).toBe(true);
        });
        test('16. 0 -> true', () => {
            expect(isValidAge(0)).toBe(true);
        });
        test('17. 150 -> true', () => {
            expect(isValidAge(150)).toBe(true);
        });
        test('18. -1 -> false', () => {
            expect(isValidAge(-1)).toBe(false);
        });
        test('19. 151 -> false', () => {
            expect(isValidAge(151)).toBe(false);
        });
        test('20. 25.5 -> false (pas un entier)', () => {
            expect(isValidAge(25.5)).toBe(false);
        });
        test('21. "25" -> false (pas un nombre)', () => {
            expect(isValidAge("25")).toBe(false);
        });
        test('22. null -> false', () => {
            expect(isValidAge(null)).toBe(false);
        });
    });
});