function capitalize(str) {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function calculateAverage(numbers) {
    if (!numbers || numbers.length === 0) return 0;
    const sum = numbers.reduce((acc, val) => acc + val, 0);
    return Math.round((sum / numbers.length) * 100) / 100;
}

function slugify(text) {
    if (!text) return "";
    return text
        .toLowerCase()
        .trim()
        .replace(/[']/g, '')        // Supprime les apostrophes (ex: c'est -> cest)
        .replace(/\s+/g, '-')       // Remplace les espaces par des tirets
        .replace(/[^\w-]+/g, '')    // Supprime les caractères spéciaux restants
        .replace(/--+/g, '-')      // Évite les doubles tirets
        .replace(/^-+|-+$/g, '');   // NOUVEAU : Supprime les tirets au début et à la fin
}

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function sortStudents(students, sortBy, order = 'asc') {
    // Gérer les cas nuls ou vides
    if (!students || students.length === 0) return [];

    const copy = [...students];

    // Trier le tableau
    return copy.sort((a, b) => {
        let valA = a[sortBy];
        let valB = b[sortBy];

        if (valA < valB) {
            return order === 'asc' ? -1 : 1;
        }
        if (valA > valB) {
            return order === 'asc' ? 1 : -1;
        }
        return 0;
    });
}

// On exporte les fonctions pour pouvoir les tester
module.exports = {
    capitalize,
    calculateAverage,
    slugify,
    clamp,
    sortStudents
};