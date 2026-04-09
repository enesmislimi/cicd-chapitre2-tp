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

function parsePrice(input) {
    if (input === null || input === undefined) return null;
    
    // Si c'est une chaîne de caractères, on vérifie si c'est "gratuit"
    if (typeof input === 'string') {
        if (input.toLowerCase().trim() === 'gratuit') return 0;
    }

    // On convertit tout en chaîne pour le nettoyage
    let str = String(input)
        .replace(/[€\s]/g, '') // Supprime le symbole € et les espaces
        .replace(',', '.');    // Remplace la virgule par un point

    let num = parseFloat(str);

    // Si ce n'est pas un nombre valide ou s'il est négatif
    if (isNaN(num) || num < 0) return null;
    
    return num;
}

function groupBy(array, key) {
    if (!array || !Array.isArray(array)) return {};
    
    // On utilise la puissance de .reduce() pour regrouper
    return array.reduce((acc, item) => {
        const group = item[key];
        // Si le groupe n'existe pas encore, on crée un tableau vide
        if (!acc[group]) {
            acc[group] = [];
        }
        // On pousse l'élément dans son groupe
        acc[group].push(item);
        return acc;
    }, {});
}

// On exporte les fonctions pour pouvoir les tester
module.exports = {
    capitalize,
    calculateAverage,
    slugify,
    clamp,
    sortStudents,
    parsePrice,
    groupBy
};