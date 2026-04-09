function isValidEmail(email) {
    if (!email || typeof email !== 'string') return false;
    // Vérifie qu'il y a du texte, un @, du texte, un point, du texte
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function isValidPassword(password) {
    const result = { valid: false, errors: [] };

    if (!password || typeof password !== 'string') {
        result.errors.push("Le mot de passe est vide.");
        return result;
    }

    if (password.length < 8) result.errors.push("Le mot de passe doit faire au moins 8 caractères.");
    if (!/[A-Z]/.test(password)) result.errors.push("Il manque au moins une majuscule.");
    if (!/[a-z]/.test(password)) result.errors.push("Il manque au moins une minuscule.");
    if (!/[0-9]/.test(password)) result.errors.push("Il manque au moins un chiffre.");
    if (!/[!@#$%^&*]/.test(password)) result.errors.push("Il manque au moins un caractère spécial (!@#$%^&*).");

    if (result.errors.length === 0) {
        result.valid = true;
    }

    return result;
}

function isValidAge(age) {
    if (age === null || age === undefined || typeof age !== 'number') return false;
    if (!Number.isInteger(age)) return false;
    return age >= 0 && age <= 150;
}

module.exports = {
    isValidEmail,
    isValidPassword,
    isValidAge
};